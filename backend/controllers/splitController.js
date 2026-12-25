import GroupExpense from "../models/GroupExpense.js";

// POST /api/splits -> Add a shared group expense (splits equally by default)
export const addGroupExpense = async (req, res) => {
  try {
    const { groupName, description, totalAmount, paidBy, members } = req.body;
    // members example: [{ name: "Poorvi", upiId: "poorvi@oksbi" }, { name: "Rahul" }]

    if (!groupName || !description || !totalAmount || !paidBy || !members || members.length === 0) {
      return res.status(400).json({ message: "Please fill in all group expense fields" });
    }

    const numTotal = Number(totalAmount);
    const equalShare = Number((numTotal / members.length).toFixed(2));

    const participants = members.map((m) => ({
      name: m.name.trim(),
      upiId: m.upiId || "",
      shareOwed: equalShare,
    }));

    const groupExpense = await GroupExpense.create({
      userId: req.user._id,
      groupName,
      description,
      totalAmount: numTotal,
      paidBy: paidBy.trim(),
      participants,
    });

    res.status(201).json(groupExpense);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/splits/simplify -> Runs Greedy Algorithm to minimize group settlements
export const getSimplifiedDebts = async (req, res) => {
  try {
    const expenses = await GroupExpense.find({ userId: req.user._id }).sort({ createdAt: -1 });

    // Step 1: Compute Net Balance & store UPI IDs for every person
    const netBalances = {};
    const upiDirectory = {};

    for (const exp of expenses) {
      netBalances[exp.paidBy] = (netBalances[exp.paidBy] || 0) + exp.totalAmount;

      for (const p of exp.participants) {
        netBalances[p.name] = (netBalances[p.name] || 0) - p.shareOwed;
        if (p.upiId) upiDirectory[p.name] = p.upiId;
      }
    }

    // Step 2: Separate into Debtors (owe money) and Creditors (to be paid)
    const debtors = [];
    const creditors = [];

    for (const [person, balance] of Object.entries(netBalances)) {
      const rounded = Number(balance.toFixed(2));
      if (rounded < -0.01) debtors.push({ name: person, amount: Math.abs(rounded) });
      if (rounded > 0.01) creditors.push({ name: person, amount: rounded });
    }

    // Step 3: Greedily match largest debtor with largest creditor
    const settlements = [];
    let i = 0;
    let j = 0;

    while (i < debtors.length && j < creditors.length) {
      const settleAmount = Number(Math.min(debtors[i].amount, creditors[j].amount).toFixed(2));
      const receiverUpi = upiDirectory[creditors[j].name] || "friend@upi";

      settlements.push({
        from: debtors[i].name,
        to: creditors[j].name,
        amount: settleAmount,
        upiLink: `upi://pay?pa=${receiverUpi}&pn=${encodeURIComponent(creditors[j].name)}&am=${settleAmount}&cu=INR&tn=SettleUp`,
      });

      debtors[i].amount = Number((debtors[i].amount - settleAmount).toFixed(2));
      creditors[j].amount = Number((creditors[j].amount - settleAmount).toFixed(2));

      if (debtors[i].amount <= 0.01) i++;
      if (creditors[j].amount <= 0.01) j++;
    }

    res.json({ expenses, settlements });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
