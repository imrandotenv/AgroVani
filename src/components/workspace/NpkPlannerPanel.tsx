"use client";

import React, { useState } from "react";
import { Calculator, Sprout } from "lucide-react";
import { CROP_NPK_PRESETS } from "@/data/wbDistricts";
import { useLanguage } from "@/context/LanguageContext";

export function NpkPlannerPanel() {
  const { lang, t } = useLanguage();
  const [cropId, setCropId] = useState(CROP_NPK_PRESETS[0].id);
  const [bigha, setBigha] = useState(2);

  const preset =
    CROP_NPK_PRESETS.find((c) => c.id === cropId) || CROP_NPK_PRESETS[0];

  const safeBigha = Math.max(0.5, Math.min(100, bigha || 1));

  return (
    <div className="agro-card p-6 space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-bold text-[#111814] flex items-center gap-2">
            <Calculator className="h-4 w-4 text-[#047857]" />
            <span>
              {t(
                "West Bengal Bigha Seed & NPK Planner",
                "পশ্চিমবঙ্গ বিঘা ভিত্তিক বীজ ও সার ক্যালকুলেটর"
              )}
            </span>
          </h2>
          <p className="text-xs text-zinc-500 mt-0.5">
            {t(
              "1 WB Bigha ≈ 0.33 Acre (14,400 sq ft). Exact Urea, DAP & MOP quantities.",
              "১ বিঘা ≈ ০.৩৩ একর। সঠিক ইউরিয়া, DAP এবং MOP পরিমাণ।"
            )}
          </p>
        </div>
      </div>

      {/* Crop Selector Pills */}
      <div className="space-y-2">
        <label className="text-xs font-semibold text-zinc-700">
          {t("Select Crop", "ফসল নির্বাচন করুন")}
        </label>
        <div className="flex flex-wrap gap-2">
          {CROP_NPK_PRESETS.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCropId(c.id)}
              className={`tap-target inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                c.id === cropId
                  ? "border-[#047857] bg-[#047857] text-white"
                  : "border-zinc-200 bg-[#F7F9F8] text-zinc-700 hover:bg-zinc-100"
              }`}
            >
              <Sprout className="h-3.5 w-3.5" />
              <span>{lang === "bn" ? c.bnName : c.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Bigha Input */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 rounded-2xl border border-zinc-200/80 bg-[#F7F9F8] p-4">
        <div className="flex-1">
          <label className="text-xs font-semibold text-zinc-700">
            {t("Land Area (Bigha)", "জমির পরিমাণ (বিঘা)")}
          </label>
          <input
            type="range"
            min={0.5}
            max={20}
            step={0.5}
            value={safeBigha}
            onChange={(e) => setBigha(Number(e.target.value))}
            className="mt-2 w-full accent-[#047857] cursor-pointer"
          />
        </div>
        <div className="flex items-center gap-2">
          <input
            type="number"
            min={0.5}
            max={100}
            step={0.5}
            value={bigha}
            onChange={(e) => setBigha(Number(e.target.value))}
            className="w-24 rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-center font-mono text-sm font-bold text-[#111814] tabular-nums focus:border-[#047857] focus:outline-none"
          />
          <span className="text-xs font-semibold text-zinc-600">
            {t("Bigha", "বিঘা")}
          </span>
        </div>
      </div>

      {/* Tabular Output */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4">
          <div className="text-[11px] font-medium text-emerald-800">
            {t("Seed Required", "প্রয়োজনীয় বীজ")}
          </div>
          <div className="mt-1 font-mono text-2xl font-bold text-[#111814] tabular-nums">
            {(preset.seedKgPerBigha * safeBigha).toFixed(1)}{" "}
            <span className="text-xs font-normal text-zinc-600">kg</span>
          </div>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white p-4">
          <div className="text-[11px] font-medium text-zinc-500">
            {t("Urea (N)", "ইউরিয়া (N)")}
          </div>
          <div className="mt-1 font-mono text-2xl font-bold text-[#111814] tabular-nums">
            {Math.round(preset.ureaKgPerBigha * safeBigha)}{" "}
            <span className="text-xs font-normal text-zinc-500">kg</span>
          </div>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white p-4">
          <div className="text-[11px] font-medium text-zinc-500">
            {t("DAP (P)", "ডিএপি (P)")}
          </div>
          <div className="mt-1 font-mono text-2xl font-bold text-[#111814] tabular-nums">
            {Math.round(preset.dapKgPerBigha * safeBigha)}{" "}
            <span className="text-xs font-normal text-zinc-500">kg</span>
          </div>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white p-4">
          <div className="text-[11px] font-medium text-zinc-500">
            {t("MOP (K)", "এমওপি (K)")}
          </div>
          <div className="mt-1 font-mono text-2xl font-bold text-[#111814] tabular-nums">
            {Math.round(preset.mopKgPerBigha * safeBigha)}{" "}
            <span className="text-xs font-normal text-zinc-500">kg</span>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-xs text-zinc-600">
        <span>
          {t("Row Spacing:", "দূরত্ব:")}{" "}
          <strong className="text-[#111814] font-mono">{preset.spacing}</strong>
        </span>
        <span>
          {t("Maturity:", "ফসল ওঠার সময়:")}{" "}
          <strong className="text-[#111814] font-mono">{preset.harvestDays}</strong>
        </span>
      </div>
    </div>
  );
}
