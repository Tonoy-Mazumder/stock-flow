import Category from "./category.model.js";
import Product from "../products/product.model.js";

// Create Category
export const createCategoryService = async (data) => {
  return await Category.create(data);
};

// Get All Categories
export const getAllCategoriesService = async () => {
  return await Category.find().sort({ createdAt: -1 });
};

// Get Category By ID
export const getCategoryByIdService = async (id) => {
  return await Category.findById(id);
};

// Update Category
export const updateCategoryService = async (id, data) => {
  return await Category.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true,
  });
};

// Delete Category
export const deleteCategoryService = async (id) => {
  if (await Product.exists({ category: id })) {
    const error = new Error("This category still has products. Move or delete them first.");
    error.statusCode = 409;
    throw error;
  }

  return await Category.findByIdAndDelete(id);
};