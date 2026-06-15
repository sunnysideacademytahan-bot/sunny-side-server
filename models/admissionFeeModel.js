const mongoose = require("mongoose");

const admissionFeeSchema = new mongoose.Schema(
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
    // Admission items
    items: {
      admissionFee: {
        amount: { type: Number, default: 0 },
        paid: { type: Boolean, default: false },
        date: { type: String, default: "" },
      },
      idCardFee: {
        amount: { type: Number, default: 0 },
        paid: { type: Boolean, default: false },
        date: { type: String, default: "" },
      },
      bookFee: {
        amount: { type: Number, default: 0 },
        paid: { type: Boolean, default: false },
        date: { type: String, default: "" },
      },
      uniformFee: {
        amount: { type: Number, default: 0 },
        paid: { type: Boolean, default: false },
        date: { type: String, default: "" },
        uniformType: {
          type: String,
          enum: ["summer", "winter", "both", "none"],
          default: "none",
        },
      },
    },
    totalAmount: {
      type: Number,
      default: 0,
    },
    totalPaid: {
      type: Number,
      default: 0,
    },
    remainingAmount: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ["Paid", "Partial", "Unpaid"],
      default: "Unpaid",
    },
    paymentMethod: {
      type: String,
      enum: ["Cash", "KPay", "WavePay", "Bank Transfer"],
      default: "Cash",
    },
    remarks: {
      type: String,
      default: "",
    },
    updatedBy: {
      type: String,
      default: "admin",
    },
  },
  { timestamps: true },
);

// Compound index to ensure one record per student per academic year
admissionFeeSchema.index({ studentId: 1, academicId: 1 }, { unique: true });

module.exports = mongoose.model("AdmissionFee", admissionFeeSchema);
