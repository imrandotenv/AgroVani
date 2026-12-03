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
}: HeroTelemetryMarkerProps) {
  const { t } = useLanguage();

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
      ? t("Safe Spray", "স্প্রে নিরাপদ")
      : sprayStatus === "caution"
        ? t("Caution", "সতর্কতা")
        : t("No Spray", "স্প্রে বন্ধ");

  return (
    <>
      {/* Pulsing GPS Reticle Badge (top-right inside hero visual frame) */}
      <div className="absolute top-3 right-3 sm:top-4 sm:right-4 flex items-center gap-2 rounded-full border border-white/60 bg-white/90 px-3 py-1.5 backdrop-blur-md shadow-sm">
        <span className="relative flex h-3 w-3 items-center justify-center">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-65" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-[#047857]" />
        </span>
        <span className="font-mono text-[10px] font-semibold tracking-wider text-[#111814] tabular-nums">
          {districtCode} · {districtName}
        </span>
      </div>

      {/* Bottom Frosted Telemetry Card */}
      <div className="absolute inset-x-3 bottom-3 sm:inset-x-4 sm:bottom-4 rounded-2xl border border-zinc-200/90 bg-white/90 p-3.5 sm:p-4 backdrop-blur-md shadow-md">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="space-y-1">
            <div className="flex items-center gap-2 font-mono text-[10px] font-semibold tracking-wider text-zinc-500 tabular-nums">
              <span>
                {lat.toFixed(4)}° N {lon.toFixed(4)}° E
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 font-mono text-sm font-bold text-[#111814] tabular-nums">
              <span>{temp}°C</span>
              <span className="text-zinc-300">|</span>
              <span className="inline-flex items-center gap-1 text-[#0369A1]">
                <Droplets className="h-3.5 w-3.5" />
                {humidity}%
              </span>
              <span className="text-zinc-300">|</span>
              <span className="inline-flex items-center gap-1 text-zinc-700">
                <CloudRain className="h-3.5 w-3.5 text-sky-700" />
                {rain24h.toFixed(1)} mm
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#111814]">
              <span className={`h-2 w-2 rounded-full ${dotColor}`} />
              <span>{statusText}</span>
            </span>
            <span className="rounded-full bg-amber-100 px-2.5 py-1 font-mono text-[11px] font-bold text-[#B45309] tabular-nums">
              ₹2,340/Qtl
            </span>
          </div>
        </div>
      </div>
    </>
  );
}
