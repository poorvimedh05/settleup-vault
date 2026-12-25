import { useState } from "react";
import { ArrowRight } from "lucide-react";
import API from "../utils/api";

export default function SplitsSection({ splits, defaultUser, onRefresh }) {
  const [groupName, setGroupName] = useState("Flat 302");
  const [splitDesc, setSplitDesc] = useState("");
  const [splitAmount, setSplitAmount] = useState("");
  const [paidBy, setPaidBy] = useState(defaultUser || "Alex");
  const [membersInput, setMembersInput] = useState("Alex, Rahul, Priya");

  const handleAddSplit = async (e) => {
    e.preventDefault();
    if (!splitDesc || !splitAmount || !membersInput) return;

    const members = membersInput
      .split(",")
      .map((name) => ({
        name: name.trim(),
        upiId: `${name.trim().toLowerCase()}@upi`,
      }))
      .filter((m) => m.name);

    await API.post("/splits", {
      groupName,
      description: splitDesc,
      totalAmount: Number(splitAmount),
      paidBy,
      members,
    });
    setSplitDesc("");
    setSplitAmount("");
    onRefresh();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl">
        <h2 className="text-base font-semibold mb-4">Add Shared Group Expense</h2>
        <form onSubmit={handleAddSplit} className="space-y-3">
          <input
            type="text"
            placeholder="Group Name (e.g., Goa Trip)"
            value={groupName}
            onChange={(e) => setGroupName(e.target.value)}
            required
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm"
          />
          <input
            type="text"
            placeholder="Bill Description (e.g., Dinner at Beach Shack)"
            value={splitDesc}
            onChange={(e) => setSplitDesc(e.target.value)}
            required
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm"
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              type="number"
              placeholder="Total Amount (₹)"
              value={splitAmount}
              onChange={(e) => setSplitAmount(e.target.value)}
              required
              className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm"
            />
            <input
              type="text"
              placeholder="Paid By (e.g., Alex)"
              value={paidBy}
              onChange={(e) => setPaidBy(e.target.value)}
              required
              className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm"
            />
          </div>
          <input
            type="text"
            placeholder="Split Between (comma-separated: Alex, Rahul, Priya)"
            value={membersInput}
            onChange={(e) => setMembersInput(e.target.value)}
            required
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm"
          />
          <button
            type="submit"
            className="w-full bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-semibold py-2.5 rounded-xl cursor-pointer"
          >
            Split Bill Equally
          </button>
        </form>
      </div>

      <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl">
        <h2 className="text-base font-semibold mb-1">Simplified Settlements (Greedy Graph)</h2>
        <p className="text-xs text-slate-400 mb-4">
          Minimum UPI transfers required to settle all group debts:
        </p>
        <div className="space-y-3">
          {splits.settlements.length === 0 ? (
            <p className="text-sm text-slate-500">All settled up! Add a shared bill on the left.</p>
          ) : (
            splits.settlements.map((s, idx) => (
              <div
                key={idx}
                className="p-4 bg-slate-950 border border-slate-800 rounded-xl flex items-center justify-between"
              >
                <div className="flex items-center gap-2 text-sm">
                  <span className="font-semibold text-rose-400">{s.from}</span>
                  <ArrowRight className="w-4 h-4 text-slate-500" />
                  <span className="font-semibold text-emerald-400">{s.to}</span>
                  <span className="ml-2 font-bold">₹{s.amount}</span>
                </div>
                <a
                  href={s.upiLink}
                  className="px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-lg text-xs font-medium hover:bg-emerald-500 hover:text-slate-950 transition"
                >
                  Pay via UPI
                </a>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}