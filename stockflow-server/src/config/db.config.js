
import mongoose from "mongoose";

// Track the connection state to reuse across invocations
let cachedConnection = null;

// Maximum number of connection attempts
const MAX_CONNECTION_ATTEMPTS = 3;

// Connection attempt counter for this invocation
let connectionAttempts = 0;

export const connectDB = async () => {
  try {
    // Return cached connection if already established
    if (cachedConnection && mongoose.connection.readyState === 1) {
      console.log("Using cached MongoDB connection");
      return cachedConnection;
    }

    // Prevent multiple connection attempts in the same invocation
    connectionAttempts++;
    if (connectionAttempts > 1) {
      console.log("Skipping redundant connection attempt");
      return cachedConnection || new mongoose.connection();
    }

    console.log("Attempting MongoDB connection (attempt " + connectionAttempts + ")...");

    const connection = await mongoose.connect(process.env.MONGO_URI, {
      // Server selection timeout in milliseconds
      serverSelectionTimeoutMS: 10000,
      // Socket timeout in milliseconds
      socketTimeoutMS: 45000,
      // Buffer commands after disconnection
      bufferCommands: true,
    });

    console.log(`MongoDB Connected: ${connection.connection.host}`);

    // Cache the connection and state
    cachedConnection = connection;

    // Set up event listeners for connection management
    mongoose.connection.on("disconnected", () => {
      console.log("MongoDB disconnected");
    });

    mongoose.connection.on("error", (err) => {
      console.error("MongoDB connection error: ", err);
    });

    // Graceful shutdown
    process.on("SIGINT", async () => {
      try {
        await mongoose.connection.close();
        process.exit(0);
      } catch (err) {
        console.error("Error during MongoDB closure:", err);
        process.exit(1);
      }
    });

    return connection;
  } catch (error) {
    console.error(`MongoDB Connection Failed: ${error.message}`);
    // Reset cached connection on failure so next invocation can try again
    cachedConnection = null;
    connectionAttempts = 0;
    throw error;
  }
};

export const disconnectDB = async () => {
  try {
    if (mongoose.connection) {
      await mongoose.connection.close();
      cachedConnection = null;
      connectionAttempts = 0;
      console.log("MongoDB disconnected through disconnectDB");
    }
  } catch (error) {
    console.error("Error during MongoDB disconnection:", error.message);
  }
};
