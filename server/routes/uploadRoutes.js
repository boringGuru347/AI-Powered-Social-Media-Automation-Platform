import express from "express";
import multer from "multer";
import { protect } from "../middleware/authMiddleware.js";
import { v2 as cloudinary } from "cloudinary";
import dotenv from "dotenv";
dotenv.config();

cloudinary.config({ cloud_name: process.env.CLOUDINARY_CLOUD_NAME, api_key: process.env.CLOUDINARY_API_KEY, api_secret: process.env.CLOUDINARY_API_SECRET});
const upload = multer({ storage: multer.memoryStorage() });
const router = express.Router();


async function handleUpload(req, res) {
  if (!req.file) {
    return res.status(400).json({ message: "No file found" });
  }
  try {
    const resourceType = req.file.mimetype.startsWith("video/") ? "video" : "image";
    function uploadPromise(resolve, reject){
       const stream = cloudinary.uploader.upload_stream(
            {
                resource_type: resourceType,
                folder: "uploads",
            },
            function (error, result) {
                if (error) return reject(error);
                resolve(result);
            }
        );
        stream.end(req.file.buffer);
    }
    const result = await new Promise(uploadPromise);
    res.status(200).json({
      message: `${resourceType} uploaded successfully`,
      type: resourceType,
      url: result.secure_url,
      publicId: result.public_id,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server Error" });
  }
}

router.post("/media", protect, upload.single("file"), handleUpload);

export default router;
