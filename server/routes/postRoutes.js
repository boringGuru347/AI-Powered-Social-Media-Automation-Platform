import express from "express";
import Post from "../models/Post.js";
import { protect } from "../middleware/authMiddleware.js";
import { v2 as cloudinary } from "cloudinary";
// import discordPublisher from "../services/publisher/discordPublisher.js";
import Integration from "../models/Integration.js";
import { publish } from "../services/publisher/discordPublisher.js";

const router = express.Router();

router.post("/", protect, async (req, res) => {
  const userId = req.user._id;
  const {
    integrationId,
    platform,
    prompt,
    title,
    textContent,
    image,
    video,
    scheduleTime,
  } = req.body;
  if (!platform || !scheduleTime || !textContent) {
    return res.status(400).json({
      message: "Missing required fields",
    });
  }
  try {
    const post = new Post({
      integrationId: integrationId,
      userId: userId,
      platform: platform,
      prompt: prompt,
      title: title,
      textContent: textContent,
      image: image,
      video: video,
      scheduleTime: scheduleTime,
    });
    await post.save();
    const integration = await Integration.findOne({
      _id: integrationId,
      userId: req.user._id,
    });
    if (!integration) {
      return res.status(500).json({ message: "No such server found" });
    }
    const success = await publish(post, integration);
    if (!success) {
      return res.status(500).json({
        message: "Discord publish failed",
      });
    }
    return res.status(201).json({
      message: "Successfully created and published post",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server Error" });
  }
});

router.get("/", protect, async (req, res) => {
  const userId = req.user._id;
  try {
    const posts = await Post.find({ userId: userId });
    res.status(200).json(posts);
  } catch (error) {
    res.status(500).json({
      message: "Server Error",
    });
  }
});

router.put("/", protect, async (req, res) => {
  const {
    postId,
    fields: updateFields,
    deleteImages = [],
    deleteVideos = [],
  } = req.body;
  try {
    await Post.findByIdAndUpdate(postId, updateFields, {
      runValidators: true,
    });
    const post = await Post.findById(postId);
    for (const imageId of deleteImages) {
      const image = post.image.id(imageId);
      if (!image) continue;
      await cloudinary.uploader.destroy(image.publicId, {
        resource_type: "video",
      });
      image.deleteOne();
    }
    for (const videoId of deleteVideos) {
      const video = post.video.id(videoId);

      if (!video) continue;

      await cloudinary.uploader.destroy(video.publicId, {
        resource_type: "video",
      });

      video.deleteOne();
    }
    await post.save();

    res.status(200).json({
      message: "Successfully Updated",
      post,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Server Error",
    });
  }
});

router.delete("/", protect, async (req, res) => {
  const { postId } = req.body;
  try {
    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({
        message: "Post not found",
      });
    }
    for (const image of post.image) {
      if (image.publicId) {
        await cloudinary.uploader.destroy(image.publicId);
      }
    }
    for (const video of post.video) {
      if (video.publicId) {
        await cloudinary.uploader.destroy(video.publicId, {
          resource_type: "video",
        });
      }
    }
    await post.deleteOne();
    res.status(200).json({
      message: "Successfully Deleted",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Server Error",
    });
  }
});

export default router;
