import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import Post from "../models/Post.js";
import Integration from "../models/Integration.js";

const router = express.Router();

async function handleDashboard(req, res) {
  try {
    const userId = req.user._id;
    const totalPosts = await Post.countDocuments({ userId });
    const scheduled = await Post.countDocuments({ userId, status: "scheduled" });
    const published = await Post.countDocuments({ userId, status: "published" });
    const failed = await Post.countDocuments({ userId, status: "failed" });
    const draft = await Post.countDocuments({ userId, status: "draft" });
    const connectedIntegrations = await Integration.countDocuments({ userId });

    res.status(200).json({
      totalPosts,
      scheduled,
      published,
      failed,
      draft,
      connectedIntegrations,
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
}

router.get("/stats", protect, handleDashboard);

export default router;