"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  QrCode,
  CloudSun,
  Camera,
  Calculator,
  Store,
  Mic,
  ShieldCheck,
  Sprout,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useIdentity } from "@/context/IdentityContext";
import { TerrainCanvas } from "@/components/TerrainCanvas";
import { HeroTelemetryMarker } from "@/components/HeroTelemetryMarker";
import { InteractiveFieldMatrix } from "@/components/InteractiveFieldMatrix";
import { RevealOnScroll } from "@/components/RevealOnScroll";

export default function HomePage() {
  const { t } = useLanguage();
  const { identity, setIsIdModalOpen } = useIdentity();

  const [telemetry, setTelemetry] = useState({
    temp: 29,
    humidity: 64,
    rain24h: 0.0,
    wind: 8,
  });

  useEffect(() => {
    // Live Open-Meteo telemetry for Birbhum (WB-01)
    fetch(
      "https://api.open-meteo.com/v1/forecast?latitude=23.79&longitude=87.37&current=temperature_2m,relative_humidity_2m,wind_speed_10m,rain&timezone=Asia/Kolkata"
    )
      .then((r) => r.json())
      .then((json) => {
        const cur = json?.current;
        if (cur) {
          setTelemetry({
            temp: Math.round(cur.temperature_2m ?? 29),
            humidity: Math.round(cur.relative_humidity_2m ?? 64),
            rain24h: Number((cur.rain ?? 0).toFixed(1)),
            wind: Math.round(cur.wind_speed_10m ?? 8),
          });
        }
      })
      .catch(() => {});
  }, []);

  return (
    <div className="pb-24 md:pb-16">
      {/* HERO SECTION WITH LIGHT-MODE WEBGL TOPOGRAPHIC TERRAIN */}
      <section className="relative overflow-hidden border-b border-zinc-200/70">
        <TerrainCanvas />

        <div className="relative z-10 mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
            {/* Left Column */}
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white/90 px-3.5 py-1.5 text-xs font-semibold text-[#047857] shadow-xs backdrop-blur-xs">
                <span className="h-2 w-2 rounded-full bg-[#047857]" />
                <span>
                  {t(
                    "West Bengal · 23 Districts · Rabi 2026",
                    "পশ্চিমবঙ্গ · ২৩ জেলা · রবি ২০২৬"
                  )}
                </span>
              </div>

              <h1 className="text-3xl font-bold tracking-tight text-[#111814] sm:text-4xl lg:text-5xl leading-[1.12]">
                {t("See your whole field", "আপনার পুরো মাঠ দেখুন")}{" "}
                <span className="font-editorial">{t("before", "আগে")}</span>{" "}
                {t("you spray or sell.", "স্প্রে বা বিক্রির।")}
              </h1>

              <p className="text-base text-zinc-700 leading-relaxed max-w-xl">
                {t(
                  "Live 23-district weather & rain radar, Bigha-native NPK planning, and instant QR-verified buyer trade with zero middleman fees.",
                  "২৩ জেলার লাইভ আবহাওয়া ও রাডার, বিঘা-ভিত্তিক সার হিসাব এবং শূন্য দালাল ফিতে QR-যাচাইকৃত সরাসরি মান্ডি বাণিজ্য।"
                )}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/workspace"
                  className="tap-target inline-flex items-center gap-2 rounded-xl bg-[#047857] px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-emerald-800 transition-colors"
                >
                  <span>
                    {t("Launch Farmer Workspace", "কৃষক ওয়ার্কস্পেস খুলুন")}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <button
                  type="button"
                  onClick={() => setIsIdModalOpen(true)}
                  className="tap-target inline-flex items-center gap-2 rounded-xl border border-zinc-300 bg-white/95 px-5 py-3 text-sm font-semibold text-[#111814] shadow-xs hover:bg-zinc-50 transition-colors cursor-pointer"
                >
                  <QrCode className="h-4 w-4 text-[#047857]" />
                  <span>{t("Verify User QR", "QR আইডি যাচাই")}</span>
                </button>
              </div>

              {/* 3-Stat Trust Strip */}
              <div className="grid grid-cols-3 gap-4 border-t border-zinc-200/90 pt-6">
                <div>
                  <div className="font-mono text-xl font-bold text-[#111814] tabular-nums">
                    23
                  </div>
                  <div className="text-xs text-zinc-600">
                    {t("WB Districts", "পশ্চিমবঙ্গ জেলা")}
                  </div>
                </div>
                <div>
                  <div className="font-mono text-xl font-bold text-[#047857] tabular-nums">
                    0%
                  </div>
                  <div className="text-xs text-zinc-600">
                    {t("FPO Commission", "FPO কমিশন")}
                  </div>
                </div>
                <div>
                  <div className="font-mono text-xl font-bold text-[#0369A1]">
                    EN + বাংলা
                  </div>
                  <div className="text-xs text-zinc-600">
                    {t("Voice AI Support", "ভয়েস AI সহায়তা")}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Framed Rural Paddy Photo + Pulsing HeroTelemetryMarker */}
            <div className="lg:col-span-6">
              <div className="relative overflow-hidden rounded-3xl border border-zinc-200/80 bg-white shadow-[0_20px_50px_-20px_rgba(15,23,42,0.18)]">
                <div className="relative aspect-[16/11] w-full overflow-hidden bg-emerald-950/10">
                  <Image
                    src="/images/hero-paddy-field.jpg"
                    alt="Lush emerald green paddy fields in rural West Bengal at sunrise"
                    fill
                    priority
                    className="object-cover"
                  />
                </div>
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />

                <HeroTelemetryMarker
                  districtCode="WB-01"
                  districtName="BIRBHUM"
                  lat={23.79}
                  lon={87.37}
                  temp={telemetry.temp}
                  humidity={telemetry.humidity}
                  rain24h={telemetry.rain24h}
                  windSpeed={telemetry.wind}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12 pt-10">
        {/* 01 / FIVE FARMER TOOLS (12-Column Asymmetric Bento Grid) */}
        <RevealOnScroll>
          <section id="tools" className="space-y-6">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <div className="kicker-mono">01 / FIVE FARMER TOOLS</div>
                <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-[#111814]">
                  {t("Five precision tools,", "পাঁচটি আধুনিক টুল,")}{" "}
                  <span className="font-editorial">{t("one", "একই")}</span>{" "}
                  {t("light workspace", "হালকা ওয়ার্কস্পেসে")}
                </h2>
              </div>
              <Link
                href="/workspace"
                className="text-xs font-semibold text-[#047857] hover:underline inline-flex items-center gap-1"
              >
                <span>{t("Open full workspace", "সম্পূর্ণ ওয়ার্কস্পেস খুলুন")}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              {/* Large Feature Tile (col-span-7): Weather & Satellite Radar */}
              <div className="agro-card p-6 lg:col-span-7 flex flex-col justify-between gap-6">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-[#0369A1]">
                      <CloudSun className="h-5 w-5" />
                    </span>
                    <span className="rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-[#047857]">
                      {t("Open-Meteo + Windy Radar", "Open-Meteo + উইন্ডি রাডার")}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-[#111814]">
                    {t(
                      "23-District Live Weather & Satellite Rain Radar",
                      "২৩ জেলার লাইভ আবহাওয়া ও স্যাটেলাইট বৃষ্টি রাডার"
                    )}
                  </h3>
                  <p className="text-xs text-zinc-600 leading-relaxed line-clamp-2">
                    {t(
                      "Search any West Bengal district or lock GPS coordinates for real-time spray-safety alerts and live rain clouds.",
                      "পশ্চিমবঙ্গের যেকোনো জেলা বা GPS লোকেশনে স্প্রে-নিরাপত্তা ও সরাসরি বৃষ্টির পূর্বাভাস দেখুন।"
                    )}
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-3 rounded-2xl border border-zinc-200/80 bg-[#F7F9F8] p-4">
                  <div>
                    <div className="text-[11px] text-zinc-500">{t("Temp", "তাপমাত্রা")}</div>
                    <div className="font-mono text-lg font-bold text-[#111814] tabular-nums">
                      {telemetry.temp}°C
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-zinc-500">{t("Wind", "বাতাস")}</div>
                    <div className="font-mono text-lg font-bold text-[#111814] tabular-nums">
                      {telemetry.wind} km/h
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-zinc-500">{t("Districts", "জেলা")}</div>
                    <div className="font-mono text-lg font-bold text-[#047857] tabular-nums">
                      23/23
                    </div>
                  </div>
                </div>

                <Link
                  href="/workspace?tab=overview"
                  className="tap-target inline-flex w-fit items-center gap-2 rounded-xl bg-[#111814] px-4 py-2.5 text-xs font-semibold text-white hover:bg-zinc-800 transition-colors"
                >
                  <span>{t("Open Weather & Radar", "আবহাওয়া ও রাডার খুলুন")}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {/* Tall Visual Tile (col-span-5): Live Camera Crop Doctor */}
              <div className="agro-card overflow-hidden lg:col-span-5 flex flex-col justify-between">
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-zinc-100">
                  <Image
                    src="/images/crop-doctor-leaf.jpg"
                    alt="Healthy green rice leaves inspected in daylight"
                    fill
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                  <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold text-[#111814] backdrop-blur-xs">
                    <Camera className="h-3.5 w-3.5 text-[#047857]" />
                    <span>{t("Live Camera + Leaf Guard", "লাইভ ক্যামেরা")}</span>
                  </span>
                </div>

                <div className="p-6 space-y-4">
                  <div>
                    <h3 className="text-lg font-bold text-[#111814]">
                      {t("Crop Health Doctor & Live Camera", "ফসল স্বাস্থ্য ডাক্তার ও ক্যামেরা")}
                    </h3>
                    <p className="mt-1 text-xs text-zinc-600 leading-relaxed line-clamp-2">
                      {t(
                        "Scan leaves with front/rear camera validation or select 7 verified symptoms for instant chemical & organic dosages.",
                        "পাতা স্ক্যান করে বা ৭টি লক্ষণ থেকে তাৎক্ষণিক জৈব ও রাসায়নিক প্রতিকার পান।"
                      )}
                    </p>
                  </div>
                  <Link
                    href="/workspace?tab=doctor"
                    className="tap-target inline-flex items-center gap-2 rounded-xl bg-[#047857] px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800 transition-colors"
                  >
                    <span>{t("Open Crop Doctor", "ফসল ডাক্তার খুলুন")}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>

              {/* Medium Tile (col-span-4): Precision Seed & NPK Calculator */}
              <div className="agro-card p-6 lg:col-span-4 flex flex-col justify-between gap-5">
                <div className="space-y-2.5">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-[#047857]">
                    <Calculator className="h-5 w-5" />
                  </span>
                  <h3 className="text-base font-bold text-[#111814]">
                    {t("Precision Seed & NPK Calculator", "নিখুঁত বীজ ও NPK ক্যালকুলেটর")}
                  </h3>
                  <p className="text-xs text-zinc-600 leading-relaxed line-clamp-2">
                    {t(
                      "West Bengal Bigha-native seed, Urea, SSP & MOP calculations with copyable Agri-Shop slips.",
                      "ধান, আলু, সরিষা, গম ও পাটের জন্য সঠিক বিঘা-ভিত্তিক বীজ ও সার হিসাব।"
                    )}
                  </p>
                </div>
                <Link
                  href="/workspace?tab=npk"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#047857] hover:underline"
                >
                  <span>{t("Calculate Bigha Dose", "হিসাব করুন")}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {/* Medium Tile (col-span-4): Direct Mandi & Profit Spend Tracker */}
              <div className="agro-card p-6 lg:col-span-4 flex flex-col justify-between gap-5">
                <div className="space-y-2.5">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-[#B45309]">
                    <Store className="h-5 w-5" />
                  </span>
                  <h3 className="text-base font-bold text-[#111814]">
                    {t("Direct Mandi & Profit Tracker", "সরাসরি মান্ডি ও লাভের খাতা")}
                  </h3>
                  <p className="text-xs text-zinc-600 leading-relaxed line-clamp-2">
                    {t(
                      "Compare Bengal mandi rates, publish zero-commission FPO lots, and track season profit & spend.",
                      "বাংলার মান্ডি দর দেখুন, সরাসরি FPO লট দিন এবং লাভ-খরচের হিসাব রাখুন।"
                    )}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    href="/workspace?tab=mandi"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B45309] hover:underline"
                  >
                    <span>{t("Live Mandi", "লাইভ মান্ডি")}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    href="/workspace?tab=ledger"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#047857] hover:underline"
                  >
                    <span>{t("Profit & Spend Tracker", "লাভ ও খরচের খাতা")}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>

              {/* Medium Tile (col-span-4): Dual Voice AI Agents */}
              <div className="agro-card p-6 lg:col-span-4 flex flex-col justify-between gap-5">
                <div className="space-y-2.5">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-[#0369A1]">
                    <Mic className="h-5 w-5" />
                  </span>
                  <h3 className="text-base font-bold text-[#111814]">
                    {t("Dual Voice AI: Sathi & Vai", "দ্বৈত ভয়েস AI: সাথী ও ভাই")}
                  </h3>
                  <p className="text-xs text-zinc-600 leading-relaxed line-clamp-2">
                    {t(
                      "Speak in Bengali or English. Agro Sathi handles crops & weather; Agro Vai handles mandi & Krishak Bandhu.",
                      "বাংলা বা ইংরেজিতে কথা বলুন। অ্যাগ্রো সাথী ফসল ও আবহাওয়া এবং অ্যাগ্রো ভাই মান্ডি ও প্রকল্প সামলায়।"
                    )}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Link
                    href="/workspace?tab=overview"
                    className="rounded-lg bg-sky-50 px-3 py-1.5 text-[11px] font-semibold text-[#0369A1] hover:bg-sky-100"
                  >
                    Agro Sathi
                  </Link>
                  <Link
                    href="/workspace?tab=mandi"
                    className="rounded-lg bg-amber-50 px-3 py-1.5 text-[11px] font-semibold text-[#B45309] hover:bg-amber-100"
                  >
                    Agro Vai
                  </Link>
                </div>
              </div>
            </div>
          </section>
        </RevealOnScroll>

        {/* 02 / LIVE WEST BENGAL FIELD MATRIX */}
        <RevealOnScroll delayMs={80}>
          <section aria-label="Live West Bengal Field Matrix">
            <InteractiveFieldMatrix />
          </section>
        </RevealOnScroll>

        {/* 03 / DIGITAL TRUST AT MANDIS */}
        <RevealOnScroll delayMs={100}>
          <section id="rural-impact">
            <div className="agro-card overflow-hidden p-6 sm:p-8 lg:p-10">
              <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
                <div className="lg:col-span-6 grid grid-cols-2 gap-3">
                  <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-zinc-200/80 bg-zinc-100">
                    <Image
                      src="/images/harvest-mandi.jpg"
                      alt="Freshly harvested golden paddy rice in jute sacks at West Bengal mandi"
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-zinc-200/80 bg-zinc-100 mt-4">
                    <Image
                      src="/images/rural-farmer-field.jpg"
                      alt="West Bengal farmer standing in lush green paddy field"
                      fill
                      className="object-cover"
                    />
                  </div>
                </div>

                <div className="lg:col-span-6 space-y-5">
                  <div className="kicker-mono">03 / DIGITAL TRUST AT MANDIS</div>

                  <h2 className="text-2xl font-bold tracking-tight text-[#111814] sm:text-3xl">
                    {t("Verified Buyer & Seller", "যাচাইকৃত ক্রেতা ও বিক্রেতা")}{" "}
                    <span className="font-editorial">{t("QR Pass", "QR পাস")}</span>{" "}
                    {t("for every trade.", "প্রতিটি কেনাবেচায়।")}
                  </h2>

                  <p className="text-sm text-zinc-600 leading-relaxed">
                    {t(
                      "Every farmer and FPO buyer receives a tamper-evident digital ID (AN-SLR-WB or AN-BYR-WB). Scan at the mandi gate to verify district, role, and registration in one second.",
                      "প্রতিটি কৃষক ও FPO ক্রেতা একটি ইউনিক ডিজিটাল আইডি পান। মান্ডির গেটে ১ সেকেন্ডে স্ক্যান করে পরিচয় যাচাই করুন।"
                    )}
                  </p>

                  <div className="rounded-2xl border border-zinc-200 bg-[#F7F9F8] p-4 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        <span>
                          {identity.role === "seller"
                            ? "Seller Pass (AN-SLR-WB)"
                            : "Buyer Pass (AN-BYR-WB)"}
                        </span>
                      </div>
                      <div className="mt-0.5 text-sm font-bold text-[#111814]">
                        {identity.name}
                      </div>
                      <div className="font-mono text-xs text-zinc-500 tabular-nums">
                        {identity.uid}
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setIsIdModalOpen(true)}
                        className="tap-target inline-flex items-center gap-2 rounded-xl bg-[#047857] px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
                      >
                        <QrCode className="h-4 w-4" />
                        <span>{t("Open My QR Pass", "আমার QR পাস")}</span>
                      </button>
                      <Link
                        href="/id"
                        className="tap-target inline-flex items-center gap-1.5 rounded-xl border border-zinc-300 bg-white px-4 py-2.5 text-xs font-semibold text-[#111814] hover:bg-zinc-50"
                      >
                        <span>{t("Verify Pass", "পাস যাচাই")}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </RevealOnScroll>

        {/* 04 / SEED TO SALE */}
        <RevealOnScroll delayMs={120}>
          <section className="space-y-5">
            <div>
              <div className="kicker-mono">04 / SEED TO SALE</div>
              <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-[#111814]">
                {t("Plan → Protect →", "পরিকল্পনা → সুরক্ষা →")}{" "}
                <span className="font-editorial">{t("Sell", "বিক্রয়")}</span>
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {[
                {
                  step: "01 · Plan",
                  title: t("Check Soil, Weather & NPK", "মাটি, আবহাওয়া ও সার পরিকল্পনা"),
                  desc: t(
                    "Select your Bengal district for live rain radar and exact Bigha seed & fertilizer math.",
                    "আপনার জেলা বেছে নিন এবং বিঘা অনুযায়ী বীজ ও সারের হিসাব পান।"
                  ),
                  icon: <Sprout className="h-4 w-4 text-[#047857]" />,
                },
                {
                  step: "02 · Protect",
                  title: t("Scan Leaves Before Spraying", "স্প্রে করার আগে পাতা পরীক্ষা"),
                  desc: t(
                    "Use the live camera Crop Doctor and spray-safety wind index to prevent crop loss.",
                    "লাইভ ক্যামেরা ও বাতাসের গতি দেখে নিরাপদে ফসল রক্ষা করুন।"
                  ),
                  icon: <Camera className="h-4 w-4 text-[#0369A1]" />,
                },
                {
                  step: "03 · Sell",
                  title: t("Trade Direct with QR Trust", "QR বিশ্বাসে সরাসরি বিক্রয়"),
                  desc: t(
                    "Publish FPO lots at 0% commission and verify buyers on the spot with your QR pass.",
                    "০% কমিশনে সরাসরি লট দিন এবং QR পাসে ক্রেতা যাচাই করুন।"
                  ),
                  icon: <Store className="h-4 w-4 text-[#B45309]" />,
                },
              ].map((item) => (
                <div key={item.step} className="agro-card p-5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-emerald-700">
                      {item.step}
                    </span>
                    {item.icon}
                  </div>
                  <h3 className="text-sm font-bold text-[#111814]">{item.title}</h3>
                  <p className="text-xs text-zinc-600 leading-relaxed line-clamp-2">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>

            <div className="rounded-3xl bg-[#111814] px-6 py-8 sm:px-10 sm:py-10 text-white flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
                  {t(
                    "Ready for your next harvest in West Bengal?",
                    "পশ্চিমবঙ্গে আপনার পরবর্তী ফসলের জন্য প্রস্তুত?"
                  )}
                </h2>
                <p className="mt-1 text-xs text-zinc-300">
                  {t(
                    "No login wall. Open the 5-tool farmer workspace or verify a mandi pass right now.",
                    "কোনো লগইন বাধা নেই। এখনই ৫-টুল ওয়ার্কস্পেস বা QR পাস খুলুন।"
                  )}
                </p>
              </div>
              <div className="flex flex-wrap gap-3 shrink-0">
                <Link
                  href="/workspace"
                  className="tap-target inline-flex items-center gap-2 rounded-xl bg-[#047857] px-5 py-3 text-xs font-semibold text-white hover:bg-emerald-700 transition-colors"
                >
                  <span>{t("Launch Workspace", "ওয়ার্কস্পেস খুলুন")}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </section>
        </RevealOnScroll>
      </div>
    </div>
  );
}
