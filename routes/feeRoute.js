const express = require("express");
const feeController = require("../controllers/feeController");

const router = express.Router();

// Fee structure
router.get("/fee-structure", feeController.getFeeStructure);

// Student fee management
router.put("/update-student-fee/:id", feeController.updateStudentFee);
router.delete("/delete-student-fee/:id", feeController.deleteStudentFee);
router.get("/student/:studentId", feeController.getFeesByStudent);
router.get("/student/:studentId/summary", feeController.getStudentFeeSummary);

// Get students by academic and grade
router.get(
  "/students/:academicId/:gradeId",
  feeController.getStudentsByAcademic,
);

// Get fees by academic and grade
router.get(
  "/academic/:academicId/grade/:gradeId",
  feeController.getFeesByAcademicAndGrade,
);

router.get("/daily-report", feeController.getDailyReport);
router.get("/monthly-report", feeController.getMonthlyReport);
router.get("/summary-report", feeController.getSummaryReport);
router.get(
  "/active-students/:academicId/:gradeId",
  feeController.getActiveStudentsByAcademicAndGrade,
);

module.exports = router;
