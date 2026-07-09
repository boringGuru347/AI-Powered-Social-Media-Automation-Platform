import dotenv from "dotenv";
dotenv.config();

import app from "./app.js";
import connectDB from "./config/db.js";
import "./config/redis.js";
import publishQueue from "./queues/publishQueue.js";
import "./workers/publishWorker.js";


connectDB();
app.listen(process.env.PORT, () => {
  console.log(`Server is running on http://localhost:${process.env.PORT}`);
});
