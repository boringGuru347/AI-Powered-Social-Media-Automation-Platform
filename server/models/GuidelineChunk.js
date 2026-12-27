import mongoose from "mongoose";

const guidelineChunkSchema = new mongoose.Schema(
  {
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    documentId: {
      type: String,
      required: true
    },
    documentName: {
      type: String,
      required: true
    },
    chunkIndex: {
      type: Number,
      required: true
    },
    content: {
      type: String,
      required: true
    },
    embedding: {
      type: [Number],
      required: true
    }
  },
  { timestamps: true }
);

guidelineChunkSchema.index({ companyId: 1, documentId: 1 });

const GuidelineChunk = mongoose.model("GuidelineChunk", guidelineChunkSchema);

export default GuidelineChunk;
