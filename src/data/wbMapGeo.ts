import type { Feature, FeatureCollection, LineString, Point, Polygon } from "geojson";
import { WB_DISTRICTS, type WbDistrict } from "./wbDistricts";

export interface WbMapDistrict {
  id: string;
  name: string;
  bnName: string;
  region: string;
  lat: number;
  lon: number;
  primaryCrop: string;
  soilType: string;
  phRange: string;
}

const districtById = new Map<string, WbDistrict>(
  WB_DISTRICTS.map((d) => [d.id, d])
);

function mustDistrictCoord(id: string): [number, number] {
  const d = districtById.get(id);
  if (!d) {
    throw new Error(`Missing district "${id}" in WB_DISTRICTS`);
  }
  return [d.lon, d.lat];
}

/**
 * Single source of truth derived directly from WB_DISTRICTS (23 districts).
 */
export const WB_MAP_DISTRICTS: WbMapDistrict[] = WB_DISTRICTS.map((d) => ({
  id: d.id,
  name: d.name,
  bnName: d.bnName,
  region: d.region,
  lat: d.lat,
  lon: d.lon,
  primaryCrop: d.recommendedCrops[0] ?? "Aman Paddy",
  soilType: d.soilType,
  phRange: d.phRange,
}));

export const WB_DISTRICTS_GEOJSON: FeatureCollection<Point, WbMapDistrict> = {
  type: "FeatureCollection",
  features: WB_MAP_DISTRICTS.map((d) => ({
    type: "Feature",
    id: d.id,
    properties: d,
    geometry: {
      type: "Point",
      coordinates: [d.lon, d.lat],
    },
  })),
};

/**
 * Geographically accurate West Bengal State Perimeter ([lon, lat] WGS 84, clockwise)
 * Tracing Darjeeling/Kalimpong -> Alipurduar/Cooch Behar -> Uttar/Dakshin Dinajpur
 * -> Malda -> Murshidabad -> Nadia -> North 24 Parganas -> Sundarbans/South 24 Parganas
 * -> Purba Medinipur -> Jhargram -> Purulia -> Bankura -> Paschim Bardhaman -> Birbhum
 * -> back up along Bihar/Jharkhand border to Darjeeling.
 */
export const WB_STATE_POLYGON_COORDS: [number, number][] = [
  // Darjeeling & Kalimpong (Nepal / Sikkim / Bhutan border)
  [88.01, 27.18],
  [88.24, 27.14],
  [88.45, 27.15],
  [88.78, 27.15],
  [88.88, 27.01],
  // Alipurduar & Cooch Behar (Dooars / Bhutan & Assam border)
  [89.12, 26.92],
  [89.45, 26.82],
  [89.86, 26.74],
  [89.88, 26.46],
  [89.76, 26.25],
  [89.48, 26.14],
  [89.15, 26.22],
  [88.82, 26.36],
  // Chicken's Neck -> Uttar & Dakshin Dinajpur
  [88.50, 26.52],
  [88.32, 26.42],
  [88.22, 26.22],
  [88.14, 25.92],
  [88.24, 25.65],
  [88.42, 25.55],
  [88.65, 25.52],
  [88.96, 25.35],
  [88.80, 25.18],
  [88.46, 25.25],
  // Malda & Murshidabad (Ganga / Padma eastern corridor)
  [88.35, 25.05],
  [88.38, 24.85],
  [88.12, 24.75],
  [88.26, 24.52],
  [88.58, 24.36],
  [88.78, 24.16],
  [88.72, 23.95],
  // Nadia & North 24 Parganas
  [88.82, 23.72],
  [88.74, 23.42],
  [88.88, 23.16],
  [88.96, 22.92],
  [88.95, 22.66],
  [89.05, 22.36],
  // Sundarbans & South 24 Parganas (Bay of Bengal delta)
  [89.12, 22.02],
  [89.02, 21.66],
  [88.62, 21.56],
  [88.14, 21.62],
  [88.06, 21.88],
  // Purba Medinipur coast
  [87.98, 22.02],
  [87.78, 21.78],
  [87.48, 21.62],
  [87.34, 21.78],
  // Paschim Medinipur & Jhargram
  [87.15, 21.92],
  [86.95, 22.02],
  [86.80, 22.22],
  [86.72, 22.46],
  [86.74, 22.72],
  // Purulia western plateau
  [86.38, 22.88],
  [86.02, 23.08],
  [85.85, 23.36],
  [86.04, 23.58],
  [86.42, 23.66],
  // Paschim Bardhaman & Birbhum
  [86.78, 23.76],
  [87.08, 23.86],
  [87.22, 24.02],
  [87.52, 24.28],
  [87.82, 24.48],
  // Bihar / Jharkhand border back up to Darjeeling
  [87.84, 24.78],
  [87.82, 25.05],
  [87.86, 25.28],
  [87.92, 25.55],
  [87.88, 25.85],
  [88.04, 26.18],
  [88.14, 26.52],
  [88.08, 26.82],
  [88.01, 27.18],
];

export const WB_STATE_GEOJSON: Feature<Polygon, { name: string; code: string }> = {
  type: "Feature",
  properties: {
    name: "West Bengal",
    code: "IN-WB",
  },
  geometry: {
    type: "Polygon",
    coordinates: [WB_STATE_POLYGON_COORDS],
  },
};

export interface SupplyArcMeta {
  id: string;
  label: string;
  commodity: string;
  tone: "emerald" | "amber";
  waypoints: [number, number][];
}

/**
 * Interpolates a smooth quadratic Bezier arc between two [lon, lat] endpoints.
 * curveSign controls perpendicular bulge direction (+1 east/north, -1 west/south).
 */
function buildQuadraticArc(
  start: [number, number],
  end: [number, number],
  curvature = 0.22,
  segments = 32
): [number, number][] {
  const dx = end[0] - start[0];
  const dy = end[1] - start[1];
  const midX = (start[0] + end[0]) * 0.5;
  const midY = (start[1] + end[1]) * 0.5;
  // Perpendicular normal
  const ctrlX = midX - dy * curvature;
  const ctrlY = midY + dx * curvature;

  const pts: [number, number][] = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const inv = 1 - t;
    const x = inv * inv * start[0] + 2 * inv * t * ctrlX + t * t * end[0];
    const y = inv * inv * start[1] + 2 * inv * t * ctrlY + t * t * end[1];
    pts.push([Number(x.toFixed(5)), Number(y.toFixed(5))]);
  }
  return pts;
}

function buildMultiLegArc(
  stops: [number, number][],
  curvatures: number[],
  segmentsPerLeg = 24
): [number, number][] {
  const result: [number, number][] = [];
  for (let i = 0; i < stops.length - 1; i++) {
    const leg = buildQuadraticArc(
      stops[i],
      stops[i + 1],
      curvatures[i] ?? 0.2,
      segmentsPerLeg
    );
    if (i > 0) leg.shift();
    result.push(...leg);
  }
  return result;
}

const purbaBardhaman = mustDistrictCoord("purba-bardhaman");
const kolkata = mustDistrictCoord("kolkata");
const howrah = mustDistrictCoord("howrah");
const hooghly = mustDistrictCoord("hooghly");
const darjeeling = mustDistrictCoord("darjeeling");
const birbhum = mustDistrictCoord("birbhum");
const paschimBardhaman = mustDistrictCoord("paschim-bardhaman");
const malda = mustDistrictCoord("malda");
const murshidabad = mustDistrictCoord("murshidabad");
const nadia = mustDistrictCoord("nadia");
const bankura = mustDistrictCoord("bankura");
const purbaMedinipur = mustDistrictCoord("purba-medinipur");

// Siliguri corridor waypoint (real Siliguri coordinates along the Hooghly -> Darjeeling route)
const SILIGURI_CORRIDOR: [number, number] = [88.427, 26.727];
// Durgapur FPO Mandi waypoint inside Paschim Bardhaman
const DURGAPUR_MANDI: [number, number] = [
  Number(((paschimBardhaman[0] + 87.312) * 0.5 + 0.08).toFixed(4)),
  23.5204,
];
// Kolkata / Howrah twin hub midpoint
const KOLKATA_HOWRAH_HUB: [number, number] = [
  Number(((kolkata[0] + howrah[0]) * 0.5).toFixed(4)),
  Number(((kolkata[1] + howrah[1]) * 0.5).toFixed(4)),
];

export const WB_SUPPLY_ARCS_DATA: SupplyArcMeta[] = [
  {
    id: "bardhaman-kolkata",
    label: "Purba Bardhaman → Kolkata / Howrah Hub",
    commodity: "Aman Paddy",
    tone: "emerald",
    waypoints: buildQuadraticArc(purbaBardhaman, KOLKATA_HOWRAH_HUB, -0.24, 32),
  },
  {
    id: "hooghly-darjeeling",
    label: "Hooghly → Siliguri / Darjeeling Corridor",
    commodity: "Kufri Jyoti Potato",
    tone: "amber",
    waypoints: buildMultiLegArc(
      [hooghly, SILIGURI_CORRIDOR, darjeeling],
      [0.11, 0.16],
      28
    ),
  },
  {
    id: "birbhum-durgapur",
    label: "Birbhum → Durgapur FPO Mandi",
    commodity: "Mustard & Paddy",
    tone: "amber",
    waypoints: buildQuadraticArc(birbhum, DURGAPUR_MANDI, 0.28, 26),
  },
  {
    id: "malda-murshidabad-nadia",
    label: "Malda → Murshidabad → Nadia",
    commodity: "Horticulture & Grains",
    tone: "emerald",
    waypoints: buildMultiLegArc([malda, murshidabad, nadia], [-0.14, -0.16], 24),
  },
  {
    id: "bankura-medinipur",
    label: "Bankura → Purba Medinipur",
    commodity: "Direct Harvest Route",
    tone: "emerald",
    waypoints: buildQuadraticArc(bankura, purbaMedinipur, -0.22, 30),
  },
];

export interface SupplyArcFeatureProps {
  id: string;
  label: string;
  commodity: string;
  tone: "emerald" | "amber";
}

export const WB_SUPPLY_ARCS_GEOJSON: FeatureCollection<
  LineString,
  SupplyArcFeatureProps
> = {
  type: "FeatureCollection",
  features: WB_SUPPLY_ARCS_DATA.map((arc) => ({
    type: "Feature",
    id: arc.id,
    properties: {
      id: arc.id,
      label: arc.label,
      commodity: arc.commodity,
      tone: arc.tone,
    },
    geometry: {
      type: "LineString",
      coordinates: arc.waypoints,
    },
  })),
};

export interface WbQuickFlight {
  id: string;
  districtId: string;
  label: string;
  lon: number;
  lat: number;
  zoom: number;
  pitch: number;
  bearing: number;
}

export const WB_QUICK_FLIGHTS: WbQuickFlight[] = [
  {
    id: "darjeeling",
    districtId: "darjeeling",
    label: "Darjeeling",
    lon: darjeeling[0],
    lat: darjeeling[1],
    zoom: 8.5,
    pitch: 58,
    bearing: -14,
  },
  {
    id: "siliguri",
    districtId: "jalpaiguri",
    label: "Siliguri",
    lon: SILIGURI_CORRIDOR[0],
    lat: SILIGURI_CORRIDOR[1],
    zoom: 8.3,
    pitch: 54,
    bearing: -10,
  },
  {
    id: "birbhum",
    districtId: "birbhum",
    label: "Birbhum",
    lon: birbhum[0],
    lat: birbhum[1],
    zoom: 8.2,
    pitch: 54,
    bearing: -16,
  },
  {
    id: "purba-bardhaman",
    districtId: "purba-bardhaman",
    label: "Purba Bardhaman",
    lon: purbaBardhaman[0],
    lat: purbaBardhaman[1],
    zoom: 8.2,
    pitch: 54,
    bearing: -18,
  },
  {
    id: "hooghly",
    districtId: "hooghly",
    label: "Hooghly",
    lon: hooghly[0],
    lat: hooghly[1],
    zoom: 8.3,
    pitch: 55,
    bearing: -12,
  },
  {
    id: "sundarbans",
    districtId: "south-24-parganas",
    label: "Sundarbans",
    lon: 88.58,
    lat: 21.88,
    zoom: 8.1,
    pitch: 56,
    bearing: -8,
  },
];
