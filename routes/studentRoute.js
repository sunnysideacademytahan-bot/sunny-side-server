const express = require("express");
const studentController = require("../controllers/studentController");
const { upload } = require("../config/cloudinary");

const router = express.Router();

router.post("/post", upload.single("photo"), studentController.createStudent);
router.get("/get", studentController.getAllStudents);
router.get("/get-with-status", studentController.getAllStudentsWithStatus);
router.get("/stats", studentController.getStudentStats);
router.get("/get/:id", studentController.getStudentById);
router.put("/put/:id", upload.single("photo"), studentController.updateStudent);
router.put("/status/:id", studentController.updateStudentStatus);
router.delete("/delete/:id", studentController.deleteStudent);

module.exports = router;
