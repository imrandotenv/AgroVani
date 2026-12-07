"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import dynamic from "next/dynamic";
import {
  ArrowRight,
  ArrowLeft,
  QrCode,
  CloudSun,
  Camera,
  Calculator,
  Store,
  Mic,
  ShieldCheck,
  Sprout,
  Compass,
  MapPin,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useIdentity } from "@/context/IdentityContext";
import { InteractiveFieldMatrix } from "@/components/InteractiveFieldMatrix";
import { RevealOnScroll } from "@/components/RevealOnScroll";
import {
  DEFAULT_DISTRICT_ID,
  getHeroParcelForDistrict,
  getSavedDistrictId,
  resolveDistrict,
  saveActiveDistrictId,
} from "@/lib/activeDistrict";

const WestBengalLiveMap = dynamic(
  () =>
    import("@/components/WestBengalLiveMap").then((m) => m.WestBengalLiveMap),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-[#F7F9F8]">
        <span className="font-mono text-[11px] font-semibold tracking-wider text-[#047857] animate-pulse">
          LOADING 3D WEST BENGAL MAP...
        </span>
      </div>
    ),
  }
);

const QUICK_HUD_DISTRICTS = [
  { id: "birbhum", label: "Birbhum" },
  { id: "purba-bardhaman", label: "Purba Bardhaman" },
  { id: "hooghly", label: "Hooghly" },
  { id: "darjeeling", label: "Darjeeling" },
  { id: "murshidabad", label: "Murshidabad" },
];

export default function HomePage() {
  const { lang, tr } = useLanguage();
  const { identity, setIsIdModalOpen } = useIdentity();

  const [telemetry, setTelemetry] = useState({
    temp: 29,
    humidity: 64,
    rain24h: 0.0,
    wind: 8,
  });

  const [explore3d, setExplore3d] = useState(false);
  const [activeDistrictId, setActiveDistrictId] = useState<string>(DEFAULT_DISTRICT_ID);

  const activeDistrictObj = resolveDistrict(activeDistrictId);
  const activeParcel = getHeroParcelForDistrict(activeDistrictId);

  const handleSelectHeroDistrict = (nextId: string) => {
    setActiveDistrictId(nextId);
    saveActiveDistrictId(nextId);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setExplore3d(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    const rafId = requestAnimationFrame(() => {
      const savedId = getSavedDistrictId();
      setActiveDistrictId(savedId);
    });

    const onDistrictChange = (e: Event) => {
      const nextId = (e as CustomEvent<{ districtId?: string }>).detail?.districtId;
      if (nextId) {
        setActiveDistrictId(nextId);
      }
    };
    window.addEventListener("agronova:district-change", onDistrictChange);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("agronova:district-change", onDistrictChange);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${activeDistrictObj.lat}&longitude=${activeDistrictObj.lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,rain&timezone=Asia%2FKolkata`
    )
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        const cur = json?.current;
        if (!cancelled && cur) {
          setTelemetry({
            temp: Math.round(cur.temperature_2m ?? 29),
            humidity: Math.round(cur.relative_humidity_2m ?? 64),
            rain24h: Number((cur.rain ?? 0).toFixed(1)),
            wind: Math.round(cur.wind_speed_10m ?? 8),
          });
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [activeDistrictObj.lat, activeDistrictObj.lon]);

  const sprayBadge =
    telemetry.rain24h > 2 || telemetry.wind > 18
      ? {
          label: tr("No Spray", "छिड़काव रोकें", "স্প্রে বন্ধ"),
          cls: "bg-red-50 text-red-700 border-red-200",
          dot: "bg-red-600",
        }
      : telemetry.wind > 12
        ? {
            label: tr("Caution", "सावधानी", "সতর্কতা"),
            cls: "bg-amber-50 text-amber-700 border-amber-200",
            dot: "bg-amber-500",
          }
        : {
            label: tr("Safe Spray", "सुरक्षित छिड़काव", "স্প্রে নিরাপদ"),
            cls: "bg-emerald-50 text-[#047857] border-emerald-200",
            dot: "bg-emerald-600",
          };

  return (
    <div className="pb-28 md:pb-24">
      {/* HERO SECTION WITH REAL 3D WEST BENGAL MAP + FLOATING TELEMETRY HUD */}
      <section className="relative flex flex-col justify-between overflow-hidden border-b border-zinc-200/70 bg-[#F7F9F8] lg:min-h-[86dvh]">
        {/* Real 3D West Bengal Live Map (Mobile rounded frame order-2 | Desktop full-bleed backdrop) */}
        <div
          id="hero-wb-map"
          data-no-ripple="true"
          className={`relative order-2 mx-4 mb-4 overflow-hidden rounded-3xl border border-zinc-200/90 bg-[#F7F9F8] shadow-sm transition-[height] duration-300 ${
            explore3d ? "h-[410px]" : "h-[340px]"
          } lg:order-none lg:absolute lg:inset-0 lg:m-0 lg:h-full lg:rounded-none lg:border-0 lg:shadow-none lg:z-0`}
        >
          <WestBengalLiveMap
            activeDistrictId={activeDistrictId}
            onSelectDistrict={handleSelectHeroDistrict}
            isExploreMode={explore3d}
            desktopSplitHero
          />

          {/* Mobile Explore Exit Pill inside map frame */}
          {explore3d && (
            <div className="lg:hidden absolute top-3 right-3 z-30">
              <button
                type="button"
                onClick={() => setExplore3d(false)}
                className="tap-target inline-flex items-center gap-1.5 rounded-full border border-zinc-300 bg-white/95 px-3.5 py-2 text-xs font-semibold text-[#111814] shadow-md backdrop-blur-md cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5 text-[#047857]" />
                <span>{tr("Back to Agro Nova", "एग्रो नोवा पर लौटें", "অ্যাগ্রো নোভায় ফিরুন")}</span>
              </button>
            </div>
          )}
        </div>

        {/* Directional Alabaster Edge Vignette (Desktop only; fades out in Explore 3D WB Map mode) */}
        <div
          aria-hidden="true"
          className={`pointer-events-none hidden lg:block absolute inset-y-0 left-0 z-[5] w-[62%] bg-gradient-to-r from-[#F7F9F8]/95 via-[#F7F9F8]/75 to-transparent transition-opacity duration-500 ${
            explore3d ? "opacity-0" : "opacity-100"
          }`}
        />
        <div
          aria-hidden="true"
          className={`pointer-events-none hidden lg:block absolute inset-x-0 bottom-0 z-[5] h-28 bg-gradient-to-b from-transparent via-transparent to-[#F7F9F8] transition-opacity duration-500 ${
            explore3d ? "opacity-0" : "opacity-100"
          }`}
        />

        {/* Desktop Centered Floating Exit Pill in Explore 3D WB Map Mode */}
        {explore3d && (
          <div className="hidden lg:flex pointer-events-none absolute inset-x-0 top-6 z-30 justify-center px-4">
            <button
              type="button"
              onClick={() => setExplore3d(false)}
              className="pointer-events-auto tap-target inline-flex items-center gap-2 rounded-full border border-zinc-300 bg-white/95 px-5 py-2.5 text-xs font-semibold text-[#111814] shadow-lg backdrop-blur-md hover:bg-zinc-50 cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4 text-[#047857]" />
              <span>{tr("Back to Agro Nova", "एग्रो नोवा पर लौटें", "অ্যাগ্রো নোভায় ফিরুন")}</span>
            </button>
          </div>
        )}

        {/* Left Editorial Hero Copy & CTAs (order-1 on mobile so 100% crisp above map) */}
        <div
          className={`relative z-10 order-1 mx-auto w-full max-w-7xl px-4 pt-8 pb-6 sm:px-6 lg:pointer-events-none lg:order-none lg:px-8 lg:py-16 transition-opacity duration-500 ${
            explore3d ? "lg:opacity-0 lg:pointer-events-none" : "opacity-100"
          }`}
        >
          <div className="grid grid-cols-1 items-center lg:grid-cols-12">
            <div className="lg:col-span-6 lg:pointer-events-auto space-y-5 lg:space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200/90 bg-white/95 px-3.5 py-1.5 font-mono text-[11px] font-semibold tracking-wider text-[#047857] shadow-xs backdrop-blur-xs">
                <span>✳</span>
                <span>
                  {tr(
                    "WEST BENGAL · 23 DISTRICTS · LIVE TELEMETRY",
                    "पश्चिम बंगाल · 23 जिले · लाइव टेलीमेट्री",
                    "পশ্চিমবঙ্গ · ২৩ জেলা · লাইভ টেলিমেট্রি"
                  )}
                </span>
              </div>

              <h1 className="text-[2.1rem] sm:text-[clamp(2.45rem,1.45rem+3.6vw,4.2rem)] font-bold tracking-[-0.038em] text-[#0E1A14] leading-[1.06] sm:leading-[1.03]">
                {tr("See your whole field", "अपना पूरा खेत देखें", "আপনার পুরো মাঠ দেখুন")}{" "}
                <span className="font-editorial">{tr("before", "पहले", "আগে")}</span>{" "}
                {tr("you spray or sell.", "छिड़काव या बिक्री से।", "স্প্রে বা বিক্রির।")}
              </h1>

              <p className="text-sm sm:text-[17px] text-zinc-700 leading-relaxed max-w-xl">
                {tr(
                  "Live 23-district weather & rain radar, Bigha-native NPK planning, and instant QR-verified buyer trade with zero middleman fees.",
                  "23 जिलों का लाइव मौसम और बारिश रडार, बीघा-आधारित खाद योजना, और बिना बिचौलिया शुल्क के QR-सत्यापित मंडी व्यापार।",
                  "২৩ জেলার লাইভ আবহাওয়া ও রাডার, বিঘা-ভিত্তিক সার হিসাব এবং শূন্য দালাল ফিতে QR-যাচাইকৃত সরাসরি মান্ডি বাণিজ্য।"
                )}
              </p>

              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 pt-1">
                <Link
                  href="/workspace"
                  className="agro-cta-ripple tap-target inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-[#047857] px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-emerald-800"
                >
                  <span>
                    {tr("Launch Farmer Workspace", "किसान वर्कस्पेस खोलें", "কৃষক ওয়ার্কস্পেস খুলুন")}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <button
                  type="button"
                  onClick={() => setIsIdModalOpen(true)}
                  className="tap-target inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-zinc-300 bg-white/95 px-4 py-3 text-sm font-semibold text-[#111814] shadow-xs hover:bg-zinc-50 transition-colors cursor-pointer"
                >
                  <QrCode className="h-4 w-4 text-[#047857]" />
                  <span>{tr("Verify User QR", "QR ID जांचें", "QR আইডি যাচাই")}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setExplore3d((prev) => !prev)}
                  className="tap-target inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full border border-emerald-300/90 bg-white/90 px-4 py-2.5 text-xs font-semibold text-[#047857] backdrop-blur-xs hover:bg-emerald-50 transition-colors cursor-pointer"
                >
                  <Compass className="h-3.5 w-3.5" />
                  <span>{tr("Explore 3D WB Map", "3D बंगाल नक्शा देखें", "3D বাংলা ম্যাপ দেখুন")}</span>
                </button>
              </div>

              {/* 3-Stat Trust Strip */}
              <div className="grid grid-cols-3 gap-4 border-t border-zinc-200/90 pt-5">
                <div>
                  <div className="font-mono text-xl font-bold text-[#111814] tabular-nums">
                    23
                  </div>
                  <div className="text-xs text-zinc-600">
                    {tr("WB Districts", "बंगाल के जिले", "পশ্চিমবঙ্গ জেলা")}
                  </div>
                </div>
                <div>
                  <div className="font-mono text-xl font-bold text-[#047857] tabular-nums">
                    0%
                  </div>
                  <div className="text-xs text-zinc-600">
                    {tr("FPO Commission", "FPO कमीशन", "FPO কমিশন")}
                  </div>
                </div>
                <div>
                  <div className="font-mono text-base sm:text-xl font-bold text-[#0369A1]">
                    EN · हिं · বাং
                  </div>
                  <div className="text-xs text-zinc-600">
                    {tr("Voice AI Support", "वॉइस AI सहायता", "ভয়েস AI সহায়তা")}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Floating Live District Telemetry HUD Card (Bottom-Right on Desktop | Cleanly below map on Mobile) */}
        <div
          data-no-ripple="true"
          className="relative z-20 order-3 mx-4 mb-5 lg:order-none lg:absolute lg:right-8 lg:bottom-14 lg:m-0 lg:w-[396px]"
        >
          <div className="rounded-2xl border border-zinc-200/90 bg-white/90 p-4 shadow-lg backdrop-blur-xl space-y-3">
            {/* Monospace Telemetry Header */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200/80 pb-2 font-mono text-[10px] tracking-wider">
              <span className="inline-flex items-center gap-1.5 font-bold text-[#047857]">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>LIVE TELEMETRY · WB DISTRICT</span>
              </span>
              <span className="text-zinc-600 tabular-nums">
                {activeDistrictObj.lat.toFixed(2)}° N, {activeDistrictObj.lon.toFixed(2)}° E
              </span>
            </div>

            {/* Active District Headline + Primary Crop + Spray Status */}
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 shrink-0 text-[#047857]" />
                  <h2 className="truncate text-base font-bold text-[#111814]">
                    {activeDistrictObj.name}
                  </h2>
                  <span className="rounded-md bg-emerald-50 px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#047857]">
                    {activeParcel.districtCode}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-[11px] text-zinc-600">
                  <span className="font-semibold text-[#111814]">
                    {activeDistrictObj.recommendedCrops[0]}
                  </span>
                  {" · "}
                  <span>{activeDistrictObj.soilType}</span>
                </p>
              </div>

              <span
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold whitespace-nowrap ${sprayBadge.cls}`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${sprayBadge.dot}`} />
                <span>{sprayBadge.label}</span>
              </span>
            </div>

            {/* Live Open-Meteo Telemetry Grid + Mandi Rate */}
            <div className="grid grid-cols-4 gap-2 rounded-xl border border-zinc-200/80 bg-[#F7F9F8]/90 px-2.5 py-2">
              <div>
                <div className="text-[10px] text-zinc-500">{tr("Temp", "तापमान", "তাপমাত্রা")}</div>
                <div className="font-mono text-xs font-bold text-[#111814] tabular-nums">
                  {telemetry.temp}°C
                </div>
              </div>
              <div>
                <div className="text-[10px] text-zinc-500">{tr("Humid", "नमी", "আর্দ্রতা")}</div>
                <div className="font-mono text-xs font-bold text-[#111814] tabular-nums">
                  {telemetry.humidity}%
                </div>
              </div>
              <div>
                <div className="text-[10px] text-zinc-500">{tr("24h Rain", "बारिश", "বৃষ্টি")}</div>
                <div className="font-mono text-xs font-bold text-[#0369A1] tabular-nums">
                  {telemetry.rain24h.toFixed(1)}mm
                </div>
              </div>
              <div>
                <div className="text-[10px] text-zinc-500">{tr("Mandi", "मंडी", "মান্ডি")}</div>
                <div className="num-inr font-mono text-xs font-bold text-[#B45309] tabular-nums">
                  ₹{activeParcel.mandiRate.toLocaleString("en-IN")}/q
                </div>
              </div>
            </div>

            {/* Quick District Switcher Chips */}
            <div className="flex flex-wrap items-center gap-1.5">
              {QUICK_HUD_DISTRICTS.map((d) => {
                const isSelected = d.id === activeDistrictObj.id;
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => handleSelectHeroDistrict(d.id)}
                    className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                      isSelected
                        ? "border-[#047857] bg-[#047857] text-white shadow-xs"
                        : "border-zinc-200 bg-white text-zinc-700 hover:border-emerald-300 hover:text-[#047857]"
                    }`}
                  >
                    {d.label}
                  </button>
                );
              })}
            </div>

            {/* Action Row: Mobile Explore Toggle + Direct District Workspace Link */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
              <button
                type="button"
                onClick={() => setExplore3d((prev) => !prev)}
                className="lg:hidden inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-[#F7F9F8] px-3 py-2 text-[11px] font-semibold text-[#111814] hover:border-emerald-300 cursor-pointer"
              >
                <Compass className="h-3.5 w-3.5 text-[#047857]" />
                <span>
                  {explore3d
                    ? tr("Exit Full 3D Map", "3D मैप बंद करें", "3D ম্যাপ বন্ধ করুন")
                    : tr("Explore Full 3D Map", "पूरा 3D नक्शा देखें", "সম্পূর্ণ 3D ম্যাপ")}
                </span>
              </button>

              <Link
                href={`/workspace?tab=overview&district=${activeDistrictObj.id}`}
                onClick={() => saveActiveDistrictId(activeDistrictObj.id)}
                className="tap-target inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#047857] px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-emerald-800 transition-colors"
              >
                <span>
                  {tr("Open District Workspace", "जिला वर्कस्पेस खोलें", "জেলা ওয়ার্কস্পেস খুলুন")}
                </span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* CONTOUR-style Monospace Hero Footer Strip */}
        <div
          className={`relative z-[6] pointer-events-none order-4 lg:order-none mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-2 border-t border-zinc-200/70 bg-[#F7F9F8]/80 px-4 py-3 font-mono text-[10px] tracking-wider text-zinc-500 backdrop-blur-xs transition-opacity duration-300 sm:px-6 lg:px-8 ${
            explore3d ? "lg:opacity-0" : "opacity-100"
          }`}
        >
          <span>REAL WEST BENGAL 3D MAP · OPENFREEMAP + OPEN-METEO + WINDY</span>
          <span>23 DISTRICTS · SEED-TO-SALE ARCS · WGS 84</span>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12 pt-10">
        {/* 01 / FIVE FARMER TOOLS (12-Column Asymmetric Bento Grid) */}
        <RevealOnScroll>
          <section id="tools" className="space-y-6">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <div className="kicker-mono">01 / LIVE TOOLS</div>
                <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-[#111814]">
                  {tr("Five precision tools,", "पांच सटीक टूल्स,", "পাঁচটি আধুনিক টুল,")}{" "}
                  <span className="font-editorial">{tr("one", "एक", "একই")}</span>{" "}
                  {tr("light workspace", "आसान वर्कस्पेस में", "হালকা ওয়ার্কস্পেসে")}
                </h2>
              </div>
              <Link
                href="/workspace"
                className="text-xs font-semibold text-[#047857] hover:underline inline-flex items-center gap-1"
              >
                <span>{tr("Open full workspace", "पूरा वर्कस्पेस खोलें", "সম্পূর্ণ ওয়ার্কস্পেস খুলুন")}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              {/* Large Feature Tile (col-span-7): Weather & Satellite Radar */}
              <div className="agro-card hover:-translate-y-0.5 hover:border-emerald-300/80 transition-all p-6 lg:col-span-7 flex flex-col justify-between gap-6">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-[#0369A1]">
                      <CloudSun className="h-5 w-5" />
                    </span>
                    <span className="rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-[#047857]">
                      {tr("Open-Meteo + Windy Radar", "Open-Meteo + विंडी रडार", "Open-Meteo + উইন্ডি রাডার")}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-[#111814]">
                    {tr(
                      "23-District Live Weather & Satellite Rain Radar",
                      "23 जिलों का लाइव मौसम और सैटेलाइट बारिश रडार",
                      "২৩ জেলার লাইভ আবহাওয়া ও স্যাটেলাইট বৃষ্টি রাডার"
                    )}
                  </h3>
                  <p className="text-xs text-zinc-600 leading-relaxed line-clamp-2">
                    {tr(
                      "Search any West Bengal district or lock GPS coordinates for real-time spray-safety alerts and live rain clouds.",
                      "किसी भी जिले या GPS लोकेशन के लिए छिड़काव सुरक्षा और बारिश का रीयल-टाइम अलर्ट देखें।",
                      "পশ্চিমবঙ্গের যেকোনো জেলা বা GPS লোকেশনে স্প্রে-নিরাপত্তা ও সরাসরি বৃষ্টির পূর্বাভাস দেখুন।"
                    )}
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-3 rounded-2xl border border-zinc-200/80 bg-[#F7F9F8] p-4">
                  <div>
                    <div className="text-[11px] text-zinc-500">{tr("Temp", "तापमान", "তাপমাত্রা")}</div>
                    <div className="font-mono text-lg font-bold text-[#111814] tabular-nums">
                      {telemetry.temp}°C
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-zinc-500">{tr("Wind", "हवा", "বাতাস")}</div>
                    <div className="font-mono text-lg font-bold text-[#111814] tabular-nums">
                      {telemetry.wind} km/h
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-zinc-500">{tr("Districts", "जिले", "জেলা")}</div>
                    <div className="font-mono text-lg font-bold text-[#047857] tabular-nums">
                      23/23
                    </div>
                  </div>
                </div>

                {/* Live Spray-Guard Strip */}
                <div className="rounded-2xl border border-zinc-200/80 bg-[#F7F9F8] p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-[#047857]">
                      <span
                        className={`h-2 w-2 rounded-full ${
                          telemetry.rain24h > 2 || telemetry.wind > 18
                            ? "bg-red-600"
                            : telemetry.wind > 12
                              ? "bg-amber-500"
                              : "bg-emerald-600"
                        }`}
                      />
                      {telemetry.rain24h > 2 || telemetry.wind > 18
                        ? tr("No Spray", "छिड़काव रोकें", "স্প্রে বন্ধ")
                        : telemetry.wind > 12
                          ? tr("Caution", "सावधानी", "সতর্কতা")
                          : tr("Safe Spray Window", "सुरक्षित छिड़काव", "স্প্রে নিরাপদ")}
                    </span>
                    <span className="font-mono text-[11px] text-zinc-600 tabular-nums">
                      {lang === "bn" ? activeDistrictObj.bnName : activeDistrictObj.name}{" "}
                      {tr("Soil pH", "मिट्टी pH", "মাটি pH")}:{" "}
                      <strong>{activeDistrictObj.phRange}</strong>
                    </span>
                  </div>

                  {/* Live 24h Rain Progress Bar */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px] font-mono text-zinc-500 tabular-nums">
                      <span>{tr("24h Rain", "24 घंटे बारिश", "২৪ ঘ. বৃষ্টি")}</span>
                      <span>{telemetry.rain24h.toFixed(1)} mm</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-200/70">
                      <div
                        style={{
                          width: `${Math.min(100, Math.max(8, telemetry.rain24h * 10))}%`,
                        }}
                        className="h-full rounded-full bg-[#0369A1]"
                      />
                    </div>
                  </div>

                  {/* 3 Clickable District Quick-Jump Pills */}
                  <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                    {[
                      { id: "birbhum", label: tr("Birbhum", "बीरभूम", "বীরভূম") },
                      { id: "purba-bardhaman", label: tr("Purba Bardhaman", "पूर्व बर्धमान", "পূর্ব বর্ধমান") },
                      { id: "hooghly", label: tr("Hooghly", "हुगली", "হুগলি") },
                    ].map((d) => (
                      <Link
                        key={d.id}
                        href={`/workspace?tab=overview&district=${d.id}`}
                        onClick={() => saveActiveDistrictId(d.id)}
                        className="rounded-full border border-zinc-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-zinc-700 hover:border-emerald-300 hover:text-[#047857] transition-colors"
                      >
                        {d.label} →
                      </Link>
                    ))}
                  </div>
                </div>

                <Link
                  href="/workspace?tab=overview"
                  className="tap-target inline-flex w-fit items-center gap-2 rounded-xl bg-[#111814] px-4 py-2.5 text-xs font-semibold text-white hover:bg-zinc-800 transition-colors"
                >
                  <span>{tr("Open Weather & Radar", "मौसम और रडार खोलें", "আবহাওয়া ও রাডার খুলুন")}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {/* Tall Visual Tile (col-span-5): Live Camera Crop Doctor */}
              <div className="agro-card hover:-translate-y-0.5 hover:border-emerald-300/80 transition-all overflow-hidden lg:col-span-5 flex flex-col justify-between">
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
                    <span>{tr("Live Camera + Leaf Guard", "लाइव कैमरा + लीफ गार्ड", "লাইভ ক্যামেরা")}</span>
                  </span>
                </div>

                <div className="p-6 space-y-4">
                  <div>
                    <h3 className="text-lg font-bold text-[#111814]">
                      {tr("Crop Health Doctor & Live Camera", "फसल स्वास्थ्य डॉक्टर और कैमरा", "ফসল স্বাস্থ্য ডাক্তার ও ক্যামেরা")}
                    </h3>
                    <p className="mt-1 text-xs text-zinc-600 leading-relaxed line-clamp-2">
                      {tr(
                        "Scan leaves with front/rear camera validation or select 7 verified symptoms for instant chemical & organic dosages.",
                        "कैमरे से पत्ती स्कैन करें या 7 लक्षणों से तुरंत जैविक व रासायनिक उपचार पाएं।",
                        "পাতা স্ক্যান করে বা ৭টি লক্ষণ থেকে তাৎক্ষণিক জৈব ও রাসায়নিক প্রতিকার পান।"
                      )}
                    </p>
                  </div>
                  <Link
                    href="/workspace?tab=doctor"
                    className="tap-target inline-flex items-center gap-2 rounded-xl bg-[#047857] px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800 transition-colors"
                  >
                    <span>{tr("Open Crop Doctor", "फसल डॉक्टर खोलें", "ফসল ডাক্তার খুলুন")}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>

              {/* Medium Tile (col-span-4): AI Weather-Smart Crop & NPK Advisor */}
              <div className="agro-card hover:-translate-y-0.5 hover:border-emerald-300/80 transition-all p-6 lg:col-span-4 flex flex-col justify-between gap-5">
                <div className="space-y-2.5">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-[#047857]">
                    <Calculator className="h-5 w-5" />
                  </span>
                  <h3 className="text-base font-bold text-[#111814]">
                    {tr(
                      "AI Crop & Weather-Smart NPK",
                      "AI फसल और मौसम-स्मार्ट NPK",
                      "AI ফসল ও আবহাওয়া-স্মার্ট NPK"
                    )}
                  </h3>
                  <p className="text-xs text-zinc-600 leading-relaxed line-clamp-2">
                    {tr(
                      "Stage-wise Bigha Urea, SSP & MOP plans that auto-reschedule around 7-day rain, wind & heatwave forecasts.",
                      "7-दिन के मौसम के अनुसार अपने-आप बदलने वाली बीघा खाद और सिंचाई अनुसूची।",
                      "৭ দিনের বৃষ্টি ও তাপপ্রবাহের পূর্বাভাস অনুযায়ী বিঘা-ভিত্তিক সার ও সেচের স্মার্ট সময়সূচি।"
                    )}
                  </p>
                </div>
                <Link
                  href="/workspace?tab=npk"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#047857] hover:underline"
                >
                  <span>
                    {tr(
                      "Open Weather-Smart Plan",
                      "मौसम-स्मार्ट योजना खोलें",
                      "স্মার্ট পরিকল্পনা দেখুন"
                    )}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {/* Medium Tile (col-span-4): Direct Mandi & Profit Spend Tracker */}
              <div className="agro-card hover:-translate-y-0.5 hover:border-emerald-300/80 transition-all p-6 lg:col-span-4 flex flex-col justify-between gap-5">
                <div className="space-y-2.5">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-[#B45309]">
                    <Store className="h-5 w-5" />
                  </span>
                  <h3 className="text-base font-bold text-[#111814]">
                    {tr("Direct Mandi & Profit Tracker", "सीधी मंडी और मुनाफा खाता", "সরাসরি মান্ডি ও লাভের খাতা")}
                  </h3>
                  <p className="text-xs text-zinc-600 leading-relaxed line-clamp-2">
                    {tr(
                      "Compare Bengal mandi rates, publish zero-commission FPO lots, and track season profit & spend.",
                      "मंडी भाव देखें, बिना कमीशन FPO लॉट डालें और अपनी कमाई-खर्च ट्रैक करें।",
                      "বাংলার মান্ডি দর দেখুন, সরাসরি FPO লট দিন এবং লাভ-খরচের হিসাব রাখুন।"
                    )}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    href="/workspace?tab=mandi"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B45309] hover:underline"
                  >
                    <span>{tr("Live Mandi", "लाइव मंडी", "লাইভ মান্ডি")}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    href="/workspace?tab=ledger"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#047857] hover:underline"
                  >
                    <span>{tr("Profit & Spend Tracker", "मुनाफा और खर्च खाता", "লাভ ও খরচের খাতা")}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>

              {/* Medium Tile (col-span-4): Dual Voice AI Agents */}
              <div className="agro-card hover:-translate-y-0.5 hover:border-emerald-300/80 transition-all p-6 lg:col-span-4 flex flex-col justify-between gap-5">
                <div className="space-y-2.5">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-[#0369A1]">
                    <Mic className="h-5 w-5" />
                  </span>
                  <h3 className="text-base font-bold text-[#111814]">
                    {tr("Dual Voice AI: Sathi & Vai", "दोहरा वॉइस AI: साथी और भाई", "দ্বৈত ভয়েস AI: সাথী ও ভাই")}
                  </h3>
                  <p className="text-xs text-zinc-600 leading-relaxed line-clamp-2">
                    {tr(
                      "Speak in English, Hindi, or Bengali. Agro Sathi handles crops & weather; Agro Vai handles mandi & schemes.",
                      "हिन्दी, बांग्ला या अंग्रेजी में बोलें। एग्रो साथी फसल और एग्रो भाई मंडी व योजनाएं संभालता है।",
                      "বাংলা, हिन्दी বা ইংরেজিতে কথা বলুন। অ্যাগ্রো সাথী ফসল ও অ্যাগ্রো ভাই মান্ডি সামলায়।"
                    )}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      window.dispatchEvent(
                        new CustomEvent("agronova:open-ai", {
                          detail: { agent: "sathi" },
                        })
                      )
                    }
                    className="rounded-lg bg-sky-50 px-3 py-1.5 text-[11px] font-semibold text-[#0369A1] hover:bg-sky-100 cursor-pointer"
                  >
                    Agro Sathi
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      window.dispatchEvent(
                        new CustomEvent("agronova:open-ai", {
                          detail: { agent: "vai" },
                        })
                      )
                    }
                    className="rounded-lg bg-amber-50 px-3 py-1.5 text-[11px] font-semibold text-[#B45309] hover:bg-amber-100 cursor-pointer"
                  >
                    Agro Vai
                  </button>
                </div>
              </div>
            </div>
          </section>
        </RevealOnScroll>

        {/* 02 / LIVE WEST BENGAL FIELD MATRIX */}
        <RevealOnScroll delayMs={80}>
          <section id="field-matrix" aria-label="Live West Bengal Field Matrix">
            <InteractiveFieldMatrix />
          </section>
        </RevealOnScroll>

        {/* 03 / RURAL WEST BENGAL IMPACT (4-Column Editorial Stats Strip) */}
        <RevealOnScroll delayMs={90}>
          <section className="border-t border-zinc-200/80 pt-10 space-y-6">
            <div className="kicker-mono">03 / RURAL IMPACT</div>
            <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
              <div className="space-y-1">
                <div className="font-mono text-3xl sm:text-4xl font-bold tracking-tight text-[#047857] tabular-nums">
                  23
                </div>
                <p className="text-xs leading-relaxed text-zinc-600">
                  {tr(
                    "West Bengal districts with live Open-Meteo & Windy radar",
                    "लाइव Open-Meteo और विंडी रडार वाले पश्चिम बंगाल के जिले",
                    "লাইভ Open-Meteo ও উইন্ডি রাডারসহ পশ্চিমবঙ্গের জেলা"
                  )}
                </p>
              </div>
              <div className="space-y-1">
                <div className="font-mono text-3xl sm:text-4xl font-bold tracking-tight text-[#111814] tabular-nums">
                  7
                </div>
                <p className="text-xs leading-relaxed text-zinc-600">
                  {tr(
                    "Verified paddy & crop disease remedies with camera leaf guard",
                    "कैमरा लीफ गार्ड के साथ सत्यापित धान व फसल रोग उपचार",
                    "ক্যামেরা লিফ গার্ডসহ যাচাইকৃত ধান ও ফসলের রোগের প্রতিকার"
                  )}
                </p>
              </div>
              <div className="space-y-1">
                <div className="font-mono text-3xl sm:text-4xl font-bold tracking-tight text-[#047857] tabular-nums">
                  0%
                </div>
                <p className="text-xs leading-relaxed text-zinc-600">
                  {tr(
                    "Middleman commission on direct FPO harvest listings",
                    "सीधी FPO फसल बिक्री पर बिचौलिया कमीशन",
                    "সরাসরি FPO ফসল বিক্রয়ে মধ্যস্থতাকারী কমিশন"
                  )}
                </p>
              </div>
              <div className="space-y-1">
                <div className="font-mono text-3xl sm:text-4xl font-bold tracking-tight text-[#0369A1] tabular-nums">
                  3
                </div>
                <p className="text-xs leading-relaxed text-zinc-600">
                  {tr(
                    "Rural voice languages (English · हिन्दी · বাংলা)",
                    "ग्रामीण आवाज़ भाषाएं (English · हिन्दी · বাংলা)",
                    "গ্রামীণ ভয়েস ভাষা (English · हिन्दी · বাংলা)"
                  )}
                </p>
              </div>
            </div>
          </section>
        </RevealOnScroll>

        {/* 04 / DIGITAL TRUST AT MANDIS */}
        <RevealOnScroll delayMs={100}>
          <section id="rural-impact">
            <div className="agro-card hover:-translate-y-0.5 hover:border-emerald-300/80 transition-all overflow-hidden p-6 sm:p-8 lg:p-10">
              <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
                <div className="lg:col-span-6 grid grid-cols-2 gap-3">
                  <div className="relative col-span-2 aspect-[16/9] overflow-hidden rounded-2xl border border-zinc-200/80 bg-zinc-100">
                    <Image
                      src="/images/hero-paddy-field.jpg"
                      alt="Lush emerald green paddy fields in rural West Bengal at sunrise"
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-zinc-200/80 bg-zinc-100">
                    <Image
                      src="/images/harvest-mandi.jpg"
                      alt="Freshly harvested golden paddy rice in jute sacks at West Bengal mandi"
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-zinc-200/80 bg-zinc-100 mt-3">
                    <Image
                      src="/images/rural-farmer-field.jpg"
                      alt="West Bengal farmer standing in lush green paddy field"
                      fill
                      className="object-cover"
                    />
                  </div>
                </div>

                <div className="lg:col-span-6 space-y-5">
                  <div className="kicker-mono">04 / DIGITAL TRUST</div>

                  <h2 className="text-2xl font-bold tracking-tight text-[#111814] sm:text-3xl">
                    {tr("Verified Buyer & Seller", "सत्यापित खरीदार और विक्रेता", "যাচাইকৃত ক্রেতা ও বিক্রেতা")}{" "}
                    <span className="font-editorial">{tr("QR Pass", "QR पास", "QR পাস")}</span>{" "}
                    {tr("for every trade.", "हर सौदे के लिए।", "প্রতিটি কেনাবেচায়।")}
                  </h2>

                  <p className="text-sm text-zinc-600 leading-relaxed">
                    {tr(
                      "Every farmer and FPO buyer receives a tamper-evident digital ID (AN-SLR-WB or AN-BYR-WB). Scan at the mandi gate to verify district, role, and registration in one second.",
                      "हर किसान और FPO खरीदार को एक सुरक्षित डिजिटल ID (AN-SLR-WB या AN-BYR-WB) मिलती है। मंडी गेट पर 1 सेकंड में पहचान जांचें।",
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
                        <span>{tr("Open My QR Pass", "मेरा QR पास खोलें", "আমার QR পাস")}</span>
                      </button>
                      <Link
                        href="/id"
                        className="tap-target inline-flex items-center gap-1.5 rounded-xl border border-zinc-300 bg-white px-4 py-2.5 text-xs font-semibold text-[#111814] hover:bg-zinc-50"
                      >
                        <span>{tr("Verify Pass", "पास जांचें", "পাস যাচাই")}</span>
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
              <div className="kicker-mono">05 / SEED TO SALE</div>
              <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-[#111814]">
                {tr("Plan → Protect →", "योजना → सुरक्षा →", "পরিকল্পনা → সুরক্ষা →")}{" "}
                <span className="font-editorial">{tr("Sell", "बिक्री", "বিক্রয়")}</span>
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {[
                {
                  step: "01 · Plan",
                  title: tr("Check Soil, Weather & NPK", "मिट्टी, मौसम और खाद जांचें", "মাটি, আবহাওয়া ও সার পরিকল্পনা"),
                  desc: tr(
                    "Select your Bengal district for live rain radar and exact Bigha seed & fertilizer math.",
                    "अपना जिला चुनें और बीघा के अनुसार बीज व खाद का सटीक हिसाब पाएं।",
                    "আপনার জেলা বেছে নিন এবং বিঘা অনুযায়ী বীজ ও সারের হিসাব পান।"
                  ),
                  icon: <Sprout className="h-4 w-4 text-[#047857]" />,
                },
                {
                  step: "02 · Protect",
                  title: tr("Scan Leaves Before Spraying", "छिड़काव से पहले पत्ती जांचें", "স্প্রে করার আগে পাতা পরীক্ষা"),
                  desc: tr(
                    "Use the live camera Crop Doctor and spray-safety wind index to prevent crop loss.",
                    "लाइव कैमरा फसल डॉक्टर और हवा की गति देखकर सुरक्षित छिड़काव करें।",
                    "লাইভ ক্যামেরা ও বাতাসের গতি দেখে নিরাপদে ফসল রক্ষা করুন।"
                  ),
                  icon: <Camera className="h-4 w-4 text-[#0369A1]" />,
                },
                {
                  step: "03 · Sell",
                  title: tr("Trade Direct with QR Trust", "QR भरोसे के साथ सीधी बिक्री", "QR বিশ্বাসে সরাসরি বিক্রয়"),
                  desc: tr(
                    "Publish FPO lots at 0% commission and verify buyers on the spot with your QR pass.",
                    "0% कमीशन पर सीधे लॉट डालें और QR पास से खरीदार की जांच करें।",
                    "০% কমিশনে সরাসরি লট দিন এবং QR পাসে ক্রেতা যাচাই করুন।"
                  ),
                  icon: <Store className="h-4 w-4 text-[#B45309]" />,
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="agro-card hover:-translate-y-0.5 hover:border-emerald-300/80 transition-all p-5 space-y-2"
                >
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
                  {tr(
                    "Ready for your next harvest in West Bengal?",
                    "क्या आप अपनी अगली फसल के लिए तैयार हैं?",
                    "পশ্চিমবঙ্গে আপনার পরবর্তী ফসলের জন্য প্রস্তুত?"
                  )}
                </h2>
                <p className="mt-1 text-xs text-zinc-300">
                  {tr(
                    "No login wall. Open the 5-tool farmer workspace or verify a mandi pass right now.",
                    "बिना किसी लॉगिन रुकावट के अभी 5-टूल किसान वर्कस्पेस या मंडी QR पास खोलें।",
                    "কোনো লগইন বাধা নেই। এখনই ৫-টুল ওয়ার্কস্পেস বা QR পাস খুলুন।"
                  )}
                </p>
              </div>
              <div className="flex flex-wrap gap-3 shrink-0">
                <Link
                  href="/workspace"
                  className="tap-target inline-flex items-center gap-2 rounded-xl bg-[#047857] px-5 py-3 text-xs font-semibold text-white hover:bg-emerald-700 transition-colors"
                >
                  <span>{tr("Launch Workspace", "वर्कस्पेस खोलें", "ওয়ার্কস্পেস খুলুন")}</span>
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
