
import express from "express";

import {
  createTransaction,
  getAllTransactions,
  getTransactionById,
  getTransactionsByProduct,
} from "./transaction.controller.js";

import protect from "../../middlewares/auth.middleware.js";

import authorize from "../../middlewares/role.middleware.js";

const router = express.Router();

// All routes are protected
router.use(protect);

// Create Transaction
// Staff can do Stock In, Stock Out and Return. Only admin can adjust.
router.post("/", (req, res, next) => {
  if (req.body?.type === "Adjustment") return authorize("admin")(req, res, next);
  next();
}, createTransaction);

// Get All Transactions
router.get("/", getAllTransactions);

// Get Transactions By Product
router.get("/product/:productId", getTransactionsByProduct);

// Get Transaction By ID
router.get("/:id", getTransactionById);

export default router;
