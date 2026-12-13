"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  CloudSun,
  Calculator,
  Sparkles,
  Stethoscope,
  Store,
  Wallet,
  MapPin,
  ChevronDown,
  Check,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { WB_DISTRICTS } from "@/data/wbDistricts";
import {
  DEFAULT_DISTRICT_ID,
  getSavedDistrictId,
  resolveDistrict,
  saveActiveDistrictId,
} from "@/lib/activeDistrict";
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
  const { lang, tr } = useLanguage();
  const [npkMode, setNpkMode] = useState<"advisor" | "calculator">("advisor");
  const [districtMenuOpen, setDistrictMenuOpen] = useState(false);
  const districtMenuRef = useRef<HTMLDivElement>(null);
  const [liveStatus, setLiveStatus] = useState({
    temp: 24,
    rain: 0,
    wind: 8,
  });

  const districtParam = searchParams.get("district");
  const [storedDistrictId, setStoredDistrictId] = useState<string>(DEFAULT_DISTRICT_ID);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      if (districtParam && WB_DISTRICTS.some((d) => d.id === districtParam)) {
        saveActiveDistrictId(districtParam);
        setStoredDistrictId(districtParam);
      } else {
        setStoredDistrictId(getSavedDistrictId());
      }
    });
    const onDistrictChange = (e: Event) => {
      const nextId = (e as CustomEvent<{ districtId?: string }>).detail?.districtId;
      if (nextId && WB_DISTRICTS.some((d) => d.id === nextId)) {
        setStoredDistrictId(nextId);
      }
    };
    window.addEventListener("agronova:district-change", onDistrictChange);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("agronova:district-change", onDistrictChange);
    };
  }, [districtParam]);

  const activeDistrict = resolveDistrict(districtParam || storedDistrictId);

  useEffect(() => {
    let cancelled = false;
    fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${activeDistrict.lat}&longitude=${activeDistrict.lon}&current=temperature_2m,wind_speed_10m,rain&timezone=Asia%2FKolkata`
    )
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        const cur = json?.current;
        if (!cancelled && cur) {
          setLiveStatus({
            temp: Math.round(cur.temperature_2m ?? 24),
            rain: Number((cur.rain ?? 0).toFixed(1)),
            wind: Math.round(cur.wind_speed_10m ?? 8),
          });
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [activeDistrict.lat, activeDistrict.lon]);

  useEffect(() => {
    if (!districtMenuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        districtMenuRef.current &&
        !districtMenuRef.current.contains(e.target as Node)
      ) {
        setDistrictMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDistrictMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [districtMenuOpen]);

  const handleQuickDistrictChange = (nextDistrictId: string) => {
    setDistrictMenuOpen(false);
    saveActiveDistrictId(nextDistrictId);
    setStoredDistrictId(nextDistrictId);
    const params = new URLSearchParams(searchParams.toString());
    params.set("district", nextDistrictId);
    router.replace(`/workspace?${params.toString()}`, { scroll: false });
  };

  const isHoldSpray = liveStatus.rain > 2 || liveStatus.wind > 18;
  const isCautionSpray = !isHoldSpray && liveStatus.wind > 12;
  const spraySafe = isHoldSpray
    ? tr("Hold Spray", "छिड़काव रोकें", "স্প্রে বন্ধ")
    : isCautionSpray
    ? tr("Caution", "सावधानी", "সতর্কতা")
    : tr("Safe Spray", "सुरक्षित छिड़काव", "স্প্রে নিরাপদ");

  const paramTab = searchParams.get("tab") as TabKey | null;
  const activeTab: TabKey =
    paramTab && VALID_TABS.includes(paramTab) ? paramTab : "overview";

  const handleTabChange = (tab: TabKey) => {
    setDistrictMenuOpen(false);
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
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#336021]/20 bg-[#EBF2E7] px-3 py-1 text-[11px] font-semibold text-[#336021]">
              {tr("Farmer & Buyer Workspace", "किसान और खरीदार वर्कस्पेस", "কৃষক ও ক্রেতা ওয়ার্কস্পেস")}
            </span>
            <h1 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-[#172213]">
              {tr("Seed to Sale Command Center", "बीज से बिक्री नियंत्रण केंद्र", "বীজ থেকে বিক্রয় নিয়ন্ত্রণ কেন্দ্র")}
            </h1>
          </div>

          {/* Live District Field Telemetry Bar + Quick Switch Pill */}
          <div ref={districtMenuRef} className="relative w-fit">
            <div className="inline-flex flex-wrap items-center gap-2 rounded-2xl border border-[#D8D1BD] bg-[#FFFFFF] px-3.5 py-2 shadow-xs">
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#336021] opacity-60" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#336021]" />
              </span>
              <span className="font-mono text-xs font-semibold text-[#172213] tabular-nums">
                {tr("Live District:", "जिला:", "জেলা:")}{" "}
                {lang === "bn" ? activeDistrict.bnName : activeDistrict.name} ·{" "}
                {liveStatus.temp}°C ·{" "}
                <span
                  className={
                    isHoldSpray
                      ? "text-[#9E2A2B]"
                      : isCautionSpray
                      ? "text-[#9A4A0B]"
                      : "text-[#336021]"
                  }
                >
                  {spraySafe}
                </span>
              </span>
              {activeTab !== "overview" && (
                <button
                  type="button"
                  onClick={() => setDistrictMenuOpen((v) => !v)}
                  aria-expanded={districtMenuOpen}
                  className="inline-flex items-center gap-1 rounded-full border border-[#336021]/25 bg-[#EBF2E7] px-2.5 py-0.5 text-[11px] font-semibold text-[#336021] hover:bg-[#336021] hover:text-white transition-colors cursor-pointer"
                >
                  <MapPin className="h-3 w-3" />
                  <span>{tr("Switch", "बदलें", "বদলান")}</span>
                  <ChevronDown className="h-3 w-3" />
                </button>
              )}
            </div>

            {activeTab !== "overview" && districtMenuOpen && (
              <div className="absolute left-0 sm:left-auto sm:right-0 top-full z-40 mt-1.5 max-h-60 w-64 overflow-y-auto rounded-2xl border border-[#D8D1BD] bg-white p-1.5 shadow-[0_12px_30px_rgba(23,34,19,0.12)]">
                {WB_DISTRICTS.map((d) => {
                  const selected = d.id === activeDistrict.id;
                  return (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => handleQuickDistrictChange(d.id)}
                      className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                        selected
                          ? "bg-[#EBF2E7] font-semibold text-[#336021]"
                          : "text-[#4A5544] hover:bg-[#ECE8DF] hover:text-[#172213]"
                      }`}
                    >
                      <span>{lang === "bn" ? d.bnName : d.name}</span>
                      {selected && <Check className="h-3.5 w-3.5 text-[#336021]" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div
          role="tablist"
          aria-label="Workspace tools"
          className="no-scrollbar snap-x snap-mandatory flex w-full sm:w-fit items-center gap-1.5 overflow-x-auto rounded-2xl border border-[#D8D1BD] bg-[#ECE8DF] p-1.5 shadow-xs"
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
                className={`tap-target snap-start shrink-0 inline-flex min-h-[44px] items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? "bg-[#336021] text-[#FFFFFF] shadow-xs"
                    : "text-[#4A5544] hover:bg-[#FFFFFF] hover:text-[#172213]"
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
              className="inline-flex w-full sm:w-auto rounded-2xl border border-[#D8D1BD] bg-[#ECE8DF] p-1 shadow-xs"
            >
              <button
                type="button"
                role="tab"
                aria-selected={npkMode === "advisor"}
                onClick={() => setNpkMode("advisor")}
                className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  npkMode === "advisor"
                    ? "bg-[#336021] text-[#FFFFFF] shadow-xs"
                    : "text-[#4A5544] hover:bg-[#FFFFFF] hover:text-[#172213]"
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
                    ? "bg-[#336021] text-[#FFFFFF] shadow-xs"
                    : "text-[#4A5544] hover:bg-[#FFFFFF] hover:text-[#172213]"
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
          <div className="h-96 animate-pulse rounded-3xl border border-[#D8D1BD] bg-[#ECE8DF]" />
        </div>
      }
    >
      <WorkspaceContent />
    </Suspense>
  );
}
