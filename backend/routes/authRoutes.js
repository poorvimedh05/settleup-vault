import express from "express";
import { registerUser, loginUser, getUserProfile } from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", registerUser); // Public route
router.post("/login", loginUser);       // Public route
router.get("/me", protect, getUserProfile); // Protected route (runs "protect" middleware first!)

export default router;
