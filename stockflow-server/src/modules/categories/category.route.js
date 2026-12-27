import express from "express";

import {
  createCategory,
  getAllCategories,
  getCategoryById,
  updateCategory,
  deleteCategory,
} from "./category.controller.js";

import protect from "../../middlewares/auth.middleware.js";

import authorize from "../../middlewares/role.middleware.js";

const router = express.Router();

// All routes are Admin protected
router.use(protect);

router.post("/", authorize("admin"), createCategory);
router.get("/", getAllCategories);
router.get("/:id", getCategoryById);
router.patch("/:id", authorize("admin"), updateCategory);
router.delete("/:id", authorize("admin"), deleteCategory);

export default router;