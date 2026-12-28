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
        // Log detailed error for debugging (never expose secrets in production)
        console.error("Multer error info:", {
          // Check if error is a standard MulterError
          isMulterError: err.name === 'MulterError',
          errName: err.name,
          errMessage: err.message,
          errCode: err.code,
          // Check req.file status
          reqFileExists: !!req.file,
        });
        
        // Standard Multer error handling
        if (err.code === "LIMIT_FILE_SIZE") {
          return res.status(400).json({ success: false, message: "File is too large. Maximum size is 5 MB." });
        }
        if (err.code === "LIMIT_FILE_TYPES") {
          return res.status(400).json({ success: false, message: err.message || "Invalid file type" });
        }
        
        // For non-standard errors (e.g., CloudinaryStorage errors),
        // return the actual error message if available
        const errorMessage = err.message || "Image upload failed";
        return res.status(400).json({ success: false, message: errorMessage });
      }
      next();
    });
  },
  (req, res) => {
    // Log received file info for debugging
    console.log("req.file after successful multer:", req.file ? {
      fieldname: req.file.fieldname,
      originalname: req.file.originalname,
      mimetype: req.file.mimetype,
      size: req.file.size,
    } : null);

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
