import { Queue } from "bullmq";
import connection from "../config/redis.js";

const publishQueue = new Queue("publish-posts", {
    connection,
});

export default publishQueue;