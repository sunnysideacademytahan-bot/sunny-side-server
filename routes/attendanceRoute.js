const express = require("express");
const attendanceController = require("../controllers/attendanceController");

const router = express.Router();

router.get(
  "/students/:academicId/:gradeId",
  attendanceController.getStudentsByAcademicAndGrade,
);
router.get(
  "/week/:academicId/:gradeId/:startDate",
  attendanceController.getWeekAttendance,
);
router.put(
  "/update/:studentId/:academicId/:gradeId/:date",
  attendanceController.updateAttendance,
);
router.get(
  "/summary/:studentId/:academicId",
  attendanceController.getStudentAttendanceSummary,
);
router.get(
  "/grade-summary/:academicId/:gradeId/:startDate",
  attendanceController.getGradeWeeklySummary,
);

module.exports = router;
