const admissionFeeModel = require("../models/admissionFeeModel");
const studentModel = require("../models/studentModel");
const academicModel = require("../models/academicModel");
const gradeModel = require("../models/gradeModel");

// Get students by academic year and grade
exports.getStudentsByAcademicAndGrade = async (req, res) => {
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

    const students = await studentModel
      .find({
        _id: { $in: gradeData.students },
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

// Get or create admission fee record for a student
exports.getStudentAdmissionFee = async (req, res) => {
  try {
    const { studentId, academicId } = req.params;

    let admissionFee = await admissionFeeModel
      .findOne({
        studentId,
        academicId,
      })
      .populate("studentId", "name studentId fatherName motherName contactOne")
      .populate("academicId", "year")
      .populate("gradeId", "name");

    if (!admissionFee) {
      // Return empty structure if no record exists
      return res.status(200).json({
        success: true,
        data: null,
        message: "No admission fee record found",
      });
    }

    res.status(200).json({
      success: true,
      data: admissionFee,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Error fetching admission fee",
      error: error.message,
    });
  }
};

// Update or create admission fee for a student
exports.updateAdmissionFee = async (req, res) => {
  try {
    const { studentId } = req.params;
    const {
      academicId,
      gradeId,
      admissionFee,
      idCardFee,
      bookFee,
      uniformFee,
      uniformType,
      paymentMethod,
      remarks,
    } = req.body;

    // Calculate totals
    let totalAmount = 0;
    let totalPaid = 0;

    const items = {
      admissionFee: {
        amount: admissionFee?.amount || 0,
        paid: admissionFee?.paid || false,
        date: admissionFee?.paid ? new Date().toISOString().split("T")[0] : "",
      },
      idCardFee: {
        amount: idCardFee?.amount || 0,
        paid: idCardFee?.paid || false,
        date: idCardFee?.paid ? new Date().toISOString().split("T")[0] : "",
      },
      bookFee: {
        amount: bookFee?.amount || 0,
        paid: bookFee?.paid || false,
        date: bookFee?.paid ? new Date().toISOString().split("T")[0] : "",
      },
      uniformFee: {
        amount: uniformFee?.amount || 0,
        paid: uniformFee?.paid || false,
        date: uniformFee?.paid ? new Date().toISOString().split("T")[0] : "",
        uniformType: uniformType || "none",
      },
    };

    // Calculate totals
    totalAmount =
      (items.admissionFee.amount || 0) +
      (items.idCardFee.amount || 0) +
      (items.bookFee.amount || 0) +
      (items.uniformFee.amount || 0);

    totalPaid =
      (items.admissionFee.paid ? items.admissionFee.amount : 0) +
      (items.idCardFee.paid ? items.idCardFee.amount : 0) +
      (items.bookFee.paid ? items.bookFee.amount : 0) +
      (items.uniformFee.paid ? items.uniformFee.amount : 0);

    const remainingAmount = totalAmount - totalPaid;

    let status = "Unpaid";
    if (totalPaid === 0) status = "Unpaid";
    else if (totalPaid >= totalAmount) status = "Paid";
    else status = "Partial";

    // Find existing record
    let admissionRecord = await admissionFeeModel.findOne({
      studentId,
      academicId,
    });

    if (admissionRecord) {
      // Update existing record
      admissionRecord.gradeId = gradeId;
      admissionRecord.items = items;
      admissionRecord.totalAmount = totalAmount;
      admissionRecord.totalPaid = totalPaid;
      admissionRecord.remainingAmount = remainingAmount;
      admissionRecord.status = status;
      admissionRecord.paymentMethod =
        paymentMethod || admissionRecord.paymentMethod;
      admissionRecord.remarks = remarks || admissionRecord.remarks;
      admissionRecord.updatedBy = "admin";

      await admissionRecord.save();

      res.status(200).json({
        success: true,
        message: "Admission fee updated successfully",
        data: admissionRecord,
      });
    } else {
      // Create new record
      const newAdmissionRecord = new admissionFeeModel({
        studentId,
        academicId,
        gradeId,
        items,
        totalAmount,
        totalPaid,
        remainingAmount,
        status,
        paymentMethod: paymentMethod || "Cash",
        remarks: remarks || "",
        updatedBy: "admin",
      });

      await newAdmissionRecord.save();

      res.status(201).json({
        success: true,
        message: "Admission fee created successfully",
        data: newAdmissionRecord,
      });
    }
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Error updating admission fee",
      error: error.message,
    });
  }
};

// Get all admission fees by academic and grade
exports.getAdmissionFeesByAcademicAndGrade = async (req, res) => {
  try {
    const { academicId, gradeId } = req.params;

    const fees = await admissionFeeModel
      .find({
        academicId: academicId,
        gradeId: gradeId,
      })
      .populate("studentId", "name studentId fatherName motherName contactOne")
      .populate("academicId", "year")
      .populate("gradeId", "name")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: fees,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Error fetching admission fees",
      error: error.message,
    });
  }
};

// Get admission fee summary report
exports.getAdmissionSummaryReport = async (req, res) => {
  try {
    const { academicId, gradeId } = req.query;

    let query = {};
    if (academicId && academicId !== "undefined" && academicId !== "") {
      query.academicId = academicId;
    }
    if (gradeId && gradeId !== "undefined" && gradeId !== "") {
      query.gradeId = gradeId;
    }

    const fees = await admissionFeeModel
      .find(query)
      .populate("studentId", "name studentId")
      .populate("gradeId", "name");

    const summary = {
      totalStudents: fees.length,
      totalAmount: 0,
      totalPaid: 0,
      totalRemaining: 0,
      byStatus: {
        Paid: 0,
        Partial: 0,
        Unpaid: 0,
      },
      byItem: {
        admissionFee: { total: 0, collected: 0, students: 0 },
        idCardFee: { total: 0, collected: 0, students: 0 },
        bookFee: { total: 0, collected: 0, students: 0 },
        uniformFee: {
          total: 0,
          collected: 0,
          students: 0,
          summer: 0,
          winter: 0,
          both: 0,
        },
      },
    };

    fees.forEach((fee) => {
      summary.totalAmount += fee.totalAmount;
      summary.totalPaid += fee.totalPaid;
      summary.totalRemaining += fee.remainingAmount;
      summary.byStatus[fee.status]++;

      // Admission Fee
      if (fee.items.admissionFee.amount > 0) {
        summary.byItem.admissionFee.total += fee.items.admissionFee.amount;
        if (fee.items.admissionFee.paid) {
          summary.byItem.admissionFee.collected +=
            fee.items.admissionFee.amount;
          summary.byItem.admissionFee.students++;
        }
      }

      // ID Card Fee
      if (fee.items.idCardFee.amount > 0) {
        summary.byItem.idCardFee.total += fee.items.idCardFee.amount;
        if (fee.items.idCardFee.paid) {
          summary.byItem.idCardFee.collected += fee.items.idCardFee.amount;
          summary.byItem.idCardFee.students++;
        }
      }

      // Book Fee
      if (fee.items.bookFee.amount > 0) {
        summary.byItem.bookFee.total += fee.items.bookFee.amount;
        if (fee.items.bookFee.paid) {
          summary.byItem.bookFee.collected += fee.items.bookFee.amount;
          summary.byItem.bookFee.students++;
        }
      }

      // Uniform Fee
      if (fee.items.uniformFee.amount > 0) {
        summary.byItem.uniformFee.total += fee.items.uniformFee.amount;
        if (fee.items.uniformFee.paid) {
          summary.byItem.uniformFee.collected += fee.items.uniformFee.amount;
          summary.byItem.uniformFee.students++;
        }

        // Track uniform types
        const uniformType = fee.items.uniformFee.uniformType;
        if (uniformType === "summer") summary.byItem.uniformFee.summer++;
        else if (uniformType === "winter") summary.byItem.uniformFee.winter++;
        else if (uniformType === "both") summary.byItem.uniformFee.both++;
      }
    });

    res.status(200).json({
      success: true,
      data: summary,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Error generating summary report",
      error: error.message,
    });
  }
};

// Delete admission fee record
exports.deleteAdmissionFee = async (req, res) => {
  try {
    const { id } = req.params;

    const deleted = await admissionFeeModel.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Admission fee record not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Admission fee record deleted successfully",
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Error deleting admission fee record",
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
