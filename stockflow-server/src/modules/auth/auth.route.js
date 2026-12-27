
import express from "express";
import { register, login, logout, getProfile } from "./auth.controller.js";
import protect from "../../middlewares/auth.middleware.js";
const router = express.Router();

// Public Routes
router.post("/register", register);
router.post("/login", login);

// Protected Routes
router.get("/profile", protect, getProfile);
router.post("/logout", protect, logout);
export default router;
