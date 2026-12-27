// Interactive script to create the first Admin account.
// Run from stockflow-server: npm run create-admin
import "dotenv/config";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { createInterface } from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

import connectDB from "./src/config/db.config.js";
import User from "./src/modules/auth/auth.model.js";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 6;

// Ask for the password with masked (*) input so it does not appear in terminal history.
async function promptPassword(question) {
  output.write(question);

  return new Promise((resolve, reject) => {
    let password = "";

    const cleanup = () => {
      input.removeListener("data", onData);
      input.setRawMode(false);
      input.pause();
    };

    const onData = (chunk) => {
      const key = chunk.toString("utf8");

      if (key === "\r" || key === "\n") {
        cleanup();
        output.write("\n");
        resolve(password);
      } else if (key === "\u0003") {
        cleanup();
        output.write("\n");
        reject(new Error("Cancelled"));
      } else if (key === "\u007f" || key === "\b") {
        if (password.length > 0) {
          password = password.slice(0, -1);
          output.write("\b \b");
        }
      } else {
        password += key;
        output.write("*");
      }
    };

    input.setRawMode(true);
    input.resume();
    input.on("data", onData);
  });
}

async function readAnswers() {
  // Piped input (for example automated checks) has no terminal to mask.
  if (!input.isTTY) {
    const chunks = [];
    for await (const chunk of input) chunks.push(chunk);
    const lines = Buffer.concat(chunks).toString("utf8").split(/\r?\n/);
    return {
      name: (lines[0] || "").trim(),
      email: (lines[1] || "").trim(),
      password: (lines[2] || "").trim(),
    };
  }

  const rl = createInterface({ input, output });
  let name;
  let email;
  try {
    name = (await rl.question("Admin name: ")).trim();
    email = (await rl.question("Email: ")).trim();
  } finally {
    rl.close();
  }

  const password = await promptPassword("Password (min 6 characters): ");
  return { name, email, password };
}

async function main() {
  if (process.argv.length > 2) {
    console.log("Tip: command arguments are ignored. Enter details at the prompts to keep passwords out of shell history.");
  }

  const { name, email, password } = await readAnswers();

  if (!name) throw new Error("Admin name is required");
  if (!EMAIL_PATTERN.test(email)) throw new Error("Enter a valid email address");
  if (password.length < MIN_PASSWORD_LENGTH) {
    throw new Error(`Password must be at least ${MIN_PASSWORD_LENGTH} characters`);
  }

  await connectDB();

  try {
    // Keep the single-admin rule used by /api/auth/register.
    if (await User.exists({ role: "admin" })) {
      console.log("An Admin account already exists. Nothing was changed.");
      return;
    }

    const normalizedEmail = email.toLowerCase();
    if (await User.findOne({ email: normalizedEmail })) {
      console.log("This email already has an account. Nothing was changed.");
      return;
    }

    await User.create({
      name,
      email: normalizedEmail,
      password: await bcrypt.hash(password, 12),
      role: "admin",
    });

    console.log(`Admin created: ${normalizedEmail}`);
  } finally {
    await mongoose.disconnect();
  }
}

main().catch((error) => {
  console.error(`Admin creation failed: ${error.message}`);
  process.exitCode = 1;
});
