const studentModel = require("../models/studentModel");
const jwt = require("jsonwebtoken");
const feeModel = require("../models/feeModel");
const attendanceModel = require("../models/attendanceModel");
const academicModel = require("../models/academicModel");
const videoModel = require("../models/videoModel");
const gradeModel = require("../models/gradeModel");

// Parent/Student Login - using student ID and regular password (plain text)
exports.parentLogin = async (req, res) => {
  try {
    const { studentId, password } = req.body;

    console.log("Login attempt - Student ID:", studentId);
    console.log("Login attempt - Password:", password);

    // Find student by studentId (convert to number)
    const student = await studentModel.findOne({
      studentId: parseInt(studentId),
    });

    console.log("Found student:", student ? student.name : "Not found");

    if (!student) {
      return res.status(401).json({
        success: false,
        message: "Invalid Student ID or Password",
      });
    }

    console.log("Stored password in DB:", student.password);

    // Compare plain text passwords directly (NO bcrypt)
    const isValidPassword = password === student.password;

    console.log("Password match:", isValidPassword);

    if (!isValidPassword) {
      return res.status(401).json({
        success: false,
        message: "Invalid Student ID or Password",
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      {
        id: student._id,
        studentId: student.studentId,
        name: student.name,
        role: "parent",
      },
      process.env.JWT_SECRET || "your_secret_key",
      { expiresIn: "30d" },
    );

    res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: student._id,
        studentId: student.studentId,
        name: student.name,
        fatherName: student.fatherName,
        motherName: student.motherName,
      },
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Error during login",
      error: error.message,
    });
  }
};

// Get student dashboard data
exports.getStudentDashboard = async (req, res) => {
  try {
    const studentId = req.user.id;

    const student = await studentModel.findById(studentId);
    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    // Get current academic year
    const currentAcademic = await academicModel
      .findOne()
      .sort({ createdAt: -1 });

    // Get current grade
    let currentGrade = null;
    if (currentAcademic) {
      for (const gradeData of currentAcademic.grades) {
        if (gradeData.students.includes(student._id)) {
          const grade = await gradeModel.findById(gradeData.grade);
          currentGrade = grade?.name;
          break;
        }
      }
    }

    // Get fee summary
    const fees = await feeModel.find({ studentId: student._id });

    const feeSummary = {
      totalAmount: 0,
      totalPaid: 0,
      totalRemaining: 0,
      paidCount: 0,
      unpaidCount: 0,
      lastPayment: null,
    };

    fees.forEach((fee) => {
      const paid = fee.value - fee.remain;
      feeSummary.totalAmount += fee.value;
      feeSummary.totalPaid += paid;
      feeSummary.totalRemaining += fee.remain;
      if (fee.status === "Paid") feeSummary.paidCount++;
      else feeSummary.unpaidCount++;
    });

    // Get last payment
    const lastPayment = fees
      .filter((f) => f.date)
      .sort((a, b) => new Date(b.date) - new Date(a.date))[0];

    if (lastPayment) {
      feeSummary.lastPayment = {
        amount: lastPayment.value - lastPayment.remain,
        date: lastPayment.date,
        month: lastPayment.month,
      };
    }

    // Get attendance summary for current academic year
    const attendance = await attendanceModel.find({
      studentId: student._id,
      academicId: currentAcademic?._id,
    });

    const attendanceSummary = {
      present: attendance.filter((a) => a.status === "present").length,
      absent: attendance.filter((a) => a.status === "absent").length,
      excused: attendance.filter((a) => a.status === "excused").length,
      total: attendance.length,
      percentage: 0,
    };

    if (attendanceSummary.total > 0) {
      attendanceSummary.percentage = (
        (attendanceSummary.present / attendanceSummary.total) *
        100
      ).toFixed(1);
    }

    // Get recent videos
    const recentVideos = await videoModel
      .find({ status: "published" })
      .sort({ createdAt: -1 })
      .limit(3);

    res.json({
      success: true,
      data: {
        student: {
          name: student.name,
          studentId: student.studentId,
          fatherName: student.fatherName,
          motherName: student.motherName,
          contactOne: student.contactOne,
          address: student.address,
          photo: student.photo,
          currentGrade,
        },
        feeSummary,
        attendanceSummary,
        recentVideos,
      },
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Error fetching dashboard data",
      error: error.message,
    });
  }
};

// Get student fee payments and history
exports.getStudentFees = async (req, res) => {
  try {
    const studentId = req.user.id;

    const fees = await feeModel
      .find({ studentId })
      .populate("academicId", "year")
      .populate("gradeId", "name")
      .sort({ year: -1, month: -1 });

    const summary = {
      totalDue: 0,
      totalPaid: 0,
      totalRemaining: 0,
    };

    const monthlyBreakdown = [];

    fees.forEach((fee) => {
      const paid = fee.value - fee.remain;
      summary.totalDue += fee.value;
      summary.totalPaid += paid;
      summary.totalRemaining += fee.remain;

      monthlyBreakdown.push({
        month: fee.month,
        year: fee.year,
        amount: fee.value,
        paid: paid,
        remaining: fee.remain,
        status: fee.status,
        paymentDate: fee.date,
        paymentMethod: fee.paidBy,
      });
    });

    res.json({
      success: true,
      data: {
        fees: monthlyBreakdown,
        summary,
      },
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Error fetching fee data",
      error: error.message,
    });
  }
};

// Get student attendance records
exports.getStudentAttendance = async (req, res) => {
  try {
    const studentId = req.user.id;

    const academics = await academicModel.find().sort({ year: -1 });

    const attendanceData = [];

    for (const academic of academics) {
      const records = await attendanceModel
        .find({
          studentId,
          academicId: academic._id,
        })
        .sort({ date: -1 });

      if (records.length > 0) {
        attendanceData.push({
          academicYear: academic.year,
          summary: {
            present: records.filter((r) => r.status === "present").length,
            absent: records.filter((r) => r.status === "absent").length,
            excused: records.filter((r) => r.status === "excused").length,
            total: records.length,
            percentage: (
              (records.filter((r) => r.status === "present").length /
                records.length) *
              100
            ).toFixed(1),
          },
          recentRecords: records.slice(0, 10),
        });
      }
    }

    res.json({
      success: true,
      data: attendanceData,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Error fetching attendance data",
      error: error.message,
    });
  }
};

// Get student personal information
exports.getStudentInfo = async (req, res) => {
  try {
    const studentId = req.user.id;

    const student = await studentModel.findById(studentId);
    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    // Get current academic year and grade
    const currentAcademic = await academicModel
      .findOne()
      .sort({ createdAt: -1 });
    let currentGrade = null;
    let academicYear = null;

    if (currentAcademic) {
      academicYear = currentAcademic.year;
      for (const gradeData of currentAcademic.grades) {
        if (gradeData.students.includes(student._id)) {
          const grade = await gradeModel.findById(gradeData.grade);
          currentGrade = grade?.name;
          break;
        }
      }
    }

    res.json({
      success: true,
      data: {
        studentId: student.studentId,
        name: student.name,
        fatherName: student.fatherName,
        motherName: student.motherName,
        contactOne: student.contactOne,
        contactTwo: student.contactTwo,
        address: student.address,
        dob: student.dob,
        gender: student.gender,
        currentGrade,
        academicYear,
        photo: student.photo,
      },
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Error fetching student info",
      error: error.message,
    });
  }
};

// Get all learning videos
exports.getLearningVideos = async (req, res) => {
  try {
    const videos = await videoModel
      .find({ status: "published" })
      .sort({ createdAt: -1 });

    // Group videos by category
    const categories = {};
    videos.forEach((video) => {
      if (!categories[video.category]) {
        categories[video.category] = [];
      }
      categories[video.category].push(video);
    });

    res.json({
      success: true,
      data: {
        all: videos,
        byCategory: categories,
      },
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Error fetching videos",
      error: error.message,
    });
  }
};

// Change password - plain text version
exports.changePassword = async (req, res) => {
  try {
    const studentId = req.user.id;
    const { oldPassword, newPassword } = req.body;

    const student = await studentModel.findById(studentId);
    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    // Verify old password (plain text comparison)
    if (oldPassword !== student.password) {
      return res.status(401).json({
        success: false,
        message: "Current password is incorrect",
      });
    }

    // Update to new password (plain text)
    student.password = newPassword;
    await student.save();

    res.json({
      success: true,
      message: "Password changed successfully",
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Error changing password",
      error: error.message,
    });
  }
};

// Parent auth middleware
exports.parentAuthMiddleware = (req, res, next) => {
  const token = req.header("Authorization")?.replace("Bearer ", "");

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Access denied. No token provided.",
    });
  }

  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || "your_secret_key",
    );
    if (decoded.role !== "parent") {
      return res.status(403).json({
        success: false,
        message: "Access denied. Parent access only.",
      });
    }
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      message: "Invalid token",
    });
  }
};

// Get academic history for student
exports.getAcademicHistory = async (req, res) => {
  try {
    const studentId = req.user.id;
    const student = await studentModel
      .findById(studentId)
      .populate("academicHistory.grade", "name")
      .populate("academicHistory.promotedTo", "name");

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    res.json({
      success: true,
      data: student.academicHistory || [],
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Error fetching academic history",
      error: error.message,
    });
  }
};

// Get available academic years for student
exports.getStudentAcademicYears = async (req, res) => {
  try {
    const studentId = req.user.id;
    const academics = await academicModel.find({}).sort({ year: -1 });

    // Mark which academic years have fees for this student
    const feeModel = require("../models/feeModel");
    const yearsWithFees = await feeModel.distinct("academicId", { studentId });

    const academicYears = academics.map((academic) => ({
      _id: academic._id,
      year: academic.year,
      hasFees: yearsWithFees.includes(academic._id),
      isCurrent: academic.isCurrent || false,
    }));

    res.json({
      success: true,
      data: academicYears,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Error fetching academic years",
      error: error.message,
    });
  }
};

// Get all teachers for parent portal
exports.getAllTeachers = async (req, res) => {
  try {
    const teacherModel = require("../models/teacherModel");
    const teachers = await teacherModel
      .find({ status: "Active" })
      .select("name teacherId photo contact email qualification specialization")
      .limit(6)
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: teachers,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Error fetching teachers",
      error: error.message,
    });
  }
};

// Update student contact information
exports.updateStudentInfo = async (req, res) => {
  try {
    const studentId = req.user.id;
    const { contactOne, contactTwo, address } = req.body;

    console.log("Updating student info for:", studentId);
    console.log("New data:", { contactOne, contactTwo, address });

    const studentModel = require("../models/studentModel");
    const student = await studentModel.findById(studentId);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    // Update only the fields that are provided
    if (contactOne !== undefined) student.contactOne = contactOne;
    if (contactTwo !== undefined) student.contactTwo = contactTwo;
    if (address !== undefined) student.address = address;

    await student.save();

    res.json({
      success: true,
      message: "Contact information updated successfully",
      data: {
        contactOne: student.contactOne,
        contactTwo: student.contactTwo,
        address: student.address,
      },
    });
  } catch (error) {
    console.error("Error updating student info:", error);
    res.status(500).json({
      success: false,
      message: "Error updating contact information",
      error: error.message,
    });
  }
};

// Get all events for parent view (read-only)
exports.getAllEvents = async (req, res) => {
  try {
    const eventModel = require("../models/eventModel");
    const events = await eventModel.find({}).sort({ startDate: 1 });

    res.json({
      success: true,
      data: events,
    });
  } catch (error) {
    console.error("Error fetching events:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching events",
      error: error.message,
    });
  }
};
