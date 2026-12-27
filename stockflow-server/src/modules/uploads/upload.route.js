import express from "express";
import upload from "../../config/cloudinary.config.js";
import protect from "../../middlewares/auth.middleware.js";
import authorize from "../../middlewares/role.middleware.js";

const router = express.Router();

// Secure Image Upload Endpoint (Admin Only)
router.post(
  "/upload",
  protect,
  authorize("admin"),
  (req, res, next) => {
    upload.single("image")(req, res, (err) => {
      if (err) {
        if (err.code === "LIMIT_FILE_SIZE") {
          return res.status(400).json({ success: false, message: "File is too large. Maximum size is 5 MB." });
        }
        return res.status(400).json({ success: false, message: err.message || "Image upload failed" });
      }
      next();
    });
  },
  (req, res) => {
    if (!req.file) {
      return res.status(400).json({ success: false, message: "No image file provided" });
    }

    res.status(200).json({
      success: true,
      message: "Image uploaded successfully",
      url: req.file.path, // Cloudinary secure URL
    });
  }
);

export default router;
