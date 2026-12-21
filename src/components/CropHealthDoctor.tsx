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
  Trash2,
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
  chipLabel: string;
  issue: string;
  chemical: string;
  organic: string;
}

const SYMPTOM_OPTIONS: SymptomOption[] = [
  {
    id: "yellow",
    label: "Yellowing lower leaves & stunted growth",
    chipLabel: "Yellowing Leaves",
    issue: "Nitrogen Deficiency",
    chemical:
      "Apply 10 kg Urea/Bigha top-dressing and drain excess stagnant water.",
    organic: "Vermicompost or Neem-coated Urea split dose.",
  },
  {
    id: "blast",
    label: "Brown diamond-shaped spots on leaves (Blast)",
    chipLabel: "Rice Blast Spots",
    issue: "Rice Blast (Magnaporthe oryzae)",
    chemical: "Spray Tricyclazole 75% WP @ 0.6 g/L water.",
    organic: "Pseudomonas fluorescens @ 5 g/L.",
  },
  {
    id: "blight",
    label: "Dark water-soaked patches on potato leaves (Late Blight)",
    chipLabel: "Potato Late Blight",
    issue: "Potato Late Blight (Phytophthora infestans)",
    chemical:
      "Spray Mancozeb 75% WP @ 2.5 g/L or Cymoxanil + Mancozeb @ 2 g/L immediately.",
    organic: "Copper Oxychloride preventative spray + proper ridge drainage.",
  },
  {
    id: "aphids",
    label: "Sticky honeydew & tiny insects on mustard stems (Aphids)",
    chipLabel: "Mustard Aphids",
    issue: "Mustard Aphids (Lipaphis erysimi)",
    chemical: "If severe, spray Thiamethoxam 25% WG @ 0.3 g/L.",
    organic: "Organic first — Neem Oil (1500 ppm) @ 3 ml/L.",
  },
  {
    id: "borer",
    label: "Dead heart / dried central shoot in paddy (Stem Borer)",
    chipLabel: "Paddy Stem Borer",
    issue: "Paddy Stem Borer (Scirpophaga incertulas)",
    chemical:
      "Install 5 pheromone traps/Bigha and apply Cartap Hydrochloride 4G @ 7.5 kg/Bigha.",
    organic: "Trichogramma japonicum egg cards.",
  },
  {
    id: "brown_spot",
    label: "Oval brown spots with yellow halo on paddy leaves (Brown Spot)",
    chipLabel: "Brown Spot",
    issue: "Paddy Brown Spot (Bipolaris oryzae)",
    chemical:
      "Spray Mancozeb 75% WP @ 2.5 g/L or Propiconazole 25% EC @ 1 ml/L; supplement Potash (MOP) in lateritic soil.",
    organic: "Seed treatment with Trichoderma viride @ 4 g/kg + foliar Pseudomonas.",
  },
  {
    id: "khaira",
    label: "Rusty dusty brown patches on older paddy leaves (Khaira / Zinc Deficiency)",
    chipLabel: "Khaira / Zinc",
    issue: "Khaira Disease / Zinc Deficiency",
    chemical:
      "Foliar spray 0.5% Zinc Sulphate (5 g/L) + 0.25% Slaked Lime (2.5 g/L) twice at 10-day intervals.",
    organic: "Apply Zinc-enriched Vermicompost @ 200 kg/Bigha before transplanting.",
  },
];

const QUICK_CHIP_IDS: SymptomOption["id"][] = [
  "yellow",
  "blast",
  "blight",
  "borer",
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
  const { lang, tr } = useLanguage();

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

  const clearHistory = () => {
    setHistory([]);
    try {
      window.localStorage.removeItem(HISTORY_STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const currentSymptom =
    SYMPTOM_OPTIONS.find((s) => s.id === selectedId) || SYMPTOM_OPTIONS[0];

  const triggerDiagnose = (sym: SymptomOption) => {
    setDiagnosed(sym);
    saveHistoryItem({
      source: "symptom",
      issue: sym.issue,
      chemical: sym.chemical,
      organic: sym.organic,
    });
  };

  const speakDiagnostic = (issue: string, chemical: string, organic: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(
      `${issue}. Chemical dosage: ${chemical}. Organic remedy: ${organic}`
    );
    utter.lang = lang === "hi" ? "hi-IN" : lang === "bn" ? "bn-IN" : "en-IN";
    window.speechSynthesis.speak(utter);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        {/* Left Bento Card: Live Camera Leaf Scanner */}
        <div className="lg:col-span-6">
          <LiveCameraCapture onDiagnosisSaved={saveHistoryItem} />
        </div>

        {/* Right Bento Card: Instant Crop Symptom & Pest Diagnostic */}
        <div className="agro-card h-full p-6 lg:col-span-6 space-y-5">
          <div>
            <h2 className="text-base font-bold text-[#172213] flex items-center gap-2">
              <Stethoscope className="h-4 w-4 text-[#336021]" />
              <span>
                {tr(
                  "Instant Crop Symptom & Pest Diagnostic",
                  "तुरंत फसल लक्षण और कीट जांच",
                  "তাৎক্ষণিক ফসলের লক্ষণ ও রোগ নির্ণয়"
                )}
              </span>
            </h2>
            <p className="mt-1 text-xs text-[#4A5544]">
              {tr(
                "Select observed leaf or stem symptoms for exact chemical & organic remedies",
                "सटीक रासायनिक और जैविक उपचार के लिए पत्ती या तने के लक्षण चुनें",
                "সঠিক রাসায়নিক ও জৈব প্রতিকারের জন্য পাতা বা কাণ্ডের লক্ষণ বেছে নিন"
              )}
            </p>
          </div>

          {/* Custom Light-Mode Observed Field Symptom Dropdown */}
          <div ref={dropdownRef} className="relative space-y-1.5">
            <label className="text-xs font-semibold text-[#4A5544]">
              {tr("Observed Field Symptom", "खेत में दिखा लक्षण", "মাঠে দেখা লক্ষণ")}
            </label>
            <button
              type="button"
              onClick={() => setDropdownOpen((o) => !o)}
              aria-expanded={dropdownOpen}
              aria-label="Observed Field Symptom"
              className="tap-target flex w-full items-center justify-between gap-2 rounded-xl border border-[#D8D1BD] bg-[#F4F2EF] px-3.5 py-2.5 text-left text-xs font-semibold text-[#172213] hover:border-[#336021] cursor-pointer"
            >
              <span className="truncate">{currentSymptom.label}</span>
              <ChevronDown className="h-4 w-4 text-[#6C7566] shrink-0" />
            </button>

            {dropdownOpen && (
              <div className="absolute left-0 z-30 mt-1.5 max-h-64 w-full overflow-y-auto rounded-2xl border border-[#D8D1BD] bg-white p-1.5 shadow-[0_12px_30px_rgba(23,34,19,0.12)]">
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
                          ? "bg-[#EBF2E7] font-semibold text-[#336021]"
                          : "text-[#4A5544] hover:bg-[#ECE8DF]"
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

          {/* 4 One-Tap Common Field Symptom Chips */}
          <div className="flex flex-wrap gap-1.5">
            {QUICK_CHIP_IDS.map((chipId) => {
              const opt = SYMPTOM_OPTIONS.find((s) => s.id === chipId);
              if (!opt) return null;
              const active = selectedId === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(opt.id);
                    triggerDiagnose(opt);
                  }}
                  className={`min-h-[38px] inline-flex items-center rounded-lg border px-3 py-2 text-[11px] font-semibold transition-colors cursor-pointer ${
                    active
                      ? "border-[#336021] bg-[#EBF2E7] text-[#336021]"
                      : "border-[#D8D1BD] bg-[#ECE8DF] text-[#4A5544] hover:border-[#336021] hover:text-[#172213]"
                  }`}
                >
                  {opt.chipLabel}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => triggerDiagnose(currentSymptom)}
            className="btn-primary tap-target w-full rounded-xl px-5 py-3 text-xs font-semibold shadow-xs cursor-pointer"
          >
            {tr("Diagnose & View Remedy", "जांचें और उपचार देखें", "রোগ নির্ণয় ও প্রতিকার দেখুন")}
          </button>

          {/* Structured Remedy Card */}
          {diagnosed && (
            <div className="rounded-2xl border border-[#D8D1BD] bg-[#F4F2EF] p-4 space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#336021]">
                    {tr("Identified Issue", "पहचानी गई समस्या", "শনাক্তকৃত সমস্যা")}
                  </span>
                  <h3 className="text-sm font-bold text-[#172213]">
                    {diagnosed.issue}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    speakDiagnostic(
                      diagnosed.issue,
                      diagnosed.chemical,
                      diagnosed.organic
                    )
                  }
                  className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold cursor-pointer"
                >
                  <Volume2 className="h-3.5 w-3.5 text-[#336021]" />
                  <span>{tr("Listen Audio", "सुनें", "শুনুন")}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div className="rounded-xl border border-[#1E5668]/25 bg-[#EAF2F5] p-3.5 text-xs">
                  <div className="flex items-center gap-1.5 font-bold text-[#1E5668]">
                    <FlaskConical className="h-3.5 w-3.5" />
                    <span>{tr("Exact Chemical Dosage", "सटीक रासायनिक खुराक", "সঠিক রাসায়নিক ডোজ")}</span>
                  </div>
                  <p className="mt-1.5 leading-relaxed text-[#172213]">
                    {diagnosed.chemical}
                  </p>
                </div>
                <div className="rounded-xl border border-[#336021]/25 bg-[#EBF2E7] p-3.5 text-xs">
                  <div className="flex items-center gap-1.5 font-bold text-[#336021]">
                    <Leaf className="h-3.5 w-3.5" />
                    <span>{tr("Organic / Bio-First Remedy", "जैविक उपचार", "জৈব প্রতিকার")}</span>
                  </div>
                  <p className="mt-1.5 leading-relaxed text-[#172213]">
                    {diagnosed.organic}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 rounded-xl border border-[#E68C3A]/45 bg-[#FDF2E6] px-3 py-2 text-[11px] text-[#9A4A0B]">
                <ShieldCheck className="h-4 w-4 text-[#9A4A0B] shrink-0" />
                <span>
                  {tr(
                    "Spray Safety & Wait Period: Calm wind (< 12 km/h), dry canopy, and 7–10 days pre-harvest wait recommended.",
                    "छिड़काव सुरक्षा: हल्की हवा (< 12 km/h), सूखी पत्तियां और कटाई से 7–10 दिन पहले छिड़काव बंद रखें।",
                    "স্প্রে নিরাপত্তা: কম বাতাস (< ১২ কিমি/ঘ), শুকনো পাতা এবং কাটার ৭–১০ দিন আগে স্প্রে বন্ধ রাখুন।"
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
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-bold text-[#172213]">
              <Clock className="h-4 w-4 text-[#336021]" />
              <span>
                {tr(
                  "Recent Diagnostics History",
                  "हालिया जांच इतिहास",
                  "সাম্প্রতিক রোগ নির্ণয় ইতিহাস"
                )}
              </span>
            </div>
            <button
              type="button"
              onClick={clearHistory}
              className="min-h-[38px] inline-flex items-center gap-1.5 rounded-lg border border-[#D8D1BD] bg-white px-3 py-2 text-[11px] font-semibold text-[#4A5544] hover:border-[#9E2A2B]/40 hover:bg-[#FBECEB] hover:text-[#9E2A2B] transition-colors cursor-pointer"
            >
              <Trash2 className="h-3 w-3" />
              <span>{tr("Clear History", "इतिहास साफ करें", "ইতিহাস মুছুন")}</span>
            </button>
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {history.map((h) => (
              <div
                key={h.id}
                className="rounded-xl border border-[#D8D1BD] bg-[#F4F2EF] p-3 text-xs space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold uppercase text-[#336021] border border-[#D8D1BD]">
                    {h.source}
                  </span>
                  <span className="font-mono text-[11px] text-[#6C7566]">
                    {h.timestamp}
                  </span>
                </div>
                <div className="font-bold text-[#172213]">{h.issue}</div>
                <p className="text-[11px] text-[#4A5544] line-clamp-2">
                  {h.chemical}
                </p>
                <button
                  type="button"
                  onClick={() => speakDiagnostic(h.issue, h.chemical, h.organic)}
                  className="min-h-[36px] inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-[11px] font-semibold text-[#336021] hover:bg-[#EBF2E7] transition-colors cursor-pointer"
                >
                  <Volume2 className="h-3 w-3" />
                  <span>{tr("Listen Audio", "सुनें", "শুনুন")}</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
