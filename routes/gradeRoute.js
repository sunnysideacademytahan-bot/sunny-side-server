const express = require("express");
const gradeController = require("../controllers/gradeController");

const router = express.Router();

router.post("/post", gradeController.createGrade);
router.get("/get", gradeController.getAllGrades);
router.put("/put/:id", gradeController.updateGrade);

module.exports = router;
