import Transaction from "../models/Transaction.js";

// POST /api/transactions -> Add income or expense + calculate round-up
export const addTransaction = async (req, res) => {
  try {
    const { type, title, amount, category, date } = req.body;
    const numAmount = Number(amount);

    if (!type || !title || !numAmount || !category) {
      return res.status(400).json({ message: "Please provide all required fields" });
    }

    let roundUpSaved = 0;
    if (type === "expense") {
      const base = req.user.roundUpBase || 10;
      const remainder = numAmount % base;
      roundUpSaved = remainder === 0 ? 0 : base - remainder;
    }

    const transaction = await Transaction.create({
      userId: req.user._id,
      type,
      title,
      amount: numAmount,
      category,
      roundUpSaved,
      date: date || Date.now(),
    });

    res.status(201).json(transaction);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/transactions -> Fetch logged-in user's transactions (newest first)
export const getTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.find({ userId: req.user._id }).sort({ date: -1 });
    res.json(transactions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/transactions/summary -> Calculate Total Income, Expenses, Balance & Vault Savings
export const getDashboardSummary = async (req, res) => {
  try {
    const transactions = await Transaction.find({ userId: req.user._id });

    let totalIncome = 0;
    let totalExpense = 0;
    let totalVaultSaved = 0;

    for (const item of transactions) {
      if (item.type === "income") {
        totalIncome += item.amount;
      } else {
        totalExpense += item.amount;
        totalVaultSaved += item.roundUpSaved;
      }
    }

    res.json({
      totalIncome,
      totalExpense,
      balance: totalIncome - totalExpense,
      totalVaultSaved,
      recentTransactions: transactions.slice(0, 5),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE /api/transactions/:id -> Delete a specific transaction
export const deleteTransaction = async (req, res) => {
  try {
    const transaction = await Transaction.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!transaction) {
      return res.status(404).json({ message: "Transaction not found" });
    }

    await transaction.deleteOne();
    res.json({ message: "Transaction deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};