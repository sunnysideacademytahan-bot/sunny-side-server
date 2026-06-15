const academicModel = require("../models/academicModel");
const gradeModel = require("../models/gradeModel");

exports.createAcademic = async (req, res) => {
  try {
    const { year, grade, students } = req.body;

    // 1. find academic by year
    let academic = await academicModel.findOne({ year });

    // 2. if year does not exist → create new
    if (!academic) {
      academic = new academicModel({
        year,
        grades: [
          {
            grade,
            students,
          },
        ],
      });

      await academic.save();

      return res.status(201).json({
        success: true,
        message: "Academic created",
        data: academic,
      });
    }

    // 3. if year exists → check grade
    const gradeIndex = academic.grades.findIndex(
      (g) => g.grade.toString() === grade,
    );

    if (gradeIndex === -1) {
      // grade does not exist → add new grade
      academic.grades.push({
        grade,
        students,
      });
    } else {
      // grade exists → merge students (no duplicates)

      const existingStudents = academic.grades[gradeIndex].students.map((s) =>
        s.toString(),
      );

      const newStudents = students.filter((s) => !existingStudents.includes(s));

      academic.grades[gradeIndex].students.push(...newStudents);
    }

    await academic.save();

    return res.status(200).json({
      success: true,
      message: "Academic updated",
      data: academic,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

exports.getAllAcademic = async (req, res) => {
  try {
    const academics = await academicModel.find({});

    const grades = await gradeModel.find({});

    const updatedAcademics = academics.map((academic) => {
      const updatedGrades = academic.grades.map((g) => {
        const foundGrade = grades.find(
          (grade) => grade._id.toString() === g.grade.toString(),
        );

        return {
          ...g._doc,
          grade: foundGrade
            ? {
                _id: foundGrade._id,
                name: foundGrade.name,
              }
            : null,
        };
      });

      return {
        ...academic._doc,
        grades: updatedGrades,
      };
    });

    res.json(updatedAcademics);
  } catch (error) {
    console.log(error);
  }
};

exports.getSingleAcademic = async (req, res) => {
  try {
    const academic = await academicModel.findById(req.params.id);

    const grades = await gradeModel.find({});

    const updatedGrades = academic.grades.map((g) => {
      const foundGrade = grades.find(
        (grade) => grade._id.toString() === g.grade.toString(),
      );

      return {
        ...g._doc,
        grade: foundGrade
          ? {
              _id: foundGrade._id,
              name: foundGrade.name,
            }
          : null,
      };
    });

    const updatedAcademic = {
      ...academic._doc,
      grades: updatedGrades,
    };

    res.json(updatedAcademic);
  } catch (error) {
    console.log(error);
  }
};

exports.removeStudentsFromGrade = async (req, res) => {
  try {
    const { academicId, gradeId, students } = req.body;

    const academic = await academicModel.findById(academicId);

    if (!academic) {
      return res.status(404).json({
        success: false,
        message: "Academic year not found",
      });
    }

    const gradeIndex = academic.grades.findIndex(
      (g) => g.grade.toString() === gradeId,
    );

    if (gradeIndex === -1) {
      return res.status(404).json({
        success: false,
        message: "Grade not found in this academic year",
      });
    }

    academic.grades[gradeIndex].students = academic.grades[
      gradeIndex
    ].students.filter((studentId) => !students.includes(studentId.toString()));

    await academic.save();

    return res.status(200).json({
      success: true,
      message: "Students removed successfully",
      data: academic,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};
