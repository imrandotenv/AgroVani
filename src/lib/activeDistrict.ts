import { WB_DISTRICTS, type WbDistrict } from "@/data/wbDistricts";

export const DEFAULT_DISTRICT_ID = "birbhum";
export const ACTIVE_DISTRICT_STORAGE_KEY = "agronova_active_district_v1";

export interface HeroParcelMeta {
  code: string;
  elevation: string;
  score: number;
  mandiRate: number;
  heroLat?: number;
  heroLon?: number;
}

export const HERO_PARCEL_BY_DISTRICT: Record<string, HeroParcelMeta> = {
  birbhum: {
    code: "WB-01",
    elevation: "42 m ASL",
    score: 92,
    mandiRate: 2295,
  },
  "purba-bardhaman": {
    code: "WB-02",
    elevation: "30 m ASL",
    score: 95,
    mandiRate: 2340,
  },
  hooghly: {
    code: "WB-03",
    elevation: "14 m ASL",
    score: 91,
    mandiRate: 2310,
  },
  nadia: {
    code: "WB-04",
    elevation: "15 m ASL",
    score: 89,
    mandiRate: 2325,
  },
  murshidabad: {
    code: "WB-05",
    elevation: "19 m ASL",
    score: 86,
    mandiRate: 2280,
  },
  bankura: {
    code: "WB-06",
    elevation: "78 m ASL",
    score: 88,
    mandiRate: 2260,
  },
  "purba-medinipur": {
    code: "WB-07",
    elevation: "8 m ASL",
    score: 85,
    mandiRate: 2305,
  },
  purulia: {
    code: "WB-08",
    elevation: "228 m ASL",
    score: 82,
    mandiRate: 2250,
  },
  "cooch-behar": {
    code: "WB-09",
    elevation: "43 m ASL",
    score: 84,
    mandiRate: 2270,
  },
  darjeeling: {
    code: "WB-10",
    elevation: "2,042 m ASL",
    score: 90,
    mandiRate: 2680,
  },
};

export function resolveDistrict(districtId?: string | null): WbDistrict {
  if (districtId) {
    const match = WB_DISTRICTS.find((d) => d.id === districtId);
    if (match) return match;
  }
  return (
    WB_DISTRICTS.find((d) => d.id === DEFAULT_DISTRICT_ID) ?? WB_DISTRICTS[0]
  );
}

export function getHeroParcelForDistrict(districtId?: string | null) {
  const district = resolveDistrict(districtId);
  const idx = WB_DISTRICTS.findIndex((d) => d.id === district.id);
  const meta = HERO_PARCEL_BY_DISTRICT[district.id];
  const fallbackCode = `WB-${String(Math.max(1, idx + 1)).padStart(2, "0")}`;

  return {
    districtId: district.id,
    districtCode: meta?.code ?? fallbackCode,
    districtName: district.name.toUpperCase(),
    lat: meta?.heroLat ?? district.lat,
    lon: meta?.heroLon ?? district.lon,
    elevation: meta?.elevation ?? "24 m ASL",
    score: meta?.score ?? 88,
    mandiRate: meta?.mandiRate ?? 2295,
  };
}

export function getSavedDistrictId(): string {
  if (typeof window === "undefined") return DEFAULT_DISTRICT_ID;
  try {
    const saved = window.localStorage.getItem(ACTIVE_DISTRICT_STORAGE_KEY);
    if (saved && WB_DISTRICTS.some((d) => d.id === saved)) {
      return saved;
    }
  } catch {
    // ignore storage access errors
  }
  return DEFAULT_DISTRICT_ID;
}

export function saveActiveDistrictId(districtId: string): void {
  if (typeof window === "undefined") return;
  const resolved = resolveDistrict(districtId);
  try {
    window.localStorage.setItem(ACTIVE_DISTRICT_STORAGE_KEY, resolved.id);
    window.dispatchEvent(
      new CustomEvent("agronova:district-change", {
        detail: { districtId: resolved.id },
      })
    );
  } catch {
    // ignore storage access errors
  }
}
