const mongoose = require("mongoose");

const videoSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      default: "",
    },
    youtubeUrl: {
      type: String,
      required: true,
    },
    thumbnail: {
      type: String,
      default: "",
    },
    category: {
      type: String,
      enum: ["academic", "tutorial", "event", "announcement", "other"],
      default: "other",
    },
    tags: [
      {
        type: String,
      },
    ],
    postedBy: {
      type: String,
      default: "admin",
    },
    views: {
      type: Number,
      default: 0,
    },
    likes: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ["published", "draft", "archived"],
      default: "published",
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Video", videoSchema);
