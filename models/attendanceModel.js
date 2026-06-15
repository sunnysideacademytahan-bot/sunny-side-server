const mongoose = require("mongoose");

const attendanceSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "student",
      required: true,
    },
    studentName: {
      type: String,
      required: true,
    },
    studentIdCode: {
      type: Number,
    },
    academicId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "academic",
      required: true,
    },
    gradeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "grade",
      required: true,
    },
    date: {
      type: String,
      required: true,
    },
    dayOfWeek: {
      type: String,
      enum: [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday",
      ],
      required: true,
    },
    status: {
      type: String,
      enum: ["present", "absent", "excused"],
      default: "absent",
    },
    excuseReason: {
      type: String,
      default: "",
    },
    excuseApprovedBy: {
      type: String,
      default: "",
    },
    markedBy: {
      type: String,
      default: "admin",
    },
    remarks: {
      type: String,
      default: "",
    },
  },
  { timestamps: true },
);

// Compound index to ensure one record per student per day
attendanceSchema.index(
  { studentId: 1, date: 1, academicId: 1 },
  { unique: true },
);

module.exports = mongoose.model("Attendance", attendanceSchema);
