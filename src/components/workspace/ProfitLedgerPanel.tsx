"use client";

import React, { useEffect, useState } from "react";
import { Wallet, Plus, Trash2 } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

interface LedgerEntry {
  id: string;
  type: "income" | "expense";
  label: string;
  amount: number;
  date: string;
}

const LEDGER_KEY = "agronova_profit_ledger_v1";

export function ProfitLedgerPanel() {
  const { t } = useLanguage();
  const [entries, setEntries] = useState<LedgerEntry[]>([]);
  const [type, setType] = useState<"income" | "expense">("income");
  const [label, setLabel] = useState("");
  const [amount, setAmount] = useState("");

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      try {
        const raw = window.localStorage.getItem(LEDGER_KEY);
        if (raw) {
          setEntries(JSON.parse(raw));
        } else {
          const seed: LedgerEntry[] = [
            {
              id: "e-1",
              type: "income",
              label: "Swarna Paddy Sale (18 Qtl @ Memari Mandi)",
              amount: 42120,
              date: "2026-11-28",
            },
            {
              id: "e-2",
              type: "expense",
              label: "Seeds, Urea, DAP & Labour (2 Bigha)",
              amount: 14800,
              date: "2026-11-10",
            },
          ];
          setEntries(seed);
          window.localStorage.setItem(LEDGER_KEY, JSON.stringify(seed));
        }
      } catch {
        // ignore
      }
    });
    return () => cancelAnimationFrame(id);
  }, []);

  const saveEntries = (next: LedgerEntry[]) => {
    setEntries(next);
    try {
      window.localStorage.setItem(LEDGER_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(amount);
    if (!label.trim() || num <= 0) return;
    const item: LedgerEntry = {
      id: `e-${Date.now()}`,
      type,
      label: label.trim(),
      amount: num,
      date: new Date().toISOString().slice(0, 10),
    };
    saveEntries([item, ...entries]);
    setLabel("");
    setAmount("");
  };

  const handleDelete = (id: string) => {
    saveEntries(entries.filter((x) => x.id !== id));
  };

  const totalIncome = entries
    .filter((e) => e.type === "income")
    .reduce((acc, e) => acc + e.amount, 0);
  const totalExpense = entries
    .filter((e) => e.type === "expense")
    .reduce((acc, e) => acc + e.amount, 0);
  const netProfit = totalIncome - totalExpense;

  return (
    <div className="agro-card p-6 space-y-6">
      <div>
        <h2 className="text-base font-bold text-[#111814] flex items-center gap-2">
          <Wallet className="h-4 w-4 text-[#047857]" />
          <span>{t("Season Profit Ledger", "মৌসুমের লাভ-ক্ষতির খাতা")}</span>
        </h2>
        <p className="text-xs text-zinc-500 mt-0.5">
          {t(
            "Track harvest sales and input costs offline in your browser.",
            "ফসল বিক্রয় ও চাষের খরচ সহজেই হিসাব রাখুন।"
          )}
        </p>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4">
          <div className="text-[11px] font-medium text-emerald-800">
            {t("Harvest Income", "মোট আয়")}
          </div>
          <div className="mt-1 font-mono text-2xl font-bold text-[#047857] tabular-nums">
            ₹{totalIncome.toLocaleString("en-IN")}
          </div>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-[#F7F9F8] p-4">
          <div className="text-[11px] font-medium text-zinc-500">
            {t("Input Cost", "মোট খরচ")}
          </div>
          <div className="mt-1 font-mono text-2xl font-bold text-[#111814] tabular-nums">
            ₹{totalExpense.toLocaleString("en-IN")}
          </div>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white p-4">
          <div className="text-[11px] font-medium text-zinc-500">
            {t("Net Profit", "নিট লাভ")}
          </div>
          <div
            className={`mt-1 font-mono text-2xl font-bold tabular-nums ${
              netProfit >= 0 ? "text-[#047857]" : "text-red-600"
            }`}
          >
            ₹{netProfit.toLocaleString("en-IN")}
          </div>
        </div>
      </div>

      {/* Add Entry Form */}
      <form onSubmit={handleAdd} className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
        <div className="sm:col-span-3 flex rounded-xl border border-zinc-200 bg-[#F7F9F8] p-1">
          <button
            type="button"
            onClick={() => setType("income")}
            className={`flex-1 rounded-lg py-2 text-xs font-semibold cursor-pointer ${
              type === "income"
                ? "bg-[#047857] text-white"
                : "text-zinc-600 hover:text-zinc-900"
            }`}
          >
            {t("Income", "আয়")}
          </button>
          <button
            type="button"
            onClick={() => setType("expense")}
            className={`flex-1 rounded-lg py-2 text-xs font-semibold cursor-pointer ${
              type === "expense"
                ? "bg-[#B45309] text-white"
                : "text-zinc-600 hover:text-zinc-900"
            }`}
          >
            {t("Cost", "খরচ")}
          </button>
        </div>

        <input
          type="text"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          placeholder={t("Description (e.g. Mustard Sale)", "বিবরণ (যেমন: সরিষা বিক্রয়)")}
          className="sm:col-span-5 rounded-xl border border-zinc-200 bg-[#F7F9F8] px-3.5 py-2.5 text-xs text-[#111814] focus:border-[#047857] focus:bg-white focus:outline-none"
        />
        <input
          type="number"
          min={1}
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="₹ Amount"
          className="sm:col-span-2 rounded-xl border border-zinc-200 bg-[#F7F9F8] px-3.5 py-2.5 text-xs font-mono text-[#111814] focus:border-[#047857] focus:bg-white focus:outline-none"
        />
        <button
          type="submit"
          className="sm:col-span-2 tap-target inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#111814] px-4 py-2.5 text-xs font-semibold text-white hover:bg-zinc-800 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>{t("Add", "যোগ")}</span>
        </button>
      </form>

      {/* Entries */}
      <div className="space-y-2">
        {entries.map((entry) => (
          <div
            key={entry.id}
            className="flex items-center justify-between gap-3 rounded-xl border border-zinc-200/80 bg-[#F7F9F8] px-4 py-3 text-xs"
          >
            <div>
              <div className="font-semibold text-[#111814]">{entry.label}</div>
              <div className="text-[11px] text-zinc-500 font-mono">{entry.date}</div>
            </div>
            <div className="flex items-center gap-3">
              <span
                className={`font-mono font-bold tabular-nums ${
                  entry.type === "income" ? "text-[#047857]" : "text-[#B45309]"
                }`}
              >
                {entry.type === "income" ? "+" : "-"}₹
                {entry.amount.toLocaleString("en-IN")}
              </span>
              <button
                type="button"
                onClick={() => handleDelete(entry.id)}
                aria-label="Delete entry"
                className="rounded-lg p-1.5 text-zinc-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
