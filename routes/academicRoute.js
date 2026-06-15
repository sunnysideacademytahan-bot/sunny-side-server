const express = require("express");
const academicController = require("../controllers/academicController");

const router = express.Router();

router.post("/post", academicController.createAcademic);

router.get("/get", academicController.getAllAcademic);

router.get("/single/:id", academicController.getSingleAcademic);

router.delete("/remove-students", academicController.removeStudentsFromGrade);

module.exports = router;
