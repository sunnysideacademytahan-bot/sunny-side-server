const feeModel = require("../models/feeModel");
const studentModel = require("../models/studentModel");
const academicModel = require("../models/academicModel");
const gradeModel = require("../models/gradeModel");

// Get students by academic year and grade
exports.getStudentsByAcademic = async (req, res) => {
  try {
    const { academicId, gradeId } = req.params;

    const academic = await academicModel.findById(academicId);

    if (!academic) {
      return res.status(404).json({
        success: false,
        message: "Academic year not found",
      });
    }

    // Find the grade in the academic
    const gradeData = academic.grades.find(
      (g) => g.grade.toString() === gradeId,
    );

    if (!gradeData || !gradeData.students) {
      return res.status(200).json({
        success: true,
        data: [],
        message: "No students found in this grade",
      });
    }

    // Get full student details
    const students = await studentModel.find({
      _id: { $in: gradeData.students },
    });

    res.status(200).json({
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

// Get fee structure
exports.getFeeStructure = async (req, res) => {
  try {
    // You can make this dynamic from database or keep as is
    const feeStructure = [
      { amount: 40000, name: "Monthly Fee" },
      { amount: 50000, name: "Monthly Fee" },
    ];

    res.status(200).json({
      success: true,
      data: feeStructure,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching fee structure",
    });
  }
};

// Update student fee (Save or Update)
exports.updateStudentFee = async (req, res) => {
  try {
    const { id } = req.params; // student id
    const { academicId, gradeId, fee } = req.body;

    // Check if fee record already exists
    let existingFee = await feeModel.findOne({
      studentId: id,
      academicId: academicId,
      gradeId: gradeId,
      month: fee.month,
      year: new Date().getFullYear(),
    });

    if (existingFee) {
      // Update existing fee
      existingFee.value = fee.value;
      existingFee.remain = fee.remain;
      existingFee.date = fee.date;
      existingFee.status = fee.status;
      existingFee.paidBy = fee.paidBy;
      await existingFee.save();

      res.status(200).json({
        success: true,
        message: "Fee updated successfully",
        fee: existingFee,
      });
    } else {
      // Create new fee record
      const newFee = new feeModel({
        studentId: id,
        academicId: academicId,
        gradeId: gradeId,
        month: fee.month,
        year: new Date().getFullYear(),
        value: fee.value,
        remain: fee.remain,
        date: fee.date,
        status: fee.status,
        paidBy: fee.paidBy,
      });

      await newFee.save();

      res.status(201).json({
        success: true,
        message: "Fee added successfully",
        fee: newFee,
      });
    }
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Error updating student fee",
      error: error.message,
    });
  }
};

// Delete student fee
exports.deleteStudentFee = async (req, res) => {
  try {
    const { id } = req.params; // student id
    const { academicId, month } = req.body;

    const result = await feeModel.findOneAndDelete({
      studentId: id,
      academicId: academicId,
      month: month,
    });

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Fee record not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Fee deleted successfully",
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Error deleting student fee",
      error: error.message,
    });
  }
};

// Get fees by student
exports.getFeesByStudent = async (req, res) => {
  try {
    const { studentId } = req.params;

    const fees = await feeModel
      .find({ studentId: studentId })
      .populate("academicId", "year")
      .populate("gradeId", "name")
      .sort({ year: -1, month: -1 });

    res.status(200).json({
      success: true,
      data: fees,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Error fetching fees",
      error: error.message,
    });
  }
};

// Get fees by academic and grade
exports.getFeesByAcademicAndGrade = async (req, res) => {
  try {
    const { academicId, gradeId } = req.params;

    const fees = await feeModel
      .find({
        academicId: academicId,
        gradeId: gradeId,
      })
      .populate("studentId", "name fatherName contactOne studentId");

    res.status(200).json({
      success: true,
      data: fees,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Error fetching fees",
      error: error.message,
    });
  }
};

// Get fee summary for a student
exports.getStudentFeeSummary = async (req, res) => {
  try {
    const { studentId } = req.params;

    const fees = await feeModel.find({ studentId: studentId });

    const summary = {
      totalAmount: 0,
      totalPaid: 0,
      totalRemain: 0,
      byMonth: {},
      byStatus: {
        Paid: 0,
        Partial: 0,
        Unpaid: 0,
        Discount: 0,
        Free: 0,
      },
    };

    fees.forEach((fee) => {
      summary.totalAmount += fee.value;
      summary.totalPaid += fee.value - fee.remain;
      summary.totalRemain += fee.remain;
      summary.byStatus[fee.status]++;

      if (!summary.byMonth[fee.month]) {
        summary.byMonth[fee.month] = {
          amount: 0,
          paid: 0,
          remain: 0,
        };
      }
      summary.byMonth[fee.month].amount += fee.value;
      summary.byMonth[fee.month].paid += fee.value - fee.remain;
      summary.byMonth[fee.month].remain += fee.remain;
    });

    res.status(200).json({
      success: true,
      data: summary,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Error fetching fee summary",
      error: error.message,
    });
  }
};

// Get daily report
exports.getDailyReport = async (req, res) => {
  try {
    const { date, academicId, gradeId } = req.query;

    // Build query
    let query = {
      date: date,
    };

    if (academicId && academicId !== "undefined" && academicId !== "") {
      query.academicId = academicId;
    }

    if (gradeId && gradeId !== "undefined" && gradeId !== "") {
      query.gradeId = gradeId;
    }

    console.log("Report query:", query);

    // Fetch fees with populated data
    const fees = await feeModel
      .find(query)
      .populate("studentId", "name studentId fatherName contactOne")
      .populate("academicId", "year")
      .populate("gradeId", "name");

    // Format the report data
    const reportData = fees.map((fee) => ({
      studentId: fee.studentId._id,
      studentIdCode: fee.studentId.studentId,
      studentName: fee.studentId.name,
      fatherName: fee.studentId.fatherName,
      contact: fee.studentId.contactOne,
      gradeId: fee.gradeId._id,
      gradeName: fee.gradeId.name,
      academicId: fee.academicId._id,
      academicYear: fee.academicId.year,
      month: fee.month,
      amount: fee.value,
      remain: fee.remain,
      status: fee.status,
      paidBy: fee.paidBy,
      date: fee.date,
    }));

    res.status(200).json({
      success: true,
      data: reportData,
      count: reportData.length,
    });
  } catch (error) {
    console.error("Error generating daily report:", error);
    res.status(500).json({
      success: false,
      message: "Error generating report",
      error: error.message,
    });
  }
};

// Get monthly report
exports.getMonthlyReport = async (req, res) => {
  try {
    const { month, year, academicId, gradeId } = req.query;

    let query = {
      month: month,
      year: parseInt(year),
    };

    if (academicId && academicId !== "undefined" && academicId !== "") {
      query.academicId = academicId;
    }

    if (gradeId && gradeId !== "undefined" && gradeId !== "") {
      query.gradeId = gradeId;
    }

    const fees = await feeModel
      .find(query)
      .populate("studentId", "name studentId fatherName")
      .populate("academicId", "year")
      .populate("gradeId", "name");

    const reportData = fees.map((fee) => ({
      studentId: fee.studentId._id,
      studentIdCode: fee.studentId.studentId,
      studentName: fee.studentId.name,
      fatherName: fee.studentId.fatherName,
      gradeName: fee.gradeId.name,
      academicYear: fee.academicId.year,
      amount: fee.value,
      remain: fee.remain,
      status: fee.status,
      paidBy: fee.paidBy,
      date: fee.date,
    }));

    res.status(200).json({
      success: true,
      data: reportData,
      count: reportData.length,
    });
  } catch (error) {
    console.error("Error generating monthly report:", error);
    res.status(500).json({
      success: false,
      message: "Error generating report",
      error: error.message,
    });
  }
};

// Get summary report
exports.getSummaryReport = async (req, res) => {
  try {
    const { startDate, endDate, academicId } = req.query;

    let query = {};
    if (startDate && endDate) {
      query.date = {
        $gte: startDate,
        $lte: endDate,
      };
    }

    if (academicId && academicId !== "undefined" && academicId !== "") {
      query.academicId = academicId;
    }

    const fees = await feeModel.find(query);

    const summary = {
      totalCollected: fees.reduce((sum, fee) => sum + fee.value, 0),
      totalTransactions: fees.length,
      uniqueStudents: new Set(fees.map((fee) => fee.studentId.toString())).size,
      byPaymentMethod: {},
      byStatus: {},
      byMonth: {},
    };

    fees.forEach((fee) => {
      // By payment method
      if (!summary.byPaymentMethod[fee.paidBy]) {
        summary.byPaymentMethod[fee.paidBy] = 0;
      }
      summary.byPaymentMethod[fee.paidBy] += fee.value;

      // By status
      if (!summary.byStatus[fee.status]) {
        summary.byStatus[fee.status] = 0;
      }
      summary.byStatus[fee.status] += fee.value;

      // By month
      const key = `${fee.month} ${fee.year}`;
      if (!summary.byMonth[key]) {
        summary.byMonth[key] = 0;
      }
      summary.byMonth[key] += fee.value;
    });

    res.status(200).json({
      success: true,
      data: summary,
    });
  } catch (error) {
    console.error("Error generating summary report:", error);
    res.status(500).json({
      success: false,
      message: "Error generating report",
      error: error.message,
    });
  }
};

// Get only active students by academic and grade
exports.getActiveStudentsByAcademicAndGrade = async (req, res) => {
  try {
    const { academicId, gradeId } = req.params;

    const academic = await academicModel.findById(academicId);
    if (!academic) {
      return res.status(404).json({
        success: false,
        message: "Academic year not found",
      });
    }

    const gradeData = academic.grades.find(
      (g) => g.grade.toString() === gradeId,
    );
    if (!gradeData || !gradeData.students) {
      return res.status(200).json({
        success: true,
        data: [],
        message: "No students found in this grade",
      });
    }

    // Only get students with status "Active"
    const students = await studentModel
      .find({
        _id: { $in: gradeData.students },
        status: "Active",
      })
      .sort({ studentId: 1 });

    res.status(200).json({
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
