const gradeModel = require("../models/gradeModel");

exports.createGrade = async (req, res) => {
  try {
    const { name, academic } = req.body;
    const newGrade = await gradeModel({ name, academic });
    await newGrade.save();
    res.json({ message: "Grade is created" });
  } catch (error) {
    console.log(error);
  }
};

exports.getAllGrades = async (req, res) => {
  try {
    const grades = await gradeModel.find({}).sort({ createdAt: -1 });
    res.json(grades);
  } catch (error) {
    console.log(error);
  }
};

exports.updateGrade = async (req, res) => {
  try {
    const { name, academic } = req.body;
    const grade = await gradeModel.findById({ _id: req.params.id });
    grade.name = name;
    grade.academic = academic;
    await grade.save();
    res.json({ message: "Grade is updated" });
  } catch (error) {
    console.log(error);
  }
};
