import mongoose from "mongoose";

const groupExpenseSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    groupName: {
      type: String,
      required: true,
      trim: true, // e.g., "Goa Trip" or "Flat 302"
    },
    description: {
      type: String,
      required: true, // e.g., "Dinner Bill"
    },
    totalAmount: {
      type: Number,
      required: true,
    },
    paidBy: {
      type: String,
      required: true, // Name of the person who paid upfront
    },
    participants: [
      {
        name: { type: String, required: true },
        upiId: { type: String, default: "" }, // Optional UPI ID for 1-click settlement
        shareOwed: { type: Number, required: true },
      },
    ],
  },
  { timestamps: true }
);

export default mongoose.model("GroupExpense", groupExpenseSchema);