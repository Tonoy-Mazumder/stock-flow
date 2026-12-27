import express from "express";
import protect from "../../middlewares/auth.middleware.js";
import authorize from "../../middlewares/role.middleware.js";
import { getStaff, createStaff, deleteStaff } from "./user.controller.js";

const router = express.Router();
router.use(protect, authorize("admin"));

router.get("/", getStaff);
router.post("/", createStaff);
router.delete("/:id", deleteStaff);

export default router;
