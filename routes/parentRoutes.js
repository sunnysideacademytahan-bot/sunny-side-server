const express = require("express");
const parentAuthController = require("../controllers/parentAuthController");

const router = express.Router();

// Public route - Login
router.post("/login", parentAuthController.parentLogin);

// Protected routes (require authentication)
router.get(
  "/dashboard",
  parentAuthController.parentAuthMiddleware,
  parentAuthController.getStudentDashboard,
);
router.get(
  "/fees",
  parentAuthController.parentAuthMiddleware,
  parentAuthController.getStudentFees,
);
router.get(
  "/attendance",
  parentAuthController.parentAuthMiddleware,
  parentAuthController.getStudentAttendance,
);
router.get(
  "/student-info",
  parentAuthController.parentAuthMiddleware,
  parentAuthController.getStudentInfo,
);
router.get(
  "/videos",
  parentAuthController.parentAuthMiddleware,
  parentAuthController.getLearningVideos,
);
router.get(
  "/teachers",
  parentAuthController.parentAuthMiddleware,
  parentAuthController.getAllTeachers,
);
router.get(
  "/academic-history",
  parentAuthController.parentAuthMiddleware,
  parentAuthController.getAcademicHistory,
);
router.get(
  "/academic-years",
  parentAuthController.parentAuthMiddleware,
  parentAuthController.getStudentAcademicYears,
);

// Add this line - Update student contact information
router.put(
  "/update-student-info",
  parentAuthController.parentAuthMiddleware,
  parentAuthController.updateStudentInfo,
);

router.post(
  "/change-password",
  parentAuthController.parentAuthMiddleware,
  parentAuthController.changePassword,
);

// Add this route
router.get(
  "/events",
  parentAuthController.parentAuthMiddleware,
  parentAuthController.getAllEvents,
);

module.exports = router;
