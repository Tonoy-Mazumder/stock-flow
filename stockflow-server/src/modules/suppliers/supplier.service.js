import Supplier from "./supplier.model.js";
import Product from "../products/product.model.js";

// Create Supplier
export const createSupplierService = async (data) => {
  return await Supplier.create(data);
};

// Get All Suppliers
export const getAllSuppliersService = async () => {
  return await Supplier.find().sort({ createdAt: -1 });
};

// Get Supplier By ID
export const getSupplierByIdService = async (id) => {
  return await Supplier.findById(id);
};

// Update Supplier
export const updateSupplierService = async (id, data) => {
  return await Supplier.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true,
  });
};

// Delete Supplier
export const deleteSupplierService = async (id) => {
  if (await Product.exists({ supplier: id })) {
    const error = new Error("This supplier still has products. Move or delete them first.");
    error.statusCode = 409;
    throw error;
  }

  return await Supplier.findByIdAndDelete(id);
};