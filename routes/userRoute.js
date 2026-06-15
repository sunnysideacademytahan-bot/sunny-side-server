const express = require("express");
const userController = require("../controllers/userController");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/login", userController.login);

router.post("/post", authMiddleware, userController.createUser);
router.get("/get", authMiddleware, userController.getAllUsers);
router.get("/me", authMiddleware, userController.getCurrentUser);
router.put("/put/:id", authMiddleware, userController.updateUser);
router.delete("/delete/:id", authMiddleware, userController.deleteUser);
router.post("/change-password", authMiddleware, userController.changePassword);

module.exports = router;
