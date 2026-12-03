"use client";

import React, { useEffect, useState } from "react";
import { ArrowRight, X } from "lucide-react";
import { useIdentity } from "@/context/IdentityContext";
import { useLanguage } from "@/context/LanguageContext";
import { AgroNovaLogo } from "@/components/AgroNovaLogo";

export function IntroOverlay() {
  const { replayTrigger } = useIdentity();
  const { tr } = useLanguage();
  const [visible, setVisible] = useState(false);
  const [animKey, setAnimKey] = useState(0);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      try {
        const seen = window.sessionStorage.getItem("agronova_intro_seen");
        if (!seen) {
          setVisible(true);
          setAnimKey((k) => k + 1);
        }
      } catch {
        // ignore
      }
    });
    return () => cancelAnimationFrame(id);
  }, [replayTrigger]);

  const handleDismiss = () => {
    try {
      window.sessionStorage.setItem("agronova_intro_seen", "1");
    } catch {
      // ignore
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Agro Nova Rain to Sunrise Intro"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#F7F9F8]/95 backdrop-blur-md px-6"
    >
      {/* Top-right Skip button */}
      <button
        type="button"
        onClick={handleDismiss}
        className="tap-target fixed top-5 right-5 inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-4 py-2 text-xs font-medium text-zinc-700 shadow-sm hover:bg-zinc-50 transition-colors cursor-pointer"
      >
        <span>{tr("Skip intro", "छोड़ें", "বাদ দিন")}</span>
        <X className="h-3.5 w-3.5" />
      </button>

      {/* Pure CSS Rain-to-Sunrise Stage */}
      <div
        key={animKey}
        className="relative flex flex-col items-center justify-center w-full max-w-md rounded-3xl border border-zinc-200/80 bg-white p-8 sm:p-10 shadow-[0_20px_50px_-20px_rgba(4,120,87,0.18)] overflow-hidden"
      >
        <div className="relative h-56 w-64 flex items-end justify-center overflow-hidden">
          {/* Rising Sun + Halo */}
          <div className="an-halo absolute top-7 right-8 h-24 w-24 rounded-full bg-amber-200/50 blur-xl" />
          <div className="an-sun absolute top-10 right-11 h-16 w-16 rounded-full bg-gradient-to-br from-amber-300 via-amber-400 to-orange-400 shadow-[0_0_28px_rgba(245,158,11,0.45)]" />

          {/* Drifting Cloud */}
          <div className="an-cloud absolute top-4 left-10 flex items-center">
            <div className="relative h-9 w-24 rounded-full bg-slate-200/90 shadow-sm">
              <div className="absolute -top-4 left-3 h-8 w-8 rounded-full bg-slate-200/95" />
              <div className="absolute -top-5 left-9 h-10 w-10 rounded-full bg-slate-100" />
            </div>
          </div>

          {/* Rain Droplets */}
          <div className="an-rain-1 absolute top-14 left-16 h-3.5 w-0.5 rounded-full bg-sky-500/80" />
          <div className="an-rain-2 absolute top-14 left-22 h-4 w-0.5 rounded-full bg-sky-600/80" />
          <div className="an-rain-3 absolute top-14 left-28 h-3.5 w-0.5 rounded-full bg-sky-500/80" />

          {/* Soil Ripple & Base */}
          <div className="relative z-10 flex flex-col items-center">
            {/* Stem + Leaves */}
            <div className="relative flex flex-col items-center">
              <div className="relative h-24 w-20 flex items-end justify-center">
                {/* Left Leaf */}
                <div className="an-leaf-left absolute bottom-10 right-1/2 mr-0.5 h-6 w-10 rounded-tl-full rounded-br-full bg-emerald-500 shadow-xs" />
                {/* Right Leaf */}
                <div className="an-leaf-right absolute bottom-12 left-1/2 ml-0.5 h-6 w-10 rounded-tr-full rounded-bl-full bg-emerald-600 shadow-xs" />
                {/* Growing Stem */}
                <div className="an-stem h-20 w-1.5 rounded-full bg-gradient-to-t from-emerald-800 to-emerald-500" />
              </div>
              {/* Seed Pop */}
              <div className="an-seed -mt-1.5 h-3.5 w-5 rounded-full bg-amber-700 border border-amber-900/20" />
            </div>

            {/* Soil Ripple */}
            <div className="an-ripple mt-0.5 h-1.5 w-24 rounded-full bg-emerald-600/30" />
            {/* Rich Earth Mound */}
            <div className="h-3 w-44 rounded-t-full bg-gradient-to-t from-[#3E2723] to-[#5D4037]" />
          </div>
        </div>

        {/* Brand Reveal */}
        <div className="mt-6 text-center flex flex-col items-center">
          <AgroNovaLogo size={48} className="mb-3" />
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-emerald-800">
            {tr("West Bengal · 23 Districts", "पश्चिम बंगाल · 23 जिले", "পশ্চিমবঙ্গ · ২৩ জেলা")}
          </span>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-[#111814]">
            Agro Nova <span className="font-normal text-zinc-400">·</span>{" "}
            <span className="text-[#047857]">Seed to Sale</span>
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-zinc-600 max-w-xs mx-auto">
            {tr(
              "From first monsoon drop to direct mandi sale — built for Bengal's farmers.",
              "पहली बारिश की बूंद से सीधी मंडी बिक्री तक — किसानों का भरोसेमंद साथी।",
              "প্রথম বৃষ্টির ফোঁটা থেকে সরাসরি মান্ডি বিক্রয় — বাংলার কৃষকদের জন্য।"
            )}
          </p>
        </div>

        <button
          type="button"
          onClick={handleDismiss}
          className="tap-target mt-7 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#047857] px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-emerald-800 transition-colors cursor-pointer"
        >
          <span>{tr("Enter Platform", "प्लेटफ़ॉर्म खोलें", "প্ল্যাটফর্মে প্রবেশ করুন")}</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
