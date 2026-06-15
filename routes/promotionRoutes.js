const express = require("express");
const promotionController = require("../controllers/promotionController");

const router = express.Router();

router.get(
  "/eligible/:fromGradeId/:academicYearId",
  promotionController.getStudentsForPromotion,
);
router.post("/promote", promotionController.promoteStudents);
router.get("/timeline", promotionController.getPromotionTimeline);

module.exports = router;
