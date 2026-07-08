import mongoose from "mongoose";

const postSchema = new mongoose.Schema(
  {
    integrationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Integration',
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    platform: {
      type: String,
      enum: ['discord', 'telegram'],
      required: true,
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
      required: true,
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
      enum: ["draft", "scheduled", "published", "failed"],
      default: "draft",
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
  },
  { timestamps: true },
);

const Post = mongoose.model("Post", postSchema);

export default Post;
