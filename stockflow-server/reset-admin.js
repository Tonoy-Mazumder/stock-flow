import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "./src/modules/auth/auth.model.js";

await mongoose.connect(process.env.MONGO_URI);
const user = await User.findOne({ role: "admin" });

if (user) {
  user.password = await bcrypt.hash(process.argv[2], 12);
  await user.save();
  console.log("Password updated for:", user.email);
} else {
  console.log("No admin account found");
}
await mongoose.disconnect();