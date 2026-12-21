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
  Store,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useIdentity } from "@/context/IdentityContext";
import { emitToast } from "@/components/ToastProvider";

export type LedgerCategory =
  | "Seeds"
  | "Fertilizer / NPK"
  | "Pesticide / Spray"
  | "Irrigation / Fuel"
  | "Labour"
  | "Harvest Sale"
  | "Govt Scheme (Krishak Bandhu)"
  | "Other Farm Income";

const SPEND_CATEGORIES: LedgerCategory[] = [
  "Seeds",
  "Fertilizer / NPK",
  "Pesticide / Spray",
  "Irrigation / Fuel",
  "Labour",
];

const INCOME_CATEGORIES: LedgerCategory[] = [
  "Govt Scheme (Krishak Bandhu)",
  "Other Farm Income",
];

const SELL_CROPS = [
  "Paddy (Swarna / Gobindobhog)",
  "Potato (Jyoti / Pokhraj)",
  "Mustard (B-9)",
  "Wheat (HD-2967)",
  "Jute (JRO-524)",
  "Vegetables",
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
const LOTS_KEY = "agronova_fpo_lots_v1";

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

type EntryMode = "spend" | "income" | "sell";
type FilterMode = "all" | "sales" | "income" | "spend";

function formatLedgerDate(isoDate: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return isoDate;
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(parsed);
}

export function ProfitSpendTracker() {
  const searchParams = useSearchParams();
  const { tr } = useLanguage();
  const { identity } = useIdentity();

  const [entries, setEntries] = useState<LedgerTransaction[]>(DEFAULT_LEDGER_SEED);
  const [filter, setFilter] = useState<FilterMode>("all");
  const [mode, setMode] = useState<EntryMode>("spend");

  // Spend / Income fields
  const [category, setCategory] = useState<LedgerCategory>("Fertilizer / NPK");
  const [catOpen, setCatOpen] = useState(false);
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState("2026-12-03");

  // Sell Harvest fields
  const [sellCrop, setSellCrop] = useState(SELL_CROPS[0]);
  const [sellCropOpen, setSellCropOpen] = useState(false);
  const [sellQty, setSellQty] = useState("15");
  const [sellRate, setSellRate] = useState("2340");
  const [sellBuyer, setSellBuyer] = useState("");
  const [syncToMandi, setSyncToMandi] = useState(false);

  const catRef = useRef<HTMLDivElement | null>(null);
  const sellCropRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const todayStr = new Date().toISOString().slice(0, 10);
      setDate(todayStr);

      const prefill = searchParams.get("prefill");
      const prefillItem = searchParams.get("prefillItem");
      const prefillAmount = searchParams.get("prefillAmount");
      const prefillType = searchParams.get("prefillType");

      if (prefillItem || prefill) {
        setDescription(prefillItem || prefill || "");
        if (prefillType === "income") {
          setMode("income");
          setCategory("Other Farm Income");
        } else {
          setMode("spend");
          setCategory("Fertilizer / NPK");
        }
      }
      if (prefillAmount && Number(prefillAmount) > 0) {
        setAmount(String(Math.round(Number(prefillAmount))));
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
      if (sellCropRef.current && !sellCropRef.current.contains(e.target as Node)) {
        setSellCropOpen(false);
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

  const handleModeSwitch = (nextMode: EntryMode) => {
    setMode(nextMode);
    if (nextMode === "spend") {
      setCategory("Fertilizer / NPK");
    } else if (nextMode === "income") {
      setCategory("Govt Scheme (Krishak Bandhu)");
    }
  };

  const handleAddEntry = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(amount);
    if (!description.trim() || num < 1 || Number.isNaN(num)) return;

    const newItem: LedgerTransaction = {
      id: `tx-${Date.now()}`,
      type: mode === "spend" ? "spend" : "income",
      category,
      description: description.trim(),
      amount: Math.round(num),
      date: date || new Date().toISOString().slice(0, 10),
    };
    persistEntries([newItem, ...entries]);
    setDescription("");
    setAmount("");
  };

  const sellTotalRevenue = Math.max(
    0,
    Math.round((Number(sellQty) || 0) * (Number(sellRate) || 0))
  );

  const handleRecordHarvestSale = (e: React.FormEvent) => {
    e.preventDefault();
    const qty = Number(sellQty);
    const rate = Number(sellRate);
    if (qty <= 0 || rate <= 0 || sellTotalRevenue <= 0) return;

    const buyerLabel = sellBuyer.trim() ? ` · ${sellBuyer.trim()}` : "";
    const saleDesc = `${sellCrop} (${qty} Qtl @ ₹${rate}/Qtl${buyerLabel})`;

    const newItem: LedgerTransaction = {
      id: `tx-sell-${Date.now()}`,
      type: "income",
      category: "Harvest Sale",
      description: saleDesc,
      amount: sellTotalRevenue,
      date: date || new Date().toISOString().slice(0, 10),
    };
    persistEntries([newItem, ...entries]);

    if (syncToMandi) {
      try {
        const rawLots = window.localStorage.getItem(LOTS_KEY);
        const existingLots = rawLots ? (JSON.parse(rawLots) as unknown[]) : [];
        const mandiLot = {
          id: `lot-ledger-${Date.now()}`,
          crop: sellCrop,
          quantityQtl: qty,
          askPrice: rate,
          district: identity.district,
          sellerUid: identity.uid,
          createdAt: date || "Today",
          status: "sold",
        };
        window.localStorage.setItem(
          LOTS_KEY,
          JSON.stringify([mandiLot, ...existingLots])
        );
      } catch {
        // ignore
      }
    }

    setSellBuyer("");
    emitToast(
      `Harvest Sale recorded: +₹${sellTotalRevenue.toLocaleString("en-IN")}`,
      "success"
    );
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
    emitToast("Profit Ledger CSV downloaded", "success");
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

  const filteredEntries = entries.filter((e) => {
    if (filter === "all") return true;
    if (filter === "sales") return e.category === "Harvest Sale";
    return e.type === filter;
  });

  const activeCategoryList =
    mode === "spend" ? SPEND_CATEGORIES : INCOME_CATEGORIES;

  return (
    <div className="space-y-6">
      {/* 1. Live Financial KPI Strip */}
      <div className="agro-card p-4 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[#172213] flex items-center gap-2">
              <Wallet className="h-4 w-4 text-[#336021]" />
              <span>
                {tr("Profit & Spend Tracker", "मुनाफा और खर्च खाता", "লাভ ও খরচের খাতা")}
              </span>
            </h2>
            <p className="text-xs text-[#4A5544] mt-0.5">
              {tr(
                "Track season harvest sales, input spend, and net farm margin offline.",
                "फसल बिक्री, खाद खर्च और शुद्ध मुनाफा ऑफ़लाइन ट्रैक करें।",
                "ফসল বিক্রয় ও চাষের খরচ হিসাব রাখুন এবং তাৎক্ষণিক নিট লাভ দেখুন।"
              )}
            </p>
          </div>
          <div className="grid grid-cols-2 sm:flex items-center gap-2 w-full sm:w-auto sm:justify-end">
            <button
              type="button"
              onClick={handleExportCsv}
              className="btn-secondary tap-target inline-flex items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold whitespace-nowrap cursor-pointer"
            >
              <Download className="h-3.5 w-3.5 text-[#336021] shrink-0" />
              <span>{tr("Export CSV", "CSV डाउनलोड", "CSV ডাউনলোড")}</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="tap-target inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#D8D1BD] bg-[#F4F2EF] px-3.5 py-2 text-xs font-semibold text-[#4A5544] hover:bg-[#ECE8DF] hover:text-[#172213] transition-colors whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5 shrink-0" />
              <span>{tr("Reset", "रीसेट", "রিসেট")}</span>
            </button>
          </div>
        </div>

        {/* 3 KPI Cards */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#336021]/25 bg-[#EBF2E7] p-4">
            <div className="flex items-center justify-between text-[11px] font-semibold text-[#336021]">
              <span>{tr("Total Harvest Income", "कुल फसल आय", "মোট ফসল আয়")}</span>
              <TrendingUp className="h-3.5 w-3.5" />
            </div>
            <div className="num-inr mt-1.5 text-2xl font-bold text-[#336021]">
              ₹{totalIncome.toLocaleString("en-IN")}
            </div>
          </div>

          <div className="rounded-2xl border border-[#E68C3A]/45 bg-[#FDF2E6] p-4">
            <div className="flex items-center justify-between text-[11px] font-semibold text-[#9A4A0B]">
              <span>{tr("Total Spend / Input Cost", "कुल लागत / खर्च", "মোট খরচ")}</span>
              <TrendingDown className="h-3.5 w-3.5 text-[#9A4A0B]" />
            </div>
            <div className="num-inr mt-1.5 text-2xl font-bold text-[#9A4A0B]">
              ₹{totalSpend.toLocaleString("en-IN")}
            </div>
          </div>

          <div className="rounded-2xl border border-[#D8D1BD] bg-white p-4">
            <div className="flex items-center justify-between text-[11px] font-semibold text-[#4A5544]">
              <span>{tr("Net Farm Profit", "शुद्ध मुनाफा", "নিট লাভ")}</span>
              <span
                className={`rounded-full px-2 py-0.5 font-mono text-[11px] font-bold tabular-nums ${
                  netProfit >= 0
                    ? "bg-[#EBF2E7] text-[#336021]"
                    : "bg-[#FBECEB] text-[#9E2A2B]"
                }`}
              >
                {marginPct}% {tr("Margin", "मार्जिन", "মার্জিন")}
              </span>
            </div>
            <div
              className={`num-inr mt-1.5 text-2xl font-bold ${
                netProfit >= 0 ? "text-[#336021]" : "text-[#9E2A2B]"
              }`}
            >
              {netProfit < 0 ? "-" : ""}₹
              {Math.abs(netProfit).toLocaleString("en-IN")}
            </div>
          </div>
        </div>

        {/* Income vs Spend Visual Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-medium text-[#4A5544]">
            <span>
              {tr("Income Share", "आय अनुपात", "আয়ের অনুপাত")}{" "}
              <strong className="font-mono text-[#336021] tabular-nums">
                {incomeSharePct}%
              </strong>
            </span>
            <span>
              {tr("Spend Share", "खर्च अनुपात", "খরচের অনুপাত")}{" "}
              <strong className="font-mono text-[#9A4A0B] tabular-nums">
                {spendSharePct}%
              </strong>
            </span>
          </div>
          <div className="flex h-3 w-full overflow-hidden rounded-full bg-[#ECE8DF]">
            <div
              style={{ width: `${incomeSharePct}%` }}
              className="bg-[#336021] transition-[width] duration-300"
            />
            <div
              style={{ width: `${spendSharePct}%` }}
              className="bg-[#E68C3A] transition-[width] duration-300"
            />
          </div>
        </div>
      </div>

      {/* 2. Spacious 2-Row Entry Form with 3-Mode Switcher */}
      <div className="agro-card p-4 sm:p-6 space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="text-sm font-bold text-[#172213]">
            {tr("Record Transaction or Harvest Sale", "लेन-देन या फसल बिक्री दर्ज करें", "লেনদেন বা ফসল বিক্রয় যোগ করুন")}
          </h3>

          {/* 3-Mode Entry Switcher */}
          <div className="grid grid-cols-3 gap-1 rounded-xl border border-[#D8D1BD] bg-[#ECE8DF] p-1 text-xs">
            <button
              type="button"
              onClick={() => handleModeSwitch("spend")}
              className={`rounded-lg px-3 py-2 font-semibold transition-colors cursor-pointer ${
                mode === "spend"
                  ? "border border-[#9E2A2B]/30 bg-[#FBECEB] text-[#9E2A2B] shadow-xs"
                  : "text-[#4A5544] hover:text-[#172213]"
              }`}
            >
              {tr("Spend (-)", "खर्च (-)", "খরচ (-)")}
            </button>
            <button
              type="button"
              onClick={() => handleModeSwitch("income")}
              className={`rounded-lg px-3 py-2 font-semibold transition-colors cursor-pointer ${
                mode === "income"
                  ? "border border-[#336021]/30 bg-[#EBF2E7] text-[#336021] shadow-xs"
                  : "text-[#4A5544] hover:text-[#172213]"
              }`}
            >
              {tr("Income (+)", "आय (+)", "আয় (+)")}
            </button>
            <button
              type="button"
              onClick={() => handleModeSwitch("sell")}
              className={`inline-flex items-center justify-center gap-1 rounded-lg px-3 py-2 font-semibold transition-colors cursor-pointer ${
                mode === "sell"
                  ? "border border-[#E68C3A]/55 bg-[#FDF2E6] text-[#9A4A0B] shadow-xs"
                  : "text-[#4A5544] hover:text-[#172213]"
              }`}
            >
              <Store className="h-3.5 w-3.5" />
              <span>{tr("Sell Harvest (+)", "फसल बेचें (+)", "ফসল বিক্রয় (+)")}</span>
            </button>
          </div>
        </div>

        {mode !== "sell" ? (
          <form onSubmit={handleAddEntry} className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
              {/* Category Custom Dropdown */}
              <div ref={catRef} className="relative space-y-1 lg:col-span-4">
                <label className="text-xs font-semibold text-[#4A5544]">
                  {tr("Category", "श्रेणी", "বিভাগ")}
                </label>
                <button
                  type="button"
                  onClick={() => setCatOpen((o) => !o)}
                  aria-expanded={catOpen}
                  aria-label="Select Entry Category"
                  className="tap-target flex w-full items-center justify-between rounded-xl border border-[#D8D1BD] bg-[#F4F2EF] px-3.5 py-2.5 text-xs font-semibold text-[#172213] hover:border-[#336021] cursor-pointer"
                >
                  <span className="truncate">{category}</span>
                  <ChevronDown className="h-4 w-4 text-[#6C7566] shrink-0" />
                </button>
                {catOpen && (
                  <div className="absolute left-0 z-30 mt-1.5 w-full rounded-2xl border border-[#D8D1BD] bg-white p-1.5 shadow-[0_12px_30px_rgba(23,34,19,0.12)]">
                    {activeCategoryList.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => {
                          setCategory(cat);
                          setCatOpen(false);
                        }}
                        className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs cursor-pointer ${
                          category === cat
                            ? "bg-[#EBF2E7] font-semibold text-[#336021]"
                            : "text-[#4A5544] hover:bg-[#ECE8DF]"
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
              <div className="space-y-1 lg:col-span-4">
                <label className="text-xs font-semibold text-[#4A5544]">
                  {tr("Item Description", "विवरण", "বিবরণ")}
                </label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={tr(
                    "e.g. Urea 2 bags or Krishak Bandhu",
                    "जैसे: यूरिया 2 बोरी",
                    "যেমন: ইউরিয়া ২ বস্তা"
                  )}
                  required
                  className="min-h-[44px] w-full rounded-xl border border-[#D8D1BD] bg-[#F4F2EF] px-3.5 py-2.5 text-xs text-[#172213] placeholder:text-[#6C7566] focus:border-[#336021] focus:bg-white focus:outline-none"
                />
              </div>

              {/* Amount */}
              <div className="space-y-1 lg:col-span-2">
                <label className="text-xs font-semibold text-[#4A5544]">
                  {tr("Amount (₹)", "राशि (₹)", "টাকা (₹)")}
                </label>
                <input
                  type="number"
                  min={1}
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="1200"
                  required
                  className="min-h-[44px] w-full rounded-xl border border-[#D8D1BD] bg-[#F4F2EF] px-3.5 py-2.5 text-xs font-mono text-[#172213] tabular-nums focus:border-[#336021] focus:bg-white focus:outline-none"
                />
              </div>

              {/* Date */}
              <div className="space-y-1 lg:col-span-2">
                <label className="text-xs font-semibold text-[#4A5544]">
                  {tr("Date", "दिनांक", "তারিখ")}
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="min-h-[44px] w-full rounded-xl border border-[#D8D1BD] bg-[#F4F2EF] px-3 py-2.5 text-xs font-mono text-[#172213] focus:border-[#336021] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D8D1BD] bg-[#F4F2EF] px-4 py-3">
              <div className="text-xs text-[#4A5544] min-w-0">
                <span className="font-semibold text-[#172213]">{category}</span>
                {description.trim() && (
                  <span className="text-[#4A5544]"> · {description.trim()}</span>
                )}
                <span className="mx-1.5 text-[#6C7566]">·</span>
                <strong
                  className={`num-inr font-bold ${
                    mode === "spend" ? "text-[#9E2A2B]" : "text-[#336021]"
                  }`}
                >
                  {mode === "spend" ? "-₹" : "+₹"}
                  {(Number(amount) > 0 ? Math.round(Number(amount)) : 0).toLocaleString(
                    "en-IN"
                  )}
                </strong>
              </div>
              <button
                type="submit"
                className="btn-primary agro-cta-ripple tap-target inline-flex items-center justify-center gap-1.5 rounded-xl px-5 py-2.5 text-xs font-semibold cursor-pointer shrink-0"
              >
                <Plus className="h-4 w-4" />
                <span>{tr("Add Entry", "एंट्री जोड़ें", "এন্ট্রি যোগ করুন")}</span>
              </button>
            </div>
          </form>
        ) : (
          /* Dedicated Sell Harvest (+) Form */
          <form onSubmit={handleRecordHarvestSale} className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
              {/* Crop Sold Custom Dropdown */}
              <div ref={sellCropRef} className="relative space-y-1 lg:col-span-4">
                <label className="text-xs font-semibold text-[#4A5544]">
                  {tr("Crop Sold", "बेची गई फसल", "বিক্রিত ফসল")}
                </label>
                <button
                  type="button"
                  onClick={() => setSellCropOpen((o) => !o)}
                  className="tap-target flex w-full items-center justify-between rounded-xl border border-[#D8D1BD] bg-[#F4F2EF] px-3.5 py-2.5 text-xs font-semibold text-[#172213] hover:border-[#336021] cursor-pointer"
                >
                  <span className="truncate">{sellCrop}</span>
                  <ChevronDown className="h-4 w-4 text-[#6C7566] shrink-0" />
                </button>
                {sellCropOpen && (
                  <div className="absolute left-0 z-30 mt-1.5 w-full rounded-2xl border border-[#D8D1BD] bg-white p-1.5 shadow-[0_12px_30px_rgba(23,34,19,0.12)]">
                    {SELL_CROPS.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => {
                          setSellCrop(c);
                          setSellCropOpen(false);
                        }}
                        className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs cursor-pointer ${
                          sellCrop === c
                            ? "bg-[#EBF2E7] font-semibold text-[#336021]"
                            : "text-[#4A5544] hover:bg-[#ECE8DF]"
                        }`}
                      >
                        <span>{c}</span>
                        {sellCrop === c && <Check className="h-3.5 w-3.5" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Quantity (Quintals) */}
              <div className="space-y-1 lg:col-span-2">
                <label className="text-xs font-semibold text-[#4A5544]">
                  {tr("Quantity (Qtl)", "मात्रा (क्विं.)", "পরিমাণ (কুই.)")}
                </label>
                <input
                  type="number"
                  min={0.5}
                  step={0.5}
                  value={sellQty}
                  onChange={(e) => setSellQty(e.target.value)}
                  required
                  className="min-h-[44px] w-full rounded-xl border border-[#D8D1BD] bg-[#F4F2EF] px-3.5 py-2.5 text-xs font-mono text-[#172213] tabular-nums focus:border-[#336021] focus:bg-white focus:outline-none"
                />
              </div>

              {/* Sale Rate (₹ / Qtl) */}
              <div className="space-y-1 lg:col-span-2">
                <label className="text-xs font-semibold text-[#4A5544]">
                  {tr("Sale Rate (₹/Qtl)", "दर (₹/क्विं.)", "দর (₹/কুই.)")}
                </label>
                <input
                  type="number"
                  min={100}
                  value={sellRate}
                  onChange={(e) => setSellRate(e.target.value)}
                  required
                  className="min-h-[44px] w-full rounded-xl border border-[#D8D1BD] bg-[#F4F2EF] px-3.5 py-2.5 text-xs font-mono text-[#172213] tabular-nums focus:border-[#336021] focus:bg-white focus:outline-none"
                />
              </div>

              {/* Buyer / Mandi Name */}
              <div className="space-y-1 lg:col-span-2">
                <label className="text-xs font-semibold text-[#4A5544]">
                  {tr("Buyer / Mandi", "खरीदार / मंडी", "ক্রেতা / মান্ডি")}
                </label>
                <input
                  type="text"
                  value={sellBuyer}
                  onChange={(e) => setSellBuyer(e.target.value)}
                  placeholder="Memari Mandi"
                  className="min-h-[44px] w-full rounded-xl border border-[#D8D1BD] bg-[#F4F2EF] px-3.5 py-2.5 text-xs text-[#172213] placeholder:text-[#6C7566] focus:border-[#336021] focus:bg-white focus:outline-none"
                />
              </div>

              {/* Date */}
              <div className="space-y-1 lg:col-span-2">
                <label className="text-xs font-semibold text-[#4A5544]">
                  {tr("Date", "दिनांक", "তারিখ")}
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="min-h-[44px] w-full rounded-xl border border-[#D8D1BD] bg-[#F4F2EF] px-3 py-2.5 text-xs font-mono text-[#172213] focus:border-[#336021] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E68C3A]/45 bg-[#FDF2E6] px-4 py-3">
              <div className="space-y-1.5">
                <div className="text-xs text-[#172213]">
                  {tr("Sell Harvest:", "फसल बिक्री:", "ফসল বিক্রয়:")}{" "}
                  <span className="font-semibold text-[#172213]">
                    {sellCrop} · {Number(sellQty) || 0} Qtl ×{" "}
                    <span className="num-inr">
                      ₹{(Number(sellRate) || 0).toLocaleString("en-IN")}
                    </span>
                  </span>{" "}
                  ={" "}
                  <strong className="num-inr text-base font-bold text-[#9A4A0B]">
                    +₹{sellTotalRevenue.toLocaleString("en-IN")}
                  </strong>
                </div>
                <label className="inline-flex items-center gap-2 text-[11px] text-[#4A5544] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={syncToMandi}
                    onChange={(e) => setSyncToMandi(e.target.checked)}
                    className="h-3.5 w-3.5 accent-[#336021]"
                  />
                  <span>
                    {tr(
                      "Also record in Direct Mandi Sale Listings",
                      "सीधी मंडी बिक्री सूची में भी जोड़ें",
                      "সরাসরি মান্ডি বিক্রয় তালিকায় যোগ করুন"
                    )}
                  </span>
                </label>
              </div>

              <button
                type="submit"
                className="btn-harvest tap-target inline-flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-xs font-bold shadow-xs cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>
                  Record Harvest Sale (
                  <span className="num-inr">
                    +₹{sellTotalRevenue.toLocaleString("en-IN")}
                  </span>
                  )
                </span>
              </button>
            </div>
          </form>
        )}
      </div>

      {/* 3. Itemized Spend & Income History */}
      <div className="agro-card p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-sm font-bold text-[#172213]">
            {tr("Transaction History", "लेन-देन इतिहास", "লেনদেনের তালিকা")}
          </h3>

          {/* Filter Pills: All | Sales | Income | Spend */}
          <div className="flex items-center gap-1 rounded-full border border-[#D8D1BD] bg-[#ECE8DF] p-1 text-xs">
            {(["all", "sales", "income", "spend"] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`min-h-[36px] inline-flex items-center rounded-lg px-3 py-1.5 font-semibold capitalize transition-colors cursor-pointer ${
                  filter === f
                    ? "bg-white text-[#172213] shadow-xs"
                    : "text-[#4A5544] hover:text-[#172213]"
                }`}
              >
                {f === "all"
                  ? tr("All", "सभी", "সব")
                  : f === "sales"
                    ? tr("Sales", "बिक्री", "বিক্রয়")
                    : f === "income"
                      ? tr("Income", "आय", "আয়")
                      : tr("Spend", "खर्च", "খরচ")}
              </button>
            ))}
          </div>
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#D8D1BD] text-[#6C7566]">
                <th className="pb-2.5 font-semibold">{tr("Date", "दिनांक", "তারিখ")}</th>
                <th className="pb-2.5 font-semibold">{tr("Description", "विवरण", "বিবরণ")}</th>
                <th className="pb-2.5 font-semibold">{tr("Category", "श्रेणी", "বিভাগ")}</th>
                <th className="pb-2.5 font-semibold text-right">
                  {tr("Amount (₹)", "राशि (₹)", "পরিমাণ (₹)")}
                </th>
                <th className="pb-2.5 font-semibold text-right">
                  {tr("Action", "हटाएं", "মুছুন")}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D8D1BD]/60">
              {filteredEntries.map((item) => (
                <tr key={item.id} className="hover:bg-[#F4F2EF]">
                  <td className="py-3 font-mono text-[#6C7566] tabular-nums">
                    {formatLedgerDate(item.date)}
                  </td>
                  <td className="py-3 font-semibold text-[#172213]">
                    {item.description}
                  </td>
                  <td className="py-3">
                    <span className="rounded-full border border-[#D8D1BD] bg-[#ECE8DF] px-2.5 py-1 text-[11px] font-medium text-[#172213]">
                      {item.category}
                    </span>
                  </td>
                  <td
                    className={`num-inr py-3 text-right font-bold ${
                      item.type === "income" ? "text-[#336021]" : "text-[#9E2A2B]"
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
                      className="rounded-lg p-1.5 text-[#6C7566] hover:bg-[#FBECEB] hover:text-[#9E2A2B] transition-colors cursor-pointer"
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
              className="flex items-center justify-between gap-3 rounded-xl border border-[#D8D1BD] bg-[#F4F2EF] p-3.5 text-xs"
            >
              <div className="space-y-1 min-w-0">
                <div className="font-bold text-[#172213] truncate">
                  {item.description}
                </div>
                <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#4A5544]">
                  <span className="font-mono">{formatLedgerDate(item.date)}</span>
                  <span className="rounded-full bg-white px-2 py-0.5 border border-[#D8D1BD] text-[#172213]">
                    {item.category}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span
                  className={`num-inr font-bold ${
                    item.type === "income" ? "text-[#336021]" : "text-[#9E2A2B]"
                  }`}
                >
                  {item.type === "income" ? "+₹" : "-₹"}
                  {item.amount.toLocaleString("en-IN")}
                </span>
                <button
                  type="button"
                  onClick={() => handleDelete(item.id)}
                  aria-label={`Delete ${item.description}`}
                  className="rounded-lg p-1.5 text-[#6C7566] hover:bg-[#FBECEB] hover:text-[#9E2A2B] transition-colors cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {filteredEntries.length === 0 && (
          <div className="py-8 text-center text-xs text-[#6C7566]">
            {tr("No matching transactions.", "कोई लेन-देन नहीं मिला।", "কোনো লেনদেন পাওয়া যায়নি।")}
          </div>
        )}
      </div>
    </div>
  );
}
