"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  MapPin,
  Search,
  Check,
  ChevronDown,
  LocateFixed,
  CloudRain,
  Wind,
  Droplets,
  ShieldCheck,
  AlertTriangle,
  CalendarDays,
} from "lucide-react";
import { WB_DISTRICTS, WbDistrict } from "@/data/wbDistricts";
import { useLanguage } from "@/context/LanguageContext";
import {
  getSavedDistrictId,
  resolveDistrict,
  saveActiveDistrictId,
} from "@/lib/activeDistrict";

interface DailyForecastItem {
  date: string;
  maxTemp: number;
  minTemp: number;
  rainSum: number;
  rainProb: number;
}

interface WeatherData {
  temp: number;
  humidity: number;
  windSpeed: number;
  rain24h: number;
  rainProb: number;
  forecast3d: DailyForecastItem[];
}

interface CachedWeatherEntry {
  data: WeatherData;
  cachedAt: number;
}

const WEATHER_CACHE_STORAGE_KEY = "agronova_weather_cache_v1";
const WEATHER_TTL_MS = 10 * 60 * 1000; // 10 minutes
const weatherMemoryCache = new Map<string, CachedWeatherEntry>();
const loadedRadarKeys = new Set<string>();

function readWeatherCache(cacheKey: string): WeatherData | null {
  const now = Date.now();
  const mem = weatherMemoryCache.get(cacheKey);
  if (mem && now - mem.cachedAt < WEATHER_TTL_MS) {
    return mem.data;
  }
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(WEATHER_CACHE_STORAGE_KEY);
    if (!raw) return null;
    const all = JSON.parse(raw) as Record<string, CachedWeatherEntry>;
    const entry = all?.[cacheKey];
    if (entry && now - entry.cachedAt < WEATHER_TTL_MS) {
      weatherMemoryCache.set(cacheKey, entry);
      return entry.data;
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

function writeWeatherCache(cacheKey: string, data: WeatherData): void {
  const entry: CachedWeatherEntry = { data, cachedAt: Date.now() };
  weatherMemoryCache.set(cacheKey, entry);
  if (typeof window === "undefined") return;
  try {
    const raw = window.sessionStorage.getItem(WEATHER_CACHE_STORAGE_KEY);
    const all = raw ? (JSON.parse(raw) as Record<string, CachedWeatherEntry>) : {};
    all[cacheKey] = entry;
    window.sessionStorage.setItem(WEATHER_CACHE_STORAGE_KEY, JSON.stringify(all));
  } catch {
    // ignore storage quota
  }
}

function formatForecastDate(isoDate: string): string {
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(parsed);
}

export function WeatherRadarPanel() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { lang, tr } = useLanguage();
  const paramDistrictId = searchParams.get("district");
  const initialDistrict = resolveDistrict(paramDistrictId || getSavedDistrictId());
  const initialKey = `${initialDistrict.lat},${initialDistrict.lon}`;

  const [selected, setSelected] = useState<WbDistrict>(initialDistrict);
  const [coords, setCoords] = useState<{ lat: number; lon: number; label: string }>({
    lat: initialDistrict.lat,
    lon: initialDistrict.lon,
    label: initialDistrict.name,
  });
  const [comboOpen, setComboOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [weather, setWeather] = useState<WeatherData | null>(() =>
    readWeatherCache(`${initialDistrict.id}:${initialKey}`)
  );
  const [loadedKey, setLoadedKey] = useState<string>(() =>
    readWeatherCache(`${initialDistrict.id}:${initialKey}`) ? initialKey : ""
  );
  const [radarLoadedKey, setRadarLoadedKey] = useState<string>(() =>
    loadedRadarKeys.has(initialKey) ? initialKey : ""
  );
  const comboRef = useRef<HTMLDivElement | null>(null);

  const currentKey = `${coords.lat},${coords.lon}`;
  const cacheKey = `${selected.id}:${currentKey}`;
  const cachedWeather = weather && loadedKey === currentKey ? weather : readWeatherCache(cacheKey);
  const activeWeather = cachedWeather;
  const loading = !activeWeather;
  const radarLoading = radarLoadedKey !== currentKey && !loadedRadarKeys.has(currentKey);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const targetId = paramDistrictId || getSavedDistrictId();
      const match = resolveDistrict(targetId);
      const nextKey = `${match.lat},${match.lon}`;
      setSelected(match);
      setCoords({ lat: match.lat, lon: match.lon, label: match.name });
      const cached = readWeatherCache(`${match.id}:${nextKey}`);
      if (cached) {
        setWeather(cached);
        setLoadedKey(nextKey);
      }
      if (paramDistrictId && WB_DISTRICTS.some((d) => d.id === paramDistrictId)) {
        saveActiveDistrictId(paramDistrictId);
      }
    });
    return () => cancelAnimationFrame(id);
  }, [paramDistrictId]);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (comboRef.current && !comboRef.current.contains(e.target as Node)) {
        setComboOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  useEffect(() => {
    const hit = readWeatherCache(cacheKey);
    if (hit) {
      return;
    }

    let active = true;
    fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,rain&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max&timezone=Asia/Kolkata&forecast_days=3`
    )
      .then((r) => r.json())
      .then((json) => {
        if (!active) return;
        const cur = json?.current;
        const daily = json?.daily;
        const times: string[] = daily?.time || [];
        const forecast3d: DailyForecastItem[] = times.slice(0, 3).map((d, i) => ({
          date: d,
          maxTemp: Math.round(daily?.temperature_2m_max?.[i] ?? 30),
          minTemp: Math.round(daily?.temperature_2m_min?.[i] ?? 19),
          rainSum: Number((daily?.precipitation_sum?.[i] ?? 0).toFixed(1)),
          rainProb: Math.round(daily?.precipitation_probability_max?.[i] ?? 10),
        }));

        const nextWeather: WeatherData = {
          temp: Math.round(cur?.temperature_2m ?? 29),
          humidity: Math.round(cur?.relative_humidity_2m ?? 64),
          windSpeed: Math.round(cur?.wind_speed_10m ?? 8),
          rain24h: Number((cur?.rain ?? 0).toFixed(1)),
          rainProb: Math.round(daily?.precipitation_probability_max?.[0] ?? 15),
          forecast3d,
        };
        writeWeatherCache(cacheKey, nextWeather);
        setWeather(nextWeather);
        setLoadedKey(currentKey);
      })
      .catch(() => {
        if (!active) return;
        const fallbackWeather: WeatherData = {
          temp: 29,
          humidity: 64,
          windSpeed: 8,
          rain24h: 0,
          rainProb: 15,
          forecast3d: [],
        };
        writeWeatherCache(cacheKey, fallbackWeather);
        setWeather(fallbackWeather);
        setLoadedKey(currentKey);
      });
    return () => {
      active = false;
    };
  }, [coords.lat, coords.lon, currentKey, cacheKey]);

  const filteredDistricts = WB_DISTRICTS.filter(
    (d) =>
      d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.bnName.includes(searchQuery) ||
      d.region.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSelectDistrict = (d: WbDistrict) => {
    setSelected(d);
    setCoords({ lat: d.lat, lon: d.lon, label: d.name });
    setComboOpen(false);
    setSearchQuery("");
    saveActiveDistrictId(d.id);
    router.replace(`/workspace?tab=overview&district=${d.id}`, { scroll: false });
  };

  const handleLocateGps = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({
          lat: Number(pos.coords.latitude.toFixed(4)),
          lon: Number(pos.coords.longitude.toFixed(4)),
          label: tr("My GPS Farm", "मेरा GPS खेत", "আমার GPS খামার"),
        });
      },
      () => {
        // keep selected district
      }
    );
  };

  const sprayStatus = !activeWeather
    ? "safe"
    : activeWeather.rain24h > 2 ||
        activeWeather.rainProb > 65 ||
        activeWeather.windSpeed > 18
      ? "danger"
      : activeWeather.windSpeed > 12 || activeWeather.rainProb > 35
        ? "caution"
        : "safe";

  const windyUrl = `https://embed.windy.com/embed2.html?lat=${coords.lat}&lon=${coords.lon}&detailLat=${coords.lat}&detailLon=${coords.lon}&width=650&height=420&zoom=8&level=surface&overlay=rain&product=ecmwf&menu=&message=true&marker=true&calendar=now&pressure=&type=map&location=coordinates&detail=&metricWind=km%2Fh&metricTemp=%C2%B0C`;

  return (
    <div className="space-y-5">
      {/* Top Bar: Custom Searchable 23-District Combobox + GPS Button */}
      <div className="bg-white border border-[#D8D1BD] rounded-2xl shadow-[0_1px_2px_rgba(23,34,19,0.04)] p-4 sm:p-5 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-bold text-[#172213]">
              {tr(
                "23 West Bengal Districts · Live Telemetry",
                "पश्चिम बंगाल के 23 जिले · लाइव मौसम",
                "পশ্চিমবঙ্গের ২৩ জেলা · লাইভ আবহাওয়া"
              )}
            </h2>
            <p className="text-xs text-[#4A5544]">
              {tr(
                "Real-time Open-Meteo metrics & Windy satellite rain radar.",
                "रीयल-टाइम Open-Meteo और विंडी सैटेलाइट बारिश रडार।",
                "রিয়েল-टाइম Open-Meteo তথ্য ও উইন্ডি স্যাটেলাইট বৃষ্টি রাডার।"
              )}
            </p>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            {/* Custom Searchable Combobox (ZERO native <select>) */}
            <div ref={comboRef} className="relative flex-1 min-w-0 sm:w-64 sm:flex-initial">
              <button
                type="button"
                onClick={() => setComboOpen((o) => !o)}
                aria-expanded={comboOpen}
                aria-label="Select West Bengal District"
                className="tap-target flex h-11 w-full items-center justify-between gap-2 rounded-xl border border-[#D8D1BD] bg-[#F4F2EF] px-3.5 py-2.5 text-xs font-semibold text-[#172213] hover:border-[#336021] cursor-pointer"
              >
                <span className="flex items-center gap-2 truncate">
                  <MapPin className="h-4 w-4 text-[#336021] shrink-0" />
                  <span className="truncate">
                    {lang === "bn" ? selected.bnName : selected.name}
                  </span>
                </span>
                <ChevronDown className="h-4 w-4 text-[#6C7566] shrink-0" />
              </button>

              {comboOpen && (
                <div className="absolute right-0 z-30 mt-2 w-full sm:w-72 rounded-2xl border border-[#D8D1BD] bg-white p-2 shadow-[0_12px_30px_rgba(23,34,19,0.12)]">
                  <div className="relative mb-2">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#6C7566]" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={tr("Search 23 districts...", "23 जिले खोजें...", "২৩টি জেলা খুঁজুন...")}
                      autoFocus
                      className="w-full rounded-xl border border-[#D8D1BD] bg-[#F4F2EF] pl-8 pr-3 py-2 text-xs text-[#172213] placeholder:text-[#6C7566] focus:border-[#336021] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div className="max-h-60 overflow-y-auto space-y-0.5">
                    {filteredDistricts.map((d) => {
                      const active = d.id === selected.id;
                      return (
                        <button
                          key={d.id}
                          type="button"
                          onClick={() => handleSelectDistrict(d)}
                          className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                            active
                              ? "bg-[#EBF2E7] font-semibold text-[#336021]"
                              : "text-[#4A5544] hover:bg-[#ECE8DF] hover:text-[#172213]"
                          }`}
                        >
                          <div>
                            <div>{lang === "bn" ? d.bnName : d.name}</div>
                            <div className="text-[10px] text-[#6C7566]">
                              {d.region} · pH {d.phRange}
                            </div>
                          </div>
                          {active && <Check className="h-3.5 w-3.5 text-[#336021]" />}
                        </button>
                      );
                    })}
                    {filteredDistricts.length === 0 && (
                      <div className="px-3 py-4 text-center text-xs text-[#6C7566]">
                        {tr("No matching district", "कोई जिला नहीं मिला", "কোনো জেলা পাওয়া যায়নি")}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleLocateGps}
              className="tap-target shrink-0 inline-flex h-11 items-center gap-1.5 rounded-xl border border-[#336021]/25 bg-[#EBF2E7] px-3.5 py-2.5 text-xs font-semibold text-[#336021] hover:bg-[#336021] hover:text-white transition-colors whitespace-nowrap cursor-pointer"
            >
              <LocateFixed className="h-4 w-4 shrink-0" />
              <span className="sm:hidden">{tr("Locate", "लोकेट", "লোকেট")}</span>
              <span className="hidden sm:inline">{tr("Locate My Farm", "मेरा खेत", "আমার খামার")}</span>
            </button>
          </div>
        </div>

        {/* Spray-Safety Banner */}
        <div
          className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs ${
            sprayStatus === "safe"
              ? "border-[#336021]/25 bg-[#EBF2E7] text-[#336021]"
              : sprayStatus === "caution"
                ? "border-[#E68C3A]/45 bg-[#FDF2E6] text-[#9A4A0B]"
                : "border-[#E68C3A]/45 bg-[#FDF2E6] text-[#9A4A0B]"
          }`}
        >
          <div className="flex items-center gap-2.5">
            {sprayStatus === "safe" ? (
              <ShieldCheck className="h-4 w-4 text-[#336021] shrink-0" />
            ) : (
              <AlertTriangle className="h-4 w-4 text-[#9A4A0B] shrink-0" />
            )}
            <div>
              <span className="font-bold">
                {sprayStatus === "safe"
                  ? tr("Safe to Spray", "छिड़काव सुरक्षित", "স্প্রে করার জন্য নিরাপদ")
                  : sprayStatus === "caution"
                    ? tr("Spray with Caution", "सावधानी से छिड़काव करें", "সতর্কতার সাথে স্প্রে করুন")
                    : tr("Do Not Spray Now", "अभी छिड़काव न करें", "এখন স্প্রে করবেন না")}
              </span>
              <span className="ml-2 text-[#4A5544]">
                {coords.label} ({coords.lat.toFixed(2)}°N, {coords.lon.toFixed(2)}°E)
              </span>
            </div>
          </div>
          <span className="hidden sm:inline font-mono text-[11px] font-semibold tabular-nums">
            {selected.soilType}
          </span>
        </div>

        {/* Live Telemetry Cards */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {loading || !activeWeather ? (
            Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-[78px] animate-pulse rounded-xl border border-[#D8D1BD] bg-[#ECE8DF]"
              />
            ))
          ) : (
            <>
              <div className="h-[78px] rounded-xl border border-[#D8D1BD] bg-[#FFFFFF] p-3.5">
                <div className="text-[11px] font-medium text-[#4A5544]">
                  {tr("Temperature", "तापमान", "তাপমাত্রা")}
                </div>
                <div className="mt-1 font-mono text-2xl font-bold text-[#172213] tabular-nums">
                  {activeWeather.temp}°C
                </div>
              </div>
              <div className="h-[78px] rounded-xl border border-[#D8D1BD] bg-[#FFFFFF] p-3.5">
                <div className="flex items-center gap-1 text-[11px] font-medium text-[#4A5544]">
                  <Droplets className="h-3.5 w-3.5 text-[#1E5668]" />
                  <span>{tr("Humidity", "नमी", "আর্দ্রতা")}</span>
                </div>
                <div className="mt-1 font-mono text-2xl font-bold text-[#172213] tabular-nums">
                  {activeWeather.humidity}%
                </div>
              </div>
              <div className="h-[78px] rounded-xl border border-[#D8D1BD] bg-[#FFFFFF] p-3.5">
                <div className="flex items-center gap-1 text-[11px] font-medium text-[#4A5544]">
                  <Wind className="h-3.5 w-3.5 text-[#336021]" />
                  <span>{tr("Wind Speed", "हवा की गति", "বাতাসের গতি")}</span>
                </div>
                <div className="mt-1 font-mono text-2xl font-bold text-[#172213] tabular-nums">
                  {activeWeather.windSpeed}{" "}
                  <span className="text-xs font-normal text-[#6C7566]">km/h</span>
                </div>
              </div>
              <div className="h-[78px] rounded-xl border border-[#D8D1BD] bg-[#FFFFFF] p-3.5">
                <div className="flex items-center gap-1 text-[11px] font-medium text-[#4A5544]">
                  <CloudRain className="h-3.5 w-3.5 text-[#1E5668]" />
                  <span>{tr("Rain Chance", "बारिश की संभावना", "বৃষ্টির সম্ভাবনা")}</span>
                </div>
                <div className="mt-1 font-mono text-2xl font-bold text-[#172213] tabular-nums">
                  {activeWeather.rainProb}%
                </div>
              </div>
            </>
          )}
        </div>

        {/* 3-Day Forecast & Spray Window Strip (0px CLS Fixed Height) */}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 pt-1">
          {loading || !activeWeather ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="h-[62px] animate-pulse rounded-xl border border-[#D8D1BD] bg-[#ECE8DF]"
              />
            ))
          ) : activeWeather.forecast3d.length > 0 ? (
            activeWeather.forecast3d.map((day, idx) => {
              const sprayOk = day.rainProb < 35 && day.rainSum < 2;
              return (
                <div
                  key={day.date}
                  className={`min-h-[66px] flex items-center justify-between rounded-xl border bg-[#FFFFFF] px-3.5 py-2.5 text-xs ${
                    !sprayOk && day.rainSum > 5
                      ? "border-[#E68C3A]/40"
                      : "border-[#D8D1BD]"
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-[#4A5544]">
                      <CalendarDays className="h-3.5 w-3.5 text-[#336021]" />
                      <span>
                        {idx === 0
                          ? tr("Today", "आज", "আজ")
                          : idx === 1
                            ? tr("Tomorrow", "कल", "আগামীকাল")
                            : formatForecastDate(day.date)}
                      </span>
                    </div>
                    <div className="mt-0.5 font-mono font-bold text-[#172213] tabular-nums">
                      {day.maxTemp}° / {day.minTemp}°C
                    </div>
                  </div>
                  <div className="text-right">
                    <span
                      className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        sprayOk
                          ? "bg-[#EBF2E7] text-[#336021]"
                          : "bg-[#FDF2E6] text-[#9A4A0B]"
                      }`}
                    >
                      {sprayOk
                        ? tr("Spray OK", "स्प्रे ठीक", "স্প্রে উপযুক্ত")
                        : tr("Rain Risk", "बारिश जोखिम", "বৃষ্টির ঝুঁকি")}
                    </span>
                    <div
                      className={`mt-0.5 text-[12px] font-medium num-inr tabular-nums ${
                        sprayOk ? "text-[#4A5544]" : "text-[#9A4A0B]"
                      }`}
                    >
                      {day.rainSum} mm · {day.rainProb}%
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="h-[62px] sm:col-span-3 flex items-center justify-center rounded-xl border border-[#D8D1BD] bg-[#F4F2EF] text-xs text-[#4A5544]">
              {tr("3-day forecast ready on live connection", "लाइव कनेक्शन पर 3-दिन का पूर्वानुमान उपलब्ध", "লাইভ সংযোগে ৩ দিনের পূর্বাভাস")}
            </div>
          )}
        </div>
      </div>

      {/* Soil Profile + Windy Satellite Rain Radar */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-4 lg:h-full flex flex-col justify-between bg-white border border-[#D8D1BD] rounded-2xl shadow-[0_1px_2px_rgba(23,34,19,0.04)] p-5">
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-[#172213]">
              {tr("District Soil & Crop Profile", "जिला मिट्टी और फसल प्रोफ़ाइल", "জেলার মাটি ও ফসল তথ্য")}
            </h3>
            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between gap-3 border-b border-[#D8D1BD]/60 pb-2">
                <span className="text-[#6C7566] shrink-0">{tr("Soil Type", "मिट्टी का प्रकार", "মাটির ধরন")}</span>
                <span className="font-semibold text-[#172213] text-right">
                  {selected.soilType}
                </span>
              </div>
              <div className="flex justify-between gap-3 border-b border-[#D8D1BD]/60 pb-2">
                <span className="text-[#6C7566] shrink-0">{tr("Soil pH", "मिट्टी pH", "মাটির pH")}</span>
                <span className="font-mono font-semibold text-[#172213] tabular-nums">
                  {selected.phRange}
                </span>
              </div>
              <div className="flex justify-between gap-3 border-b border-[#D8D1BD]/60 pb-2">
                <span className="text-[#6C7566] shrink-0">{tr("Irrigation", "सिंचाई", "সেচ ব্যবস্থা")}</span>
                <span className="font-semibold text-[#172213] text-right">
                  {selected.irrigation}
                </span>
              </div>
            </div>
            <div>
              <div className="text-xs font-medium text-[#6C7566] mb-2">
                {tr("Recommended Crops", "उपयुक्त फसलें", "উপযুক্ত ফসল")}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {selected.recommendedCrops.map((crop) => (
                  <span
                    key={crop}
                    className="rounded-full border border-[#336021]/25 bg-[#EBF2E7] px-2.5 py-1 text-[11px] font-medium text-[#336021]"
                  >
                    {crop}
                  </span>
                ))}
              </div>
            </div>

            {/* Agro Advisory Note */}
            <div className="rounded-xl border border-[#D8D1BD] bg-[#F4F2EF] px-3.5 py-2.5 text-xs leading-relaxed text-[#4A5544]">
              <span className="font-semibold text-[#172213]">
                {tr("Agro Advisory:", "कृषि सलाह:", "কৃষি পরামর্শ:")}{" "}
              </span>
              {sprayStatus === "danger"
                ? tr(
                    `${selected.soilType} — avoid nitrogen top-dressing or foliar spray during ${activeWeather?.rainProb ?? 0}% rain risk.`,
                    `${selected.soilType} — ${activeWeather?.rainProb ?? 0}% बारिश के जोखिम के दौरान नाइट्रोजन टॉप-ड्रेसिंग या छिड़काव से बचें।`,
                    `${selected.soilType} — ${activeWeather?.rainProb ?? 0}% বৃষ্টির ঝুঁকির সময় নাইট্রোজেন বা স্প্রে এড়িয়ে চলুন।`
                  )
                : sprayStatus === "caution"
                  ? tr(
                      `${selected.soilType} — moderate wind/rain window; schedule foliar spray for calm morning hours.`,
                      `${selected.soilType} — मध्यम हवा/बारिश स्थिति; सुबह शांत समय में छिड़काव करें।`,
                      `${selected.soilType} — মাঝারি বাতাস/বৃষ্টি; শান্ত সকালের দিকে স্প্রে করার পরিকল্পনা করুন।`
                    )
                  : tr(
                      `${selected.soilType} (pH ${selected.phRange}) — clear spray & basal NPK window under ${selected.irrigation}.`,
                      `${selected.soilType} (pH ${selected.phRange}) — ${selected.irrigation} के साथ छिड़काव और NPK के लिए अनुकूल समय।`,
                      `${selected.soilType} (pH ${selected.phRange}) — ${selected.irrigation}-সহ স্প্রে ও NPK প্রয়োগের অনুকূল সময়।`
                    )}
            </div>
          </div>

          {/* Next Step Action Footer */}
          <div className="border-t border-[#ECE8DF] pt-4 mt-4 grid grid-cols-2 gap-2.5">
            <Link
              href={`/workspace?tab=npk&district=${selected.id}`}
              className="inline-flex items-center justify-center rounded-xl border border-[#336021]/25 bg-[#EBF2E7] px-3 py-2 text-center text-xs font-semibold text-[#336021] hover:bg-[#336021] hover:text-white transition-colors"
            >
              {tr("Plan NPK Schedule →", "NPK योजना बनाएं →", "NPK সময়সূচি দেখুন →")}
            </Link>
            <Link
              href={`/workspace?tab=mandi&district=${selected.id}`}
              className="inline-flex items-center justify-center rounded-xl border border-[#D8D1BD] bg-[#F4F2EF] px-3 py-2 text-center text-xs font-semibold text-[#172213] hover:bg-[#ECE8DF] transition-colors"
            >
              {tr("Check Mandi Rates →", "मंडी भाव देखें →", "মান্ডি দর দেখুন →")}
            </Link>
          </div>
        </div>

        <div className="lg:col-span-8 bg-white border border-[#D8D1BD] rounded-2xl shadow-[0_1px_2px_rgba(23,34,19,0.04)] p-5 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-bold text-[#172213]">
              {tr("Windy Satellite Rain Radar", "विंडी सैटेलाइट बारिश रडार", "উইন্ডি স্যাটেলাইট বৃষ্টি রাডার")} ·{" "}
              {coords.label}
            </span>
            <span className="inline-flex items-center rounded-full bg-[#EBF2E7] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#336021] shrink-0">
              ECMWF · LIVE
            </span>
          </div>
          <div className="relative h-[340px] lg:flex-1 lg:min-h-[340px] w-full rounded-xl overflow-hidden border border-[#D8D1BD] bg-[#F4F2EF]">
            {radarLoading && (
              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-[#F4F2EF]/95">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#D8D1BD] border-t-[#336021]" />
                <span className="font-mono text-xs font-medium text-[#4A5544]">
                  Loading Windy Radar ({coords.label})...
                </span>
              </div>
            )}
            <iframe
              key={currentKey}
              title={`Windy Rain Radar for ${coords.label}`}
              src={windyUrl}
              onLoad={() => {
                loadedRadarKeys.add(currentKey);
                setRadarLoadedKey(currentKey);
              }}
              className="h-full w-full border-0"
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
