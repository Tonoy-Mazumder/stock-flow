import dotenv from "dotenv";

dotenv.config();

import app from "./app.js";
import connectDB from "./config/db.config.js";

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`StockFlow Server running on port ${PORT}`);
    console.log(
      "Admin setup key loaded:",
      Boolean(process.env.ADMIN_SETUP_KEY)
    );
  });
};

startServer();