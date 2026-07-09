import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import Post from "../models/Post.js";
import Integration from "../models/Integration.js";

const router = express.Router();

router.get("/stats", protect, async (req, res) => {
  try {
    const userId = req.user._id;

    const [
      totalPosts,
      scheduled,
      published,
      failed,
      draft,
      connectedIntegrations,
    ] = await Promise.all([
      Post.countDocuments({ userId }),
      Post.countDocuments({ userId, status: "scheduled" }),
      Post.countDocuments({ userId, status: "published" }),
      Post.countDocuments({ userId, status: "failed" }),
      Post.countDocuments({ userId, status: "draft" }),
      Integration.countDocuments({ userId }),
    ]);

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
});

export default router;