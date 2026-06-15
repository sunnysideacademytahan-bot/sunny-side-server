const express = require("express");
const eventController = require("../controllers/eventController");

const router = express.Router();

router.post("/post", eventController.createEvent);
router.get("/get", eventController.getAllEvents);
router.get("/get/:id", eventController.getEventById);
router.get("/type/:type", eventController.getEventsByType);
router.put("/put/:id", eventController.updateEvent);
router.delete("/delete/:id", eventController.deleteEvent);

module.exports = router;
