import { Worker, UnrecoverableError } from "bullmq";
import connection from "../config/redis.js";
import Post from "../models/Post.js";
import { publish } from "../services/publishService.js";
import { acquirePostLock, releasePostLock } from "../utils/postLock.js";

async function publishPost(job) {
  const { postId } = job.data;

  const lockToken = await acquirePostLock(postId, 60000);
  if (!lockToken) {
    throw new Error("Post is currently locked, retrying later");
  }

  try {
    const post = await Post.findById(postId);
    if (!post) throw new UnrecoverableError("Post not found");
    if (post.status == "published") {
      return { status: "published" };
    }
    if (post.integrationId.length === 0) {
      post.status = 'failed';
      await post.save();
      throw new UnrecoverableError("No Integration to post to");
    }
    post.status = "processing";
    await post.save();

    // Can apply fault checking if server crashes mid status updating.
    const result = await publish(post, post.integrationId);
    let count0 = 0;
    let count1 = 0;
    for (let i = 0; i < result.length; ++i) {
      if (result[i] == 0) count0++;
      else if (result[i] == 1) count1++;
    }
    if (count0 == result.length) {
      post.status = "failed";
      await post.save();
      throw new Error("Post could not be published over all platforms");
    } else if (count1 == result.length) {
      post.status = "published";
      post.publishedAt = new Date();
    } else {
      post.status = "partial";
      await post.save();
      if (count0 > 0) {
        throw new Error("Post could not be published over some platforms");
      }
      return { status: post.status };
    }
    await post.save();
    return { status: post.status };
  } finally {
    await releasePostLock(postId, lockToken);
  }
}

const publishWorker = new Worker("publish-posts", publishPost, {
  connection,
  concurrency: 5,
});

publishWorker.on("completed", (job) => {
  console.log(`Job ${job.id} completed`);
});

publishWorker.on("failed", async (job, err) => {
  console.log(err, "publishWorker.js");
  console.error(`Job ${job?.id} failed`);
});

export default publishWorker;