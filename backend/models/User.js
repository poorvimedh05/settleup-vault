import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true },
    roundUpBase: { type: Number, default: 10 }, // FinTech setting: rounds expenses up to nearest ₹10
  },
  { timestamps: true } // Automatically adds createdAt and updatedAt timestamps
);

export default mongoose.model("User", userSchema);