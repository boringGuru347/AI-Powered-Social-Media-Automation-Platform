import mongoose from "mongoose";

const integrationSchema = new mongoose.Schema({
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    platform: {
      type: String,
      enum: ['discord', 'telegram'],
      required: true,
    },
    name: {
        type: String,
        required: true
    },
    credentials:{
        type: mongoose.Schema.Types.Mixed,
        required: true
    }
},{timestamps: true});

const Integration = mongoose.model("Integration", integrationSchema);

export default Integration;