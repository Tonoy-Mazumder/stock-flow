import mongoose from "mongoose";

// Shared connection promise to prevent concurrent attempts
let connectionPromise = null;

// Track whether the connection is healthy
let isConnected = false;

// Maximum number of connection attempts
const MAX_CONNECTION_ATTEMPTS = 3;

// Connection attempt counter
let connectionAttempts = 0;

// Environment variable name (verified from .env: MONGODB_URI)
const MONGO_CONNECTION_STRING = process.env.MONGODB_URI;

/**
 * Connect to MongoDB with proper caching and retry logic.
 * Returns the existing connection promise if one is in progress.
 * 
 * @returns {Promise<mongoose.Connection>} The mongoose connection
 */
export const connectDB = async () => {
  // If already connected, return immediately
  if (isConnected) {
    return mongoose.connection;
  }

  // If a connection is already in progress, wait for it
  if (connectionPromise) {
    return connectionPromise;
  }

  // Reset attempt counter if all previous attempts failed
  if (connectionAttempts >= MAX_CONNECTION_ATTEMPTS && !isConnected) {
    connectionAttempts = 0;
  }

  try {
    connectionAttempts++;
    console.log(`Attempting MongoDB connection (attempt ${connectionAttempts}/${MAX_CONNECTION_ATTEMPTS})`);

    connectionPromise = mongoose.connect(MONGO_CONNECTION_STRING, {
      // Server selection timeout in milliseconds
      serverSelectionTimeoutMS: 10000,
      // Socket timeout in milliseconds
      socketTimeoutMS: 45000,
      // Buffer commands after disconnection
      bufferCommands: true,
    });

    // Wait for the connection to establish
    await connectionPromise;

    // Check if connection is still valid
    if (mongoose.connection.readyState === 1) {
      isConnected = true;
      connectionAttempts = 0;
      console.log("MongoDB Connected successfully");
      return mongoose.connection;
    } else {
      throw new Error("MongoDB connected but readyState is not 1");
    }
  } catch (error) {
    console.error("MongoDB Connection Failed:", error.message);
    isConnected = false;
    connectionPromise = null; // Reset promise so retry is possible
    connectionAttempts = Math.min(connectionAttempts, MAX_CONNECTION_ATTEMPTS);
    throw error;
  }
};

/**
 * Safely disconnect from MongoDB
 */
export const disconnectDB = async () => {
  try {
    isConnected = false;
    connectionPromise = null;
    await mongoose.connection.close();
    console.log("MongoDB disconnected");
  } catch (error) {
    console.error("Error during MongoDB disconnection:", error.message);
  }
};

/**
 * Check if MongoDB is connected
 * @returns {boolean} true if connected and ready
 */
export const isDatabaseConnected = () => {
  return isConnected && mongoose.connection.readyState === 1;
};

/**
 * Get the current MongoDB connection status
 * @returns {object} Status object
 */
export const getDBStatus = () => ({
  connected: isConnected,
  readyState: mongoose.connection.readyState,
  attempts: connectionAttempts,
});

/**
 * Reset connection state for fresh invocation (e.g., Vercel cold start)
 * Only resets if not currently connected
 */
export const resetConnectionState = () => {
  if (!isConnected) {
    connectionPromise = null;
    isConnected = false;
    connectionAttempts = 0;
    console.log("Connection state reset for fresh invocation");
  }
};