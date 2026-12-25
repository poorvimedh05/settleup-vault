import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Wallet, TrendingUp, TrendingDown, PiggyBank, Users, LogOut } from "lucide-react";
import API from "../utils/api";
import OverviewSection from "../components/OverviewSection";
import SplitsSection from "../components/SplitsSection";

export default function Dashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("userInfo") || "{}");

  const [summary, setSummary] = useState({
    totalIncome: 0,
    totalExpense: 0,
    balance: 0,
    totalVaultSaved: 0,
  });
  const [transactions, setTransactions] = useState([]);
  const [splits, setSplits] = useState({ expenses: [], settlements: [] });
  const [activeTab, setActiveTab] = useState("overview");

  const handleLogout = () => {
    localStorage.removeItem("userInfo");
    navigate("/auth");
  };

  const fetchAllData = async () => {
    try {
      const [summaryRes, txRes, splitRes] = await Promise.all([
        API.get("/transactions/summary"),
        API.get("/transactions"),
        API.get("/splits/simplify"),
      ]);
      setSummary(summaryRes.data);
      setTransactions(txRes.data);
      setSplits(splitRes.data);
    } catch (err) {
      if (err.response?.status === 401) handleLogout();
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-12">
      {/* Top Navbar */}
      <nav className="border-b border-slate-800 bg-slate-900/70 backdrop-blur sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2.5">
            <Wallet className="w-6 h-6 text-emerald-400" />
            <span className="font-bold text-lg tracking-tight">SettleUp & Vault</span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setActiveTab("overview")}
              className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition cursor-pointer ${
                activeTab === "overview"
                  ? "bg-emerald-500 text-slate-950"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Personal & Vault
            </button>
            <button
              onClick={() => setActiveTab("splits")}
              className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition cursor-pointer flex items-center gap-1.5 ${
                activeTab === "splits"
                  ? "bg-emerald-500 text-slate-950"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Users className="w-4 h-4" />
              Group Splits
            </button>
            <button
              onClick={handleLogout}
              className="ml-2 p-2 text-slate-400 hover:text-red-400 rounded-lg hover:bg-slate-800 transition cursor-pointer"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-4 pt-8 space-y-8">
        {/* 4 Summary KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
            <p className="text-xs text-slate-400 mb-1">Net Balance</p>
            <p className="text-2xl font-bold">₹{summary.balance.toLocaleString()}</p>
          </div>
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
            <div className="flex justify-between text-xs text-slate-400 mb-1">
              <span>Total Income</span>
              <TrendingUp className="w-4 h-4 text-emerald-400" />
            </div>
            <p className="text-2xl font-bold text-emerald-400">
              +₹{summary.totalIncome.toLocaleString()}
            </p>
          </div>
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
            <div className="flex justify-between text-xs text-slate-400 mb-1">
              <span>Total Expenses</span>
              <TrendingDown className="w-4 h-4 text-rose-400" />
            </div>
            <p className="text-2xl font-bold text-rose-400">
              -₹{summary.totalExpense.toLocaleString()}
            </p>
          </div>
          <div className="bg-gradient-to-br from-emerald-950 to-slate-900 border border-emerald-500/40 p-5 rounded-2xl">
            <div className="flex justify-between text-xs text-emerald-300 mb-1">
              <span>Micro-Savings Vault</span>
              <PiggyBank className="w-4 h-4 text-emerald-400" />
            </div>
            <p className="text-2xl font-bold text-emerald-400">
              ₹{summary.totalVaultSaved.toLocaleString()}
            </p>
            <p className="text-[11px] text-emerald-300/70 mt-1">Auto-saved from ₹10 round-ups</p>
          </div>
        </div>

        {activeTab === "overview" ? (
          <OverviewSection
            summary={summary}
            transactions={transactions}
            onRefresh={fetchAllData}
          />
        ) : (
          <SplitsSection
            splits={splits}
            defaultUser={user.fullName}
            onRefresh={fetchAllData}
          />
        )}
      </main>
    </div>
  );
}