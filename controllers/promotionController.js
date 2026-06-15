const studentModel = require("../models/studentModel");
const academicModel = require("../models/academicModel");
const gradeModel = require("../models/gradeModel");

// Get students eligible for promotion
exports.getStudentsForPromotion = async (req, res) => {
  try {
    const { fromGradeId, academicYearId } = req.params;

    // Get all students in this grade for the academic year
    const academic = await academicModel.findById(academicYearId);
    if (!academic) {
      return res.status(404).json({
        success: false,
        message: "Academic year not found",
      });
    }

    const gradeData = academic.grades.find(
      (g) => g.grade.toString() === fromGradeId,
    );
    if (!gradeData) {
      return res.status(404).json({
        success: false,
        message: "Grade not found in this academic year",
      });
    }

    const students = await studentModel
      .find({
        _id: { $in: gradeData.students },
      })
      .populate("currentGrade", "name");

    res.json({
      success: true,
      data: students,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Error fetching students",
      error: error.message,
    });
  }
};

// Promote students to next grade
exports.promoteStudents = async (req, res) => {
  try {
    const { promotions } = req.body; // Array of { studentId, fromGradeId, toGradeId }
    const { newAcademicYearId } = req.body;

    const results = [];

    for (const promotion of promotions) {
      const student = await studentModel.findById(promotion.studentId);
      if (!student) continue;

      // Get current academic year
      const currentAcademic = await academicModel
        .findOne()
        .sort({ createdAt: -1 });

      // Add to academic history
      student.academicHistory.push({
        academicYear: currentAcademic.year,
        grade: promotion.fromGradeId,
        status: "completed",
        promotedTo: promotion.toGradeId,
      });

      // Update current grade
      student.currentGrade = promotion.toGradeId;

      await student.save();
      results.push({
        studentId: student.studentId,
        name: student.name,
        success: true,
      });
    }

    // Create new academic year with promoted students
    const newAcademic = await academicModel.findById(newAcademicYearId);
    if (newAcademic) {
      for (const promotion of promotions) {
        // Find the grade in new academic year
        const gradeData = newAcademic.grades.find(
          (g) => g.grade.toString() === promotion.toGradeId,
        );
        if (gradeData && !gradeData.students.includes(promotion.studentId)) {
          gradeData.students.push(promotion.studentId);
        }
      }
      await newAcademic.save();
    }

    res.json({
      success: true,
      message: `${results.length} students promoted successfully`,
      data: results,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Error promoting students",
      error: error.message,
    });
  }
};

// Get promotion timeline
exports.getPromotionTimeline = async (req, res) => {
  try {
    const grades = await gradeModel.find({}).sort({ order: 1 });

    // Define grade order
    const gradeOrder = [
      "Nursery",
      "Pre-KG",
      "KG",
      "Grade 1",
      "Grade 2",
      "Grade 3",
      "Grade 4",
      "Grade 5",
      "Grade 6",
      "Grade 7",
      "Grade 8",
      "Grade 9",
      "Grade 10",
      "Grade 11",
      "Grade 12",
    ];

    const timeline = grades.map((grade) => ({
      grade: grade.name,
      gradeId: grade._id,
      order: gradeOrder.indexOf(grade.name),
      nextGrade: gradeOrder[gradeOrder.indexOf(grade.name) + 1] || null,
    }));

    res.json({
      success: true,
      data: timeline,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Error fetching promotion timeline",
      error: error.message,
    });
  }
};
