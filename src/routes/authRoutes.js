const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");
const authMiddleware = require("../middlewares/authMiddleware");

router.post("/register", authController.register);
router.post("/login", authController.login);
router.post("/forgot-password", authController.forgotPassword);

// ✅ REMPLACEZ LES ANCIENNES LIGNES PAR CELLE-CI :
router.post("/reset-password", authController.resetPassword);

router.post("/change-password", authMiddleware, authController.changePassword);

module.exports = router;