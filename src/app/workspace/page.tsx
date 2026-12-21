"use client";

import React, { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  CloudSun,
  Calculator,
  Sparkles,
  Stethoscope,
  Store,
  Wallet,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { WeatherRadarPanel } from "@/components/workspace/WeatherRadarPanel";
import { SmartCropAdvisor } from "@/components/workspace/SmartCropAdvisor";
import { SeedNpkCalculator } from "@/components/SeedNpkCalculator";
import { CropHealthDoctor } from "@/components/CropHealthDoctor";
import { MandiDirectSell } from "@/components/workspace/MandiDirectSell";
import { ProfitSpendTracker } from "@/components/ProfitSpendTracker";

type TabKey = "overview" | "npk" | "doctor" | "mandi" | "ledger";

const VALID_TABS: TabKey[] = ["overview", "npk", "doctor", "mandi", "ledger"];

function WorkspaceContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { tr } = useLanguage();
  const [npkMode, setNpkMode] = useState<"advisor" | "calculator">("advisor");

  const paramTab = searchParams.get("tab") as TabKey | null;
  const activeTab: TabKey =
    paramTab && VALID_TABS.includes(paramTab) ? paramTab : "overview";

  const handleTabChange = (tab: TabKey) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", tab);
    router.replace(`/workspace?${params.toString()}`, { scroll: false });
  };

  const tabs: {
    key: TabKey;
    label: string;
    mobileLabel: string;
    icon: React.ReactNode;
    mobileIcon: React.ReactNode;
  }[] = [
    {
      key: "overview",
      label: tr("Weather & District", "मौसम और जिला", "আবহাওয়া ও জেলা"),
      mobileLabel: tr("Weather", "मौसम", "আবহাওয়া"),
      icon: <CloudSun className="h-4 w-4" />,
      mobileIcon: <CloudSun className="h-4 w-4 shrink-0" />,
    },
    {
      key: "npk",
      label: tr("Seed & NPK", "बीज और खाद", "বীজ ও সার"),
      mobileLabel: tr("NPK", "NPK", "NPK"),
      icon: <Calculator className="h-4 w-4" />,
      mobileIcon: <Calculator className="h-4 w-4 shrink-0" />,
    },
    {
      key: "doctor",
      label: tr("Crop Doctor & Camera", "फसल डॉक्टर", "ফসল ডাক্তার"),
      mobileLabel: tr("Doctor", "डॉक्टर", "ডাক্তার"),
      icon: <Stethoscope className="h-4 w-4" />,
      mobileIcon: <Stethoscope className="h-4 w-4 shrink-0" />,
    },
    {
      key: "mandi",
      label: tr("Mandi & Sell", "मंडी और बिक्री", "মান্ডি ও বিক্রয়"),
      mobileLabel: tr("Mandi", "मंडी", "মান্ডি"),
      icon: <Store className="h-4 w-4" />,
      mobileIcon: <Store className="h-4 w-4 shrink-0" />,
    },
    {
      key: "ledger",
      label: tr("Profit & Spend", "मुनाफा और खर्च", "লাভ ও খরচ"),
      mobileLabel: tr("Ledger", "खाता", "খাতা"),
      icon: <Wallet className="h-4 w-4" />,
      mobileIcon: <Wallet className="h-4 w-4 shrink-0" />,
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:py-7 sm:px-6 lg:px-8 pb-28 md:pb-24">
      {/* Compact Single-Row Workspace Command Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 mb-5 sm:mb-6">
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#172213] whitespace-nowrap">
          {tr("Seed to Sale Workspace", "बीज से बिक्री वर्कस्पेस", "বীজ থেকে বিক্রয় ওয়ার্কস্পেস")}
        </h1>

        {/* Mobile 5-Column Segmented Icon + Short Label Bar (< md) */}
        <div
          role="tablist"
          aria-label="Workspace tools mobile"
          className="grid grid-cols-5 gap-1 bg-[#ECE8DF] border border-[#D8D1BD] p-1 rounded-xl md:hidden"
        >
          {tabs.map((tab) => {
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleTabChange(tab.key)}
                className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-lg px-1 py-1.5 text-[11px] font-medium transition-colors cursor-pointer ${
                  active
                    ? "bg-[#336021] text-[#FFFFFF] shadow-xs font-semibold"
                    : "bg-transparent text-[#4A5544] hover:bg-white/75 hover:text-[#172213]"
                }`}
              >
                {tab.mobileIcon}
                <span className="truncate max-w-full whitespace-nowrap">{tab.mobileLabel}</span>
              </button>
            );
          })}
        </div>

        {/* Desktop / Tablet Full-Label Tab Bar (>= md) */}
        <div
          role="tablist"
          aria-label="Workspace tools"
          className="hidden md:flex w-fit items-center gap-1 rounded-2xl border border-[#D8D1BD] bg-[#ECE8DF] p-1 shadow-xs"
        >
          {tabs.map((tab) => {
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleTabChange(tab.key)}
                className={`tap-target shrink-0 inline-flex min-h-[40px] items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? "bg-[#336021] text-white shadow-xs"
                    : "bg-transparent text-[#4A5544] hover:bg-white/75 hover:text-[#172213]"
                }`}
              >
                {tab.icon}
                <span className="whitespace-nowrap">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Panel */}
      {activeTab === "overview" && <WeatherRadarPanel />}
      {activeTab === "npk" && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              role="tablist"
              aria-label="Seed and NPK modes"
              className="grid grid-cols-2 sm:inline-flex w-full sm:w-auto rounded-2xl border border-[#D8D1BD] bg-[#ECE8DF] p-1 shadow-xs gap-1 sm:gap-0"
            >
              <button
                type="button"
                role="tab"
                aria-selected={npkMode === "advisor"}
                onClick={() => setNpkMode("advisor")}
                className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-2.5 sm:px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  npkMode === "advisor"
                    ? "bg-[#336021] text-[#FFFFFF] shadow-xs"
                    : "text-[#4A5544] hover:bg-[#FFFFFF] hover:text-[#172213]"
                }`}
              >
                <Sparkles className="h-3.5 w-3.5 shrink-0" />
                <span className="sm:hidden">
                  {tr("AI Weather Plan", "AI मौसम प्लान", "AI আবহাওয়া প্ল্যান")}
                </span>
                <span className="hidden sm:inline">
                  {tr(
                    "AI Weather-Smart Schedule",
                    "AI मौसम-स्मार्ट अनुसूची",
                    "AI আবহাওয়া-স্মার্ট সময়সূচি"
                  )}
                </span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={npkMode === "calculator"}
                onClick={() => setNpkMode("calculator")}
                className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-2.5 sm:px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  npkMode === "calculator"
                    ? "bg-[#336021] text-[#FFFFFF] shadow-xs"
                    : "text-[#4A5544] hover:bg-[#FFFFFF] hover:text-[#172213]"
                }`}
              >
                <Calculator className="h-3.5 w-3.5 shrink-0" />
                <span className="sm:hidden">
                  {tr("Quick NPK Calc", "त्वरित NPK", "দ্রুত NPK")}
                </span>
                <span className="hidden sm:inline">
                  {tr(
                    "Quick Bigha NPK Calculator",
                    "त्वरित बीघा NPK कैलकुलेटर",
                    "দ্রুত বিঘা NPK ক্যালকুলেটর"
                  )}
                </span>
              </button>
            </div>
          </div>

          {npkMode === "advisor" ? <SmartCropAdvisor /> : <SeedNpkCalculator />}
        </div>
      )}
      {activeTab === "doctor" && <CropHealthDoctor />}
      {activeTab === "mandi" && <MandiDirectSell />}
      {activeTab === "ledger" && <ProfitSpendTracker />}
    </div>
  );
}

export default function WorkspacePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="h-96 animate-pulse rounded-3xl border border-[#D8D1BD] bg-[#ECE8DF]" />
        </div>
      }
    >
      <WorkspaceContent />
    </Suspense>
  );
}
