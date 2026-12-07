"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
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
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useIdentity } from "@/context/IdentityContext";
import { TerrainCanvas } from "@/components/TerrainCanvas";
import { HeroTelemetryMarker } from "@/components/HeroTelemetryMarker";
import { InteractiveFieldMatrix } from "@/components/InteractiveFieldMatrix";
import { RevealOnScroll } from "@/components/RevealOnScroll";
import {
  DEFAULT_DISTRICT_ID,
  getHeroParcelForDistrict,
  getSavedDistrictId,
  resolveDistrict,
  saveActiveDistrictId,
} from "@/lib/activeDistrict";

const HERO_WB_PARCELS = [
  { id: "birbhum", code: "WB-01", name: "BIRBHUM", lat: 23.79, lon: 87.37, elevation: "42 m ASL", score: 92, mandiRate: 2295 },
  { id: "purba-bardhaman", code: "WB-02", name: "PURBA BARDHAMAN", lat: 23.232, lon: 87.861, elevation: "30 m ASL", score: 95, mandiRate: 2340 },
  { id: "hooghly", code: "WB-03", name: "HOOGHLY", lat: 22.909, lon: 88.396, elevation: "14 m ASL", score: 91, mandiRate: 2310 },
  { id: "nadia", code: "WB-04", name: "NADIA", lat: 23.471, lon: 88.557, elevation: "15 m ASL", score: 89, mandiRate: 2325 },
  { id: "murshidabad", code: "WB-05", name: "MURSHIDABAD", lat: 24.175, lon: 88.28, elevation: "19 m ASL", score: 86, mandiRate: 2280 },
  { id: "bankura", code: "WB-06", name: "BANKURA", lat: 23.232, lon: 87.078, elevation: "78 m ASL", score: 88, mandiRate: 2260 },
  { id: "purba-medinipur", code: "WB-07", name: "PURBA MEDINIPUR", lat: 22.078, lon: 87.921, elevation: "8 m ASL", score: 85, mandiRate: 2305 },
  { id: "purulia", code: "WB-08", name: "PURULIA", lat: 23.332, lon: 86.365, elevation: "228 m ASL", score: 82, mandiRate: 2250 },
  { id: "cooch-behar", code: "WB-09", name: "COOCH BEHAR", lat: 26.324, lon: 89.451, elevation: "43 m ASL", score: 84, mandiRate: 2270 },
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
  const [exploreParcel, setExploreParcel] = useState(() =>
    getHeroParcelForDistrict(DEFAULT_DISTRICT_ID)
  );
  const [exploreReticle, setExploreReticle] = useState({ xPct: 50, yPct: 44 });
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number }[]>([]);

  const activeParcel = getHeroParcelForDistrict(activeDistrictId);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setExplore3d(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const updateParcelFromNormalized = (nx: number, ny: number) => {
    const idx = Math.min(
      HERO_WB_PARCELS.length - 1,
      Math.max(0, Math.floor(nx * HERO_WB_PARCELS.length))
    );
    const base = HERO_WB_PARCELS[idx];
    setExploreParcel({
      districtId: base.id,
      districtCode: base.code,
      districtName: base.name,
      lat: Number((base.lat + (0.5 - ny) * 0.12).toFixed(4)),
      lon: Number((base.lon + (nx - 0.5) * 0.14).toFixed(4)),
      elevation: base.elevation,
      score: base.score,
      mandiRate: base.mandiRate,
    });
    setExploreReticle({
      xPct: Math.round(nx * 100),
      yPct: Math.round(ny * 100),
    });
  };

  const handleHeroPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (!explore3d) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(1, rect.width);
    const ny = (e.clientY - rect.top) / Math.max(1, rect.height);
    updateParcelFromNormalized(nx, ny);
  };

  const handleHeroClick = (e: React.MouseEvent<HTMLElement>) => {
    const target = e.target as HTMLElement | null;
    if (
      target?.closest(
        "a, button, input, select, textarea, [role='button'], .agro-card, [data-no-ripple='true']"
      )
    ) {
      return;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const id = Date.now() + Math.floor(Math.random() * 1000);
    setRipples((prev) => [...prev.slice(-4), { id, x, y }]);
    window.setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== id));
    }, 950);

    if (explore3d) {
      const nx = Math.max(0.02, Math.min(0.98, x / Math.max(1, rect.width)));
      const ny = Math.max(0.05, Math.min(0.95, y / Math.max(1, rect.height)));
      updateParcelFromNormalized(nx, ny);
    }
  };

  useEffect(() => {
    const rafId = requestAnimationFrame(() => {
      const savedId = getSavedDistrictId();
      setActiveDistrictId(savedId);
      setExploreParcel(getHeroParcelForDistrict(savedId));
    });

    const onDistrictChange = (e: Event) => {
      const nextId = (e as CustomEvent<{ districtId?: string }>).detail?.districtId;
      if (nextId) {
        setActiveDistrictId(nextId);
        setExploreParcel(getHeroParcelForDistrict(nextId));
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
      `https://api.open-meteo.com/v1/forecast?latitude=${activeParcel.lat}&longitude=${activeParcel.lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,rain&timezone=Asia%2FKolkata`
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
  }, [activeParcel.lat, activeParcel.lon]);

  const activeDistrictObj = resolveDistrict(activeDistrictId);

  return (
    <div className="pb-28 md:pb-24">
      {/* HERO SECTION WITH LIGHT-MODE WEBGL TOPOGRAPHIC TERRAIN & CLICK-TO-RIPPLE */}
      <section
        onClick={handleHeroClick}
        onPointerMove={handleHeroPointerMove}
        className="relative min-h-[90dvh] flex flex-col justify-between overflow-hidden border-b border-zinc-200/70 bg-[#F7F9F8]"
      >
        <TerrainCanvas explore3d={explore3d} />

        {/* Interactive Click-to-Ripple Expanding Emerald Wave Overlay */}
        <div
          aria-hidden="true"
          data-testid="hero-ripple-layer"
          className="pointer-events-none absolute inset-0 z-[15] overflow-hidden"
        >
          {ripples.map((ripple) => (
            <React.Fragment key={ripple.id}>
              <span
                style={{ left: ripple.x, top: ripple.y }}
                className="agro-click-ring absolute h-16 w-16 rounded-full border-2 border-emerald-600/80 bg-emerald-500/10"
              />
              <span
                style={{ left: ripple.x, top: ripple.y, animationDelay: "120ms" }}
                className="agro-click-ring absolute h-10 w-10 rounded-full border border-emerald-500/90"
              />
            </React.Fragment>
          ))}
        </div>

        {/* Subtle bottom-only edge fade into #F7F9F8 so contour lines stay crisp behind headline */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#F7F9F8]/85 transition-opacity duration-500 ${
            explore3d ? "opacity-15" : "opacity-100"
          }`}
        />

        {/* Explore 3D Mode Centered Exit Pill + Live CONTOUR Concentric Radar Reticle */}
        {explore3d && (
          <>
            <div className="relative z-20 flex justify-center px-4 pt-6">
              <button
                type="button"
                onClick={() => setExplore3d(false)}
                className="tap-target inline-flex items-center gap-2 rounded-full border border-zinc-300 bg-white/95 px-5 py-2.5 text-xs font-semibold text-[#111814] shadow-lg backdrop-blur-md hover:bg-zinc-50 cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4 text-[#047857]" />
                <span>{tr("Back to Agro Nova", "एग्रो नोवा पर लौटें", "অ্যাগ্রো নোভায় ফিরুন")}</span>
              </button>
            </div>

            <div
              style={{
                left: `${Math.max(20, Math.min(80, exploreReticle.xPct))}%`,
                top: `${Math.max(30, Math.min(72, exploreReticle.yPct))}%`,
                transform: "translate(-50%, -50%)",
                transition:
                  "left 0.8s cubic-bezier(0.2, 0.7, 0.2, 1), top 0.8s cubic-bezier(0.2, 0.7, 0.2, 1)",
              }}
              className="pointer-events-none absolute z-20 flex flex-col items-center gap-2 px-4"
            >
              <div className="relative flex h-24 w-24 items-center justify-center">
                <span
                  style={{ animationDelay: "0s" }}
                  className="agro-radar-ring absolute inset-0 rounded-full border-[1.5px] border-emerald-600/80"
                />
                <span
                  style={{ animationDelay: "0.8s" }}
                  className="agro-radar-ring absolute inset-0 rounded-full border-[1.5px] border-emerald-600/80"
                />
                <span
                  style={{ animationDelay: "1.6s" }}
                  className="agro-radar-ring absolute inset-0 rounded-full border-[1.5px] border-emerald-600/80"
                />
                <span
                  style={{
                    boxShadow:
                      "0 0 12px 4px rgba(4,120,87,0.45), 0 0 42px 18px rgba(16,185,129,0.22)",
                  }}
                  className="relative h-3.5 w-3.5 rounded-full bg-[#047857] ring-2 ring-white"
                />
              </div>

              <div className="rounded-2xl border border-emerald-200/90 bg-white/92 px-4 py-2.5 shadow-xl backdrop-blur-md font-mono text-xs text-[#111814] tabular-nums">
                <div className="flex items-center gap-2 font-bold text-[#047857]">
                  <span>
                    {exploreParcel.districtCode} · {exploreParcel.districtName}
                  </span>
                  <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px]">
                    {exploreParcel.score}/100 · SAFE-SPRAY
                  </span>
                </div>
                <div className="mt-0.5 text-[11px] text-zinc-600">
                  {exploreParcel.lat.toFixed(4)}° N · {exploreParcel.lon.toFixed(4)}° E · {exploreParcel.elevation}
                </div>
              </div>
            </div>
          </>
        )}

        <div
          className={`relative z-10 mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20 transition-opacity duration-500 ${
            explore3d ? "opacity-0 pointer-events-none" : "opacity-100"
          }`}
        >
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left Column */}
            <div className="lg:col-span-6 space-y-6 lg:space-y-7">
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

              <h1 className="text-[2.15rem] sm:text-[clamp(2.5rem,1.45rem+3.8vw,4.35rem)] font-bold tracking-[-0.038em] text-[#0E1A14] leading-[1.05] sm:leading-[1.03]">
                {tr("See your whole field", "अपना पूरा खेत देखें", "আপনার পুরো মাঠ দেখুন")}{" "}
                <span className="font-editorial">{tr("before", "पहले", "আগে")}</span>{" "}
                {tr("you spray or sell.", "छिड़काव या बिक्री से।", "স্প্রে বা বিক্রির।")}
              </h1>

              <p className="text-base sm:text-[17px] text-zinc-700 leading-relaxed max-w-xl">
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
                  onClick={() => {
                    setExploreParcel(activeParcel);
                    setExploreReticle({ xPct: 50, yPct: 44 });
                    setExplore3d(true);
                  }}
                  className="tap-target inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full border border-emerald-300/90 bg-white/80 px-4 py-2.5 text-xs font-semibold text-[#047857] backdrop-blur-xs hover:bg-emerald-50 transition-colors cursor-pointer"
                >
                  <Compass className="h-3.5 w-3.5" />
                  <span>{tr("Explore 3D Field Map", "3D खेत नक्शा देखें", "3D ফিল্ড ম্যাপ দেখুন")}</span>
                </button>
              </div>

              {/* 3-Stat Trust Strip */}
              <div className="grid grid-cols-3 gap-4 border-t border-zinc-200/90 pt-6">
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

            {/* Right Column: Framed Rural Paddy Photo + Pulsing HeroTelemetryMarker */}
            <div className="lg:col-span-6">
              <div
                data-no-ripple="true"
                className="relative overflow-hidden rounded-3xl border border-zinc-200/90 bg-white shadow-[0_24px_60px_-24px_rgba(4,120,87,0.16),0_12px_28px_-16px_rgba(15,23,42,0.14)]"
              >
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
                  districtCode={activeParcel.districtCode}
                  districtName={activeParcel.districtName}
                  lat={activeParcel.lat}
                  lon={activeParcel.lon}
                  temp={telemetry.temp}
                  humidity={telemetry.humidity}
                  rain24h={telemetry.rain24h}
                  windSpeed={telemetry.wind}
                  mandiRate={activeParcel.mandiRate}
                  reticlePos={{ xPct: 50, yPct: 44 }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* CONTOUR-style Monospace Hero Footer Strip */}
        <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-2 border-t border-zinc-200/70 px-4 py-3 font-mono text-[10px] tracking-wider text-zinc-500 sm:px-6 lg:px-8">
          <span>SCROLL TO TILT TOPOGRAPHY · LIVE OPEN-METEO + WINDY</span>
          <span>CONTOUR INTERVAL 5 M · WGS 84</span>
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
