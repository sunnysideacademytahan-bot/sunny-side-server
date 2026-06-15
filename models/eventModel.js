const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      default: "",
    },
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
      required: true,
    },
    startTime: {
      type: String,
      default: "",
    },
    endTime: {
      type: String,
      default: "",
    },
    allDay: {
      type: Boolean,
      default: false,
    },
    color: {
      type: String,
      default: "#1976d2",
    },
    eventType: {
      type: String,
      enum: ["academic", "holiday", "exam", "meeting", "other"],
      default: "other",
    },
    location: {
      type: String,
      default: "",
    },
    createdBy: {
      type: String,
      default: "admin",
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Event", eventSchema);
