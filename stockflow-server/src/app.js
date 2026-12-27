
import express from "express";
import cors from "cors";
import { rateLimit } from "express-rate-limit";
import morgan from "morgan";
import errorMiddleware from "./middlewares/error.middleware.js";
import authRoutes from "./modules/auth/auth.route.js";
import categoryRoutes from "./modules/categories/category.route.js";
import supplierRoutes from "./modules/suppliers/supplier.route.js";
import productRoutes from "./modules/products/product.route.js";
import transactionRoutes from "./modules/transactions/transaction.route.js";
import userRoutes from "./modules/users/user.route.js";
import uploadRoutes from "./modules/uploads/upload.route.js";
const app = express();
app.set("trust proxy", 1); // real client IP behind Render

// Global Middlewares
app.use(morgan("dev"));
app.use(cors());

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rate Limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests. Please try again later.",
  },
});

app.use(limiter);

// Health Check Route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to StockFlow API",
  });
});

// Auth routes
app.use("/api/auth", authRoutes);

app.use("/api/users", userRoutes);

// Category routes
app.use("/api/categories", categoryRoutes);

// Supplier routes
app.use("/api/suppliers", supplierRoutes);

// Product routes
app.use("/api/products", productRoutes);

// Transaction routes
app.use("/api/transactions", transactionRoutes);

// Upload routes
app.use("/api/uploads", uploadRoutes);
// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});
app.use(errorMiddleware);
export default app;
