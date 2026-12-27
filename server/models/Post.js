import mongoose from "mongoose";

const postSchema = new mongoose.Schema(
  {
    integrationId: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Integration",
        },
      ],
      required: true,
      default: [],
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    jobId: {
      type: String,
      default: null,
    },
    posted: {
      type: Array,
      default: [],
    },
    prompt: {
      type: String,
      default: "",
    },
    title: {
      type: String,
    },
    textContent: {
      type: String,
    },
    image: [
      {
        url: String,
        publicId: String,
      },
    ],
    video: [
      {
        url: String,
        publicId: String,
      },
    ],
    status: {
      type: String,
      enum: ["draft", "scheduled", "processing", "published", "failed", "partial"],
      default: "draft"
    },
    scheduleTime: {
      type: Date,
      required: true,
    },
    publishedAt: {
      type: Date,
    },
    publishedPostUrl: {
      type: String,
      default: "",
    },
    idempotencyKey: {
      type: String,
    }
  },

  { timestamps: true }
);

postSchema.index(
  { userId: 1, idempotencyKey: 1 },
  { unique: true, sparse: true }
);
const Post = mongoose.model("Post", postSchema);

export default Post;
