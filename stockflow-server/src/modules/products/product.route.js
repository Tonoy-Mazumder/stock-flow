import express from "express";

import {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct,
} from "./product.controller.js";

import protect from "../../middlewares/auth.middleware.js";

import authorize from "../../middlewares/role.middleware.js";

const router = express.Router();

// All routes are Admin protected
router.use(protect);

router.post("/", authorize("admin"), createProduct);
router.get("/", getAllProducts);
router.get("/:id", getProductById);
router.patch("/:id", authorize("admin"), updateProduct);
router.delete("/:id", authorize("admin"), deleteProduct);

export default router;