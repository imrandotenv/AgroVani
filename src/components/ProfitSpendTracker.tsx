"use client";

import React, { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Wallet,
  Plus,
  Trash2,
  Download,
  RotateCcw,
  ChevronDown,
  Check,
  TrendingUp,
  TrendingDown,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export type LedgerCategory =
  | "Seeds"
  | "Fertilizer / NPK"
  | "Pesticide / Spray"
  | "Irrigation / Fuel"
  | "Labour"
  | "Harvest Sale"
  | "Govt Scheme (Krishak Bandhu)";

const CATEGORIES: LedgerCategory[] = [
  "Seeds",
  "Fertilizer / NPK",
  "Pesticide / Spray",
  "Irrigation / Fuel",
  "Labour",
  "Harvest Sale",
  "Govt Scheme (Krishak Bandhu)",
];

export interface LedgerTransaction {
  id: string;
  type: "income" | "spend";
  category: LedgerCategory;
  description: string;
  amount: number;
  date: string;
}

const LEDGER_STORAGE_KEY = "agronova_ledger_v1";

const DEFAULT_LEDGER_SEED: LedgerTransaction[] = [
  {
    id: "seed-inc-1",
    type: "income",
    category: "Harvest Sale",
    description: "Swarna Paddy Sale (20 Qtl @ Memari Mandi)",
    amount: 46800,
    date: "2026-11-28",
  },
  {
    id: "seed-inc-2",
    type: "income",
    category: "Govt Scheme (Krishak Bandhu)",
    description: "Krishak Bandhu Rabi Installment",
    amount: 7200,
    date: "2026-11-20",
  },
  {
    id: "seed-spd-1",
    type: "spend",
    category: "Seeds",
    description: "Certified Paddy & Mustard Seeds (3 Bigha)",
    amount: 4500,
    date: "2026-11-05",
  },
  {
    id: "seed-spd-2",
    type: "spend",
    category: "Fertilizer / NPK",
    description: "Urea, SSP & MOP Basal + Top-Dressing",
    amount: 6200,
    date: "2026-11-10",
  },
  {
    id: "seed-spd-3",
    type: "spend",
    category: "Labour",
    description: "Transplanting & Harvesting Labour",
    amount: 7800,
    date: "2026-11-18",
  },
];

export function ProfitSpendTracker() {
  const searchParams = useSearchParams();
  const { t } = useLanguage();

  const [entries, setEntries] = useState<LedgerTransaction[]>(DEFAULT_LEDGER_SEED);
  const [filter, setFilter] = useState<"all" | "income" | "spend">("all");
  const [type, setType] = useState<"spend" | "income">("spend");
  const [category, setCategory] = useState<LedgerCategory>("Fertilizer / NPK");
  const [catOpen, setCatOpen] = useState(false);
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState("2026-12-03");
  const catRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const todayStr = new Date().toISOString().slice(0, 10);
      setDate(todayStr);

      const prefill = searchParams.get("prefill");
      if (prefill) {
        setDescription(prefill);
        setType("spend");
        setCategory("Fertilizer / NPK");
      }

      try {
        const raw = window.localStorage.getItem(LEDGER_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as LedgerTransaction[];
          if (Array.isArray(parsed)) {
            setEntries(parsed);
          }
        } else {
          window.localStorage.setItem(
            LEDGER_STORAGE_KEY,
            JSON.stringify(DEFAULT_LEDGER_SEED)
          );
        }
      } catch {
        // ignore
      }
    });
    return () => cancelAnimationFrame(id);
  }, [searchParams]);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (catRef.current && !catRef.current.contains(e.target as Node)) {
        setCatOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, []);

  const persistEntries = (next: LedgerTransaction[]) => {
    setEntries(next);
    try {
      window.localStorage.setItem(LEDGER_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleAddEntry = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(amount);
    if (!description.trim() || num < 1 || Number.isNaN(num)) return;

    const newItem: LedgerTransaction = {
      id: `tx-${Date.now()}`,
      type,
      category,
      description: description.trim(),
      amount: Math.round(num),
      date: date || new Date().toISOString().slice(0, 10),
    };
    persistEntries([newItem, ...entries]);
    setDescription("");
    setAmount("");
  };

  const handleDelete = (id: string) => {
    persistEntries(entries.filter((item) => item.id !== id));
  };

  const handleReset = () => {
    persistEntries(DEFAULT_LEDGER_SEED);
  };

  const handleExportCsv = () => {
    const header = ["Date", "Type", "Category", "Description", "Amount_INR"];
    const rows = entries.map((e) => [
      e.date,
      e.type.toUpperCase(),
      `"${e.category.replace(/"/g, '""')}"`,
      `"${e.description.replace(/"/g, '""')}"`,
      e.type === "income" ? String(e.amount) : `-${e.amount}`,
    ]);
    const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `agronova-profit-ledger-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const totalIncome = entries
    .filter((e) => e.type === "income")
    .reduce((sum, e) => sum + e.amount, 0);
  const totalSpend = entries
    .filter((e) => e.type === "spend")
    .reduce((sum, e) => sum + e.amount, 0);
  const netProfit = totalIncome - totalSpend;
  const marginPct =
    totalIncome > 0 ? Math.round((netProfit / totalIncome) * 100) : 0;

  const combinedTotal = Math.max(1, totalIncome + totalSpend);
  const incomeSharePct = Math.round((totalIncome / combinedTotal) * 100);
  const spendSharePct = 100 - incomeSharePct;

  const filteredEntries =
    filter === "all" ? entries : entries.filter((e) => e.type === filter);

  return (
    <div className="space-y-6">
      {/* 1. Live Financial KPI Strip */}
      <div className="agro-card p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[#111814] flex items-center gap-2">
              <Wallet className="h-4 w-4 text-[#047857]" />
              <span>{t("Profit & Spend Tracker", "লাভ ও খরচের খাতা", "मुनाफा और खर्च खाता")}</span>
            </h2>
            <p className="text-xs text-zinc-500 mt-0.5">
              {t(
                "Track season harvest income, fertilizer & labour spend offline with instant margin math.",
                "ফসল বিক্রয় ও চাষের খরচ হিসাব রাখুন এবং তাৎক্ষণিক নিট লাভ দেখুন।",
                "फसल आय, खाद और मजदूरी का खर्च ऑफ़लाइन ट्रैक करें।"
              )}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExportCsv}
              className="tap-target inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#111814] hover:bg-zinc-50 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5 text-[#047857]" />
              <span>{t("Export CSV", "CSV ডাউনলোড")}</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="tap-target inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-[#F7F9F8] px-3.5 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-100 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{t("Reset Ledger", "রিসেট")}</span>
            </button>
          </div>
        </div>

        {/* 3 KPI Cards */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/55 p-4">
            <div className="flex items-center justify-between text-[11px] font-semibold text-emerald-800">
              <span>{t("Total Harvest Income", "মোট ফসল আয়", "कुल फसल आय")}</span>
              <TrendingUp className="h-3.5 w-3.5" />
            </div>
            <div className="mt-1.5 font-mono text-2xl font-bold text-[#047857] tabular-nums">
              ₹{totalIncome.toLocaleString("en-IN")}
            </div>
          </div>

          <div className="rounded-2xl border border-amber-200 bg-amber-50/55 p-4">
            <div className="flex items-center justify-between text-[11px] font-semibold text-amber-900">
              <span>{t("Total Spend / Input Cost", "মোট খরচ", "कुल लागत / खर्च")}</span>
              <TrendingDown className="h-3.5 w-3.5 text-[#B45309]" />
            </div>
            <div className="mt-1.5 font-mono text-2xl font-bold text-[#B45309] tabular-nums">
              ₹{totalSpend.toLocaleString("en-IN")}
            </div>
          </div>

          <div className="rounded-2xl border border-zinc-200 bg-white p-4">
            <div className="flex items-center justify-between text-[11px] font-semibold text-zinc-600">
              <span>{t("Net Farm Profit", "নিট লাভ", "शुद्ध मुनाफा")}</span>
              <span
                className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold tabular-nums ${
                  netProfit >= 0
                    ? "bg-emerald-100 text-[#047857]"
                    : "bg-red-100 text-red-700"
                }`}
              >
                {marginPct}% {t("Margin", "মার্জিন")}
              </span>
            </div>
            <div
              className={`mt-1.5 font-mono text-2xl font-bold tabular-nums ${
                netProfit >= 0 ? "text-[#047857]" : "text-red-600"
              }`}
            >
              {netProfit < 0 ? "-" : ""}₹
              {Math.abs(netProfit).toLocaleString("en-IN")}
            </div>
          </div>
        </div>

        {/* Income vs Spend Visual Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-medium text-zinc-600">
            <span>
              {t("Income Share", "আয়ের অনুপাত")}{" "}
              <strong className="font-mono text-[#047857] tabular-nums">
                {incomeSharePct}%
              </strong>
            </span>
            <span>
              {t("Spend Share", "খরচের অনুপাত")}{" "}
              <strong className="font-mono text-[#B45309] tabular-nums">
                {spendSharePct}%
              </strong>
            </span>
          </div>
          <div className="flex h-3 w-full overflow-hidden rounded-full bg-zinc-100">
            <div
              style={{ width: `${incomeSharePct}%` }}
              className="bg-[#047857] transition-all duration-300"
            />
            <div
              style={{ width: `${spendSharePct}%` }}
              className="bg-[#B45309] transition-all duration-300"
            />
          </div>
        </div>
      </div>

      {/* 2. Add Income / Spend Entry Form */}
      <div className="agro-card p-6 space-y-4">
        <h3 className="text-sm font-bold text-[#111814]">
          {t("Add Income / Spend Entry", "নতুন আয় বা খরচ যোগ করুন")}
        </h3>

        <form onSubmit={handleAddEntry} className="grid grid-cols-1 gap-3 lg:grid-cols-12">
          {/* Entry Type Toggle Pill */}
          <div className="lg:col-span-3 flex rounded-xl border border-zinc-200 bg-[#F7F9F8] p-1">
            <button
              type="button"
              onClick={() => setType("spend")}
              className={`flex-1 rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer ${
                type === "spend"
                  ? "bg-red-600 text-white shadow-xs"
                  : "text-zinc-600 hover:text-zinc-900"
              }`}
            >
              Spend (-)
            </button>
            <button
              type="button"
              onClick={() => setType("income")}
              className={`flex-1 rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer ${
                type === "income"
                  ? "bg-[#047857] text-white shadow-xs"
                  : "text-zinc-600 hover:text-zinc-900"
              }`}
            >
              Income (+)
            </button>
          </div>

          {/* Custom Light-Mode Category Dropdown */}
          <div ref={catRef} className="relative lg:col-span-3">
            <button
              type="button"
              onClick={() => setCatOpen((o) => !o)}
              aria-expanded={catOpen}
              aria-label="Select Entry Category"
              className="tap-target flex w-full items-center justify-between rounded-xl border border-zinc-200 bg-[#F7F9F8] px-3.5 py-2.5 text-xs font-semibold text-[#111814] hover:border-emerald-300 cursor-pointer"
            >
              <span className="truncate">{category}</span>
              <ChevronDown className="h-4 w-4 text-zinc-400 shrink-0" />
            </button>
            {catOpen && (
              <div className="absolute left-0 z-30 mt-1.5 w-full rounded-2xl border border-zinc-200 bg-white p-1.5 shadow-xl">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setCategory(cat);
                      setCatOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs cursor-pointer ${
                      category === cat
                        ? "bg-emerald-50 font-semibold text-[#047857]"
                        : "text-zinc-700 hover:bg-zinc-50"
                    }`}
                  >
                    <span>{cat}</span>
                    {category === cat && <Check className="h-3.5 w-3.5" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Description */}
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={t(
              "Item (e.g. Urea 2 bags or Paddy sale)",
              "বিবরণ (যেমন: ইউরিয়া ২ বস্তা বা ধান বিক্রয়)"
            )}
            required
            className="lg:col-span-3 rounded-xl border border-zinc-200 bg-[#F7F9F8] px-3.5 py-2.5 text-xs text-[#111814] focus:border-[#047857] focus:bg-white focus:outline-none"
          />

          {/* Amount */}
          <input
            type="number"
            min={1}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="₹ Amount"
            required
            className="lg:col-span-1 rounded-xl border border-zinc-200 bg-[#F7F9F8] px-3 py-2.5 text-xs font-mono text-[#111814] focus:border-[#047857] focus:bg-white focus:outline-none"
          />

          {/* Date + Add Button */}
          <div className="lg:col-span-2 flex gap-2">
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-xl border border-zinc-200 bg-[#F7F9F8] px-2.5 py-2.5 text-xs font-mono text-[#111814] focus:border-[#047857] focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              className="tap-target shrink-0 inline-flex items-center justify-center gap-1 rounded-xl bg-[#047857] px-3.5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>{t("Add Entry", "যোগ")}</span>
            </button>
          </div>
        </form>
      </div>

      {/* 3. Itemized Spend & Income History */}
      <div className="agro-card p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-sm font-bold text-[#111814]">
            {t("Transaction History", "লেনদেনের তালিকা")}
          </h3>

          {/* Filter Pills */}
          <div className="flex items-center gap-1 rounded-full border border-zinc-200 bg-[#F7F9F8] p-1 text-xs">
            {(["all", "income", "spend"] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`rounded-full px-3 py-1 font-semibold capitalize transition-colors cursor-pointer ${
                  filter === f
                    ? "bg-white text-[#111814] shadow-xs"
                    : "text-zinc-500 hover:text-zinc-800"
                }`}
              >
                {f === "all"
                  ? t("All", "সব")
                  : f === "income"
                    ? t("Income", "আয়")
                    : t("Spend", "খরচ")}
              </button>
            ))}
          </div>
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-zinc-200 text-zinc-500">
                <th className="pb-2.5 font-semibold">{t("Date", "তারিখ")}</th>
                <th className="pb-2.5 font-semibold">{t("Description", "বিবরণ")}</th>
                <th className="pb-2.5 font-semibold">{t("Category", "বিভাগ")}</th>
                <th className="pb-2.5 font-semibold text-right">
                  {t("Amount (₹)", "পরিমাণ (₹)")}
                </th>
                <th className="pb-2.5 font-semibold text-right">
                  {t("Action", "মুছুন")}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {filteredEntries.map((item) => (
                <tr key={item.id} className="hover:bg-zinc-50/70">
                  <td className="py-3 font-mono text-zinc-500 tabular-nums">
                    {item.date}
                  </td>
                  <td className="py-3 font-semibold text-[#111814]">
                    {item.description}
                  </td>
                  <td className="py-3">
                    <span className="rounded-full bg-zinc-100 px-2.5 py-1 text-[10px] font-medium text-zinc-700">
                      {item.category}
                    </span>
                  </td>
                  <td
                    className={`py-3 text-right font-mono font-bold tabular-nums ${
                      item.type === "income" ? "text-[#047857]" : "text-red-600"
                    }`}
                  >
                    {item.type === "income" ? "+₹" : "-₹"}
                    {item.amount.toLocaleString("en-IN")}
                  </td>
                  <td className="py-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      aria-label={`Delete ${item.description}`}
                      className="rounded-lg p-1.5 text-zinc-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Card-List (< 768px) */}
        <div className="space-y-2.5 md:hidden">
          {filteredEntries.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-zinc-200/80 bg-[#F7F9F8] p-3.5 text-xs"
            >
              <div className="space-y-1 min-w-0">
                <div className="font-bold text-[#111814] truncate">
                  {item.description}
                </div>
                <div className="flex flex-wrap items-center gap-2 text-[10px] text-zinc-500">
                  <span className="font-mono">{item.date}</span>
                  <span className="rounded-full bg-white px-2 py-0.5 border border-zinc-200 text-zinc-700">
                    {item.category}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span
                  className={`font-mono font-bold tabular-nums ${
                    item.type === "income" ? "text-[#047857]" : "text-red-600"
                  }`}
                >
                  {item.type === "income" ? "+₹" : "-₹"}
                  {item.amount.toLocaleString("en-IN")}
                </span>
                <button
                  type="button"
                  onClick={() => handleDelete(item.id)}
                  aria-label={`Delete ${item.description}`}
                  className="rounded-lg p-1.5 text-zinc-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {filteredEntries.length === 0 && (
          <div className="py-8 text-center text-xs text-zinc-400">
            {t("No matching transactions.", "কোনো লেনদেন পাওয়া যায়নি।")}
          </div>
        )}
      </div>
    </div>
  );
}
