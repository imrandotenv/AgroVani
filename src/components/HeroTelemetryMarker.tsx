"use client";

import React from "react";
import { Droplets, CloudRain } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

interface HeroTelemetryMarkerProps {
  districtCode?: string;
  districtName?: string;
  lat?: number;
  lon?: number;
  temp?: number;
  humidity?: number;
  rain24h?: number;
  windSpeed?: number;
  mandiRate?: number;
  reticlePos?: { xPct: number; yPct: number };
}

export function HeroTelemetryMarker({
  districtCode = "WB-01",
  districtName = "BIRBHUM",
  lat = 23.79,
  lon = 87.37,
  temp = 29,
  humidity = 64,
  rain24h = 0.0,
  windSpeed = 8,
  mandiRate = 2295,
  reticlePos = { xPct: 50, yPct: 44 },
}: HeroTelemetryMarkerProps) {
  const { tr } = useLanguage();

  const sprayStatus: "safe" | "caution" | "danger" =
    rain24h > 2 || windSpeed > 18
      ? "danger"
      : windSpeed > 12
        ? "caution"
        : "safe";

  const dotColor =
    sprayStatus === "safe"
      ? "bg-emerald-600"
      : sprayStatus === "caution"
        ? "bg-amber-500"
        : "bg-red-600";

  const statusText =
    sprayStatus === "safe"
      ? tr("Safe Spray", "सुरक्षित छिड़काव", "স্প্রে নিরাপদ")
      : sprayStatus === "caution"
        ? tr("Caution", "सावधानी", "সতর্কতা")
        : tr("No Spray", "छिड़काव रोकें", "স্প্রে বন্ধ");

  return (
    <>
      {/* 1. Clean Top-Right Live Pill */}
      <div
        data-testid="hero-live-pill"
        className="absolute top-3 right-3 sm:top-4 sm:right-4 z-10 inline-flex items-center gap-2 rounded-full border border-white/75 bg-white/90 px-3 py-1.5 backdrop-blur-md shadow-sm"
      >
        <span className="relative flex h-2.5 w-2.5 items-center justify-center shrink-0">
          <span className="agro-radar-ring absolute inline-flex h-full w-full rounded-full border border-emerald-600/80" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-[#047857]" />
        </span>
        <span className="font-mono text-[10px] sm:text-[10.5px] font-semibold tracking-wider text-[#111814] tabular-nums whitespace-nowrap">
          {districtCode} · {districtName} · {lat.toFixed(2)}° N, {lon.toFixed(2)}° E
        </span>
      </div>

      {/* 2. Unobstructed Centered CONTOUR Concentric Pulsing Emerald Radar Rings + Glowing Beacon Dot */}
      <div
        data-testid="contour-reticle"
        style={{
          left: `${Math.max(20, Math.min(80, reticlePos.xPct))}%`,
          top: `${Math.max(24, Math.min(58, reticlePos.yPct))}%`,
          transform: "translate(-50%, -50%)",
          transition:
            "left 0.8s cubic-bezier(0.2, 0.7, 0.2, 1), top 0.8s cubic-bezier(0.2, 0.7, 0.2, 1)",
        }}
        className="mk pointer-events-none absolute z-20 flex items-center justify-center"
      >
        <div className="relative flex h-24 w-24 items-center justify-center">
          <span
            style={{ animationDelay: "0s" }}
            className="agro-radar-ring absolute inset-0 rounded-full border-[1.5px] border-emerald-300/90"
          />
          <span
            style={{ animationDelay: "0.8s" }}
            className="agro-radar-ring absolute inset-0 rounded-full border-[1.5px] border-emerald-400/85"
          />
          <span
            style={{ animationDelay: "1.6s" }}
            className="agro-radar-ring absolute inset-0 rounded-full border-[1.5px] border-emerald-500/80"
          />
          <span
            style={{
              boxShadow:
                "0 0 14px 4px rgba(4,120,87,0.55), 0 0 42px 18px rgba(16,185,129,0.28)",
            }}
            className="relative h-3.5 w-3.5 rounded-full bg-[#047857] ring-2 ring-white"
          />
        </div>
      </div>

      {/* 3. Single Frosted-Glass Bottom Telemetry Bar */}
      <div
        data-testid="hero-bottom-telemetry"
        className="absolute inset-x-3 bottom-3 sm:inset-x-4 sm:bottom-4 z-10 rounded-2xl border border-white/70 bg-white/88 px-3.5 py-2.5 sm:px-4 sm:py-3 backdrop-blur-md shadow-md"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 font-mono text-xs sm:text-[13px] font-bold text-[#111814] tabular-nums">
            <span>{temp}°C</span>
            <span className="text-zinc-300" aria-hidden="true">
              ·
            </span>
            <span className="inline-flex items-center gap-1 text-[#0369A1]">
              <Droplets className="h-3.5 w-3.5 shrink-0" />
              <span>{humidity}%</span>
            </span>
            <span className="text-zinc-300" aria-hidden="true">
              ·
            </span>
            <span className="inline-flex items-center gap-1 text-zinc-700">
              <CloudRain className="h-3.5 w-3.5 text-sky-700 shrink-0" />
              <span>{rain24h.toFixed(1)} mm</span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200/90 bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-[#111814] whitespace-nowrap">
              <span className={`h-2 w-2 rounded-full ${dotColor}`} />
              <span>{statusText}</span>
            </span>
            <span className="num-inr rounded-full bg-amber-100/95 px-2.5 py-1 text-[11px] font-bold text-[#B45309] whitespace-nowrap">
              ₹{mandiRate.toLocaleString("en-IN")}/Qtl
            </span>
          </div>
        </div>
      </div>
    </>
  );
}
