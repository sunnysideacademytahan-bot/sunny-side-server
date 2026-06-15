const mongoose = require("mongoose");

const feeSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "student",
      required: true,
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
    month: {
      type: String,
      required: true,
      enum: [
        "January",
        "February",
        "March",
        "April",
        "May",
        "June",
        "July",
        "August",
        "September",
        "October",
        "November",
        "December",
      ],
    },
    year: {
      type: Number,
      required: true,
    },
    value: {
      type: Number,
      required: true,
    },
    remain: {
      type: Number,
      default: 0,
    },
    date: {
      type: String,
      default: "",
    },
    status: {
      type: String,
      enum: ["Paid", "Partial", "Unpaid", "Discount", "Free"],
      default: "Unpaid",
    },
    paidBy: {
      type: String,
      enum: ["Cash", "KPay", "WavePay", "Bank Transfer"],
      default: "Cash",
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Fee", feeSchema);
