"use client";

import React, { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CloudSun, Calculator, Sparkles, Stethoscope, Store, Wallet } from "lucide-react";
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

  const tabs: { key: TabKey; label: string; icon: React.ReactNode }[] = [
    {
      key: "overview",
      label: tr("Weather & District", "मौसम और जिला", "আবহাওয়া ও জেলা"),
      icon: <CloudSun className="h-4 w-4" />,
    },
    {
      key: "npk",
      label: tr("Seed & NPK", "बीज और खाद", "বীজ ও সার"),
      icon: <Calculator className="h-4 w-4" />,
    },
    {
      key: "doctor",
      label: tr("Crop Doctor & Camera", "फसल डॉक्टर", "ফসল ডাক্তার"),
      icon: <Stethoscope className="h-4 w-4" />,
    },
    {
      key: "mandi",
      label: tr("Mandi & Sell", "मंडी और बिक्री", "মান্ডি ও বিক্রয়"),
      icon: <Store className="h-4 w-4" />,
    },
    {
      key: "ledger",
      label: tr("Profit & Spend", "मुनाफा और खर्च", "লাভ ও খরচ"),
      icon: <Wallet className="h-4 w-4" />,
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 pb-28 md:pb-16">
      {/* Stacked Workspace Header ABOVE 5-Tab Bar */}
      <div className="mb-6 flex flex-col gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-emerald-800">
            {tr("Farmer & Buyer Workspace", "किसान और खरीदार वर्कस्पेस", "কৃষক ও ক্রেতা ওয়ার্কস্পেস")}
          </span>
          <h1 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-[#111814]">
            {tr("Seed to Sale Command Center", "बीज से बिक्री नियंत्रण केंद्र", "বীজ থেকে বিক্রয় নিয়ন্ত্রণ কেন্দ্র")}
          </h1>
        </div>

        <div
          role="tablist"
          aria-label="Workspace tools"
          className="flex w-full sm:w-fit items-center gap-1.5 overflow-x-auto rounded-2xl border border-zinc-200/80 bg-white p-1.5 shadow-xs"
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
                className={`tap-target shrink-0 inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? "bg-[#047857] text-white shadow-xs"
                    : "text-zinc-600 hover:bg-zinc-50 hover:text-[#111814]"
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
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
              className="inline-flex w-full sm:w-auto rounded-2xl border border-zinc-200/80 bg-white p-1 shadow-xs"
            >
              <button
                type="button"
                role="tab"
                aria-selected={npkMode === "advisor"}
                onClick={() => setNpkMode("advisor")}
                className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  npkMode === "advisor"
                    ? "bg-[#047857] text-white shadow-xs"
                    : "text-zinc-600 hover:bg-zinc-50 hover:text-[#111814]"
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>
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
                className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  npkMode === "calculator"
                    ? "bg-[#111814] text-white shadow-xs"
                    : "text-zinc-600 hover:bg-zinc-50 hover:text-[#111814]"
                }`}
              >
                <Calculator className="h-3.5 w-3.5" />
                <span>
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
          <div className="h-96 animate-pulse rounded-3xl border border-zinc-200 bg-white" />
        </div>
      }
    >
      <WorkspaceContent />
    </Suspense>
  );
}
