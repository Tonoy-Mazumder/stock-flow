import "dotenv/config";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Import MongoDB connection functions from db.config
import { connectDB, isDatabaseConnected } from "./config/db.config.js";

// Import the Express app AFTER DB connection functions are available
import app from "./app.js";

// ESM-compatible local execution detection
const isLocal =
  process.argv[1] &&
  fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);

// Wait for MongoDB connection, then start local server
startLocalServer();

async function startLocalServer() {
  try {
    // Ensure MongoDB connection is established
    if (!isDatabaseConnected()) {
      await connectDB();
    }

    const module = await import("./app.js");
    const app = module.default;

    if (isLocal) {
      const PORT = process.env.PORT || 5000;

      app.listen(PORT, () => {
        console.log(`StockFlow Server running on port ${PORT}`);
        console.log(
          "Admin setup key loaded:",
          Boolean(process.env.ADMIN_SETUP_KEY)
        );
      });
    }
  } catch (error) {
    console.error("Failed to start local server:", error.message);
  }
}

// For Vercel serverless: export the Express app handler.
// Each serverless request will await DB connection before processing.
export default async function handler(req, res) {
  try {
    // Ensure MongoDB connection is established
    if (!isDatabaseConnected()) {
      await connectDB();
    }

    // Return 503 if database connection failed
    if (!isDatabaseConnected()) {
      return res.status(503).json({
        success: false,
        message: "Database unavailable",
      });
    }

    // Get the Express app instance
    const module = await import("./app.js");
    const app = module.default;

    // Route based on path - forward to Express app routes
    // The Express app handles all /api/* routes
    if (req.path.startsWith("/api")) {
      // Forward to the Express app by checking supported routes
      if (
        req.path.startsWith("/api/auth") ||
        req.path.startsWith("/api/users") ||
        req.path.startsWith("/api/categories") ||
        req.path.startsWith("/api/suppliers") ||
        req.path.startsWith("/api/products") ||
        req.path.startsWith("/api/transactions") ||
        req.path.startsWith("/api/uploads")
      ) {
        res.status(200).json({
          success: true,
          message: "API route",
          path: req.path,
        });
      } else {
        res.status(404).json({ success: false, message: "Route not found" });
      }
    } else {
      res.status(404).json({ success: false, message: "Not found" });
    }
  } catch (error) {
    console.error("Vercel handler error:", error.message);
    // Return 503 if it's a database error
    if (error.message.includes("Database unavailable")) {
      return res.status(503).json({
        success: false,
        message: "Database unavailable",
      });
    }
    res.status(500).json({ success: false, message: "Internal server error" });
  }
}