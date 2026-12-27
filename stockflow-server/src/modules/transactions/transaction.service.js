
import mongoose from "mongoose";
import Product from "../products/product.model.js";
import Transaction from "./transaction.model.js";

// Create Transaction

export const createTransactionService = async (data, userId) => {
  const {
    product: productId,
    type,
    quantity,
    newQuantity,
    note,
    reference,
  } = data;

  if (!mongoose.Types.ObjectId.isValid(productId)) {
    const error = new Error("Invalid product ID");
    error.statusCode = 400;
    throw error;
  }

  const allowedTypes = ["Stock In", "Stock Out", "Adjustment", "Return"];

  if (!allowedTypes.includes(type)) {
    const error = new Error("Invalid transaction type");
    error.statusCode = 400;
    throw error;
  }

  const session = await mongoose.startSession();

  let savedTransaction;

  try {
    await session.withTransaction(async () => {
      const product = await Product.findById(productId).session(session);

      if (!product) {
        const error = new Error("Product not found");
        error.statusCode = 404;
        throw error;
      }

      if (product.status !== "active") {
        const error = new Error(
          "Cannot perform stock movement on inactive product"
        );
        error.statusCode = 400;
        throw error;
      }

      const previousQuantity = product.quantity;
      let movementQuantity;
      let updatedQuantity;

      if (type === "Stock In" || type === "Return") {
        if (!Number.isFinite(quantity) || quantity <= 0) {
          const error = new Error("Quantity must be greater than zero");
          error.statusCode = 400;
          throw error;
        }

        movementQuantity = quantity;
        updatedQuantity = previousQuantity + quantity;
      } else if (type === "Stock Out") {
        if (!Number.isFinite(quantity) || quantity <= 0) {
          const error = new Error("Quantity must be greater than zero");
          error.statusCode = 400;
          throw error;
        }

        if (quantity > previousQuantity) {
          const error = new Error("Insufficient stock available");
          error.statusCode = 400;
          throw error;
        }

        movementQuantity = quantity;
        updatedQuantity = previousQuantity - quantity;
      } else {
        if (!Number.isFinite(newQuantity) || newQuantity < 0) {
          const error = new Error("New quantity must be zero or greater");
          error.statusCode = 400;
          throw error;
        }

        movementQuantity = Math.abs(newQuantity - previousQuantity);
        updatedQuantity = newQuantity;

        if (movementQuantity === 0) {
          const error = new Error("Stock quantity is already correct");
          error.statusCode = 400;
          throw error;
        }
      }

      product.quantity = updatedQuantity;
      await product.save({ session });

      const transactions = await Transaction.create(
        [
          {
            product: product._id,
            type,
            quantity: movementQuantity,
            previousQuantity,
            newQuantity: updatedQuantity,
            note,
            reference,
            createdBy: userId,
          },
        ],
        { session }
      );

      savedTransaction = transactions[0];
    });

    return await Transaction.findById(savedTransaction._id)
      .populate("product", "name sku quantity")
      .populate("createdBy", "name email");
  } finally {
    await session.endSession();
  }
};


// Get All Transactions
export const getAllTransactionsService = async (query) => {
  const {
    product,
    type,
    startDate,
    endDate,
    page = 1,
    limit = 10,
  } = query;

  const filter = {};

  if (product) {
    if (!mongoose.Types.ObjectId.isValid(product)) {
      const error = new Error("Invalid product ID");
      error.statusCode = 400;
      throw error;
    }

    filter.product = product;
  }

  if (type) {
    const allowedTypes = ["Stock In", "Stock Out", "Adjustment", "Return"];

    if (!allowedTypes.includes(type)) {
      const error = new Error("Invalid transaction type");
      error.statusCode = 400;
      throw error;
    }

    filter.type = type;
  }

  if (startDate || endDate) {
    filter.createdAt = {};

    if (startDate) {
      const start = new Date(startDate);

      if (Number.isNaN(start.getTime())) {
        const error = new Error("Invalid start date");
        error.statusCode = 400;
        throw error;
      }

      filter.createdAt.$gte = start;
    }

    if (endDate) {
      const end = new Date(endDate);

      if (Number.isNaN(end.getTime())) {
        const error = new Error("Invalid end date");
        error.statusCode = 400;
        throw error;
      }

      end.setHours(23, 59, 59, 999);
      filter.createdAt.$lte = end;
    }
  }

  const pageNumber = Math.max(1, Number(page) || 1);
  const limitNumber = Math.min(100, Math.max(1, Number(limit) || 10));
  const skip = (pageNumber - 1) * limitNumber;

  const [transactions, total] = await Promise.all([
    Transaction.find(filter)
      .populate("product", "name sku")
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNumber),

    Transaction.countDocuments(filter),
  ]);

  return {
    transactions,
    pagination: {
      total,
      page: pageNumber,
      limit: limitNumber,
      totalPages: Math.ceil(total / limitNumber),
    },
  };
};


// Get Transaction By ID
export const getTransactionByIdService = async (id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    const error = new Error("Invalid transaction ID");
    error.statusCode = 400;
    throw error;
  }

  return await Transaction.findById(id)
    .populate("product", "name sku quantity")
    .populate("createdBy", "name email");
};


// Get Transactions By Product
export const getTransactionsByProductService = async (productId, query) => {
  if (!mongoose.Types.ObjectId.isValid(productId)) {
    const error = new Error("Invalid product ID");
    error.statusCode = 400;
    throw error;
  }

  return await getAllTransactionsService({
    ...query,
    product: productId,
  });
};
