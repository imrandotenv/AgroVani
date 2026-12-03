"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Stethoscope,
  ChevronDown,
  Check,
  Leaf,
  FlaskConical,
  ShieldCheck,
  Volume2,
  Clock,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { LiveCameraCapture } from "./LiveCameraCapture";

interface SymptomOption {
  id:
    | "yellow"
    | "blast"
    | "blight"
    | "aphids"
    | "borer"
    | "brown_spot"
    | "khaira";
  label: string;
  issue: string;
  chemical: string;
  organic: string;
}

const SYMPTOM_OPTIONS: SymptomOption[] = [
  {
    id: "yellow",
    label: "Yellowing lower leaves & stunted growth",
    issue: "Nitrogen Deficiency",
    chemical:
      "Apply 10 kg Urea/Bigha top-dressing and drain excess stagnant water.",
    organic: "Vermicompost or Neem-coated Urea split dose.",
  },
  {
    id: "blast",
    label: "Brown diamond-shaped spots on leaves (Blast)",
    issue: "Rice Blast (Magnaporthe oryzae)",
    chemical: "Spray Tricyclazole 75% WP @ 0.6 g/L water.",
    organic: "Pseudomonas fluorescens @ 5 g/L.",
  },
  {
    id: "blight",
    label: "Dark water-soaked patches on potato leaves (Late Blight)",
    issue: "Potato Late Blight (Phytophthora infestans)",
    chemical:
      "Spray Mancozeb 75% WP @ 2.5 g/L or Cymoxanil + Mancozeb @ 2 g/L immediately.",
    organic: "Copper Oxychloride preventative spray + proper ridge drainage.",
  },
  {
    id: "aphids",
    label: "Sticky honeydew & tiny insects on mustard stems (Aphids)",
    issue: "Mustard Aphids (Lipaphis erysimi)",
    chemical: "If severe, spray Thiamethoxam 25% WG @ 0.3 g/L.",
    organic: "Organic first — Neem Oil (1500 ppm) @ 3 ml/L.",
  },
  {
    id: "borer",
    label: "Dead heart / dried central shoot in paddy (Stem Borer)",
    issue: "Paddy Stem Borer (Scirpophaga incertulas)",
    chemical:
      "Install 5 pheromone traps/Bigha and apply Cartap Hydrochloride 4G @ 7.5 kg/Bigha.",
    organic: "Trichogramma japonicum egg cards.",
  },
  {
    id: "brown_spot",
    label: "Oval brown spots with yellow halo on paddy leaves (Brown Spot)",
    issue: "Paddy Brown Spot (Bipolaris oryzae)",
    chemical:
      "Spray Mancozeb 75% WP @ 2.5 g/L or Propiconazole 25% EC @ 1 ml/L; supplement Potash (MOP) in lateritic soil.",
    organic: "Seed treatment with Trichoderma viride @ 4 g/kg + foliar Pseudomonas.",
  },
  {
    id: "khaira",
    label: "Rusty dusty brown patches on older paddy leaves (Khaira / Zinc Deficiency)",
    issue: "Khaira Disease / Zinc Deficiency",
    chemical:
      "Foliar spray 0.5% Zinc Sulphate (5 g/L) + 0.25% Slaked Lime (2.5 g/L) twice at 10-day intervals.",
    organic: "Apply Zinc-enriched Vermicompost @ 200 kg/Bigha before transplanting.",
  },
];

interface DiagnosticHistoryItem {
  id: string;
  source: "camera" | "symptom";
  issue: string;
  chemical: string;
  organic: string;
  timestamp: string;
}

const HISTORY_STORAGE_KEY = "agronova_diagnostics_history_v1";

export function CropHealthDoctor() {
  const { lang, t } = useLanguage();

  const [selectedId, setSelectedId] = useState<SymptomOption["id"]>("yellow");
  const [diagnosed, setDiagnosed] = useState<SymptomOption | null>(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [history, setHistory] = useState<DiagnosticHistoryItem[]>([]);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      try {
        const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as DiagnosticHistoryItem[];
          if (Array.isArray(parsed)) setHistory(parsed);
        }
      } catch {
        // ignore
      }
    });
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, []);

  const saveHistoryItem = (item: {
    source: "camera" | "symptom";
    issue: string;
    chemical: string;
    organic: string;
  }) => {
    const nextItem: DiagnosticHistoryItem = {
      id: `diag-${Date.now()}`,
      ...item,
      timestamp: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
    setHistory((prev) => {
      const next = [nextItem, ...prev].slice(0, 6);
      try {
        window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const currentSymptom =
    SYMPTOM_OPTIONS.find((s) => s.id === selectedId) || SYMPTOM_OPTIONS[0];

  const handleDiagnose = () => {
    setDiagnosed(currentSymptom);
    saveHistoryItem({
      source: "symptom",
      issue: currentSymptom.issue,
      chemical: currentSymptom.chemical,
      organic: currentSymptom.organic,
    });
  };

  const handleListenSymptom = () => {
    if (!diagnosed) return;
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(
      `${diagnosed.issue}. Chemical dosage: ${diagnosed.chemical}. Organic remedy: ${diagnosed.organic}`
    );
    utter.lang = lang === "hi" ? "hi-IN" : lang === "bn" ? "bn-IN" : "en-IN";
    window.speechSynthesis.speak(utter);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left Bento Card: Live Camera Leaf Scanner */}
        <div className="lg:col-span-6">
          <LiveCameraCapture onDiagnosisSaved={saveHistoryItem} />
        </div>

        {/* Right Bento Card: Instant Crop Symptom & Pest Diagnostic */}
        <div className="agro-card p-6 lg:col-span-6 space-y-5">
          <div>
            <h2 className="text-base font-bold text-[#111814] flex items-center gap-2">
              <Stethoscope className="h-4 w-4 text-[#047857]" />
              <span>
                {t(
                  "Instant Crop Symptom & Pest Diagnostic",
                  "তাৎক্ষণিক ফসলের লক্ষণ ও রোগ নির্ণয়"
                )}
              </span>
            </h2>
            <p className="mt-1 text-xs text-zinc-500">
              {t(
                "Select observed leaf or stem symptoms for exact chemical & organic remedies",
                "সঠিক রাসায়নিক ও জৈব প্রতিকারের জন্য পাতা বা কাণ্ডের লক্ষণ বেছে নিন"
              )}
            </p>
          </div>

          {/* Custom Light-Mode Observed Field Symptom Dropdown */}
          <div ref={dropdownRef} className="relative space-y-1.5">
            <label className="text-xs font-semibold text-zinc-700">
              {t("Observed Field Symptom", "মাঠে দেখা লক্ষণ")}
            </label>
            <button
              type="button"
              onClick={() => setDropdownOpen((o) => !o)}
              aria-expanded={dropdownOpen}
              aria-label="Observed Field Symptom"
              className="tap-target flex w-full items-center justify-between gap-2 rounded-xl border border-zinc-200 bg-[#F7F9F8] px-3.5 py-2.5 text-left text-xs font-semibold text-[#111814] hover:border-emerald-300 cursor-pointer"
            >
              <span className="truncate">{currentSymptom.label}</span>
              <ChevronDown className="h-4 w-4 text-zinc-400 shrink-0" />
            </button>

            {dropdownOpen && (
              <div className="absolute left-0 z-30 mt-1.5 max-h-64 w-full overflow-y-auto rounded-2xl border border-zinc-200 bg-white p-1.5 shadow-xl">
                {SYMPTOM_OPTIONS.map((opt) => {
                  const active = opt.id === selectedId;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setSelectedId(opt.id);
                        setDropdownOpen(false);
                      }}
                      className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-xs transition-colors cursor-pointer ${
                        active
                          ? "bg-emerald-50 font-semibold text-[#047857]"
                          : "text-zinc-700 hover:bg-zinc-50"
                      }`}
                    >
                      <span>{opt.label}</span>
                      {active && <Check className="h-3.5 w-3.5 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={handleDiagnose}
            className="tap-target w-full rounded-xl bg-[#047857] px-5 py-3 text-xs font-semibold text-white shadow-xs hover:bg-emerald-800 transition-colors cursor-pointer"
          >
            {t("Diagnose & View Remedy", "রোগ নির্ণয় ও প্রতিকার দেখুন")}
          </button>

          {/* Structured Remedy Card */}
          {diagnosed && (
            <div className="rounded-2xl border border-zinc-200 bg-[#F7F9F8] p-4 space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-700">
                    {t("Identified Issue", "শনাক্তকৃত সমস্যা")}
                  </span>
                  <h3 className="text-sm font-bold text-[#111814]">
                    {diagnosed.issue}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={handleListenSymptom}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#111814] hover:bg-zinc-50 cursor-pointer"
                >
                  <Volume2 className="h-3.5 w-3.5 text-[#047857]" />
                  <span>{t("Listen Audio", "শুনুন")}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div className="rounded-xl border border-sky-200 bg-white p-3.5 text-xs">
                  <div className="flex items-center gap-1.5 font-bold text-[#0369A1]">
                    <FlaskConical className="h-3.5 w-3.5" />
                    <span>{t("Exact Chemical Dosage", "সঠিক রাসায়নিক ডোজ")}</span>
                  </div>
                  <p className="mt-1.5 leading-relaxed text-zinc-700">
                    {diagnosed.chemical}
                  </p>
                </div>
                <div className="rounded-xl border border-emerald-200 bg-white p-3.5 text-xs">
                  <div className="flex items-center gap-1.5 font-bold text-[#047857]">
                    <Leaf className="h-3.5 w-3.5" />
                    <span>{t("Organic / Bio-First Remedy", "জৈব প্রতিকার")}</span>
                  </div>
                  <p className="mt-1.5 leading-relaxed text-zinc-700">
                    {diagnosed.organic}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/80 px-3 py-2 text-[11px] text-emerald-900">
                <ShieldCheck className="h-4 w-4 text-[#047857] shrink-0" />
                <span>
                  {t(
                    "Spray Safety Check: Calm wind (< 12 km/h) & dry canopy recommended before foliar spray.",
                    "স্প্রে নিরাপত্তা: পাতায় স্প্রে করার আগে বাতাস কম (< ১২ কিমি/ঘ) ও শুকনো পাতা নিশ্চিত করুন।"
                  )}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Recent Diagnostics History */}
      {history.length > 0 && (
        <div className="agro-card p-5 space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-[#111814]">
            <Clock className="h-4 w-4 text-[#047857]" />
            <span>{t("Recent Diagnostics History", "সাম্প্রতিক রোগ নির্ণয় ইতিহাস")}</span>
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {history.map((h) => (
              <div
                key={h.id}
                className="rounded-xl border border-zinc-200/80 bg-[#F7F9F8] p-3 text-xs space-y-1"
              >
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold uppercase text-emerald-700 border border-zinc-200">
                    {h.source}
                  </span>
                  <span className="font-mono text-[10px] text-zinc-500">
                    {h.timestamp}
                  </span>
                </div>
                <div className="font-bold text-[#111814]">{h.issue}</div>
                <p className="text-[11px] text-zinc-600 line-clamp-2">
                  {h.chemical}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
