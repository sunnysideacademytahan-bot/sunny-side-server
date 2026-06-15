const express = require("express");
const admissionFeeController = require("../controllers/admissionFeeController");

const router = express.Router();

// Get students by academic and grade
router.get(
  "/students/:academicId/:gradeId",
  admissionFeeController.getStudentsByAcademicAndGrade,
);

// Get single student admission fee
router.get(
  "/student/:studentId/:academicId",
  admissionFeeController.getStudentAdmissionFee,
);

// Update or create admission fee
router.put("/update/:studentId", admissionFeeController.updateAdmissionFee);

// Get all admission fees by academic and grade
router.get(
  "/academic/:academicId/grade/:gradeId",
  admissionFeeController.getAdmissionFeesByAcademicAndGrade,
);

// Get summary report
router.get("/summary-report", admissionFeeController.getAdmissionSummaryReport);

// Delete admission fee record
router.delete("/delete/:id", admissionFeeController.deleteAdmissionFee);

router.get(
  "/active-students/:academicId/:gradeId",
  admissionFeeController.getActiveStudentsByAcademicAndGrade,
);

module.exports = router;
