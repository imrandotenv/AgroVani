"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  CloudRain,
  Droplets,
  Flame,
  MapPin,
  Search,
  Sparkles,
  Sprout,
  Stethoscope,
  Volume2,
  Wallet,
  Wind,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { WB_DISTRICTS } from "@/data/wbDistricts";
import {
  DEFAULT_DISTRICT_ID,
  getSavedDistrictId,
  saveActiveDistrictId,
} from "@/lib/activeDistrict";
import { CROP_SCHEDULES, type CropId } from "@/data/cropSchedules";
import { emitToast } from "@/components/ToastProvider";
import {
  runDeterministicCropAdvisor,
  type AdvisorScheduleOutput,
  type CropProfileInput,
  type IrrigationType,
  type SoilStatus,
  type WeatherDecisionStatus,
  type WeatherScenario,
} from "@/lib/cropAdvisorEngine";

const PROFILE_STORAGE_KEY = "agronova_crop_profile_v1";
const APPLIED_STORAGE_KEY = "agronova_advisor_applied_v1";

interface AdvisorApiResponse extends AdvisorScheduleOutput {
  forecastSource?: "open-meteo-live" | "offline-fallback";
}

function isoDaysAgo(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString().slice(0, 10);
}

function formatShortDate(iso: string): string {
  const parts = iso.split("-");
  if (parts.length !== 3) return iso;
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  const m = Number(parts[1]) - 1;
  return `${parts[2]} ${months[m] ?? parts[1]}`;
}

const CROP_OPTIONS: { id: CropId; label: string; hi: string; bn: string }[] = [
  {
    id: "paddy",
    label: "Paddy / Aman & Boro Dhan",
    hi: "धान (अमन और बोरो)",
    bn: "ধান (আমন ও বোরো)",
  },
  {
    id: "potato",
    label: "Potato (Kufri Jyoti)",
    hi: "आलू (कुफरी ज्योति)",
    bn: "আলু (কুফরি জ্যোতি)",
  },
  {
    id: "mustard",
    label: "Mustard (Sarisha B-9)",
    hi: "सरसों (B-9)",
    bn: "সরিষা (বি-৯)",
  },
  {
    id: "wheat",
    label: "Wheat (HD-2967)",
    hi: "गेहूँ (HD-2967)",
    bn: "গম (HD-2967)",
  },
  {
    id: "jute",
    label: "Jute (JRO-524)",
    hi: "जूट / पटसन (JRO-524)",
    bn: "পাট (JRO-524)",
  },
];

const IRRIGATION_OPTIONS: {
  id: IrrigationType;
  label: string;
  hi: string;
  bn: string;
}[] = [
  { id: "canal", label: "Canal", hi: "नहर", bn: "খাল / ক্যানাল" },
  { id: "tubewell", label: "Tubewell", hi: "ट्यूबवेल / बोरिंग", bn: "টিউবওয়েল / শ্যালো" },
  { id: "rainfed", label: "Rainfed", hi: "वर्षा आधारित", bn: "বৃষ্টি-নির্ভর" },
];

const SOIL_OPTIONS: {
  id: SoilStatus;
  label: string;
  hi: string;
  bn: string;
}[] = [
  { id: "balanced", label: "Standard / Balanced", hi: "सामान्य / संतुलित", bn: "সাধারণ / সুষম" },
  { id: "low-n", label: "Low Nitrogen", hi: "कम नाइट्रोजन", bn: "কম নাইট্রোজেন" },
  { id: "acidic", label: "Acidic Lateritic", hi: "अम्लीय लाल मिट्टी", bn: "অম্লীয় লাল মাটি" },
];

const SCENARIO_PILLS: {
  id: WeatherScenario;
  label: string;
  hi: string;
  bn: string;
}[] = [
  { id: "live", label: "Live Weather", hi: "लाइव मौसम", bn: "লাইভ আবহাওয়া" },
  { id: "heavy-rain", label: "Heavy Rain", hi: "भारी बारिश", bn: "ভারী বৃষ্টি" },
  { id: "high-humidity", label: "High Humidity", hi: "उच्च नमी", bn: "বেশি আর্দ্রতা" },
  { id: "heatwave", label: "Heatwave", hi: "लू / गर्मी", bn: "তাপপ্রবাহ" },
];

function getDecisionBannerStyle(
  status: WeatherDecisionStatus,
  tr: (en: string, hi: string, bn: string) => string
): {
  wrapper: string;
  badge: string;
  badgeText: string;
  icon: React.ReactNode;
} {
  switch (status) {
    case "APPLY_NOW":
      return {
        wrapper: "border-[#336021]/30 bg-[#EBF2E7] text-[#172213]",
        badge: "bg-[#336021] text-white",
        badgeText: tr("APPLY NOW", "अभी डालें", "এখনই দিন"),
        icon: <CheckCircle2 className="h-5 w-5 text-[#336021]" />,
      };
    case "DELAY_RESCHEDULE":
      return {
        wrapper: "border-[#E68C3A] bg-[#FDF2E6] text-[#9A4A0B]",
        badge: "bg-[#E68C3A] text-[#172213]",
        badgeText: tr("DELAY & RESCHEDULE", "टालें और आगे बढ़ाएं", "পিছিয়ে দিন"),
        icon: <CloudRain className="h-5 w-5 text-[#9A4A0B]" />,
      };
    case "IRRIGATE_FIRST":
      return {
        wrapper: "border-[#1E5668]/30 bg-[#EAF2F5] text-[#1E5668]",
        badge: "bg-[#1E5668] text-white",
        badgeText: tr("IRRIGATE FIRST", "पहले सिंचाई करें", "আগে সেচ দিন"),
        icon: <Flame className="h-5 w-5 text-[#1E5668]" />,
      };
    case "FUNGAL_CAUTION":
      return {
        wrapper: "border-[#E68C3A] bg-[#FDF2E6] text-[#9A4A0B]",
        badge: "bg-[#E68C3A] text-[#172213]",
        badgeText: tr("FUNGAL CAUTION", "फफूंद चेतावनी", "ছত্রাক সতর্কতা"),
        icon: <AlertTriangle className="h-5 w-5 text-[#9A4A0B]" />,
      };
    default:
      return {
        wrapper: "border-[#D8D1BD] bg-[#ECE8DF] text-[#172213]",
        badge: "bg-[#172213] text-white",
        badgeText: tr("ON TRACK", "सही गति", "সঠিক পথে"),
        icon: <Clock className="h-5 w-5 text-[#4A5544]" />,
      };
  }
}

export function SmartCropAdvisor() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { lang, tr } = useLanguage();

  const urlDistrict = searchParams.get("district");
  const initialDistrict =
    WB_DISTRICTS.find((d) => d.id === urlDistrict)?.id ?? DEFAULT_DISTRICT_ID;

  const [cropId, setCropId] = useState<CropId>("paddy");
  const [districtId, setDistrictId] = useState<string>(initialDistrict);
  const [irrigationType, setIrrigationType] = useState<IrrigationType>("canal");
  const [soilStatus, setSoilStatus] = useState<SoilStatus>("balanced");
  const [bigha, setBigha] = useState<number>(3);
  const [sowingDate, setSowingDate] = useState<string>(() => isoDaysAgo(24));
  const [weatherScenario, setWeatherScenario] = useState<WeatherScenario>("live");

  const [appliedStages, setAppliedStages] = useState<Record<string, boolean>>({});
  const [advisorData, setAdvisorData] = useState<AdvisorApiResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  // Custom dropdown open states (zero native <select>)
  const [openMenu, setOpenMenu] = useState<
    "crop" | "district" | "irrigation" | "soil" | null
  >(null);
  const [districtSearch, setDistrictSearch] = useState<string>("");
  const containerRef = useRef<HTMLDivElement>(null);

  // Load persisted profile & applied stages on mount and sync with active/URL district
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      try {
        const savedProfile = window.localStorage.getItem(PROFILE_STORAGE_KEY);
        if (savedProfile) {
          const p = JSON.parse(savedProfile) as Partial<CropProfileInput>;
          if (p.cropId && CROP_SCHEDULES[p.cropId]) setCropId(p.cropId);
          if (p.irrigationType) setIrrigationType(p.irrigationType);
          if (p.soilStatus) setSoilStatus(p.soilStatus);
          if (typeof p.bigha === "number" && p.bigha > 0) setBigha(p.bigha);
          if (
            typeof p.sowingDate === "string" &&
            /^\d{4}-\d{2}-\d{2}$/.test(p.sowingDate)
          ) {
            setSowingDate(p.sowingDate);
          }
        }
        if (urlDistrict && WB_DISTRICTS.some((d) => d.id === urlDistrict)) {
          setDistrictId(urlDistrict);
          saveActiveDistrictId(urlDistrict);
        } else {
          setDistrictId(getSavedDistrictId());
        }
        const savedApplied = window.localStorage.getItem(APPLIED_STORAGE_KEY);
        if (savedApplied) {
          setAppliedStages(JSON.parse(savedApplied) as Record<string, boolean>);
        }
      } catch {
        // ignore storage errors
      }
    });

    const onDistrictChange = (e: Event) => {
      const nextId = (e as CustomEvent<{ districtId?: string }>).detail?.districtId;
      if (nextId && WB_DISTRICTS.some((d) => d.id === nextId)) {
        setDistrictId(nextId);
      }
    };
    window.addEventListener("agronova:district-change", onDistrictChange);

    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("agronova:district-change", onDistrictChange);
    };
  }, [urlDistrict]);

  // Close custom dropdowns on outside click
  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const fetchRecommendation = useCallback(
    async (profile: CropProfileInput, persistProfile = false) => {
      if (persistProfile) {
        try {
          window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
        } catch {
          // ignore
        }
        setLoading(true);
      }

      try {
        const res = await fetch("/api/advisor/recommend", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(profile),
        });
        if (res.ok) {
          const json = (await res.json()) as AdvisorApiResponse;
          setAdvisorData(json);
        }
      } catch {
        // deterministic fallback already rendered via useMemo/render
      } finally {
        if (persistProfile) {
          setLoading(false);
        }
      }
    },
    []
  );

  // Live Open-Meteo fetch on profile/scenario change (only sets state after async fetch)
  useEffect(() => {
    const activeDistId =
      urlDistrict && WB_DISTRICTS.some((d) => d.id === urlDistrict)
        ? urlDistrict
        : districtId;
    const profile: CropProfileInput = {
      cropId,
      bigha,
      sowingDate,
      districtId: activeDistId,
      irrigationType,
      soilStatus,
      weatherScenario,
    };
    let cancelled = false;
    fetch("/api/advisor/recommend", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(profile),
    })
      .then((res) => (res.ok ? (res.json() as Promise<AdvisorApiResponse>) : null))
      .then((json) => {
        if (!cancelled && json) {
          setAdvisorData(json);
        }
      })
      .catch(() => {
        // fallback computed deterministically during render
      });
    return () => {
      cancelled = true;
    };
  }, [cropId, bigha, sowingDate, districtId, urlDistrict, irrigationType, soilStatus, weatherScenario]);

  const handleGeneratePlan = (e: React.FormEvent) => {
    e.preventDefault();
    const profile: CropProfileInput = {
      cropId,
      bigha,
      sowingDate,
      districtId,
      irrigationType,
      soilStatus,
      weatherScenario,
    };
    void fetchRecommendation(profile, true);
  };

  const handleDistrictSelect = (nextId: string) => {
    setDistrictId(nextId);
    setOpenMenu(null);
    setDistrictSearch("");
    saveActiveDistrictId(nextId);
    const params = new URLSearchParams(searchParams.toString());
    params.set("district", nextId);
    router.replace(`/workspace?${params.toString()}`, { scroll: false });
  };

  const toggleStageApplied = (stageId: string) => {
    setAppliedStages((prev) => {
      const nextVal = !prev[stageId];
      const next = { ...prev, [stageId]: nextVal };
      try {
        window.localStorage.setItem(APPLIED_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      emitToast(
        nextVal
          ? tr("Stage marked as Applied ✓", "चरण लागू चिह्नित ✓", "ধাপ প্রয়োগ হয়েছে ✓")
          : tr("Stage marked pending", "चरण शेष चिह्नित", "ধাপ বাকি চিহ্নিত"),
        nextVal ? "success" : "info"
      );
      return next;
    });
  };

  const filteredDistricts = useMemo(() => {
    const q = districtSearch.trim().toLowerCase();
    if (!q) return WB_DISTRICTS;
    return WB_DISTRICTS.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.bnName.includes(q) ||
        d.region.toLowerCase().includes(q)
    );
  }, [districtSearch]);

  const activeDistrict =
    WB_DISTRICTS.find((d) => d.id === districtId) ?? WB_DISTRICTS[0];
  const activeCropOption =
    CROP_OPTIONS.find((c) => c.id === cropId) ?? CROP_OPTIONS[0];

  const deterministicNow = useMemo(
    () =>
      runDeterministicCropAdvisor({
        cropId,
        bigha,
        sowingDate,
        districtId,
        irrigationType,
        soilStatus,
        weatherScenario,
      }),
    [cropId, bigha, sowingDate, districtId, irrigationType, soilStatus, weatherScenario]
  );

  const decision =
    advisorData &&
    advisorData.weatherSnapshot.scenarioApplied === weatherScenario &&
    advisorData.cropAgeDays === deterministicNow.cropAgeDays &&
    advisorData.currentStage.stageId === deterministicNow.currentStage.stageId &&
    advisorData.currentStage.doseForBigha.ureaKg === deterministicNow.currentStage.doseForBigha.ureaKg
      ? advisorData
      : deterministicNow;

  const bannerStyle = getDecisionBannerStyle(decision.decisionStatus, tr);
  const currentDose = decision.currentStage.doseForBigha;

  const localizedHeadline =
    decision.headlineI18n?.[lang] ?? decision.headline;
  const localizedReason = decision.reasonI18n?.[lang] ?? decision.reason;
  const localizedHours =
    decision.bestApplicationHoursI18n?.[lang] ?? decision.bestApplicationHours;

  const handleListenAdvice = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const speechText = `${localizedHeadline}. ${localizedReason} ${localizedHours}`;
    const utter = new SpeechSynthesisUtterance(speechText);
    utter.lang = lang === "hi" ? "hi-IN" : lang === "bn" ? "bn-IN" : "en-IN";
    utter.rate = 0.96;
    window.speechSynthesis.speak(utter);
  };

  // Approximate WB retail fertilizer cost for quick Ledger pre-fill
  const estimatedCostInr = Math.round(
    currentDose.ureaKg * 6 +
      currentDose.sspKg * 10 +
      currentDose.mopKg * 36 +
      currentDose.zincSulphateKg * 65 +
      currentDose.boronKg * 140
  );

  const handleLogToLedger = () => {
    const label = `${activeCropOption.label.split(" ")[0]} Stage ${decision.currentStage.order} Fertilizer (${bigha} Bigha)`;
    const params = new URLSearchParams({
      tab: "ledger",
      district: districtId,
      prefillType: "spend",
      prefillItem: label,
      prefillAmount: String(Math.max(250, estimatedCostInr)),
    });
    router.push(`/workspace?${params.toString()}`);
  };

  const handleAskAgroAi = () => {
    window.dispatchEvent(
      new CustomEvent("agronova:open-ai", {
        detail: {
          agent: "sathi",
          prompt: `NPK for ${bigha} bigha ${cropId}`,
        },
      })
    );
  };

  return (
    <div ref={containerRef} className="space-y-6">
      {/* Top 2-Column Bento Grid: Profile Form (Left) + Live Weather Decision (Right) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Bento Card: My Crop Profile */}
        <form
          onSubmit={handleGeneratePlan}
          className="agro-card p-5 sm:p-6 lg:col-span-5 space-y-4"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="kicker-mono">
                {tr("MY CROP PROFILE", "मेरी फसल प्रोफाइल", "আমার ফসলের তথ্য")}
              </span>
              <h2 className="mt-1 text-lg font-bold text-[#172213]">
                {tr(
                  "Field & Sowing Setup",
                  "खेत और बुवाई विवरण",
                  "জমি ও বপনের বিবরণ"
                )}
              </h2>
            </div>
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EBF2E7] text-[#336021]">
              <Sprout className="h-4 w-4" />
            </span>
          </div>

          {/* Crop Custom Dropdown */}
          <div className="relative">
            <label className="mb-1 block text-xs font-semibold text-[#4A5544]">
              {tr("Crop", "फसल", "ফসল")}
            </label>
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === "crop" ? null : "crop")}
              className="flex min-h-[44px] w-full items-center justify-between rounded-xl border border-[#D8D1BD] bg-[#F4F2EF] px-3.5 py-2.5 text-left text-sm font-medium text-[#172213] hover:bg-white cursor-pointer"
            >
              <span className="truncate">
                {lang === "hi"
                  ? activeCropOption.hi
                  : lang === "bn"
                  ? activeCropOption.bn
                  : activeCropOption.label}
              </span>
              <ChevronDown className="h-4 w-4 shrink-0 text-[#6C7566]" />
            </button>
            {openMenu === "crop" && (
              <div className="absolute left-0 right-0 z-30 mt-1.5 rounded-xl border border-[#D8D1BD] bg-white p-1.5 shadow-[0_12px_30px_rgba(23,34,19,0.12)]">
                {CROP_OPTIONS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setCropId(c.id);
                      setOpenMenu(null);
                    }}
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-medium cursor-pointer ${
                      c.id === cropId
                        ? "bg-[#EBF2E7] text-[#336021] font-semibold"
                        : "text-[#4A5544] hover:bg-[#ECE8DF]"
                    }`}
                  >
                    <span>
                      {lang === "hi" ? c.hi : lang === "bn" ? c.bn : c.label}
                    </span>
                    {c.id === cropId && <Check className="h-3.5 w-3.5" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Searchable 23-District Custom Dropdown */}
          <div className="relative">
            <label className="mb-1 block text-xs font-semibold text-[#4A5544]">
              {tr("West Bengal District", "पश्चिम बंगाल जिला", "পশ্চিমবঙ্গের জেলা")}
            </label>
            <button
              type="button"
              onClick={() =>
                setOpenMenu(openMenu === "district" ? null : "district")
              }
              className="flex min-h-[44px] w-full items-center justify-between rounded-xl border border-[#D8D1BD] bg-[#F4F2EF] px-3.5 py-2.5 text-left text-sm font-medium text-[#172213] hover:bg-white cursor-pointer"
            >
              <span className="inline-flex items-center gap-2 truncate">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-[#336021]" />
                <span className="truncate">
                  {activeDistrict.name} ({activeDistrict.bnName})
                </span>
              </span>
              <ChevronDown className="h-4 w-4 shrink-0 text-[#6C7566]" />
            </button>
            {openMenu === "district" && (
              <div className="absolute left-0 right-0 z-30 mt-1.5 rounded-xl border border-[#D8D1BD] bg-white p-2 shadow-[0_12px_30px_rgba(23,34,19,0.12)]">
                <div className="mb-1.5 flex items-center gap-2 rounded-lg border border-[#D8D1BD] bg-[#F4F2EF] px-2.5 py-1.5">
                  <Search className="h-3.5 w-3.5 text-[#6C7566]" />
                  <input
                    type="text"
                    value={districtSearch}
                    onChange={(e) => setDistrictSearch(e.target.value)}
                    placeholder="Search 23 WB districts..."
                    className="w-full bg-transparent text-xs text-[#172213] placeholder:text-[#6C7566] outline-none"
                  />
                </div>
                <div className="max-h-48 overflow-y-auto space-y-0.5">
                  {filteredDistricts.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => handleDistrictSelect(d.id)}
                      className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs cursor-pointer ${
                        d.id === districtId
                          ? "bg-[#EBF2E7] font-semibold text-[#336021]"
                          : "text-[#4A5544] hover:bg-[#ECE8DF]"
                      }`}
                    >
                      <span>
                        {d.name}{" "}
                        <span className="text-[#6C7566]">· {d.region}</span>
                      </span>
                      {d.id === districtId && <Check className="h-3.5 w-3.5" />}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Irrigation & Soil Row */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {/* Irrigation Custom Dropdown */}
            <div className="relative">
              <label className="mb-1 block text-xs font-semibold text-[#4A5544]">
                {tr("Irrigation Source", "सिंचाई स्रोत", "সেচের উৎস")}
              </label>
              <button
                type="button"
                onClick={() =>
                  setOpenMenu(openMenu === "irrigation" ? null : "irrigation")
                }
                className="flex min-h-[44px] w-full items-center justify-between rounded-xl border border-[#D8D1BD] bg-[#F4F2EF] px-3 py-2 text-left text-xs font-medium text-[#172213] hover:bg-white cursor-pointer"
              >
                <span>
                  {(() => {
                    const opt = IRRIGATION_OPTIONS.find((i) => i.id === irrigationType);
                    return opt ? (lang === "hi" ? opt.hi : lang === "bn" ? opt.bn : opt.label) : "";
                  })()}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-[#6C7566]" />
              </button>
              {openMenu === "irrigation" && (
                <div className="absolute left-0 right-0 z-30 mt-1 rounded-xl border border-[#D8D1BD] bg-white p-1 shadow-[0_12px_30px_rgba(23,34,19,0.12)]">
                  {IRRIGATION_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setIrrigationType(opt.id);
                        setOpenMenu(null);
                      }}
                      className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs cursor-pointer ${
                        opt.id === irrigationType
                          ? "bg-[#EBF2E7] font-semibold text-[#336021]"
                          : "text-[#4A5544] hover:bg-[#ECE8DF]"
                      }`}
                    >
                      <span>{lang === "hi" ? opt.hi : lang === "bn" ? opt.bn : opt.label}</span>
                      {opt.id === irrigationType && (
                        <Check className="h-3.5 w-3.5" />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Soil Condition Custom Dropdown */}
            <div className="relative">
              <label className="mb-1 block text-xs font-semibold text-[#4A5544]">
                {tr("Soil Condition", "मिट्टी की स्थिति", "মাটির অবস্থা")}
              </label>
              <button
                type="button"
                onClick={() => setOpenMenu(openMenu === "soil" ? null : "soil")}
                className="flex min-h-[44px] w-full items-center justify-between rounded-xl border border-[#D8D1BD] bg-[#F4F2EF] px-3 py-2 text-left text-xs font-medium text-[#172213] hover:bg-white cursor-pointer"
              >
                <span className="truncate">
                  {(() => {
                    const opt = SOIL_OPTIONS.find((s) => s.id === soilStatus);
                    return opt ? (lang === "hi" ? opt.hi : lang === "bn" ? opt.bn : opt.label) : "";
                  })()}
                </span>
                <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[#6C7566]" />
              </button>
              {openMenu === "soil" && (
                <div className="absolute left-0 right-0 z-30 mt-1 rounded-xl border border-[#D8D1BD] bg-white p-1 shadow-[0_12px_30px_rgba(23,34,19,0.12)]">
                  {SOIL_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setSoilStatus(opt.id);
                        setOpenMenu(null);
                      }}
                      className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs cursor-pointer ${
                        opt.id === soilStatus
                          ? "bg-[#EBF2E7] font-semibold text-[#336021]"
                          : "text-[#4A5544] hover:bg-[#ECE8DF]"
                      }`}
                    >
                      <span>{lang === "hi" ? opt.hi : lang === "bn" ? opt.bn : opt.label}</span>
                      {opt.id === soilStatus && (
                        <Check className="h-3.5 w-3.5" />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Land Area (Bigha) + Quick Chips */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="advisor-bigha"
                className="text-xs font-semibold text-[#4A5544]"
              >
                {tr("Land Area (Bigha)", "भूमि क्षेत्र (बीघा)", "জমির পরিমাণ (বিঘা)")}
              </label>
              <div className="flex items-center gap-1.5">
                {[1, 3, 5, 10].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setBigha(val)}
                    className={`rounded-lg px-2.5 py-1 font-mono text-[11px] font-semibold transition-colors cursor-pointer ${
                      bigha === val
                        ? "bg-[#336021] text-white shadow-2xs"
                        : "bg-[#ECE8DF] text-[#4A5544] hover:bg-[#D8D1BD]/60 hover:text-[#172213]"
                    }`}
                  >
                    {val}
                  </button>
                ))}
              </div>
            </div>
            <input
              id="advisor-bigha"
              type="number"
              min={0.5}
              max={200}
              step={0.5}
              value={bigha}
              onChange={(e) =>
                setBigha(Math.max(0.5, Number(e.target.value) || 1))
              }
              className="min-h-[44px] w-full rounded-xl border border-[#D8D1BD] bg-[#F4F2EF] px-3.5 py-2.5 font-mono text-sm font-semibold text-[#172213] outline-none focus:border-[#336021] focus:bg-white"
            />
          </div>

          {/* Sowing / Transplanting Date + Quick Stage Presets */}
          <div>
            <label
              htmlFor="advisor-sowing-date"
              className="mb-1 block text-xs font-semibold text-[#4A5544]"
            >
              {tr(
                "Sowing / Transplanting Date",
                "बुवाई / रोपाई की तारीख",
                "বপন বা রোপণের তারিখ"
              )}
            </label>
            <div className="relative">
              <input
                id="advisor-sowing-date"
                type="date"
                value={sowingDate}
                onChange={(e) => setSowingDate(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-[#D8D1BD] bg-[#F4F2EF] px-3.5 py-2 font-mono text-xs font-semibold text-[#172213] outline-none focus:border-[#336021] focus:bg-white"
              />
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {[
                { label: "Just Planted (Day 3)", days: 3 },
                { label: "Tillering (Day 24)", days: 24 },
                { label: "Panicle Stage (Day 45)", days: 45 },
              ].map((preset) => (
                <button
                  key={preset.days}
                  type="button"
                  onClick={() => setSowingDate(isoDaysAgo(preset.days))}
                  className="rounded-lg border border-[#D8D1BD] bg-[#FFFFFF] px-2.5 py-1 text-[11px] font-medium text-[#4A5544] hover:border-[#336021] hover:bg-[#EBF2E7] hover:text-[#336021] transition-colors cursor-pointer"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary agro-cta-ripple tap-target flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs font-semibold shadow-sm cursor-pointer disabled:opacity-70"
          >
            <Sparkles className="h-4 w-4" />
            <span>
              {loading
                ? tr("Updating Plan...", "योजना अपडेट हो रही है...", "পরিকল্পনা তৈরি হচ্ছে...")
                : tr(
                    "Generate Weather-Smart Plan",
                    "मौसम-स्मार्ट योजना बनाएं",
                    "আবহাওয়া-স্মার্ট পরিকল্পনা তৈরি করুন"
                  )}
            </span>
          </button>
        </form>

        {/* Right Bento Card: Live Weather-Reactive Decision Command Card */}
        <div className="agro-card p-5 sm:p-6 lg:col-span-7 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            {/* Simulator Pills & Live Source Badge */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {SCENARIO_PILLS.map((pill) => {
                  const active = weatherScenario === pill.id;
                  return (
                    <button
                      key={pill.id}
                      type="button"
                      onClick={() => setWeatherScenario(pill.id)}
                      className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                        active
                          ? "bg-[#172213] text-white"
                          : "border border-[#D8D1BD] bg-white text-[#4A5544] hover:bg-[#ECE8DF] hover:text-[#172213]"
                      }`}
                    >
                      {lang === "hi" ? pill.hi : lang === "bn" ? pill.bn : pill.label}
                    </button>
                  );
                })}
              </div>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold ${
                  weatherScenario === "live"
                    ? "bg-[#EBF2E7] text-[#336021]"
                    : "bg-[#FDF2E6] text-[#9A4A0B]"
                }`}
              >
                {weatherScenario === "live"
                  ? advisorData?.forecastSource === "open-meteo-live"
                    ? tr("Live Open-Meteo", "लाइव Open-Meteo", "লাইভ Open-Meteo")
                    : tr("Live Baseline", "लाइव आधार", "লাইভ বেসলাইন")
                  : tr("Simulated Demo", "सिम्युलेटेड डेमो", "সিমুলেটেড ডেমো")}
              </span>
            </div>

            {/* Color-Coded Decision Banner */}
            <div
              className={`rounded-2xl border p-4 sm:p-5 ${bannerStyle.wrapper}`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2">
                  {bannerStyle.icon}
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] font-bold tracking-wide ${bannerStyle.badge}`}
                  >
                    {bannerStyle.badgeText}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleListenAdvice}
                    className="inline-flex items-center gap-1 rounded-full border border-[#D8D1BD] bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-[#172213] hover:bg-white cursor-pointer"
                  >
                    <Volume2 className="h-3.5 w-3.5 text-[#336021]" />
                    <span>
                      {tr("Listen Advice", "सलाह सुनें", "পরামর্শ শুনুন")}
                    </span>
                  </button>
                  <span className="font-mono text-xs font-semibold">
                    {tr(
                      `Day ${decision.cropAgeDays}`,
                      `दिन ${decision.cropAgeDays}`,
                      `দিন ${decision.cropAgeDays}`
                    )}{" "}
                    ·{" "}
                    {lang === "hi"
                      ? decision.currentStage.stageName.hi
                      : lang === "bn"
                      ? decision.currentStage.stageName.bn
                      : decision.currentStage.stageName.en}
                  </span>
                </div>
              </div>

              <h3 className="mt-3 text-base sm:text-lg font-bold leading-snug">
                {localizedHeadline}
              </h3>

              {decision.decisionStatus === "DELAY_RESCHEDULE" &&
                decision.shiftedByDays > 0 && (
                  <div className="mt-2 inline-flex flex-wrap items-center gap-2 rounded-xl border border-[#D8D1BD] bg-white/90 px-3 py-1.5 font-mono text-xs font-semibold text-[#9A4A0B]">
                    <span>
                      {tr("Original:", "मूल:", "আগের তারিখ:")}{" "}
                      {formatShortDate(decision.originalDate)}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" />
                    <span className="text-[#336021]">
                      {tr("Shifted Safe Date:", "सुरक्षित नई तारीख:", "নিরাপদ নতুন তারিখ:")}{" "}
                      {formatShortDate(decision.recommendedDate)}
                    </span>
                  </div>
                )}

              <p className="mt-2.5 text-xs leading-relaxed opacity-90">
                {localizedReason}
              </p>

              {decision.aiSummary && (
                <p className="mt-2 rounded-xl bg-white/85 px-3 py-2 text-xs italic text-[#172213]">
                  {decision.aiSummary}
                </p>
              )}

              <div className="mt-3 flex flex-wrap items-center gap-3 text-[11px] font-medium opacity-85">
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  {localizedHours}
                </span>
                <span className="inline-flex items-center gap-1 font-mono">
                  <Droplets className="h-3.5 w-3.5" />
                  48h Rain: {decision.weatherSnapshot.rainNext48hMm} mm
                </span>
                <span className="inline-flex items-center gap-1 font-mono">
                  <Wind className="h-3.5 w-3.5" />
                  Wind: {decision.weatherSnapshot.maxWindNext48hKmh} km/h
                </span>
              </div>
            </div>

            {/* Exact Recommended Fertilizer Split for Active Stage */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold text-[#4A5544]">
                  {tr(
                    `Recommended Dose for ${bigha} Bigha`,
                    `${bigha} बीघा के लिए अनुशंसित खुराक`,
                    `${bigha} বিঘার জন্য নির্ধারিত মাত্রা`
                  )}
                </span>
                <span className="num-inr text-xs font-semibold text-[#4A5544]">
                  Est. ₹{estimatedCostInr.toLocaleString("en-IN")}
                </span>
              </div>
              {(() => {
                const microLabel = currentDose.boronKg > 0 ? "Boron" : "Zinc";
                const microVal =
                  currentDose.boronKg > 0
                    ? currentDose.boronKg
                    : currentDose.zincSulphateKg;
                const allNutrients = [
                  { label: "Urea", value: currentDose.ureaKg },
                  { label: "SSP", value: currentDose.sspKg },
                  { label: "MOP", value: currentDose.mopKg },
                  { label: microLabel, value: microVal },
                ];
                const nonZero = allNutrients.filter((n) => n.value > 0);
                const zeroNames = allNutrients
                  .filter((n) => n.value <= 0)
                  .map((n) => n.label);
                const zeroSummary =
                  zeroNames.length > 1
                    ? `${zeroNames.slice(0, -1).join(", ")} & ${zeroNames[zeroNames.length - 1]}`
                    : zeroNames[0];

                return (
                  <div className="space-y-2.5">
                    {nonZero.length > 0 && (
                      <div
                        className={`grid gap-2.5 ${
                          nonZero.length === 1
                            ? "grid-cols-1"
                            : nonZero.length === 2
                            ? "grid-cols-2"
                            : nonZero.length === 3
                            ? "grid-cols-2 sm:grid-cols-3"
                            : "grid-cols-2 sm:grid-cols-4"
                        }`}
                      >
                        {nonZero.map((item) => (
                          <div
                            key={item.label}
                            className="rounded-xl border border-[#D8D1BD] bg-[#FFFFFF] p-3.5"
                          >
                            <div className="text-[11px] font-semibold text-[#4A5544]">
                              {item.label}
                            </div>
                            <div className="mt-1 font-mono text-xl font-bold text-[#336021] tabular-nums">
                              {item.value.toFixed(1)}{" "}
                              <span className="text-xs font-normal text-[#6C7566]">
                                kg
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {zeroNames.length > 0 && (
                      <p className="rounded-xl border border-[#D8D1BD] bg-[#F4F2EF] px-3 py-2 text-[11px] font-medium text-[#4A5544]">
                        {zeroNames.length === allNutrients.length
                          ? tr(
                              "No soil Urea, SSP, MOP or Zinc needed at this stage — foliar & pest watch only.",
                              "इस चरण में मिट्टी की खाद की आवश्यकता नहीं — केवल पत्तियों व कीटों की निगरानी करें।",
                              "এই স্তরে মাটিতে ইউরিয়া, SSP, MOP বা জিঙ্ক প্রয়োজন নেই — কেবল পাতা ও পোকার নজরদারি করুন।"
                            )
                          : tr(
                              `${zeroSummary} not required at this growth stage`,
                              `इस चरण में ${zeroSummary} की आवश्यकता नहीं है`,
                              `এই স্তরে ${zeroSummary} প্রয়োজন নেই`
                            )}
                      </p>
                    )}
                  </div>
                );
              })()}
            </div>

            {/* 7-Day Spray & Fertilizer Window Strip */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold text-[#4A5544]">
                  {tr(
                    "7-Day Spray & Fertilizer Window",
                    "7-दिन की छिड़काव और खाद खिड़की",
                    "৭ দিনের স্প্রে ও সার প্রয়োগের সময়সূচি"
                  )}
                </span>
                <span className="text-[11px] text-[#6C7566]">
                  Safe · Caution · Hold
                </span>
              </div>
              <div className="grid grid-cols-7 gap-1.5">
                {decision.next7DaysSafeWindows.map((day) => {
                  const dotColor = day.isSafe
                    ? "bg-[#336021]"
                    : day.rainMm >= 10 || day.tempMax >= 36
                    ? "bg-[#9E2A2B]"
                    : "bg-[#E68C3A]";
                  const statusWord = day.isSafe
                    ? "Safe"
                    : day.rainMm >= 10 || day.tempMax >= 36
                    ? "Hold"
                    : "Caution";

                  return (
                    <div
                      key={day.date}
                      title={`${day.date}: ${day.reason}`}
                      className={`rounded-xl border p-2 text-center ${
                        day.date === decision.recommendedDate
                          ? "border-[#336021] bg-[#EBF2E7]"
                          : "border-[#D8D1BD] bg-white"
                      }`}
                    >
                      <div className="font-mono text-[10px] font-semibold text-[#4A5544] truncate">
                        {formatShortDate(day.date)}
                      </div>
                      <div className="my-1.5 flex justify-center">
                        <span
                          className={`h-2.5 w-2.5 rounded-full ${dotColor}`}
                          aria-label={statusWord}
                        />
                      </div>
                      <div className="font-mono text-[10px] font-bold text-[#172213] tabular-nums">
                        {Math.round(day.tempMax)}°
                      </div>
                      <div className="font-mono text-[9px] text-[#6C7566] tabular-nums">
                        {day.rainMm.toFixed(0)}mm
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5 border-t border-[#D8D1BD]/70 pt-4">
            <button
              type="button"
              onClick={handleLogToLedger}
              className="btn-primary tap-target inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold cursor-pointer"
            >
              <Wallet className="h-3.5 w-3.5" />
              <span>
                {tr(
                  "Log Fertilizer Cost to Profit Ledger",
                  "खाद खर्च मुनाफा खाते में जोड़ें",
                  "সারের খরচ লাভ-খরচের খাতায় লিখুন"
                )}
              </span>
            </button>

            <button
              type="button"
              onClick={() =>
                router.push(`/workspace?tab=doctor&district=${districtId}`)
              }
              className={`tap-target inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold cursor-pointer ${
                decision.decisionStatus === "FUNGAL_CAUTION"
                  ? "btn-harvest shadow-xs"
                  : "btn-secondary"
              }`}
            >
              <Stethoscope className="h-3.5 w-3.5" />
              <span>
                {tr(
                  "Check Leaf in Crop Doctor",
                  "फसल डॉक्टर में पत्ती जांचें",
                  "ফসল ডাক্তারে পাতা পরীক্ষা করুন"
                )}
              </span>
            </button>

            <button
              type="button"
              onClick={handleAskAgroAi}
              className="btn-secondary tap-target inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-[#1E5668] cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{tr("Ask Agro AI", "Agro AI से पूछें", "Agro AI-কে জিজ্ঞাসা করুন")}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Full-Width Card: Full Seed-to-Harvest Fertilizer Timeline */}
      <div className="agro-card p-5 sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="kicker-mono">
              {tr("FULL CROP TIMELINE", "संपूर्ण फसल समय-सारणी", "সম্পূর্ণ ফসলের সময়সূচি")}
            </span>
            <h3 className="mt-1 text-base sm:text-lg font-bold text-[#172213]">
              {tr(
                "Seed-to-Harvest Fertilizer & Irrigation Schedule",
                "बुवाई से कटाई तक खाद व सिंचाई अनुसूची",
                "বপন থেকে কাটা পর্যন্ত সার ও সেচের তালিকা"
              )}
            </h3>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D8D1BD] bg-[#F4F2EF] px-3 py-1 font-mono text-[11px] font-medium text-[#4A5544]">
            <Calendar className="h-3.5 w-3.5 text-[#336021]" />
            Sown: {formatShortDate(sowingDate)} · {bigha} Bigha
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          {decision.stageTimeline.map((stage) => {
            const isApplied = Boolean(appliedStages[stage.stageId]);
            const isActive = stage.stageId === decision.currentStage.stageId;
            const statusLabel = isApplied
              ? tr("Applied", "डाला गया", "প্রয়োগ হয়েছে")
              : isActive
              ? decision.shiftedByDays > 0
                ? tr("Weather-Adjusted", "मौसम-समायोजित", "আবহাওয়া-সমন্বিত")
                : tr("Active Now", "अभी सक्रिय", "এখন সক্রিয়")
              : stage.status === "completed"
              ? tr("Completed", "पूर्ण", "সম্পন্ন")
              : tr("Upcoming", "आगामी", "আসন্ন");

            return (
              <div
                key={stage.stageId}
                className={`flex flex-col justify-between rounded-2xl border p-4 transition-colors ${
                  isApplied
                    ? "border-[#336021]/35 bg-[#EBF2E7]/60"
                    : isActive
                    ? "border-[#336021] bg-white shadow-sm"
                    : "border-[#D8D1BD] bg-[#F4F2EF]"
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-bold text-[#6C7566]">
                      STAGE {stage.order} · DAY {stage.dayStart}–{stage.dayEnd}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        isApplied || stage.status === "completed"
                          ? "bg-[#EBF2E7] text-[#336021]"
                          : isActive
                          ? "bg-[#FDF2E6] text-[#9A4A0B]"
                          : "bg-[#ECE8DF] text-[#4A5544]"
                      }`}
                    >
                      {statusLabel}
                    </span>
                  </div>

                  <h4 className="text-sm font-bold text-[#172213]">
                    {lang === "hi"
                      ? stage.stageName.hi
                      : lang === "bn"
                      ? stage.stageName.bn
                      : stage.stageName.en}
                  </h4>

                  <div className="font-mono text-[11px] text-[#6C7566]">
                    {formatShortDate(stage.scheduledStartDate)} –{" "}
                    {formatShortDate(stage.scheduledEndDate)}
                  </div>

                  <div className="rounded-xl border border-[#D8D1BD] bg-white p-2.5 font-mono text-[11px] text-[#172213] space-y-1">
                    {stage.doseForBigha.ureaKg > 0 ||
                    stage.doseForBigha.sspKg > 0 ||
                    stage.doseForBigha.mopKg > 0 ? (
                      <>
                        <div className="flex justify-between">
                          <span className="text-[#6C7566]">Urea</span>
                          <span className="font-semibold">
                            {stage.doseForBigha.ureaKg.toFixed(1)} kg
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[#6C7566]">SSP</span>
                          <span className="font-semibold">
                            {stage.doseForBigha.sspKg.toFixed(1)} kg
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[#6C7566]">MOP</span>
                          <span className="font-semibold">
                            {stage.doseForBigha.mopKg.toFixed(1)} kg
                          </span>
                        </div>
                        {(stage.doseForBigha.zincSulphateKg > 0 ||
                          stage.doseForBigha.boronKg > 0) && (
                          <div className="flex justify-between">
                            <span className="text-[#6C7566]">
                              {stage.doseForBigha.boronKg > 0 ? "Boron" : "Zinc"}
                            </span>
                            <span className="font-semibold">
                              {(
                                stage.doseForBigha.boronKg ||
                                stage.doseForBigha.zincSulphateKg
                              ).toFixed(1)}{" "}
                              kg
                            </span>
                          </div>
                        )}
                      </>
                    ) : (
                      <p className="font-sans text-[11px] text-[#4A5544] leading-relaxed">
                        {stage.doseForBigha.foliarNote ??
                          "No soil NPK required — moisture & pest watch only."}
                      </p>
                    )}
                  </div>

                  <p className="text-[11px] leading-relaxed text-[#4A5544]">
                    {lang === "hi"
                      ? stage.irrigationAdvice.hi
                      : lang === "bn"
                      ? stage.irrigationAdvice.bn
                      : stage.irrigationAdvice.en}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => toggleStageApplied(stage.stageId)}
                  className={`mt-4 flex w-full items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    isApplied
                      ? "border border-[#336021]/30 bg-[#EBF2E7] text-[#336021]"
                      : "btn-secondary"
                  }`}
                >
                  {isApplied && <Check className="h-3.5 w-3.5" />}
                  <span>
                    {isApplied
                      ? tr("Applied", "डाला गया", "প্রয়োগ হয়েছে")
                      : tr("Mark Applied", "लागू चिह्नित करें", "প্রয়োগ চিহ্নিত করুন")}
                  </span>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
