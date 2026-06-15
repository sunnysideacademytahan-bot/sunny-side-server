const mongoose = require("mongoose");

const teacherSchema = new mongoose.Schema(
  {
    teacherId: {
      type: String,
      unique: true,
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
    },
    contact: {
      type: String,
      required: true,
    },
    alternateContact: {
      type: String,
      default: "",
    },
    address: {
      type: String,
      default: "",
    },
    qualification: {
      type: String,
      default: "",
    },
    specialization: {
      type: String,
      default: "",
    },
    experience: {
      type: String,
      default: "",
    },
    joiningDate: {
      type: String,
      default: "",
    },
    gender: {
      type: String,
      enum: ["Male", "Female", "Other"],
      default: "Male",
    },
    // Assigned grades/subjects
    assignedGrades: [
      {
        gradeId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "grade",
        },
        subject: {
          type: String,
          default: "",
        },
      },
    ],
    // Profile photo
    photo: {
      url: {
        type: String,
        default: "",
      },
      publicId: {
        type: String,
        default: "",
      },
    },
    status: {
      type: String,
      enum: ["Active", "Inactive", "On Leave"],
      default: "Active",
    },
    salary: {
      type: Number,
      default: 0,
    },
    bankAccount: {
      type: String,
      default: "",
    },
    notes: {
      type: String,
      default: "",
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Teacher", teacherSchema);
