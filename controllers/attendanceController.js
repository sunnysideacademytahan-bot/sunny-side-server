const attendanceModel = require("../models/attendanceModel");
const studentModel = require("../models/studentModel");
const academicModel = require("../models/academicModel");
const gradeModel = require("../models/gradeModel");

// Get students by academic and grade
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

// Get or create attendance for a week
exports.getWeekAttendance = async (req, res) => {
  try {
    const { academicId, gradeId, startDate } = req.params;
    const students = await studentModel.find();

    // Calculate week dates (Monday to Friday)
    const start = new Date(startDate);
    const weekDates = [];
    for (let i = 0; i < 5; i++) {
      const date = new Date(start);
      date.setDate(start.getDate() + i);
      weekDates.push(date.toISOString().split("T")[0]);
    }

    // Get all attendance records for this week
    const attendance = await attendanceModel.find({
      academicId,
      gradeId,
      date: { $in: weekDates },
    });

    // Get students in this grade
    const academic = await academicModel.findById(academicId);
    const gradeData = academic.grades.find(
      (g) => g.grade.toString() === gradeId,
    );
    const gradeStudents = await studentModel
      .find({
        _id: { $in: gradeData.students },
      })
      .sort({ studentId: 1 });

    // Format response - ONLY show status if record exists, otherwise null/undefined
    const weekData = weekDates.map((date) => ({
      date,
      records: gradeStudents.map((student) => {
        const record = attendance.find(
          (a) =>
            a.studentId.toString() === student._id.toString() &&
            a.date === date,
        );
        // Only return status if record exists, otherwise return null
        if (record) {
          return {
            studentId: student._id,
            studentName: student.name,
            studentIdCode: student.studentId,
            status: record.status,
            excuseReason: record.excuseReason,
            remarks: record.remarks,
            attendanceId: record._id,
          };
        } else {
          // Return without status - frontend will show "Not Marked"
          return {
            studentId: student._id,
            studentName: student.name,
            studentIdCode: student.studentId,
            status: null, // Important: send null instead of "absent"
            excuseReason: "",
            remarks: "",
            attendanceId: null,
          };
        }
      }),
    }));

    res.status(200).json({
      success: true,
      data: {
        weekDates,
        students: gradeStudents,
        weekData,
      },
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Error fetching attendance",
      error: error.message,
    });
  }
};

// Update attendance for a student on a specific date
exports.updateAttendance = async (req, res) => {
  try {
    const { studentId, academicId, gradeId, date } = req.params;
    const { status, excuseReason, remarks } = req.body;

    const student = await studentModel.findById(studentId);
    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    const dateObj = new Date(date);
    const dayOfWeek = dateObj.toLocaleDateString("en-US", { weekday: "long" });

    let attendance = await attendanceModel.findOne({
      studentId,
      academicId,
      date,
    });

    if (attendance) {
      // Update existing record
      attendance.status = status;
      attendance.excuseReason = status === "excused" ? excuseReason : "";
      attendance.remarks = remarks || "";
      attendance.markedBy = "admin";
      await attendance.save();
    } else {
      // Create new record only if status is provided (not null/undefined)
      if (status && status !== "") {
        attendance = new attendanceModel({
          studentId,
          studentName: student.name,
          studentIdCode: student.studentId,
          academicId,
          gradeId,
          date,
          dayOfWeek,
          status,
          excuseReason: status === "excused" ? excuseReason : "",
          remarks: remarks || "",
          markedBy: "admin",
        });
        await attendance.save();
      }
    }

    res.status(200).json({
      success: true,
      message: "Attendance updated successfully",
      data: attendance,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Error updating attendance",
      error: error.message,
    });
  }
};

// Get attendance summary for a student
exports.getStudentAttendanceSummary = async (req, res) => {
  try {
    const { studentId, academicId } = req.params;

    const attendance = await attendanceModel.find({
      studentId,
      academicId,
    });

    const summary = {
      totalDays: attendance.length,
      present: attendance.filter((a) => a.status === "present").length,
      absent: attendance.filter((a) => a.status === "absent").length,
      excused: attendance.filter((a) => a.status === "excused").length,
      attendanceRate: 0,
    };

    if (summary.totalDays > 0) {
      summary.attendanceRate = (
        (summary.present / summary.totalDays) *
        100
      ).toFixed(2);
    }

    res.status(200).json({
      success: true,
      data: summary,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Error fetching summary",
      error: error.message,
    });
  }
};

// Get weekly summary for a grade
exports.getGradeWeeklySummary = async (req, res) => {
  try {
    const { academicId, gradeId, startDate } = req.params;

    const start = new Date(startDate);
    const weekDates = [];
    for (let i = 0; i < 5; i++) {
      const date = new Date(start);
      date.setDate(start.getDate() + i);
      weekDates.push(date.toISOString().split("T")[0]);
    }

    const attendance = await attendanceModel.find({
      academicId,
      gradeId,
      date: { $in: weekDates },
    });

    const summary = {
      byDate: {},
      totalPresent: 0,
      totalAbsent: 0,
      totalExcused: 0,
    };

    weekDates.forEach((date) => {
      const dayRecords = attendance.filter((a) => a.date === date);
      summary.byDate[date] = {
        present: dayRecords.filter((a) => a.status === "present").length,
        absent: dayRecords.filter((a) => a.status === "absent").length,
        excused: dayRecords.filter((a) => a.status === "excused").length,
      };
      summary.totalPresent += summary.byDate[date].present;
      summary.totalAbsent += summary.byDate[date].absent;
      summary.totalExcused += summary.byDate[date].excused;
    });

    res.status(200).json({
      success: true,
      data: summary,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Error fetching summary",
      error: error.message,
    });
  }
};
