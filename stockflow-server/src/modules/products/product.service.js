
import Product from "./product.model.js";
import { v2 as cloudinary } from "../../config/cloudinary.config.js";

// Create Product
export const createProductService = async (data) => {
  const product = await Product.create(data);

  return await Product.findById(product._id)
    .populate("category", "name")
    .populate("supplier", "name company phone");
};

// Get All Products with Search & Filter
export const getAllProductsService = async (query) => {
  const {
    keyword,
    category,
    status,
    minPrice,
    maxPrice,
    stock,
    supplier,
  } = query;

  const filter = {};

  // Search by Product Name or SKU
  if (keyword) {
    // Treat characters like ( or + as normal text
    const text = keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.$or = [
      { name: { $regex: text, $options: "i" } },
      { sku: { $regex: text, $options: "i" } },
    ];
  }

  // Filter by Category
  if (category) {
    filter.category = category;
  }

  if (supplier) {
    filter.supplier = supplier;
  }

  // Filter by Product Status
  if (status) {
    filter.status = status;
  }

  // Filter by Price Range
  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.sellingPrice = {};

    if (minPrice !== undefined) {
      filter.sellingPrice.$gte = Number(minPrice);
    }

    if (maxPrice !== undefined) {
      filter.sellingPrice.$lte = Number(maxPrice);
    }
  }

  // Filter by Stock Status
  if (stock === "inStock") {
    filter.$expr = {
      $gt: ["$quantity", "$minStockLevel"],
    };
  }

  if (stock === "lowStock") {
    filter.$expr = {
      $and: [
        { $lte: ["$quantity", "$minStockLevel"] },
        { $gt: ["$quantity", 0] },
      ],
    };
  }

  if (stock === "outOfStock") {
    filter.quantity = 0;
  }

  // Fetch Products
  return await Product.find(filter)
    .populate("category", "name")
    .populate("supplier", "name company phone")
    .sort({ createdAt: -1 });
};

// Get Product By ID
export const getProductByIdService = async (id) => {
  return await Product.findById(id)
    .populate("category", "name")
    .populate("supplier", "name company phone");
};

// Update Product
export const updateProductService = async (id, data) => {
  const { quantity, ...updateData } = data;

  if (quantity !== undefined) {
    const error = new Error(
      "Product quantity can only be changed through Transaction API"
    );
    error.statusCode = 400;
    throw error;
  }

  // Fetch the existing product to get the old Cloudinary image public_id
  const existingProduct = await Product.findById(id);
  const oldImage = existingProduct ? existingProduct.image : "";

  // Perform the database update
  const updatedProduct = await Product.findByIdAndUpdate(id, updateData, {
    new: true,
    runValidators: true,
  })
    .populate("category", "name")
    .populate("supplier", "name company phone");

  // If a new image was provided and it's different from the old one, delete the old Cloudinary image
  if (updatedProduct && oldImage && oldImage !== updatedProduct.image) {
    // Extract public_id from Cloudinary URL (format: https://res.cloudinary.com/.../upload/v12345/folder/filename.ext)
    const publicIdMatch = oldImage.match(/\/upload\/v\d+\/(.+)/);
    if (publicIdMatch) {
      const publicId = publicIdMatch[1];
      try {
        // Delete the old image from Cloudinary; do not throw if deletion fails
        await cloudinary.uploader.destroy(publicId);
      } catch (deleteError) {
        // Log the deletion error but do not prevent the product update from succeeding
        console.error(
          `Cloudinary image deletion failed for product ${id}: ${deleteError.message}`
        );
      }
    }
  }

  return updatedProduct;
};

// Delete Product
export const deleteProductService = async (id) => {
  return await Product.findByIdAndDelete(id);
};
