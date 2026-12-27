import { Queue } from "bullmq";
import connection from "../config/redis.js";

const publishQueue = new Queue("publish-posts", {
  connection,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: "exponential",
      delay: 5000,
    },
    removeOnComplete: 100,
    removeOnFail: 500,
  },
});

export default publishQueue;