"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type {
  GeoJSONSource,
  Map as MapLibreMap,
  Marker,
  StyleSpecification,
} from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { Compass, Navigation, Layers, Sprout } from "lucide-react";
import {
  WB_DISTRICTS_GEOJSON,
  WB_MAP_DISTRICTS,
  WB_QUICK_FLIGHTS,
  WB_STATE_GEOJSON,
  WB_STATE_POLYGON_COORDS,
  WB_SUPPLY_ARCS_DATA,
  WB_SUPPLY_ARCS_GEOJSON,
  type WbMapDistrict,
} from "@/data/wbMapGeo";

export interface WestBengalLiveMapProps {
  activeDistrictId: string;
  onSelectDistrict: (id: string) => void;
  isExploreMode: boolean;
  desktopSplitHero?: boolean;
  className?: string;
}

const DEFAULT_CENTER: [number, number] = [87.85, 23.65];
const DEFAULT_PITCH = 54;
const DEFAULT_BEARING = -16;
const EXPLORE_PITCH = 58;
const EXPLORE_ZOOM = 7.1;
const EXPLORE_BEARING = -18;
const MAX_BOUNDS: [[number, number], [number, number]] = [
  [82.5, 19.5],
  [92.5, 29.0],
];

// Smooth marching-ants dash array sequence for MapLibre line-dasharray animation
const DASH_SEQUENCE: number[][] = [
  [0, 4, 3],
  [0.5, 4, 2.5],
  [1, 4, 2],
  [1.5, 4, 1.5],
  [2, 4, 1],
  [2.5, 4, 0.5],
  [3, 4, 0],
  [0, 0.5, 3, 3.5],
  [0, 1, 3, 3],
  [0, 1.5, 3, 2.5],
  [0, 2, 3, 2],
  [0, 2.5, 3, 1.5],
  [0, 3, 3, 1],
  [0, 3.5, 3, 0.5],
];

function getBaseZoom(): number {
  if (typeof window === "undefined") return 6.55;
  return window.innerWidth < 768 ? 5.8 : 6.55;
}

function detectWebGLSupport(): boolean {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return false;
  }
  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext("webgl", { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext("experimental-webgl");
    return Boolean(gl);
  } catch {
    return false;
  }
}

function buildLightPositronStyle(): StyleSpecification {
  return {
    version: 8,
    name: "Agro Nova Daylight Alabaster",
    sources: {
      "esri-light-gray-base": {
        type: "raster",
        tiles: [
          "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}",
        ],
        tileSize: 256,
        maxzoom: 16,
        attribution: "© Esri · © OpenStreetMap contributors",
      },
      "esri-light-gray-ref": {
        type: "raster",
        tiles: [
          "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}",
        ],
        tileSize: 256,
        maxzoom: 16,
      },
    },
    layers: [
      {
        id: "agronova-alabaster-bg",
        type: "background",
        paint: {
          "background-color": "#F4F2EF",
        },
      },
      {
        id: "esri-light-gray-base-raster",
        type: "raster",
        source: "esri-light-gray-base",
        paint: {
          "raster-opacity": 0.94,
          "raster-saturation": -0.2,
          "raster-contrast": 0.04,
          "raster-brightness-min": 0.05,
        },
      },
      {
        id: "esri-light-gray-ref-raster",
        type: "raster",
        source: "esri-light-gray-ref",
        paint: {
          "raster-opacity": 0.78,
        },
      },
    ],
  };
}

async function loadWatermarkFreePositronStyle(): Promise<StyleSpecification> {
  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 4500);
    const res = await fetch("https://tiles.openfreemap.org/styles/positron", {
      signal: controller.signal,
    });
    window.clearTimeout(timer);
    if (res.ok) {
      const styleJson = (await res.json()) as StyleSpecification;
      if (styleJson && Array.isArray(styleJson.layers)) {
        return {
          ...styleJson,
          layers: styleJson.layers.map((layer) =>
            layer.type === "background" && layer.id === "background"
              ? {
                  ...layer,
                  paint: {
                    ...(layer.paint ?? {}),
                    "background-color": "#F4F2EF",
                  },
                }
              : layer
          ),
        };
      }
    }
  } catch {
    // Fall back to watermark-free Esri World Light Gray daylight raster style
  }
  return buildLightPositronStyle();
}

function interpolateAlongPath(
  waypoints: [number, number][],
  progress: number
): [number, number] {
  if (waypoints.length === 0) return DEFAULT_CENTER;
  if (waypoints.length === 1) return waypoints[0];
  const clamped = ((progress % 1) + 1) % 1;
  const scaled = clamped * (waypoints.length - 1);
  const idx = Math.floor(scaled);
  const frac = scaled - idx;
  const a = waypoints[idx];
  const b = waypoints[Math.min(waypoints.length - 1, idx + 1)];
  return [a[0] + (b[0] - a[0]) * frac, a[1] + (b[1] - a[1]) * frac];
}

function createPulseFeatureCollection(phase: number) {
  return {
    type: "FeatureCollection" as const,
    features: WB_SUPPLY_ARCS_DATA.map((arc, index) => {
      const coords = interpolateAlongPath(
        arc.waypoints,
        phase + index * 0.19
      );
      return {
        type: "Feature" as const,
        id: `${arc.id}-pulse`,
        properties: {
          id: arc.id,
          tone: arc.tone,
        },
        geometry: {
          type: "Point" as const,
          coordinates: coords,
        },
      };
    }),
  };
}

/**
 * Updates an HTML marker's DOM structure to reflect active vs inactive state
 * without tearing down or re-mounting markers.
 */
function syncMarkerElementState(
  root: HTMLButtonElement,
  district: WbMapDistrict,
  isActive: boolean
) {
  root.setAttribute("aria-pressed", isActive ? "true" : "false");
  root.setAttribute(
    "aria-label",
    `${district.name} — ${district.primaryCrop} (${district.soilType})`
  );
  root.style.zIndex = isActive ? "30" : "10";

  const radarLayer = root.querySelector<HTMLElement>("[data-role='radar']");
  const dot = root.querySelector<HTMLElement>("[data-role='dot']");
  const activeTag = root.querySelector<HTMLElement>("[data-role='active-tag']");

  if (radarLayer) {
    radarLayer.style.display = isActive ? "flex" : "none";
  }
  if (dot) {
    if (isActive) {
      dot.className =
        "relative z-10 h-3 w-3 rounded-full bg-[#336021] ring-2 ring-[#F4F2EF] transition-transform duration-200";
      dot.style.boxShadow =
        "0 0 12px 4px rgba(51,96,33,0.45), 0 0 26px 8px rgba(230,140,58,0.28)";
    } else {
      dot.className =
        "relative z-10 h-2 w-2 rounded-full bg-[#336021] ring-2 ring-[#F4F2EF] shadow-xs transition-transform duration-200 group-hover:scale-150 group-focus-visible:scale-150";
      dot.style.boxShadow = "0 1px 4px rgba(51, 96, 33, 0.35)";
    }
  }
  if (activeTag) {
    activeTag.style.display = isActive ? "inline-flex" : "none";
  }
}

function buildMarkerElement(
  district: WbMapDistrict,
  isActive: boolean,
  onClick: () => void
): HTMLButtonElement {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.dataset.districtId = district.id;
  btn.className =
    "group relative flex h-7 w-7 items-center justify-center rounded-full bg-transparent cursor-pointer focus:outline-none";

  // Dual-ring CONTOUR concentric #336021 + #E68C3A staggered radar pulse for the active district
  const radar = document.createElement("span");
  radar.dataset.role = "radar";
  radar.setAttribute("aria-hidden", "true");
  radar.className =
    "pointer-events-none absolute inset-0 -m-4 flex items-center justify-center";
  radar.innerHTML = `
    <span class="agro-radar-ring absolute h-12 w-12 rounded-full border-[1.5px] border-[#336021]/85" style="animation-delay:0s"></span>
    <span class="agro-radar-ring absolute h-12 w-12 rounded-full border-[1.5px] border-[#E68C3A]/85" style="animation-delay:-1.2s"></span>
  `;

  // Core beacon dot
  const dot = document.createElement("span");
  dot.dataset.role = "dot";

  // Active district compact badge
  const activeTag = document.createElement("span");
  activeTag.dataset.role = "active-tag";
  activeTag.className =
    "pointer-events-none absolute left-1/2 top-full mt-1.5 -translate-x-1/2 items-center gap-1 rounded-full border border-[#D8D1BD] bg-white/95 px-2 py-0.5 font-mono text-[10px] font-bold tracking-wide text-[#336021] shadow-sm backdrop-blur-xs whitespace-nowrap";
  activeTag.textContent = district.name.toUpperCase();

  // Hover / focus daylight tooltip (constructed via DOM textContent)
  const tooltip = document.createElement("span");
  tooltip.className =
    "pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 rounded-xl border border-[#D8D1BD] bg-white/95 px-2.5 py-1.5 text-left shadow-lg backdrop-blur-md opacity-0 translate-y-1 transition-all duration-150 group-hover:opacity-100 group-hover:translate-y-0 group-focus-visible:opacity-100 group-focus-visible:translate-y-0 whitespace-nowrap z-40";

  const titleEl = document.createElement("span");
  titleEl.className = "block font-sans text-[11px] font-bold text-[#172213]";
  titleEl.textContent = district.name;

  const cropEl = document.createElement("span");
  cropEl.className =
    "block font-mono text-[9.5px] font-medium text-[#336021]";
  cropEl.textContent = district.primaryCrop;

  const soilEl = document.createElement("span");
  soilEl.className = "block font-sans text-[9.5px] text-[#6C7566]";
  soilEl.textContent = district.soilType;

  tooltip.appendChild(titleEl);
  tooltip.appendChild(cropEl);
  tooltip.appendChild(soilEl);

  btn.appendChild(radar);
  btn.appendChild(dot);
  btn.appendChild(activeTag);
  btn.appendChild(tooltip);

  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    onClick();
  });

  syncMarkerElementState(btn, district, isActive);
  return btn;
}

/* -------------------------------------------------------------------------- */
/* High-Precision Cartographic SVG Fallback (WebGL Off / Offline / Headless)  */
/* Projected directly from wbMapGeo.ts state polygon + 23 real [lon, lat]     */
/* -------------------------------------------------------------------------- */

const SVG_WIDTH = 900;
const SVG_HEIGHT = 1040;
const LON_MIN = 85.45;
const LON_MAX = 90.25;
const LAT_MIN = 21.3;
const LAT_MAX = 27.45;
const COS_MID_LAT = Math.cos((24.35 * Math.PI) / 180);

function projectLonLatToSvg(lon: number, lat: number): [number, number] {
  const padX = 70;
  const padY = 55;
  const usableW = SVG_WIDTH - padX * 2;
  const usableH = SVG_HEIGHT - padY * 2;

  const spanLon = (LON_MAX - LON_MIN) * COS_MID_LAT;
  const spanLat = LAT_MAX - LAT_MIN;
  const scale = Math.min(usableW / spanLon, usableH / spanLat);

  const projectedW = spanLon * scale;
  const projectedH = spanLat * scale;
  const offsetX = (SVG_WIDTH - projectedW) * 0.5;
  const offsetY = (SVG_HEIGHT - projectedH) * 0.5;

  const x = offsetX + (lon - LON_MIN) * COS_MID_LAT * scale;
  const y = offsetY + (LAT_MAX - lat) * scale;
  return [Number(x.toFixed(2)), Number(y.toFixed(2))];
}

function coordsToSvgPath(coords: [number, number][], close = false): string {
  if (coords.length === 0) return "";
  const parts = coords.map(([lon, lat], idx) => {
    const [x, y] = projectLonLatToSvg(lon, lat);
    return `${idx === 0 ? "M" : "L"}${x} ${y}`;
  });
  return close ? `${parts.join(" ")} Z` : parts.join(" ");
}

interface SvgFallbackProps {
  activeDistrictId: string;
  onSelectDistrict: (id: string) => void;
  isExploreMode: boolean;
  desktopSplitHero: boolean;
  hoveredId: string | null;
  setHoveredId: (id: string | null) => void;
  focusTarget: { lon: number; lat: number; zoom: number } | null;
  onQuickFlight: (q: (typeof WB_QUICK_FLIGHTS)[number]) => void;
  onDistrictSelect: (d: WbMapDistrict) => void;
}

function WestBengalSvgFallback({
  activeDistrictId,
  isExploreMode,
  desktopSplitHero,
  hoveredId,
  setHoveredId,
  focusTarget,
  onQuickFlight,
  onDistrictSelect,
}: SvgFallbackProps) {
  const [panOffset, setPanOffset] = useState<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });
  const [isDragging, setIsDragging] = useState(false);
  const dragStateRef = useRef<{
    dragging: boolean;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  }>({ dragging: false, startX: 0, startY: 0, origX: 0, origY: 0 });

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      setPanOffset({ x: 0, y: 0 });
      setIsDragging(false);
    });
    return () => cancelAnimationFrame(raf);
  }, [isExploreMode, focusTarget]);

  const statePath = useMemo(
    () => coordsToSvgPath(WB_STATE_POLYGON_COORDS, true),
    []
  );

  const arcPaths = useMemo(
    () =>
      WB_SUPPLY_ARCS_DATA.map((arc) => ({
        ...arc,
        d: coordsToSvgPath(arc.waypoints, false),
      })),
    []
  );

  const cameraTransform = useMemo(() => {
    if (!focusTarget && !isExploreMode) {
      return "translate(0px, 0px) scale(1)";
    }
    const targetLon = focusTarget?.lon ?? DEFAULT_CENTER[0];
    const targetLat = focusTarget?.lat ?? 23.95;
    const [cx, cy] = projectLonLatToSvg(targetLon, targetLat);
    const scale = isExploreMode ? (focusTarget ? 1.72 : 1.36) : 1.28;
    const rawTx = SVG_WIDTH * 0.5 - cx * scale + panOffset.x;
    const rawTy = SVG_HEIGHT * 0.5 - cy * scale + panOffset.y;
    const minTx = SVG_WIDTH * (1 - scale);
    const minTy = SVG_HEIGHT * (1 - scale);
    const tx = Math.max(minTx, Math.min(0, rawTx));
    const ty = Math.max(minTy, Math.min(0, rawTy));
    return `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) scale(${scale})`;
  }, [focusTarget, isExploreMode, panOffset]);

  const graticuleLats = [22, 23, 24, 25, 26, 27];
  const graticuleLons = [86, 87, 88, 89, 90];

  const overlayDistricts = useMemo(() => {
    const list: { district: WbMapDistrict; isActive: boolean }[] = [];
    const active = WB_MAP_DISTRICTS.find((d) => d.id === activeDistrictId);
    const hovered =
      hoveredId && hoveredId !== activeDistrictId
        ? WB_MAP_DISTRICTS.find((d) => d.id === hoveredId)
        : undefined;
    if (active) list.push({ district: active, isActive: true });
    if (hovered) list.push({ district: hovered, isActive: false });
    return list;
  }, [activeDistrictId, hoveredId]);

  return (
    <div
      className={`relative h-full w-full overflow-hidden bg-[#F4F2EF] select-none ${
        isExploreMode ? "cursor-grab active:cursor-grabbing" : ""
      }`}
      onPointerDown={(e) => {
        if (!isExploreMode) return;
        dragStateRef.current = {
          dragging: true,
          startX: e.clientX,
          startY: e.clientY,
          origX: panOffset.x,
          origY: panOffset.y,
        };
        setIsDragging(true);
      }}
      onPointerMove={(e) => {
        if (!isExploreMode || !dragStateRef.current.dragging) return;
        const dx = (e.clientX - dragStateRef.current.startX) * 1.1;
        const dy = (e.clientY - dragStateRef.current.startY) * 1.1;
        setPanOffset({
          x: dragStateRef.current.origX + dx,
          y: dragStateRef.current.origY + dy,
        });
      }}
      onPointerUp={() => {
        dragStateRef.current.dragging = false;
        setIsDragging(false);
      }}
      onPointerCancel={() => {
        dragStateRef.current.dragging = false;
        setIsDragging(false);
      }}
    >
      {/* Subtle Warm Editorial ambient wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 52% 45%, rgba(51, 96, 33, 0.06) 0%, rgba(244, 242, 239, 0) 68%)",
        }}
      />

      <svg
        viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label="West Bengal 23-District Agricultural Cartographic Map"
        className={`h-full w-full transition-[padding] duration-500 ${
          desktopSplitHero && !isExploreMode ? "lg:pl-[38%] lg:pr-[4%] lg:py-4" : ""
        }`}
      >
        <defs>
          <radialGradient id="wbFallbackFill" cx="50%" cy="48%" r="55%">
            <stop offset="0%" stopColor="#336021" stopOpacity="0.11" />
            <stop offset="100%" stopColor="#336021" stopOpacity="0.06" />
          </radialGradient>
        </defs>

        <g
          style={{
            transform: cameraTransform,
            transformOrigin: "0 0",
            transition: isDragging
              ? "none"
              : "transform 650ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        >
          {/* Cartographic WGS 84 Graticule Hairlines */}
          <g stroke="#336021" strokeOpacity="0.09" strokeWidth="1" fill="none">
            {graticuleLats.map((lat) => {
              const [x1, y] = projectLonLatToSvg(LON_MIN, lat);
              const [x2] = projectLonLatToSvg(LON_MAX, lat);
              return (
                <g key={`lat-${lat}`}>
                  <line x1={x1} y1={y} x2={x2} y2={y} strokeDasharray="3 6" />
                  <text
                    x={x1 + 8}
                    y={y - 5}
                    fill="#336021"
                    fillOpacity="0.48"
                    fontSize="11"
                    fontFamily="ui-monospace, monospace"
                  >
                    {lat}°N
                  </text>
                </g>
              );
            })}
            {graticuleLons.map((lon) => {
              const [x, y1] = projectLonLatToSvg(lon, LAT_MAX);
              const [, y2] = projectLonLatToSvg(lon, LAT_MIN);
              return (
                <g key={`lon-${lon}`}>
                  <line x1={x} y1={y1} x2={x} y2={y2} strokeDasharray="3 6" />
                  <text
                    x={x + 4}
                    y={y2 - 8}
                    fill="#336021"
                    fillOpacity="0.48"
                    fontSize="11"
                    fontFamily="ui-monospace, monospace"
                  >
                    {lon}°E
                  </text>
                </g>
              );
            })}
          </g>

          {/* West Bengal State Perimeter Warm Stone Halo, Fill & Crisp Botanical Border */}
          <path
            d={statePath}
            fill="none"
            stroke="#D8D1BD"
            strokeOpacity="0.55"
            strokeWidth="10"
            strokeLinejoin="round"
          />
          <path
            d={statePath}
            fill="url(#wbFallbackFill)"
            stroke="#336021"
            strokeOpacity="0.75"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />

          {/* 5 Animated Seed-to-Sale Mandi & FPO Supply Arcs (Harvest Ochre #E68C3A) */}
          <g fill="none" strokeLinecap="round">
            {arcPaths.map((arc) => {
              return (
                <g key={arc.id}>
                  <path
                    d={arc.d}
                    stroke="#E68C3A"
                    strokeOpacity="0.2"
                    strokeWidth="6"
                  />
                  <path
                    d={arc.d}
                    stroke="#E68C3A"
                    strokeOpacity="0.92"
                    strokeWidth="2.2"
                    strokeDasharray="7 7"
                    className="wb-svg-arc-flow"
                  />
                </g>
              );
            })}
          </g>

          {/* 23 Real District Radar Nodes */}
          {WB_MAP_DISTRICTS.map((d) => {
            const [cx, cy] = projectLonLatToSvg(d.lon, d.lat);
            const isActive = d.id === activeDistrictId;
            const isHovered = d.id === hoveredId;

            return (
              <g
                key={d.id}
                transform={`translate(${cx}, ${cy})`}
                role="button"
                tabIndex={0}
                aria-label={`${d.name} — ${d.primaryCrop} (${d.soilType})`}
                aria-pressed={isActive}
                onClick={(e) => {
                  e.stopPropagation();
                  onDistrictSelect(d);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onDistrictSelect(d);
                  }
                }}
                onMouseEnter={() => setHoveredId(d.id)}
                onMouseLeave={() => setHoveredId(null)}
                onFocus={() => setHoveredId(d.id)}
                onBlur={() => setHoveredId(null)}
                className="cursor-pointer focus:outline-none"
              >
                {/* Generous invisible hit area */}
                <circle r="18" fill="transparent" />

                {isActive && (
                  <>
                    <circle
                      r="20"
                      fill="none"
                      stroke="#336021"
                      strokeWidth="1.6"
                      style={{
                        transformBox: "fill-box",
                        transformOrigin: "center",
                      }}
                      className="agro-radar-ring"
                    />
                    <circle
                      r="20"
                      fill="none"
                      stroke="#E68C3A"
                      strokeWidth="1.5"
                      style={{
                        animationDelay: "-1.2s",
                        transformBox: "fill-box",
                        transformOrigin: "center",
                      }}
                      className="agro-radar-ring"
                    />
                    <circle r="14" fill="#336021" fillOpacity="0.14" />
                  </>
                )}

                <circle
                  r={isActive ? 7.5 : isHovered ? 6.5 : 4.5}
                  fill="#336021"
                  stroke="#F4F2EF"
                  strokeWidth="2.2"
                />
              </g>
            );
          })}

          {/* Top-most Tooltip Overlay Layer (never occluded by neighboring dots) */}
          <g pointerEvents="none">
            {overlayDistricts.map(({ district: d, isActive }) => {
              const [cx, cy] = projectLonLatToSvg(d.lon, d.lat);
              const clampedX = Math.max(96, Math.min(SVG_WIDTH - 96, cx));
              const placeBelow = cy < 95;
              const offsetY = placeBelow ? 22 : -18;
              const boxY = placeBelow ? 0 : -40;
              return (
                <g
                  key={`tooltip-${d.id}`}
                  transform={`translate(${clampedX}, ${cy + offsetY})`}
                >
                  <rect
                    x="-88"
                    y={boxY}
                    width="176"
                    height="38"
                    rx="10"
                    fill="#FFFFFF"
                    fillOpacity="0.97"
                    stroke={isActive ? "#336021" : "#D8D1BD"}
                    strokeWidth="1.2"
                  />
                  <text
                    x="0"
                    y={boxY + 13}
                    textAnchor="middle"
                    fill="#172213"
                    fontSize="10.5"
                    fontWeight="700"
                    fontFamily="system-ui, sans-serif"
                  >
                    {d.name}
                  </text>
                  <text
                    x="0"
                    y={boxY + 24}
                    textAnchor="middle"
                    fill="#336021"
                    fontSize="8.5"
                    fontWeight="600"
                    fontFamily="ui-monospace, monospace"
                  >
                    {d.primaryCrop}
                  </text>
                  <text
                    x="0"
                    y={boxY + 34}
                    textAnchor="middle"
                    fill="#6C7566"
                    fontSize="7.5"
                    fontFamily="system-ui, sans-serif"
                  >
                    {d.soilType}
                  </text>
                </g>
              );
            })}
          </g>
        </g>
      </svg>

      {/* Cartographic Fallback Mode Tag */}
      {(!desktopSplitHero || isExploreMode) && (
        <div className="pointer-events-none absolute top-3 left-3 z-20 inline-flex items-center gap-1.5 rounded-full border border-[#D8D1BD] bg-[#ECE8DF]/95 px-3 py-1 font-mono text-[10px] font-semibold tracking-wider text-[#336021] shadow-xs backdrop-blur-xs">
          <Layers className="h-3 w-3" />
          <span>WGS 84 VECTOR · 23 DISTRICTS</span>
        </div>
      )}

      {/* Bottom Quick-Flight Bar in Explore Mode */}
      {isExploreMode && (
        <div
          data-no-ripple="true"
          className={`absolute inset-x-3 bottom-3 z-30 flex justify-center lg:left-6 lg:right-auto lg:justify-start pointer-events-none ${
            desktopSplitHero
              ? "lg:bottom-14 lg:max-w-[calc(100%-28.5rem)]"
              : "lg:bottom-4"
          }`}
        >
          <div className="pointer-events-auto flex max-w-full items-center gap-1.5 overflow-x-auto no-scrollbar rounded-2xl border border-[#D8D1BD] bg-white/95 px-2.5 py-2 shadow-xl backdrop-blur-md">
            <span className="hidden sm:inline-flex items-center gap-1 px-2 font-mono text-[10px] font-semibold tracking-wider text-[#6C7566] whitespace-nowrap">
              <Navigation className="h-3 w-3 text-[#336021]" />
              FLY TO
            </span>
            {WB_QUICK_FLIGHTS.map((q) => {
              const isSelected = q.districtId === activeDistrictId;
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onQuickFlight(q);
                  }}
                  className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                    isSelected
                      ? "bg-[#336021] text-white shadow-xs"
                      : "bg-[#ECE8DF] text-[#172213] hover:bg-[#EBF2E7] hover:text-[#336021]"
                  }`}
                >
                  {q.label}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Main WestBengalLiveMap Component (MapLibre GL 3D + Bulletproof Fallback)   */
/* -------------------------------------------------------------------------- */

export function WestBengalLiveMap({
  activeDistrictId,
  onSelectDistrict,
  isExploreMode,
  desktopSplitHero = false,
  className = "",
}: WestBengalLiveMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const markersRef = useRef<Map<string, Marker>>(new Map());
  const markerButtonsRef = useRef<Map<string, HTMLButtonElement>>(new Map());

  const activeDistrictIdRef = useRef(activeDistrictId);
  const lastHandledDistrictRef = useRef<string | null>(null);
  const hasMountedDistrictRef = useRef(false);
  const isExploreModeRef = useRef(isExploreMode);
  const desktopSplitHeroRef = useRef(desktopSplitHero);
  const prevExploreModeRef = useRef<boolean | null>(null);
  const onSelectDistrictRef = useRef(onSelectDistrict);
  const isFlyingRef = useRef(false);
  const flyTimerRef = useRef<number | null>(null);
  const flyTokenRef = useRef(0);
  const restCameraRef = useRef<{ bearing: number; pitch: number }>({
    bearing: DEFAULT_BEARING,
    pitch: DEFAULT_PITCH,
  });
  const pointerTargetRef = useRef<{ nx: number; ny: number }>({ nx: 0, ny: 0 });
  const pointerCurrentRef = useRef<{ nx: number; ny: number }>({ nx: 0, ny: 0 });
  const scrollLiftRef = useRef(0);

  const [useFallback, setUseFallback] = useState(false);
  const [mapReady, setMapReady] = useState(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [fallbackFocus, setFallbackFocus] = useState<{
    lon: number;
    lat: number;
    zoom: number;
  } | null>(null);

  useEffect(() => {
    activeDistrictIdRef.current = activeDistrictId;
  }, [activeDistrictId]);

  useEffect(() => {
    isExploreModeRef.current = isExploreMode;
  }, [isExploreMode]);

  useEffect(() => {
    desktopSplitHeroRef.current = desktopSplitHero;
  }, [desktopSplitHero]);

  useEffect(() => {
    onSelectDistrictRef.current = onSelectDistrict;
  }, [onSelectDistrict]);

  // Reset fallback focus when exiting Explore Mode
  useEffect(() => {
    if (!useFallback || isExploreMode) return;
    const raf = requestAnimationFrame(() => setFallbackFocus(null));
    return () => cancelAnimationFrame(raf);
  }, [isExploreMode, useFallback]);

  const activeDistrict = useMemo(
    () =>
      WB_MAP_DISTRICTS.find((d) => d.id === activeDistrictId) ??
      WB_MAP_DISTRICTS[0],
    [activeDistrictId]
  );

  const flyToLocation = useCallback(
    (
      lon: number,
      lat: number,
      zoom: number,
      pitch: number,
      bearing?: number,
      duration = 1100
    ) => {
      const map = mapRef.current;
      if (!map) {
        setFallbackFocus({ lon, lat, zoom });
        return;
      }

      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      const effectiveDuration = reduced ? 0 : duration;

      restCameraRef.current = {
        bearing: bearing !== undefined ? bearing : restCameraRef.current.bearing,
        pitch,
      };

      const token = ++flyTokenRef.current;
      if (flyTimerRef.current !== null) {
        window.clearTimeout(flyTimerRef.current);
        flyTimerRef.current = null;
      }

      isFlyingRef.current = true;
      map.flyTo({
        center: [lon, lat],
        zoom,
        pitch,
        ...(bearing !== undefined ? { bearing } : {}),
        duration: effectiveDuration,
        essential: !reduced,
      });

      flyTimerRef.current = window.setTimeout(() => {
        if (flyTokenRef.current === token) {
          isFlyingRef.current = false;
          flyTimerRef.current = null;
        }
      }, effectiveDuration + 80);
    },
    []
  );

  const handleDistrictSelection = useCallback(
    (district: WbMapDistrict) => {
      lastHandledDistrictRef.current = district.id;
      flyToLocation(
        district.lon,
        district.lat,
        isExploreModeRef.current ? 8.2 : 7.0,
        52,
        undefined,
        1100
      );
      onSelectDistrictRef.current(district.id);
    },
    [flyToLocation]
  );

  const handleQuickFlight = useCallback(
    (q: (typeof WB_QUICK_FLIGHTS)[number]) => {
      lastHandledDistrictRef.current = q.districtId;
      flyToLocation(q.lon, q.lat, q.zoom, q.pitch, q.bearing, 1150);
      onSelectDistrictRef.current(q.districtId);
    },
    [flyToLocation]
  );

  const getDesktopHeroPadding = useCallback((explore: boolean) => {
    if (
      typeof window !== "undefined" &&
      desktopSplitHeroRef.current &&
      !explore &&
      window.innerWidth >= 1024
    ) {
      return { left: 450, top: 18, right: 24, bottom: 72 };
    }
    return { left: 0, top: 0, right: 0, bottom: 0 };
  }, []);

  // Initialize MapLibre GL dynamically on the client only
  useEffect(() => {
    if (useFallback) return;
    const container = containerRef.current;
    if (!container) return;

    if (!detectWebGLSupport()) {
      const raf = requestAnimationFrame(() => setUseFallback(true));
      return () => cancelAnimationFrame(raf);
    }

    let cancelled = false;
    let mapInstance: MapLibreMap | null = null;
    let arcAnimRaf = 0;
    let resizeObserver: ResizeObserver | null = null;
    let canvasLostHandler: ((e: Event) => void) | null = null;
    let visibilityHandler: (() => void) | null = null;
    let scrollHandler: (() => void) | null = null;
    let reducedMotionCleanup: (() => void) | null = null;
    const markersMap = markersRef.current;
    const markerButtonsMap = markerButtonsRef.current;

    const initMap = async () => {
      try {
        const mod = await import("maplibre-gl");
        if (cancelled) return;
        const maplibregl =
          ("Map" in mod
            ? mod
            : (mod as unknown as { default?: typeof mod }).default) ?? mod;

        if (typeof maplibregl.setWorkerUrl === "function") {
          maplibregl.setWorkerUrl(
            new URL("maplibre-gl/dist/maplibre-gl-worker.mjs", import.meta.url)
              .href
          );
        }

        const baseZoom = getBaseZoom();
        const exploreActive = isExploreModeRef.current;
        const styleSpec = await loadWatermarkFreePositronStyle();
        if (cancelled) return;

        const map = new maplibregl.Map({
          container,
          style: styleSpec,
          center: DEFAULT_CENTER,
          zoom: exploreActive ? EXPLORE_ZOOM : baseZoom,
          pitch: exploreActive ? EXPLORE_PITCH : DEFAULT_PITCH,
          bearing: exploreActive ? EXPLORE_BEARING : DEFAULT_BEARING,
          maxBounds: MAX_BOUNDS,
          minZoom: 5.2,
          maxZoom: 13.5,
          attributionControl: false,
          interactive: true,
          dragPan: exploreActive,
          dragRotate: exploreActive,
          scrollZoom: exploreActive,
          boxZoom: exploreActive,
          doubleClickZoom: exploreActive,
          touchZoomRotate: exploreActive,
          keyboard: exploreActive,
        });

        map.setPadding(getDesktopHeroPadding(exploreActive));

        if (typeof ResizeObserver !== "undefined") {
          resizeObserver = new ResizeObserver(() => {
            if (!cancelled) {
              map.resize();
            }
          });
          resizeObserver.observe(container);
        }

        mapInstance = map;
        mapRef.current = map;

        // Compact daylight attribution
        map.addControl(
          new maplibregl.AttributionControl({
            compact: true,
            customAttribution: "Agro Nova · 23 WB Districts",
          }),
          "bottom-left"
        );

        const canvas = map.getCanvas();
        if (canvas) {
          canvas.style.touchAction = exploreActive ? "none" : "pan-y";
          canvasLostHandler = (ev: Event) => {
            ev.preventDefault();
            if (!cancelled) {
              setUseFallback(true);
            }
          };
          canvas.addEventListener("webglcontextlost", canvasLostHandler);
        }

        map.on("error", (ev) => {
          const msg = String(ev?.error?.message ?? "").toLowerCase();
          if (
            msg.includes("webgl") ||
            msg.includes("context") ||
            msg.includes("shader") ||
            msg.includes("worker")
          ) {
            if (!cancelled) {
              setUseFallback(true);
            }
          }
        });

        let overlaysInitialized = false;
        const initOverlays = () => {
          if (cancelled || overlaysInitialized) return;
          overlaysInitialized = true;

          // 1. West Bengal State GeoJSON Source & Glow Highlight Layers
          map.addSource("wb-state", {
            type: "geojson",
            data: WB_STATE_GEOJSON,
          });

          map.addLayer({
            id: "wb-state-fill",
            type: "fill",
            source: "wb-state",
            paint: {
              "fill-color": "#336021",
              "fill-opacity": 0.09,
            },
          });

          map.addLayer({
            id: "wb-state-halo",
            type: "line",
            source: "wb-state",
            layout: {
              "line-join": "round",
              "line-cap": "round",
            },
            paint: {
              "line-color": "#D8D1BD",
              "line-width": 6,
              "line-opacity": 0.45,
              "line-blur": 1.5,
            },
          });

          map.addLayer({
            id: "wb-state-outline",
            type: "line",
            source: "wb-state",
            layout: {
              "line-join": "round",
              "line-cap": "round",
            },
            paint: {
              "line-color": "#336021",
              "line-width": 2.2,
              "line-opacity": 0.75,
            },
          });

          // 2. Seed-to-Sale Supply Arcs Source & Layers (Harvest Ochre #E68C3A)
          map.addSource("wb-supply-arcs", {
            type: "geojson",
            data: WB_SUPPLY_ARCS_GEOJSON,
          });

          map.addLayer({
            id: "wb-supply-arcs-glow",
            type: "line",
            source: "wb-supply-arcs",
            layout: {
              "line-join": "round",
              "line-cap": "round",
            },
            paint: {
              "line-color": "#E68C3A",
              "line-width": 5,
              "line-opacity": 0.18,
              "line-blur": 2,
            },
          });

          map.addLayer({
            id: "wb-supply-arcs-emerald",
            type: "line",
            source: "wb-supply-arcs",
            filter: ["==", ["get", "tone"], "emerald"],
            layout: {
              "line-join": "round",
              "line-cap": "round",
            },
            paint: {
              "line-color": "#E68C3A",
              "line-width": 2.2,
              "line-opacity": 0.9,
              "line-dasharray": DASH_SEQUENCE[0],
            },
          });

          map.addLayer({
            id: "wb-supply-arcs-amber",
            type: "line",
            source: "wb-supply-arcs",
            filter: ["==", ["get", "tone"], "amber"],
            layout: {
              "line-join": "round",
              "line-cap": "round",
            },
            paint: {
              "line-color": "#E68C3A",
              "line-width": 2.2,
              "line-opacity": 0.9,
              "line-dasharray": DASH_SEQUENCE[0],
            },
          });

          // Moving glowing supply pulse beads along each arc
          map.addSource("wb-arc-pulses", {
            type: "geojson",
            data: createPulseFeatureCollection(0.35),
          });

          map.addLayer({
            id: "wb-arc-pulses-halo",
            type: "circle",
            source: "wb-arc-pulses",
            paint: {
              "circle-radius": 7,
              "circle-color": "#E68C3A",
              "circle-opacity": 0.3,
              "circle-blur": 0.5,
            },
          });

          map.addLayer({
            id: "wb-arc-pulses-core",
            type: "circle",
            source: "wb-arc-pulses",
            paint: {
              "circle-radius": 3.4,
              "circle-color": "#E68C3A",
              "circle-opacity": 0.98,
              "circle-stroke-width": 1.5,
              "circle-stroke-color": "#F4F2EF",
            },
          });

          // Reference District GeoJSON Source (for spatial queries / consistency)
          map.addSource("wb-districts", {
            type: "geojson",
            data: WB_DISTRICTS_GEOJSON,
          });

          // 3. 23 Real Interactive District Radar Markers
          WB_MAP_DISTRICTS.forEach((district) => {
            const isActive = district.id === activeDistrictIdRef.current;
            const el = buildMarkerElement(district, isActive, () => {
              handleDistrictSelection(district);
            });
            const marker = new maplibregl.Marker({
              element: el,
              anchor: "center",
            })
              .setLngLat([district.lon, district.lat])
              .addTo(map);

            markersMap.set(district.id, marker);
            markerButtonsMap.set(district.id, el);
          });

          // 4. 60fps Living Camera Drift, Supply Pulse Packets & Breathing Glow
          const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
          let prefersReduced = mql.matches;
          let lastDashStep = -1;

          scrollHandler = () => {
            scrollLiftRef.current = Math.min(1, Math.max(0, window.scrollY / 620));
          };
          scrollHandler();
          window.addEventListener("scroll", scrollHandler, { passive: true });

          const animateSupplyArcs = (timestamp: number) => {
            if (cancelled || document.hidden || prefersReduced) {
              arcAnimRaf = 0;
              return;
            }

            const dashStep = Math.floor(timestamp / 85) % DASH_SEQUENCE.length;
            if (dashStep !== lastDashStep) {
              lastDashStep = dashStep;
              const dash = DASH_SEQUENCE[dashStep];
              if (map.getLayer("wb-supply-arcs-emerald")) {
                map.setPaintProperty(
                  "wb-supply-arcs-emerald",
                  "line-dasharray",
                  dash
                );
              }
              if (map.getLayer("wb-supply-arcs-amber")) {
                const reverseStep =
                  (DASH_SEQUENCE.length - 1 - dashStep) %
                  DASH_SEQUENCE.length;
                map.setPaintProperty(
                  "wb-supply-arcs-amber",
                  "line-dasharray",
                  DASH_SEQUENCE[reverseStep]
                );
              }
            }

            if (map.getLayer("wb-supply-arcs-glow")) {
              map.setPaintProperty(
                "wb-supply-arcs-glow",
                "line-opacity",
                0.16 + 0.12 * Math.sin(timestamp * 0.0024)
              );
            }
            if (map.getLayer("wb-state-halo")) {
              map.setPaintProperty(
                "wb-state-halo",
                "line-opacity",
                0.38 + 0.14 * Math.sin(timestamp * 0.0018)
              );
            }

            const pulseSource = map.getSource("wb-arc-pulses") as
              | GeoJSONSource
              | undefined;
            if (pulseSource) {
              const phase = (timestamp * 0.00018) % 1;
              pulseSource.setData(createPulseFeatureCollection(phase));
            }

            // Smooth 60fps ambient drift + lerped pointer parallax + scroll lift
            if (!isExploreModeRef.current && !isFlyingRef.current && map.loaded()) {
              pointerCurrentRef.current.nx +=
                (pointerTargetRef.current.nx - pointerCurrentRef.current.nx) * 0.06;
              pointerCurrentRef.current.ny +=
                (pointerTargetRef.current.ny - pointerCurrentRef.current.ny) * 0.06;

              const driftBearing = Math.sin(timestamp * 0.00035) * 4.5;
              const lift = scrollLiftRef.current;
              map.jumpTo({
                bearing:
                  restCameraRef.current.bearing +
                  driftBearing +
                  pointerCurrentRef.current.nx * 3.0,
                pitch: Math.min(
                  66,
                  restCameraRef.current.pitch +
                    lift * 8.0 -
                    pointerCurrentRef.current.ny * 2.5
                ),
                zoom: getBaseZoom() + lift * 0.25,
              });
            }

            arcAnimRaf = requestAnimationFrame(animateSupplyArcs);
          };

          const startOrPauseAnim = () => {
            if (cancelled) return;
            if (!document.hidden && !prefersReduced) {
              if (!arcAnimRaf) {
                arcAnimRaf = requestAnimationFrame(animateSupplyArcs);
              }
            } else if (arcAnimRaf) {
              cancelAnimationFrame(arcAnimRaf);
              arcAnimRaf = 0;
            }
          };

          visibilityHandler = startOrPauseAnim;
          document.addEventListener("visibilitychange", visibilityHandler);

          const onMotionChange = (e: MediaQueryListEvent) => {
            prefersReduced = e.matches;
            startOrPauseAnim();
          };
          mql.addEventListener("change", onMotionChange);
          reducedMotionCleanup = () =>
            mql.removeEventListener("change", onMotionChange);

          startOrPauseAnim();
          setMapReady(true);
        };

        map.once("style.load", initOverlays);
        map.once("load", initOverlays);
        if (map.isStyleLoaded()) {
          initOverlays();
        }
      } catch {
        if (!cancelled) {
          setUseFallback(true);
        }
      }
    };

    initMap();

    return () => {
      cancelled = true;
      setMapReady(false);
      if (flyTimerRef.current !== null) {
        window.clearTimeout(flyTimerRef.current);
        flyTimerRef.current = null;
      }
      isFlyingRef.current = false;
      if (arcAnimRaf) {
        cancelAnimationFrame(arcAnimRaf);
      }
      if (visibilityHandler) {
        document.removeEventListener("visibilitychange", visibilityHandler);
      }
      if (scrollHandler) {
        window.removeEventListener("scroll", scrollHandler);
      }
      reducedMotionCleanup?.();
      resizeObserver?.disconnect();

      markersMap.forEach((m) => m.remove());
      markersMap.clear();
      markerButtonsMap.clear();

      if (mapInstance) {
        const canvas = mapInstance.getCanvas();
        if (canvas && canvasLostHandler) {
          canvas.removeEventListener("webglcontextlost", canvasLostHandler);
        }
        mapInstance.remove();
      }
      mapRef.current = null;
    };
  }, [getDesktopHeroPadding, handleDistrictSelection, useFallback]);

  // Sync activeDistrictId changes to markers & fly camera when switched externally (e.g. HUD chips)
  useEffect(() => {
    WB_MAP_DISTRICTS.forEach((d) => {
      const btn = markerButtonsRef.current.get(d.id);
      if (btn) {
        syncMarkerElementState(btn, d, d.id === activeDistrictId);
      }
    });

    if (!hasMountedDistrictRef.current) {
      hasMountedDistrictRef.current = true;
      lastHandledDistrictRef.current = activeDistrictId;
      return;
    }

    if (lastHandledDistrictRef.current !== activeDistrictId) {
      lastHandledDistrictRef.current = activeDistrictId;
      const target = WB_MAP_DISTRICTS.find((d) => d.id === activeDistrictId);
      if (target) {
        const raf = requestAnimationFrame(() => {
          flyToLocation(
            target.lon,
            target.lat,
            isExploreModeRef.current ? 8.2 : 7.0,
            isExploreModeRef.current ? EXPLORE_PITCH : 52,
            undefined,
            1050
          );
        });
        return () => cancelAnimationFrame(raf);
      }
    }
  }, [activeDistrictId, flyToLocation, mapReady]);

  // Sync Explore Mode & Zero Scroll-Hijacking Camera Transitions
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;

    const prevMode = prevExploreModeRef.current;
    prevExploreModeRef.current = isExploreMode;

    const canvas = map.getCanvas();
    if (isExploreMode) {
      map.dragPan.enable();
      map.dragRotate.enable();
      map.scrollZoom.enable();
      map.boxZoom.enable();
      map.doubleClickZoom.enable();
      map.touchZoomRotate.enable();
      map.keyboard.enable();
      if (canvas) canvas.style.touchAction = "none";

      if (prevMode !== null && prevMode !== isExploreMode) {
        const reduced = window.matchMedia(
          "(prefers-reduced-motion: reduce)"
        ).matches;
        restCameraRef.current = {
          bearing: EXPLORE_BEARING,
          pitch: EXPLORE_PITCH,
        };
        map.easeTo({
          padding: getDesktopHeroPadding(true),
          pitch: EXPLORE_PITCH,
          zoom: EXPLORE_ZOOM,
          bearing: EXPLORE_BEARING,
          duration: reduced ? 0 : 950,
          essential: !reduced,
        });
      }
    } else {
      map.scrollZoom.disable();
      map.boxZoom.disable();
      map.dragPan.disable();
      map.dragRotate.disable();
      map.doubleClickZoom.disable();
      map.touchZoomRotate.disable();
      map.keyboard.disable();
      if (canvas) canvas.style.touchAction = "pan-y";

      if (prevMode !== null && prevMode !== isExploreMode) {
        const reduced = window.matchMedia(
          "(prefers-reduced-motion: reduce)"
        ).matches;
        restCameraRef.current = {
          bearing: DEFAULT_BEARING,
          pitch: DEFAULT_PITCH,
        };
        map.easeTo({
          padding: getDesktopHeroPadding(false),
          center: DEFAULT_CENTER,
          zoom: getBaseZoom(),
          pitch: DEFAULT_PITCH,
          bearing: DEFAULT_BEARING,
          duration: reduced ? 0 : 850,
          essential: !reduced,
        });
      }
    }
  }, [getDesktopHeroPadding, isExploreMode, mapReady]);

  // Subtle ambient parallax target when isExploreMode === false
  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (isExploreMode || useFallback) return;
      const rect = e.currentTarget.getBoundingClientRect();
      pointerTargetRef.current = {
        nx: ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2,
        ny: ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2,
      };
    },
    [isExploreMode, useFallback]
  );

  const handlePointerLeave = useCallback(() => {
    pointerTargetRef.current = { nx: 0, ny: 0 };
  }, []);

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`relative h-full w-full overflow-hidden bg-[#F4F2EF] ${className}`}
    >
      {/* Inline keyframes for SVG fallback animated supply arc dash-flow */}
      <style>{`
        @keyframes wbSvgDashFlow {
          to { stroke-dashoffset: -28; }
        }
        .wb-svg-arc-flow {
          animation: wbSvgDashFlow 1.8s linear infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .wb-svg-arc-flow {
            animation: none !important;
          }
        }
        .maplibregl-ctrl-attrib {
          background: rgba(255, 255, 255, 0.88) !important;
          backdrop-filter: blur(6px);
          border: 1px solid #D8D1BD;
          border-radius: 9999px !important;
          font-size: 10px !important;
          color: #4A5544 !important;
          margin: 0 10px 10px 0 !important;
        }
      `}</style>

      {useFallback ? (
        <WestBengalSvgFallback
          activeDistrictId={activeDistrictId}
          onSelectDistrict={onSelectDistrict}
          isExploreMode={isExploreMode}
          desktopSplitHero={desktopSplitHero}
          hoveredId={hoveredId}
          setHoveredId={setHoveredId}
          focusTarget={fallbackFocus}
          onQuickFlight={handleQuickFlight}
          onDistrictSelect={handleDistrictSelection}
        />
      ) : (
        <>
          <div
            ref={containerRef}
            aria-label="Interactive 3D West Bengal Agricultural Map"
            className="h-full w-full"
          />

          {/* Soft Warm Directional Edge Fades blending basemap seamlessly into #F4F2EF */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-y-0 left-0 z-[5] w-16 lg:w-[42%] bg-gradient-to-r from-[#F4F2EF] via-[#F4F2EF]/80 to-transparent transition-opacity duration-500 ${
              isExploreMode ? "opacity-0" : "opacity-100"
            }`}
          />
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-14 lg:h-24 bg-gradient-to-b from-transparent to-[#F4F2EF] transition-opacity duration-500 ${
              isExploreMode ? "opacity-0" : "opacity-100"
            }`}
          />
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-y-0 right-0 z-[5] w-10 lg:w-16 bg-gradient-to-l from-[#F4F2EF] via-[#F4F2EF]/60 to-transparent transition-opacity duration-500 ${
              isExploreMode ? "opacity-0" : "opacity-100"
            }`}
          />
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-x-0 top-0 z-[5] h-10 lg:h-14 bg-gradient-to-b from-[#F4F2EF]/90 to-transparent transition-opacity duration-500 ${
              isExploreMode ? "opacity-0" : "opacity-100"
            }`}
          />

          {/* Top-Left Live Map Mode Indicator */}
          {(!desktopSplitHero || isExploreMode) && (
            <div className="pointer-events-none absolute top-3 left-3 z-20 inline-flex items-center gap-2 rounded-full border border-[#D8D1BD] bg-[#ECE8DF]/95 px-3 py-1.5 font-mono text-[10px] font-semibold tracking-wider text-[#336021] shadow-xs backdrop-blur-md">
              <Compass className="h-3.5 w-3.5 shrink-0" />
              <span>
                {isExploreMode
                  ? "3D WB EXPLORE · DRAG & ZOOM ACTIVE"
                  : "WEST BENGAL · 23 DISTRICTS LIVE"}
              </span>
            </div>
          )}

          {/* Top-Right Active District Telemetry Chip */}
          {(!desktopSplitHero || isExploreMode) && (
            <div className="pointer-events-none absolute top-3 right-3 z-20 hidden sm:inline-flex items-center gap-2 rounded-full border border-[#D8D1BD] bg-white/94 px-3 py-1.5 text-[11px] font-medium text-[#172213] shadow-xs backdrop-blur-md">
              <Sprout className="h-3.5 w-3.5 text-[#336021] shrink-0" />
              <span className="font-bold">{activeDistrict.name}</span>
              <span className="text-[#D8D1BD]">·</span>
              <span className="font-mono text-[10px] font-semibold text-[#9A4A0B]">
                {activeDistrict.primaryCrop}
              </span>
            </div>
          )}

          {/* Sleek Bottom Quick-Flight Bar when Explore Mode is Active */}
          {isExploreMode && (
            <div
              data-no-ripple="true"
              className={`pointer-events-none absolute inset-x-3 bottom-3 z-30 flex justify-center lg:left-6 lg:right-auto lg:justify-start ${
                desktopSplitHero
                  ? "lg:bottom-14 lg:max-w-[calc(100%-28.5rem)]"
                  : "lg:bottom-4"
              }`}
            >
              <div className="pointer-events-auto flex max-w-full items-center gap-1.5 overflow-x-auto no-scrollbar rounded-2xl border border-[#D8D1BD] bg-white/95 px-2.5 py-2 shadow-xl backdrop-blur-md">
                <span className="hidden sm:inline-flex items-center gap-1 px-2 font-mono text-[10px] font-semibold tracking-wider text-[#6C7566] whitespace-nowrap">
                  <Navigation className="h-3 w-3 text-[#336021]" />
                  FLY TO
                </span>
                {WB_QUICK_FLIGHTS.map((q) => {
                  const isSelected = q.districtId === activeDistrictId;
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleQuickFlight(q);
                      }}
                      className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                        isSelected
                          ? "bg-[#336021] text-white shadow-xs"
                          : "bg-[#ECE8DF] text-[#172213] hover:bg-[#EBF2E7] hover:text-[#336021]"
                      }`}
                    >
                      {q.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default WestBengalLiveMap;
