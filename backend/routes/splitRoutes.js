import express from "express";
import { addGroupExpense, getSimplifiedDebts } from "../controllers/splitController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", protect, addGroupExpense);
router.get("/simplify", protect, getSimplifiedDebts);

export default router;