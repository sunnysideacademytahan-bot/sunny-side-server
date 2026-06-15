const mongoose = require("mongoose");

const gradeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
    },
    academic: {
      type: String,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("grade", gradeSchema);
