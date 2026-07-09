import { Worker } from "bullmq";
import connection from "../config/redis.js";
import Post from "../models/Post.js";
import Integration from "../models/Integration.js";
import { publish } from "../services/publishService.js";

const publishWorker = new Worker(
  "publish-posts",
  async (job) => {
    const { postId } = job.data;

    console.log(`Processing post ${postId}`);

    // Fetch the post
    const post = await Post.findById(postId);

    if (!post) {
      throw new Error("Post not found");
    }

    // Fetch the integration
    const integration = await Integration.findById(post.integrationId);

    if (!integration) {
      throw new Error("Integration not found");
    }

    // Mark as processing
    post.status = "processing";
    await post.save();

    // Publish
    await publish(post, integration);

    // Mark as published
    post.status = "published";
    post.publishedAt = new Date();
    await post.save();
  },
  {
    connection,
  }
);

publishWorker.on("completed", (job) => {
  console.log(`Job ${job.id} completed`);
});

publishWorker.on("failed", async (job, err) => {
  console.error(`Job ${job?.id} failed`);
  console.error(err);

  if (job?.data?.postId) {
    await Post.findByIdAndUpdate(job.data.postId, {
      status: "failed",
    });
  }
});

export default publishWorker;