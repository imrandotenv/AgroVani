import { NextResponse } from "next/server";
import { INITIAL_MANDI_RATES, type MandiRateItem } from "@/data/wbDistricts";

interface CachedMandiPayload {
  rates: MandiRateItem[];
  source: "live-agmarknet" | "wb-benchmark";
  updatedAt: string;
  cachedAtMs: number;
}

const CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes
let memoryCache: CachedMandiPayload | null = null;

interface DataGovRecord {
  commodity?: string;
  market?: string;
  district?: string;
  modal_price?: string | number;
  variety?: string;
}

export async function GET() {
  const now = Date.now();
  if (memoryCache && now - memoryCache.cachedAtMs < CACHE_TTL_MS) {
    return NextResponse.json({
      rates: memoryCache.rates,
      source: memoryCache.source,
      updatedAt: memoryCache.updatedAt,
    });
  }

  const apiKey = process.env.DATA_GOV_API_KEY?.trim();
  if (apiKey) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);
    try {
      const url = `https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070?api-key=${encodeURIComponent(
        apiKey
      )}&format=json&limit=10&filters%5Bstate%5D=West%20Bengal`;
      const res = await fetch(url, {
        signal: controller.signal,
        cache: "no-store",
      });
      if (res.ok) {
        const json = (await res.json()) as { records?: DataGovRecord[] };
        const records = Array.isArray(json.records) ? json.records : [];
        const mapped: MandiRateItem[] = records
          .filter((r) => r.commodity && r.market && r.modal_price)
          .map((r, idx) => {
            const price = Math.round(Number(r.modal_price) || 0);
            const crop = String(r.commodity).trim();
            return {
              id: `agm-${idx}-${crop.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
              crop,
              bnCrop: crop,
              mandi: String(r.market).trim(),
              district: String(r.district || "West Bengal").trim(),
              pricePerQtl: price,
              changePct: 0,
              grade: String(r.variety || "FAQ Grade").trim(),
            };
          })
          .filter((item) => item.pricePerQtl > 0);

        if (mapped.length > 0) {
          const payload: CachedMandiPayload = {
            rates: mapped,
            source: "live-agmarknet",
            updatedAt: new Date().toISOString(),
            cachedAtMs: now,
          };
          memoryCache = payload;
          return NextResponse.json({
            rates: payload.rates,
            source: payload.source,
            updatedAt: payload.updatedAt,
          });
        }
      }
    } catch {
      // fall through to benchmark rates
    } finally {
      clearTimeout(timeoutId);
    }
  }

  const fallback: CachedMandiPayload = {
    rates: INITIAL_MANDI_RATES,
    source: "wb-benchmark",
    updatedAt: new Date().toISOString(),
    cachedAtMs: now,
  };
  memoryCache = fallback;

  return NextResponse.json({
    rates: fallback.rates,
    source: fallback.source,
    updatedAt: fallback.updatedAt,
  });
}
