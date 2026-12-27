import express from "express";
import Post from "../models/Post.js";
import { protect } from "../middleware/authMiddleware.js";
import { v2 as cloudinary } from "cloudinary";
// import discordPublisher from "../services/publisher/discordPublisher.js";
import publishQueue from "../queues/publishQueue.js";
import Integration from "../models/Integration.js";
import { acquirePostLock, releasePostLock } from "../utils/postLock.js";
const router = express.Router();

async function doIntegrationsBelongToUser(integrationIds, userId) {
  if (!Array.isArray(integrationIds) || integrationIds.length === 0) {
    return false;
  }

  const uniqueIds = Array.from(new Set(integrationIds)); // Removes duplicate IDs
  const ownedCount = await Integration.countDocuments({
    _id: { $in: uniqueIds },
    userId: userId,
  }); // Find documents whose _id matches ANY ID present in the uniqueIds array and which belong to the specific user

  if (ownedCount !== uniqueIds.length) {
    return false;
  }

  return true;
}
// This is for posting a new post by adding a job to the queue.
async function handlePost(req, res) {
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
  const rawKey = req.headers["idempotency-key"];
  const idempotencyKey = typeof rawKey === "string" && rawKey.trim() !== "" ? rawKey.trim() : undefined;
  if (!scheduleTime) {
    return res.status(400).json({ message: "Missing required fields" });
  }
  try {
    if (idempotencyKey) {
      const existingPost = await Post.findOne({ userId: userId, idempotencyKey: idempotencyKey });
      
      if (existingPost) {
        return res.status(200).json({
          message: "Post already created",
          post: existingPost,
        });
      }
    }
    const ownsIntegrations = await doIntegrationsBelongToUser(
      integrationId,
      userId,
    );
    if (!ownsIntegrations) {
      return res.status(403).json({ message: "Invalid integration selected" });
    }
    const status = [];
    for (let i = 0; i < integrationId.length; ++i) {
      status.push(0);
    }

    const postData = {
      integrationId: integrationId,
      userId: userId,
      prompt: prompt,
      title: title,
      textContent: textContent,
      image: image,
      video: video,
      scheduleTime: scheduleTime,
      status: "scheduled",
      posted: status,
    };

    if (idempotencyKey) {
      postData.idempotencyKey = idempotencyKey;
    }

    const post = new Post(postData);

    // Save first so duplicate idempotencyKey throws 11000 before queuing a job
    await post.save();

    const delay = Math.max(new Date(scheduleTime).getTime() - Date.now(), 0);

    const job = await publishQueue.add(
      "publish-post",
      { postId: post._id.toString() },
      { delay },
    );

    post.jobId = job.id;
    await post.save();

    return res.status(201).json({ message: "Post created successfully", post });
  } catch (error) {
    console.log(error);
    if (error.code === 11000 && idempotencyKey) {
      const existingPost = await Post.findOne({
        userId: userId,
        idempotencyKey: idempotencyKey,
      });

      if (existingPost) {
        return res.status(200).json({
          message: "Post already created",
          post: existingPost,
        });
      }
    }
    res.status(500).json({ message: "Server Error" });
  }
}

async function handlePostRetrieval(req, res) {
  const userId = req.user._id;
  try {
    const posts = await Post.find({ userId: userId }).sort({ createdAt: -1 });
    res.status(200).json(posts);
  } catch (error) {
    res.status(500).json({
      message: "Server Error",
    });
  }
}
async function handlePlatformRetrieval(req, res) {
  const { postId } = req.params;
  try {
    const post = await Post.findOne({
      _id: postId,
      userId: req.user._id,
    }).populate("integrationId", "-credentials");
    if (!post) {
      return res.status(404).json({
        message: "Post not found",
      });
    }
    res.status(200).json(post);
  } catch (error) {
    console.log(error, "postRoutes.js");
    res.status(500).json({
      message: "Server Error",
    });
  }
}


async function handlePostUpdate(req, res) {
  const {
    postId,
    fields: updateFields,
    deleteImages = [],
    deleteVideos = [],
  } = req.body;

  if (!postId) {
    return res.status(400).json({ message: "Post ID is required" });
  }

  let lockToken = null;
  try {
    lockToken = await acquirePostLock(postId);
    if (!lockToken) {
      return res.status(409).json({
        message:
          "Post is currently being modified or published. Please try again.",
      });
    }

    const post = await Post.findOne({ _id: postId, userId: req.user._id });

    if (!post) return res.status(404).json({ message: "Post not found" });
    if (post.status === "processing" || post.status === "published") {
      return res.status(409).json({
        message:
          "Cannot edit a post that is currently publishing or already published",
      });
    }
    if (!updateFields || typeof updateFields !== "object")
      return res.status(400).json({ message: "Invalid update fields" });

    // Check if schedule time changed
    const scheduleChanged =
      updateFields.scheduleTime &&
      new Date(updateFields.scheduleTime).getTime() !==
        post.scheduleTime.getTime();

    // Validate integration ownership before deleting media
    if (updateFields.integrationId !== undefined) {
      const ownsIntegrations = await doIntegrationsBelongToUser(
        updateFields.integrationId,
        req.user._id,
      );
      if (!ownsIntegrations) {
        return res
          .status(403)
          .json({ message: "Invalid integration selected" });
      }
      const oldStatusById = new Map();
      for (let i = 0; i < post.integrationId.length; ++i) {
        oldStatusById.set(post.integrationId[i].toString(), post.posted[i]);
      }

      const newPosted = [];
      for (let i = 0; i < updateFields.integrationId.length; ++i) {
        const idStr = updateFields.integrationId[i].toString();
        if (oldStatusById.has(idStr) && oldStatusById.get(idStr) !== undefined) {
          newPosted.push(oldStatusById.get(idStr));
        } else {
          newPosted.push(0);
        }
      }

      post.integrationId = updateFields.integrationId;
      post.posted = newPosted;
      post.markModified("posted");
    }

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

    if (updateFields.title !== undefined) {
      post.title = updateFields.title;
    }

    if (updateFields.prompt !== undefined) {
      post.prompt = updateFields.prompt;
    }

    if (updateFields.textContent !== undefined) {
      post.textContent = updateFields.textContent;
    }

    if (updateFields.scheduleTime !== undefined) {
      post.scheduleTime = updateFields.scheduleTime;
    }

    if (updateFields.image !== undefined) {
      post.image = updateFields.image;
    }

    if (updateFields.video !== undefined) {
      post.video = updateFields.video;
    }

    // Reschedule BullMQ job if needed
    if (scheduleChanged) {
      if (post.jobId) {
        const oldJob = await publishQueue.getJob(post.jobId);
        if (oldJob) {
          await oldJob.remove();
        }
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
        { delay },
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
    res.status(500).json({
      message: "Server Error",
    });
  } finally {
    if (lockToken) {
      await releasePostLock(postId, lockToken);
    }
  }
}
async function handlePostDelete(req, res) {
  const { postId } = req.body;

  if (!postId) {
    return res.status(400).json({ message: "Post ID is required" });
  }

  let lockToken = null;
  try {
    lockToken = await acquirePostLock(postId);
    if (!lockToken) {
      return res.status(409).json({
        message:
          "Post is currently being modified or published. Please try again.",
      });
    }

    const post = await Post.findOneAndDelete({
      _id: postId,
      userId: req.user._id,
      status: { $ne: "processing" },
    });
    if (!post) {
      const existingPost = await Post.findOne({
        _id: postId,
        userId: req.user._id,
      });
      if (existingPost) {
        return res.status(409).json({
          message: "Cannot delete a post while it is being published",
        });
      }
      return res.status(404).json({ message: "Post not found" });
    }
    // yeh delete karat hai scheduled BullMQ job
    if (post.jobId) {
      const job = await publishQueue.getJob(post.jobId);
      if (job) {
        await job.remove();
      }
    }
    // yeh delete karat hai images from Cloudinary
    for (const image of post.image) {
      if (image.publicId) {
        await cloudinary.uploader.destroy(image.publicId);
      }
    }
    // yeh delete karat hai videos from Cloudinary
    for (const video of post.video) {
      if (video.publicId) {
        await cloudinary.uploader.destroy(video.publicId, {
          resource_type: "video",
        });
      }
    }
    // yeh delete karata hai post from MongoDB
    return res.status(200).json({
      message: "Successfully Deleted",
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Server Error",
    });
  } finally {
    if (lockToken) {
      await releasePostLock(postId, lockToken);
    }
  }
}
// Create New Post
router.post("/", protect, handlePost);
// Used to get the posts in descending order at which they were created.
router.get("/", protect, handlePostRetrieval);
// Gets the platforms where the post was posted.
router.get("/:postId", protect, handlePlatformRetrieval);
// Updates post fields
router.put("/", protect, handlePostUpdate);
// Delets posts which are scheduled but not uploaded on platforms.
router.delete("/", protect, handlePostDelete);

export default router;
