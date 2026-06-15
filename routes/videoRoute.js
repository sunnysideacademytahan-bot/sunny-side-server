const express = require("express");
const videoController = require("../controllers/videoController");

const router = express.Router();

router.post("/post", videoController.createVideo);
router.get("/get", videoController.getAllVideos);
router.get("/get/:id", videoController.getVideoById);
router.get("/category/:category", videoController.getVideosByCategory);
router.put("/put/:id", videoController.updateVideo);
router.delete("/delete/:id", videoController.deleteVideo);
router.post("/like/:id", videoController.toggleLike);

module.exports = router;
