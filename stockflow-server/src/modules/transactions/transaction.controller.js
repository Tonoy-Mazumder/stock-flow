
import {
  createTransactionService,
  getAllTransactionsService,
  getTransactionByIdService,
  getTransactionsByProductService,
} from "./transaction.service.js";

// Create Transaction
export const createTransaction = async (req, res, next) => {
  try {
    const transaction = await createTransactionService(
      req.body,
      req.user._id
    );

    res.status(201).json({
      success: true,
      message: "Transaction created successfully",
      data: transaction,
    });
  } catch (error) {
    next(error);
  }
};

// Get All Transactions
export const getAllTransactions = async (req, res, next) => {
  try {
    const result = await getAllTransactionsService(req.query);

    res.status(200).json({
      success: true,
      message: "Transactions fetched successfully",
      data: result.transactions,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

// Get Transaction By ID
export const getTransactionById = async (req, res, next) => {
  try {
    const transaction = await getTransactionByIdService(req.params.id);

    if (!transaction) {
      const error = new Error("Transaction not found");
      error.statusCode = 404;
      throw error;
    }

    res.status(200).json({
      success: true,
      message: "Transaction fetched successfully",
      data: transaction,
    });
  } catch (error) {
    next(error);
  }
};

// Get Transactions By Product
export const getTransactionsByProduct = async (req, res, next) => {
  try {
    const result = await getTransactionsByProductService(
      req.params.productId,
      req.query
    );

    res.status(200).json({
      success: true,
      message: "Product transactions fetched successfully",
      data: result.transactions,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};
