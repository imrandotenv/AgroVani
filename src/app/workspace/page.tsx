"use client";

import React, { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CloudSun, Calculator, Stethoscope, Store, Wallet } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { WeatherRadarPanel } from "@/components/workspace/WeatherRadarPanel";
import { NpkPlannerPanel } from "@/components/workspace/NpkPlannerPanel";
import { CropDoctorPanel } from "@/components/workspace/CropDoctorPanel";
import { MandiPanel } from "@/components/workspace/MandiPanel";
import { ProfitLedgerPanel } from "@/components/workspace/ProfitLedgerPanel";

type TabKey = "overview" | "npk" | "doctor" | "mandi" | "ledger";

const VALID_TABS: TabKey[] = ["overview", "npk", "doctor", "mandi", "ledger"];

function WorkspaceContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t } = useLanguage();

  const paramTab = searchParams.get("tab") as TabKey | null;
  const activeTab: TabKey =
    paramTab && VALID_TABS.includes(paramTab) ? paramTab : "overview";

  const handleTabChange = (tab: TabKey) => {
    router.replace(`/workspace?tab=${tab}`, { scroll: false });
  };

  const tabs: { key: TabKey; label: string; icon: React.ReactNode }[] = [
    {
      key: "overview",
      label: t("Weather & Radar", "আবহাওয়া ও রাডার"),
      icon: <CloudSun className="h-4 w-4" />,
    },
    {
      key: "npk",
      label: t("NPK Planner", "বীজ ও সার"),
      icon: <Calculator className="h-4 w-4" />,
    },
    {
      key: "doctor",
      label: t("Crop Doctor", "ফসল ডাক্তার"),
      icon: <Stethoscope className="h-4 w-4" />,
    },
    {
      key: "mandi",
      label: t("Direct Mandi", "সরাসরি মান্ডি"),
      icon: <Store className="h-4 w-4" />,
    },
    {
      key: "ledger",
      label: t("Profit Ledger", "লাভের খাতা"),
      icon: <Wallet className="h-4 w-4" />,
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 pb-24 md:pb-14">
      {/* Workspace Header & Tab Bar */}
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-emerald-800">
            {t("Farmer & Buyer Workspace", "কৃষক ও ক্রেতা ওয়ার্কস্পেস")}
          </span>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#111814]">
            {t("Seed to Sale Command Center", "বীজ থেকে বিক্রয় নিয়ন্ত্রণ কেন্দ্র")}
          </h1>
        </div>

        <div
          role="tablist"
          aria-label="Workspace tools"
          className="flex items-center gap-1.5 overflow-x-auto rounded-2xl border border-zinc-200/80 bg-white p-1.5 shadow-xs"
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
      {activeTab === "npk" && <NpkPlannerPanel />}
      {activeTab === "doctor" && <CropDoctorPanel />}
      {activeTab === "mandi" && <MandiPanel />}
      {activeTab === "ledger" && <ProfitLedgerPanel />}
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
