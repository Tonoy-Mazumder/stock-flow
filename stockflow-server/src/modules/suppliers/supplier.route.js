import express from "express";

import {
  createSupplier,
  getAllSuppliers,
  getSupplierById,
  updateSupplier,
  deleteSupplier,
} from "./supplier.controller.js";

import protect from "../../middlewares/auth.middleware.js";

import authorize from "../../middlewares/role.middleware.js";

const router = express.Router();

// All routes are Admin protected
router.use(protect);

router.post("/", authorize("admin"), createSupplier);
router.get("/", getAllSuppliers);
router.get("/:id", getSupplierById);
router.patch("/:id", authorize("admin"), updateSupplier);
router.delete("/:id", authorize("admin"), deleteSupplier);

export default router;