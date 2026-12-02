"use client";

import React, { useState } from "react";
import { Stethoscope, Leaf, FlaskConical, ShieldAlert } from "lucide-react";
import { CROP_REMEDIES } from "@/data/wbDistricts";
import { useLanguage } from "@/context/LanguageContext";
import { LiveCameraCapture } from "./LiveCameraCapture";

export function CropDoctorPanel() {
  const { lang, t } = useLanguage();
  const [selectedId, setSelectedId] = useState(CROP_REMEDIES[0].id);

  const active =
    CROP_REMEDIES.find((r) => r.id === selectedId) || CROP_REMEDIES[0];

  return (
    <div className="agro-card p-6 space-y-6">
      <div>
        <h2 className="text-base font-bold text-[#111814] flex items-center gap-2">
          <Stethoscope className="h-4 w-4 text-[#047857]" />
          <span>
            {t(
              "Crop Health Doctor · Live Camera & Remedy Guide",
              "ফসল স্বাস্থ্য ডাক্তার · লাইভ ক্যামেরা ও প্রতিকার"
            )}
          </span>
        </h2>
        <p className="text-xs text-zinc-500 mt-0.5">
          {t(
            "Scan a leaf with your camera or pick visible field symptoms for instant organic & chemical dosages.",
            "ক্যামেরায় পাতা স্ক্যান করুন অথবা লক্ষণ বেছে নিয়ে জৈব ও রাসায়নিক প্রতিকার দেখুন।"
          )}
        </p>
      </div>

      {/* Real Live Camera + Leaf Validation Guard */}
      <LiveCameraCapture />

      {/* Symptom Selector */}
      <div className="space-y-2.5">
        <div className="text-xs font-semibold text-zinc-700">
          {t("Select Observed Leaf Symptom", "পাতার লক্ষণ নির্বাচন করুন")}
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {CROP_REMEDIES.map((item) => {
            const isSelected = item.id === selectedId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedId(item.id)}
                className={`tap-target flex flex-col items-start rounded-xl border p-3.5 text-left transition-colors cursor-pointer ${
                  isSelected
                    ? "border-[#047857] bg-emerald-50/70"
                    : "border-zinc-200 bg-white hover:bg-zinc-50"
                }`}
              >
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                  {item.crop} · {item.severity}
                </span>
                <span className="mt-1 text-xs font-semibold text-[#111814] line-clamp-2">
                  {lang === "bn" ? item.bnSymptom : item.symptom}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Verified Remedy Card */}
      <div className="rounded-2xl border border-zinc-200 bg-[#F7F9F8] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-[#111814]">{active.diagnosis}</h3>
          <span
            className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
              active.severity === "Urgent"
                ? "bg-red-100 text-red-800"
                : active.severity === "High"
                  ? "bg-amber-100 text-amber-800"
                  : "bg-emerald-100 text-emerald-800"
            }`}
          >
            {active.severity}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <div className="rounded-xl border border-emerald-200 bg-white p-4">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#047857]">
              <Leaf className="h-3.5 w-3.5" />
              <span>{t("Organic Remedy", "জৈব প্রতিকার")}</span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-zinc-700">
              {active.organicRemedy}
            </p>
          </div>
          <div className="rounded-xl border border-sky-200 bg-white p-4">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#0369A1]">
              <FlaskConical className="h-3.5 w-3.5" />
              <span>{t("Targeted Chemical Dose", "রাসায়নিক ডোজ")}</span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-zinc-700">
              {active.chemicalRemedy}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs text-zinc-600">
          <ShieldAlert className="h-4 w-4 text-amber-600 shrink-0" />
          <span>{active.sprayTip}</span>
        </div>
      </div>
    </div>
  );
}
