import express from "express";
import {
  addTransaction,
  getTransactions,
  getDashboardSummary,
  deleteTransaction,
} from "../controllers/transactionController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", protect, addTransaction);
router.get("/", protect, getTransactions);
router.get("/summary", protect, getDashboardSummary);
router.delete("/:id", protect, deleteTransaction);

export default router;