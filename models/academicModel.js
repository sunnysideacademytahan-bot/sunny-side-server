const mongoose = require("mongoose");

const academicSchema = new mongoose.Schema({
  year: {
    type: String,
    required: true,
  },

  grades: [
    {
      grade: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "grade",
        required: true,
      },

      students: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "student",
        },
      ],
    },
  ],
});

module.exports = mongoose.model("academic", academicSchema);
