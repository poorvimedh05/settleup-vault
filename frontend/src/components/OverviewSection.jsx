import { useState } from "react";
import { Plus, Trash2, Sparkles, Smartphone } from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  AreaChart,
  Area,
  CartesianGrid,
} from "recharts";
import API from "../utils/api";

export default function OverviewSection({ summary, transactions, onRefresh }) {
  const [type, setType] = useState("expense");
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Food");
  const [smsText, setSmsText] = useState("");
  const [sipYears, setSipYears] = useState(5);

  const handleParseSMS = () => {
    if (!smsText.trim()) return;
    const amountMatch = smsText.match(/(?:rs\.?|inr|₹)\s*(\d+(?:\.\d{1,2})?)/i);
    const merchantMatch = smsText.match(/(?:to|at|vpa)\s+([a-zA-Z0-9\s._-]{2,20})/i);

    if (amountMatch) setAmount(String(Math.round(Number(amountMatch[1]))));
    if (merchantMatch) setTitle(merchantMatch[1].trim());
    setType("expense");
    setSmsText("");
  };

  const handleAddTransaction = async (e) => {
    e.preventDefault();
    if (!title || !amount) return;
    await API.post("/transactions", {
      type,
      title,
      amount: Number(amount),
      category,
    });
    setTitle("");
    setAmount("");
    onRefresh();
  };

  const handleDeleteTransaction = async (id) => {
    await API.delete(`/transactions/${id}`);
    onRefresh();
  };

  const categoryTotals = {};
  transactions
    .filter((t) => t.type === "expense")
    .forEach((t) => {
      categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
    });

  const categoryChartData = Object.entries(categoryTotals).map(([name, total]) => ({
    name,
    total,
  }));

  const monthlyVaultEstimate = Math.max(summary.totalVaultSaved * 4, 300);
  const sipData = Array.from({ length: sipYears }, (_, idx) => {
    const year = idx + 1;
    const months = year * 12;
    const r = 0.12 / 12;
    const futureValue = Math.round(
      monthlyVaultEstimate * (((Math.pow(1 + r, months) - 1) / r) * (1 + r))
    );
    return { year: `Yr ${year}`, value: futureValue };
  });

  const roundUpPreview =
    type === "expense" && amount
      ? Number(amount) % 10 === 0
        ? 0
        : 10 - (Number(amount) % 10)
      : 0;

  return (
    <div className="space-y-8">
      {/* Add Transaction + Smart UPI SMS Parser */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 p-6 rounded-2xl">
          <h2 className="text-base font-semibold mb-4 flex items-center gap-2">
            <Plus className="w-4 h-4 text-emerald-400" /> Log Income or Expense
          </h2>
          <form onSubmit={handleAddTransaction} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm"
            >
              <option value="expense">Expense (-)</option>
              <option value="income">Income (+)</option>
            </select>

            <input
              type="text"
              placeholder="Title (e.g., Swiggy)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm"
            />

            <input
              type="number"
              placeholder="Amount (₹)"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
              className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm"
            />

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm"
            >
              <option value="Food">Food</option>
              <option value="Travel">Travel</option>
              <option value="Bills">Bills & Rent</option>
              <option value="Shopping">Shopping</option>
              <option value="Salary">Salary / Allowance</option>
            </select>

            <button
              type="submit"
              className="sm:col-span-4 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-semibold py-2.5 rounded-xl transition cursor-pointer"
            >
              Save Transaction{" "}
              {type === "expense" && amount ? `(Auto-saves ₹${roundUpPreview} to Vault)` : ""}
            </button>
          </form>
        </div>

        {/* Zero-Friction UPI SMS Auto-Parser */}
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl flex flex-col justify-between">
          <div>
            <h2 className="text-base font-semibold mb-1 flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-emerald-400" /> Quick UPI SMS Parser
            </h2>
            <p className="text-xs text-slate-400 mb-3">
              Paste a bank alert (e.g. "Debited Rs. 243 via UPI to Zomato") to auto-fill.
            </p>
            <textarea
              rows="2"
              placeholder="Paste bank UPI SMS here..."
              value={smsText}
              onChange={(e) => setSmsText(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs focus:outline-none focus:border-emerald-500"
            />
          </div>
          <button
            type="button"
            onClick={handleParseSMS}
            className="mt-3 w-full bg-slate-800 hover:bg-slate-700 text-emerald-400 font-medium py-2 rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" /> Auto-Extract Details
          </button>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl">
          <h3 className="text-base font-semibold mb-4">Spending by Category</h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryChartData}>
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Tooltip contentStyle={{ backgroundColor: "#0f172a", borderColor: "#1e293b" }} />
                <Bar dataKey="total" fill="#10b981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl">
          <div className="flex justify-between items-center mb-2">
            <h3 className="text-base font-semibold">Vault SIP Growth Simulator (12% p.a.)</h3>
            <span className="text-xs bg-emerald-500/10 text-emerald-400 px-2.5 py-1 rounded-full">
              {sipYears} Years
            </span>
          </div>
          <input
            type="range"
            min="1"
            max="10"
            value={sipYears}
            onChange={(e) => setSipYears(Number(e.target.value))}
            className="w-full accent-emerald-500 mb-3 cursor-pointer"
          />
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sipData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="year" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Tooltip contentStyle={{ backgroundColor: "#0f172a", borderColor: "#1e293b" }} />
                <Area type="monotone" dataKey="value" stroke="#10b981" fill="#10b98133" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Transactions List */}
      <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl">
        <h3 className="text-base font-semibold mb-4">Recent Transactions</h3>
        <div className="space-y-2.5">
          {transactions.length === 0 ? (
            <p className="text-sm text-slate-500">No transactions yet. Add your first expense above!</p>
          ) : (
            transactions.map((tx) => (
              <div
                key={tx._id}
                className="flex items-center justify-between p-3.5 bg-slate-950 border border-slate-800/80 rounded-xl"
              >
                <div>
                  <p className="font-medium text-sm">{tx.title}</p>
                  <p className="text-xs text-slate-400">
                    {tx.category} • {new Date(tx.date).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  {tx.roundUpSaved > 0 && (
                    <span className="text-xs bg-emerald-500/10 text-emerald-400 px-2.5 py-1 rounded-full">
                      +₹{tx.roundUpSaved} Vault
                    </span>
                  )}
                  <span
                    className={`font-semibold text-sm ${
                      tx.type === "income" ? "text-emerald-400" : "text-rose-400"
                    }`}
                  >
                    {tx.type === "income" ? "+" : "-"}₹{tx.amount}
                  </span>
                  <button
                    onClick={() => handleDeleteTransaction(tx._id)}
                    className="text-slate-500 hover:text-rose-400 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}