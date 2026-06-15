const express = require("express");
const teacherController = require("../controllers/teacherController");
const { upload } = require("../config/cloudinary");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// Public routes (no authentication needed)
router.get("/get", teacherController.getAllTeachers);
router.get("/get/:id", teacherController.getTeacherById);

// Protected routes (require authentication)
router.post(
  "/post",
  authMiddleware,
  upload.single("photo"),
  teacherController.createTeacher,
);
router.put(
  "/put/:id",
  authMiddleware,
  upload.single("photo"),
  teacherController.updateTeacher,
);
router.delete("/delete/:id", authMiddleware, teacherController.deleteTeacher);
router.post(
  "/change-password/:id",
  authMiddleware,
  teacherController.changePassword,
);

module.exports = router;
