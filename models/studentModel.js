const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema(
  {
    studentId: {
      type: Number,
      unique: true,
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    password: {
      type: String,
      required: true,
    },
    dob: {
      type: String,
      required: true,
    },
    gender: {
      type: String,
    },
    fatherName: {
      type: String,
    },
    motherName: {
      type: String,
    },
    contactOne: {
      type: String,
    },
    contactTwo: {
      type: String,
    },
    address: {
      type: String,
    },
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
      enum: ["Active", "Inactive", "Transferred", "Graduated"],
      default: "Active",
    },
    transferDate: {
      type: String,
      default: "",
    },
    transferReason: {
      type: String,
      default: "",
    },
    transferredToSchool: {
      type: String,
      default: "",
    },
    academicHistory: [
      {
        academicYear: {
          type: String,
          required: true,
        },
        grade: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "grade",
          required: true,
        },
        status: {
          type: String,
          enum: ["completed", "current", "dropped"],
          default: "completed",
        },
        promotedTo: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "grade",
        },
      },
    ],
  },
  { timestamps: true },
);

module.exports = mongoose.model("student", studentSchema);
