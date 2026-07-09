import express from "express";
import Post from "../models/Post.js";
import { protect } from "../middleware/authMiddleware.js";
import { v2 as cloudinary } from "cloudinary";
// import discordPublisher from "../services/publisher/discordPublisher.js";
import publishQueue from "../queues/publishQueue.js";
const router = express.Router();

router.post("/", protect, async (req, res) => {
  console.log("Hello");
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
  if (!scheduleTime || !textContent) {
    return res.status(400).json({
      message: "Missing required fields",
    });
  }
  try {
    const post = new Post({
      integrationId: integrationId,
      userId: userId,
      prompt: prompt,
      title: title,
      textContent: textContent,
      image: image,
      video: video,
      scheduleTime: scheduleTime,
    });
    await post.save();
    console.log("========== ROUTE ==========");
    console.log("Adding job to queue...");
    console.log("Post ID:", post._id.toString());

    const delay = Math.max(new Date(scheduleTime).getTime() - Date.now(), 0);

    const job = await publishQueue.add(
      "publish-post",
      {
        postId: post._id.toString(),
      },
      {
        delay,
        attempts: 3,
        backoff: {
          type: "exponential",
          delay: 5000,
        },
        removeOnComplete: 100,
        removeOnFail: 500,
      },
    );

    post.jobId = job.id;
    await post.save();
    console.log("Job added successfully");

    return res.status(201).json({
      message: "Post created successfully",
      post,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server Error" });
  }
});

router.get("/", protect, async (req, res) => {
  const userId = req.user._id;
  try {
    const posts = await Post.find({ userId: userId }).sort({ createdAt: -1 });
    res.status(200).json(posts);
  } catch (error) {
    res.status(500).json({
      message: "Server Error",
    });
  }
});

router.get("/:postId", protect, async (req, res) => {
  const { postId } = req.params;

  try {
    const post = await Post.findOne({
      _id: postId,

      userId: req.user._id,
    }).populate("integrationId");

    if (!post) {
      return res.status(404).json({
        message: "Post not found",
      });
    }

    res.status(200).json(post);
  } catch (error) {
    console.error(error);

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
    const post = await Post.findById(postId);

    if (!post) {
      return res.status(404).json({
        message: "Post not found",
      });
    }

    // Check if schedule time changed
    const scheduleChanged =
      updateFields.scheduleTime &&
      new Date(updateFields.scheduleTime).getTime() !==
        post.scheduleTime.getTime();

    // Delete removed images from Cloudinary
    for (const imageId of deleteImages) {
      const image = post.image.id(imageId);

      if (!image) continue;

      await cloudinary.uploader.destroy(image.publicId);
    }

    // Delete removed videos from Cloudinary
    for (const videoId of deleteVideos) {
      const video = post.video.id(videoId);

      if (!video) continue;

      await cloudinary.uploader.destroy(video.publicId, {
        resource_type: "video",
      });
    }

    // Replace fields with the final frontend state
    Object.assign(post, updateFields);

    // Reschedule BullMQ job if needed
    if (scheduleChanged) {
      const oldJob = await publishQueue.getJob(post.jobId);

      if (oldJob) {
        await oldJob.remove();
      }

      const delay = Math.max(
        new Date(post.scheduleTime).getTime() - Date.now(),
        0,
      );

      const newJob = await publishQueue.add(
        "publish-post",
        {
          postId: post._id.toString(),
        },
        {
          delay,
          attempts: 3,
          backoff: {
            type: "exponential",
            delay: 5000,
          },
          removeOnComplete: 100,
          removeOnFail: 500,
        },
      );

      post.jobId = newJob.id;
      post.status = "scheduled";
      post.publishedAt = null;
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
    // Delete scheduled BullMQ job
    if (post.jobId) {
      const job = await publishQueue.getJob(post.jobId);

      if (job) {
        await job.remove();
      }
    }
    // Delete images from Cloudinary
    for (const image of post.image) {
      if (image.publicId) {
        await cloudinary.uploader.destroy(image.publicId);
      }
    }
    // Delete videos from Cloudinary
    for (const video of post.video) {
      if (video.publicId) {
        await cloudinary.uploader.destroy(video.publicId, {
          resource_type: "video",
        });
      }
    }
    // Delete post from MongoDB
    await post.deleteOne();
    return res.status(200).json({
      message: "Successfully Deleted",
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Server Error",
    });
  }
});

export default router;
