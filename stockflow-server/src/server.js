import "dotenv/config";

// Connect to DB before anything else
connectDB()
  .then(() => console.log("MongoDB connected successfully"))
  .catch((err) => {
    console.error("MongoDB connection failed:", err.message);
  });

// Import the Express app AFTER DB connection
import app from "./app.js";

// For local development: start the server if this file is run directly
if (require.main === module) {
  const PORT = process.env.PORT || 5000;

  app.listen(PORT, () => {
    console.log(`StockFlow Server running on port ${PORT}`);
    console.log(
      "Admin setup key loaded:",
      Boolean(process.env.ADMIN_SETUP_KEY)
    );
  });
}

// For Vercel serverless: export the app as the serverless function handler
// Vercel will invoke this handler on each request
// The app is already connected to DB since connectDB() ran on import
export default app;