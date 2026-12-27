import {
  createSupplierService,
  getAllSuppliersService,
  getSupplierByIdService,
  updateSupplierService,
  deleteSupplierService,
} from "./supplier.service.js";

// Create Supplier
export const createSupplier = async (req, res, next) => {
  try {
    const supplier = await createSupplierService(req.body);

    res.status(201).json({
      success: true,
      message: "Supplier created successfully",
      data: supplier,
    });
  } catch (error) {
    next(error);
  }
};

// Get All Suppliers
export const getAllSuppliers = async (req, res, next) => {
  try {
    const suppliers = await getAllSuppliersService();

    res.status(200).json({
      success: true,
      message: "Suppliers fetched successfully",
      data: suppliers,
    });
  } catch (error) {
    next(error);
  }
};

// Get Supplier By ID
export const getSupplierById = async (req, res, next) => {
  try {
    const supplier = await getSupplierByIdService(req.params.id);

    if (!supplier) {
      const error = new Error("Supplier not found");
      error.statusCode = 404;
      throw error;
    }

    res.status(200).json({
      success: true,
      message: "Supplier fetched successfully",
      data: supplier,
    });
  } catch (error) {
    next(error);
  }
};

// Update Supplier
export const updateSupplier = async (req, res, next) => {
  try {
    const supplier = await updateSupplierService(
      req.params.id,
      req.body
    );

    if (!supplier) {
      const error = new Error("Supplier not found");
      error.statusCode = 404;
      throw error;
    }

    res.status(200).json({
      success: true,
      message: "Supplier updated successfully",
      data: supplier,
    });
  } catch (error) {
    next(error);
  }
};

// Delete Supplier
export const deleteSupplier = async (req, res, next) => {
  try {
    const supplier = await deleteSupplierService(req.params.id);

    if (!supplier) {
      const error = new Error("Supplier not found");
      error.statusCode = 404;
      throw error;
    }

    res.status(200).json({
      success: true,
      message: "Supplier deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};