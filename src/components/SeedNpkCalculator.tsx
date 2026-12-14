"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Calculator,
  ChevronDown,
  Check,
  Copy,
  ArrowRight,
  Sprout,
  CalendarClock,
} from "lucide-react";
import { WB_NPK_RATES, NpkCropRate } from "@/data/npkRates";
import { useLanguage } from "@/context/LanguageContext";
import { emitToast } from "@/components/ToastProvider";

export function SeedNpkCalculator() {
  const { lang, tr } = useLanguage();

  const [cropId, setCropId] = useState<NpkCropRate["id"]>("paddy");
  const [bighaInput, setBighaInput] = useState<number>(3);
  const [calcBigha, setCalcBigha] = useState<number>(3);
  const [calcCropId, setCalcCropId] = useState<NpkCropRate["id"]>("paddy");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, []);

  const selectedCrop =
    WB_NPK_RATES.find((c) => c.id === cropId) || WB_NPK_RATES[0];
  const activeCrop =
    WB_NPK_RATES.find((c) => c.id === calcCropId) || WB_NPK_RATES[0];

  const safeBigha = Math.max(0.5, Math.min(30, calcBigha || 0.5));
  const acreEquivalent = (safeBigha / 3).toFixed(2);

  const seedKg = (activeCrop.seedKgPerBigha * safeBigha).toFixed(1);
  const ureaKg = (activeCrop.ureaKgPerBigha * safeBigha).toFixed(1);
  const sspKg = (activeCrop.sspKgPerBigha * safeBigha).toFixed(1);
  const mopKg = (activeCrop.mopKgPerBigha * safeBigha).toFixed(1);

  const handleSelectCrop = (id: NpkCropRate["id"]) => {
    setCropId(id);
    setCalcCropId(id);
    setDropdownOpen(false);
  };

  const handleBighaChange = (val: number) => {
    const clamped = Number.isNaN(val) ? 0.5 : Math.max(0.5, Math.min(30, val));
    setBighaInput(clamped);
    setCalcBigha(clamped);
  };

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    setCalcCropId(cropId);
    setCalcBigha(Math.max(0.5, Math.min(30, bighaInput || 0.5)));
  };

  const slipText = `Agro Nova Agri-Shop Slip | ${activeCrop.name} (${safeBigha.toFixed(
    1
  )} Bigha): Seed ${seedKg} kg | Urea ${ureaKg} kg | SSP ${sspKg} kg | MOP ${mopKg} kg`;

  const handleCopySlip = async () => {
    try {
      await navigator.clipboard.writeText(slipText);
      setCopied(true);
      emitToast(
        tr(
          "Dosage slip copied for Agri-Shop!",
          "खाद पर्ची कॉपी हो गई!",
          "সারের স্লিপ কপি হয়েছে!"
        ),
        "success"
      );
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  const prefillText = encodeURIComponent(
    `${activeCrop.name} NPK (${safeBigha.toFixed(1)} Bigha): Urea ${ureaKg}kg, SSP ${sspKg}kg, MOP ${mopKg}kg`
  );

  const estimatedFertCost = Math.round(
    Number(ureaKg) * 6 + Number(sspKg) * 10 + Number(mopKg) * 34
  );

  return (
    <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
      {/* Left Bento Card: Input Controls */}
      <form
        onSubmit={handleCalculate}
        className="agro-card p-4 sm:p-6 lg:col-span-5 space-y-5"
      >
        <div className="space-y-5">
          <div>
            <h2 className="text-base font-bold text-[#172213] flex items-center gap-2">
              <Calculator className="h-4 w-4 text-[#336021]" />
              <span>
                {tr(
                  "Precision Seed & Fertilizer (NPK) Calculator",
                  "सटीक बीज और उर्वरक (NPK) कैलकुलेटर",
                  "নিখুঁত বীজ ও সার (NPK) ক্যালকুলেটর"
                )}
              </span>
            </h2>
            <p className="mt-1 text-xs text-[#4A5544]">
              {tr(
                "Exact seed weight, Urea, SSP, and MOP dosage per Bigha (1 Acre ≈ 3 Bigha)",
                "प्रति बीघा सटीक बीज, यूरिया, SSP और MOP मात्रा (1 एकड़ ≈ 3 बीघा)",
                "প্রতি বিঘা অনুযায়ী সঠিক বীজ, ইউরিয়া, SSP এবং MOP ডোজ (১ একর ≈ ৩ বিঘা)"
              )}
            </p>
          </div>

          {/* Custom Accessible Crop Dropdown (NO native <select>) */}
          <div ref={dropdownRef} className="relative space-y-1.5">
            <label className="text-xs font-semibold text-[#4A5544]">
              {tr("Select Crop", "फसल चुनें", "ফসল নির্বাচন করুন")}
            </label>
            <button
              type="button"
              onClick={() => setDropdownOpen((o) => !o)}
              aria-expanded={dropdownOpen}
              aria-label="Select Crop"
              className="tap-target flex h-11 min-h-[44px] w-full items-center justify-between rounded-xl border border-[#D8D1BD] bg-[#F4F2EF]/60 px-3.5 py-2.5 text-xs font-semibold text-[#172213] hover:border-[#336021] focus:border-[#336021] focus:bg-white focus:outline-none cursor-pointer"
            >
              <span className="flex items-center gap-2 truncate">
                <Sprout className="h-4 w-4 text-[#336021] shrink-0" />
                <span className="truncate">
                  {lang === "hi"
                    ? selectedCrop.hiName
                    : lang === "bn"
                      ? selectedCrop.bnName
                      : selectedCrop.name}
                </span>
              </span>
              <ChevronDown className="h-4 w-4 text-[#6C7566] shrink-0" />
            </button>

            {dropdownOpen && (
              <div className="absolute left-0 z-30 mt-1.5 w-full rounded-2xl border border-[#D8D1BD] bg-white p-1.5 shadow-[0_12px_30px_rgba(23,34,19,0.12)]">
                {WB_NPK_RATES.map((crop) => {
                  const active = crop.id === cropId;
                  return (
                    <button
                      key={crop.id}
                      type="button"
                      onClick={() => handleSelectCrop(crop.id)}
                      className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-xs transition-colors cursor-pointer ${
                        active
                          ? "bg-[#EBF2E7] font-semibold text-[#336021]"
                          : "text-[#4A5544] hover:bg-[#ECE8DF]"
                      }`}
                    >
                      <span>
                        {lang === "hi"
                          ? crop.hiName
                          : lang === "bn"
                            ? crop.bnName
                            : crop.name}
                      </span>
                      {active && <Check className="h-3.5 w-3.5" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Land Area (in Bigha) */}
          <div className="space-y-2 rounded-2xl border border-[#D8D1BD] bg-[#F4F2EF] p-4">
            <div className="flex items-center justify-between">
              <label
                htmlFor="bigha-input"
                className="text-xs font-semibold text-[#4A5544]"
              >
                {tr("Land Area (in Bigha)", "भूमि क्षेत्रफल (बीघा में)", "জমির পরিমাণ (বিঘা)")}
              </label>
              <span className="rounded-full bg-[#EBF2E7] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#336021] tabular-nums">
                {safeBigha.toFixed(1)} Bigha ≈ {acreEquivalent} Acre
              </span>
            </div>

            <div className="flex items-center gap-3 pt-1">
              <input
                type="range"
                min={0.5}
                max={30}
                step={0.5}
                value={bighaInput}
                onChange={(e) => handleBighaChange(Number(e.target.value))}
                aria-label="Land Area Slider in Bigha"
                className="flex-1 accent-[#336021] cursor-pointer"
              />
              <input
                id="bigha-input"
                type="number"
                min={0.5}
                max={30}
                step={0.5}
                value={bighaInput}
                onChange={(e) => handleBighaChange(Number(e.target.value))}
                className="h-11 min-h-[44px] w-20 rounded-xl border border-[#D8D1BD] bg-[#F4F2EF]/60 px-2.5 py-2 text-center font-mono text-sm font-bold text-[#172213] tabular-nums focus:border-[#336021] focus:bg-white focus:outline-none"
              />
            </div>

            {/* Quick Bigha Presets */}
            <div className="flex flex-wrap gap-1.5 pt-2">
              {[1, 3, 5, 10].map((presetVal) => (
                <button
                  key={presetVal}
                  type="button"
                  onClick={() => handleBighaChange(presetVal)}
                  className={`rounded-full border px-2.5 py-1 font-mono text-[11px] font-semibold transition-colors cursor-pointer ${
                    bighaInput === presetVal
                      ? "border-[#336021] bg-[#336021] text-white"
                      : "border-[#D8D1BD] bg-white text-[#4A5544] hover:border-[#336021]"
                  }`}
                >
                  {presetVal} Bigha
                </button>
              ))}
            </div>
          </div>

          {/* Estimated Fertilizer Cost Summary */}
          <div className="flex items-center justify-between rounded-xl border border-[#D8D1BD] bg-white px-4 py-2.5 text-xs">
            <span className="text-[#4A5544]">
              {tr("Est. Fertilizer Cost", "अनुमानित खाद खर्च", "আনুমানিক সার খরচ")}
            </span>
            <strong className="num-inr font-bold text-[#336021]">
              ~₹{estimatedFertCost.toLocaleString("en-IN")}
            </strong>
          </div>
        </div>

        <button
          type="submit"
          className="btn-primary agro-cta-ripple tap-target w-full rounded-xl px-5 py-3 text-xs font-semibold shadow-xs cursor-pointer"
        >
          {tr("Calculate Requirements", "मात्रा की गणना करें", "প্রয়োজনীয় পরিমাণ হিসাব করুন")}
        </button>
      </form>

      {/* Right Bento Card: Deterministic Output & Agri-Shop Slip */}
      <div className="agro-card p-6 lg:col-span-7 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#336021]">
              {lang === "hi"
                ? activeCrop.hiName
                : lang === "bn"
                  ? activeCrop.bnName
                  : activeCrop.name}
            </span>
            <h3 className="text-base font-bold text-[#172213]">
              {tr("Exact Dosage Breakdown", "सटीक बीज और खाद विवरण", "সঠিক বীজ ও সারের হিসাব")}
            </h3>
          </div>
          <span className="rounded-full border border-[#D8D1BD] bg-[#F4F2EF] px-3 py-1 font-mono text-xs font-semibold text-[#172213] tabular-nums">
            {safeBigha.toFixed(1)} {tr("Bigha", "बीघा", "বিঘা")}
          </span>
        </div>

        {/* 4 Metric Tiles */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-[#336021]/25 bg-[#EBF2E7] p-4">
            <div className="text-[11px] font-semibold text-[#336021]">
              {tr("Seed Weight", "बीज का वजन", "বীজের ওজন")}
            </div>
            <div className="mt-1 font-mono text-2xl font-bold text-[#172213] tabular-nums">
              {seedKg} <span className="text-xs font-normal text-[#4A5544]">kg</span>
            </div>
          </div>

          <div className="rounded-2xl border border-[#D8D1BD] bg-white p-4">
            <div className="text-[11px] font-semibold text-[#4A5544]">
              {tr("Urea — Nitrogen", "यूरिया (N)", "ইউরিয়া (N)")}
            </div>
            <div className="mt-1 font-mono text-2xl font-bold text-[#336021] tabular-nums">
              {ureaKg} <span className="text-xs font-normal text-[#6C7566]">kg</span>
            </div>
          </div>

          <div className="rounded-2xl border border-[#D8D1BD] bg-white p-4">
            <div className="text-[11px] font-semibold text-[#4A5544]">
              {tr("SSP — Phosphorus", "एसएसपी (P)", "এসএসপি (P)")}
            </div>
            <div className="mt-1 font-mono text-2xl font-bold text-[#336021] tabular-nums">
              {sspKg} <span className="text-xs font-normal text-[#6C7566]">kg</span>
            </div>
          </div>

          <div className="rounded-2xl border border-[#D8D1BD] bg-white p-4">
            <div className="text-[11px] font-semibold text-[#4A5544]">
              {tr("MOP — Potash", "एमओपी (K)", "এমওপি (K)")}
            </div>
            <div className="mt-1 font-mono text-2xl font-bold text-[#336021] tabular-nums">
              {mopKg} <span className="text-xs font-normal text-[#6C7566]">kg</span>
            </div>
          </div>
        </div>

        {/* Split Application Schedule */}
        <div className="rounded-2xl border border-[#1E5668]/25 bg-[#EAF2F5] p-4 text-xs text-[#1E5668]">
          <div className="flex items-center gap-1.5 font-bold text-[#1E5668]">
            <CalendarClock className="h-4 w-4" />
            <span>
              {tr(
                "Split Application Schedule",
                "खाद डालने का समय (किश्त)",
                "ধাপে ধাপে সার প্রয়োগ সূচি"
              )}
            </span>
          </div>
          <p className="mt-1.5 leading-relaxed">
            {lang === "hi"
              ? activeCrop.hiSplitSchedule
              : lang === "bn"
                ? activeCrop.bnSplitSchedule
                : activeCrop.splitSchedule}
          </p>
        </div>

        {/* Dukaan Par Dikhao (Agri-Shop Slip) */}
        <div className="rounded-2xl border border-[#D8D1BD] bg-[#F4F2EF] p-4 text-[#172213] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-[10px] font-semibold uppercase tracking-wider text-[#9A4A0B]">
                {tr(
                  "Dukaan Par Dikhao (Agri-Shop Slip)",
                  "दुकान पर दिखाएं (खाद पर्ची)",
                  "দোকানে দেখান (সার স্লিপ)"
                )}
              </div>
              <div className="mt-0.5 text-xs font-semibold text-[#172213]">
                {lang === "hi" ? activeCrop.hiName : activeCrop.name} · {safeBigha.toFixed(1)} Bigha
              </div>
            </div>
            <button
              type="button"
              onClick={handleCopySlip}
              className="btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#336021]" />
                  <span>{tr("Copied", "कॉपी हुआ", "কপি হয়েছে")}</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 text-[#336021]" />
                  <span>{tr("Copy Dosage Slip", "पर्ची कॉपी करें", "স্লিপ কপি করুন")}</span>
                </>
              )}
            </button>
          </div>
          <div className="grid grid-cols-4 gap-2 rounded-xl border border-[#D8D1BD] bg-white p-2.5 font-mono text-xs tabular-nums">
            <div>
              <span className="text-[#6C7566] block text-[10px]">Seed</span>
              <strong className="text-[#172213]">{seedKg} kg</strong>
            </div>
            <div>
              <span className="text-[#6C7566] block text-[10px]">Urea</span>
              <strong className="text-[#336021]">{ureaKg} kg</strong>
            </div>
            <div>
              <span className="text-[#6C7566] block text-[10px]">SSP</span>
              <strong className="text-[#336021]">{sspKg} kg</strong>
            </div>
            <div>
              <span className="text-[#6C7566] block text-[10px]">MOP</span>
              <strong className="text-[#336021]">{mopKg} kg</strong>
            </div>
          </div>
        </div>

        {/* Link to Spend Tracker */}
        <div className="flex justify-end">
          <Link
            href={`/workspace?tab=ledger&prefillType=spend&prefillAmount=${Math.max(250, estimatedFertCost)}&prefill=${prefillText}`}
            className="tap-target inline-flex items-center gap-1.5 rounded-xl border border-[#336021]/25 bg-[#EBF2E7] px-4 py-2.5 text-xs font-semibold text-[#336021] hover:bg-[#336021] hover:text-white transition-colors"
          >
            <span>
              {tr(
                "Log Fertilizer Cost in Spend Tracker",
                "खर्च खाते में खाद की लागत जोड़ें",
                "খরচের খাতায় সারের দাম যোগ করুন"
              )}
            </span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
