"use client";

import React, { useLayoutEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Droplets, ShieldCheck, Store } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { saveActiveDistrictId } from "@/lib/activeDistrict";
import { ScrollReveal } from "@/components/ScrollReveal";

interface DistrictMatrixRow {
  id: string;
  name: string;
  bnName: string;
  primaryCrop: string;
  soilPh: string;
  rainRisk: string;
  mandiRate: number;
  soilScore: number;
  sprayScore: number;
  mandiScore: number;
}

const MATRIX_ROWS: DistrictMatrixRow[] = [
  {
    id: "purba-bardhaman",
    name: "Purba Bardhaman",
    bnName: "পূর্ব বর্ধমান",
    primaryCrop: "Gobindobhog / Swarna Paddy",
    soilPh: "6.1 - 6.9",
    rainRisk: "Low (8%)",
    mandiRate: 2340,
    soilScore: 95,
    sprayScore: 92,
    mandiScore: 90,
  },
  {
    id: "hooghly",
    name: "Hooghly",
    bnName: "হুগলি",
    primaryCrop: "Jyoti Potato / Boro Paddy",
    soilPh: "6.2 - 7.1",
    rainRisk: "Low (10%)",
    mandiRate: 2310,
    soilScore: 92,
    sprayScore: 90,
    mandiScore: 88,
  },
  {
    id: "birbhum",
    name: "Birbhum",
    bnName: "বীরভূম",
    primaryCrop: "Aman Paddy / Mustard",
    soilPh: "5.6 - 6.4",
    rainRisk: "Low (12%)",
    mandiRate: 2295,
    soilScore: 84,
    sprayScore: 94,
    mandiScore: 86,
  },
  {
    id: "nadia",
    name: "Nadia",
    bnName: "নদিয়া",
    primaryCrop: "Yellow Mustard / Jute",
    soilPh: "6.5 - 7.3",
    rainRisk: "Low (14%)",
    mandiRate: 2325,
    soilScore: 90,
    sprayScore: 86,
    mandiScore: 93,
  },
  {
    id: "murshidabad",
    name: "Murshidabad",
    bnName: "মুর্শিদাবাদ",
    primaryCrop: "Raw Jute / Boro Paddy",
    soilPh: "6.2 - 7.1",
    rainRisk: "Moderate (24%)",
    mandiRate: 2280,
    soilScore: 88,
    sprayScore: 78,
    mandiScore: 85,
  },
  {
    id: "bankura",
    name: "Bankura",
    bnName: "বাঁকুড়া",
    primaryCrop: "Boro Paddy / Sesame",
    soilPh: "5.5 - 6.3",
    rainRisk: "Low (6%)",
    mandiRate: 2260,
    soilScore: 78,
    sprayScore: 96,
    mandiScore: 82,
  },
  {
    id: "purba-medinipur",
    name: "Purba Medinipur",
    bnName: "পূর্ব মেদিনীপুর",
    primaryCrop: "Aman Paddy / Sunflower",
    soilPh: "6.5 - 7.6",
    rainRisk: "Moderate (28%)",
    mandiRate: 2305,
    soilScore: 83,
    sprayScore: 74,
    mandiScore: 89,
  },
  {
    id: "cooch-behar",
    name: "Cooch Behar",
    bnName: "কোচবিহার",
    primaryCrop: "Jute / Potato",
    soilPh: "5.4 - 6.2",
    rainRisk: "Moderate (32%)",
    mandiRate: 2270,
    soilScore: 86,
    sprayScore: 72,
    mandiScore: 84,
  },
];

type FactorKey = "soil" | "spray" | "mandi";

export function InteractiveFieldMatrix() {
  const router = useRouter();
  const { lang, tr } = useLanguage();

  const [factors, setFactors] = useState<Record<FactorKey, boolean>>({
    soil: true,
    spray: true,
    mandi: true,
  });

  const rowRefs = useRef<Map<string, HTMLTableRowElement>>(new Map());
  const prevTopsRef = useRef<Map<string, number>>(new Map());

  const activeCount =
    (factors.soil ? 1 : 0) +
    (factors.spray ? 1 : 0) +
    (factors.mandi ? 1 : 0);

  const computedRows = MATRIX_ROWS.map((r) => {
    if (activeCount === 0) {
      return { ...r, score: 0 };
    }
    const sum =
      (factors.soil ? r.soilScore : 0) +
      (factors.spray ? r.sprayScore : 0) +
      (factors.mandi ? r.mandiScore : 0);
    return { ...r, score: Math.round(sum / activeCount) };
  }).sort((a, b) => b.score - a.score);

  const capturePositions = () => {
    const map = new Map<string, number>();
    rowRefs.current.forEach((el, id) => {
      map.set(id, el.getBoundingClientRect().top);
    });
    prevTopsRef.current = map;
  };

  useLayoutEffect(() => {
    if (prevTopsRef.current.size === 0) return;
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reducedMotion) {
      prevTopsRef.current.clear();
      return;
    }

    rowRefs.current.forEach((el, id) => {
      const prevTop = prevTopsRef.current.get(id);
      if (prevTop === undefined) return;
      const newTop = el.getBoundingClientRect().top;
      const deltaY = prevTop - newTop;
      if (Math.abs(deltaY) > 1) {
        el.animate(
          [
            { transform: `translateY(${deltaY}px)` },
            { transform: "translateY(0)" },
          ],
          {
            duration: 380,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          }
        );
      }
    });
    prevTopsRef.current.clear();
  });

  const toggleFactor = (key: FactorKey) => {
    if (factors[key] && activeCount === 1) return;
    capturePositions();
    setFactors((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const chips: {
    key: FactorKey;
    label: string;
    meta: string;
    icon: React.ReactNode;
  }[] = [
    {
      key: "soil",
      label: tr("Soil & Moisture", "मिट्टी और नमी", "মাটি ও আর্দ্রতা"),
      meta: "23 WB DISTRICTS",
      icon: <Droplets className="h-3.5 w-3.5" />,
    },
    {
      key: "spray",
      label: tr("Spray Safety", "छिड़काव सुरक्षा", "স্প্রে নিরাপত্তা"),
      meta: "OPEN-METEO LIVE",
      icon: <ShieldCheck className="h-3.5 w-3.5" />,
    },
    {
      key: "mandi",
      label: tr("Mandi Rate", "मंडी भाव", "মান্ডি দর"),
      meta: "₹ / QUINTAL",
      icon: <Store className="h-3.5 w-3.5" />,
    },
  ];

  return (
    <div className="agro-card border-[#D8D1BD] bg-white p-4 sm:p-8 space-y-4 sm:space-y-6">
      {/* Header & Interactive Factor Toggle Chips */}
      <div className="flex flex-col gap-3 sm:gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0">
          <ScrollReveal preset="mask-up">
            <div className="kicker-mono">02 / LIVE WEST BENGAL FIELD MATRIX</div>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-[#172213]">
              {tr("Compare district readiness", "जिलों की तैयारी की तुलना करें", "জেলার প্রস্তুতি তুলনা করুন")}{" "}
              <span className="font-editorial">{tr("before", "पहले", "আগে")}</span>{" "}
              {tr("you sow or sell", "बुवाई या बिक्री से", "বীজ বপন বা বিক্রির")}
            </h2>
          </ScrollReveal>
        </div>

        <div
          role="group"
          aria-label="Field Readiness Scoring Factors"
          className="flex flex-wrap lg:flex-nowrap items-center gap-2 shrink-0"
        >
          {chips.map((c) => {
            const pressed = factors[c.key];
            return (
              <button
                key={c.key}
                type="button"
                title={c.meta}
                aria-pressed={pressed}
                onClick={() => toggleFactor(c.key)}
                className={`min-h-[44px] lg:min-h-[38px] inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                  pressed
                    ? "border-[#336021] bg-[#336021] text-white shadow-2xs"
                    : "border-[#D8D1BD] bg-[#ECE8DF] text-[#4A5544] hover:bg-[#EBF2E7] hover:text-[#172213]"
                }`}
              >
                {c.icon}
                <span>{c.label}</span>
                <span className="hidden 2xl:inline font-mono text-[10px] opacity-80">
                  · {c.meta}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {activeCount === 0 && (
        <div className="rounded-2xl border border-[#E68C3A] bg-[#FDF2E6] px-4 py-3 text-xs font-medium text-[#9A4A0B]">
          {tr(
            "Select at least one scoring factor above (Soil & Moisture, Spray Safety, or Mandi Rate) to rank West Bengal districts.",
            "जिलों की रैंकिंग देखने के लिए ऊपर कम से कम एक विकल्प चुनें।",
            "জেলাগুলোর র‍্যাংকিং দেখতে উপরে অন্তত একটি ফ্যাক্টর চালু করুন।"
          )}
        </div>
      )}

      {/* Interactive Table */}
      <div className="overflow-x-auto rounded-xl border border-[#D8D1BD]">
        <table className="w-full min-w-[680px] text-left text-xs">
          <thead className="bg-[#ECE8DF]">
            <tr className="border-b border-[#D8D1BD] text-[#4A5544]">
              <th className="sticky left-0 z-10 bg-[#ECE8DF] py-3 pl-4 pr-3 font-semibold whitespace-nowrap">{tr("District", "जिला", "জেলা")}</th>
              <th className="py-3 font-semibold whitespace-nowrap">{tr("Primary Crop", "मुख्य फसल", "প্রধান ফসল")}</th>
              <th className="py-3 font-semibold whitespace-nowrap">{tr("Soil pH", "मिट्टी pH", "মাটির pH")}</th>
              <th className="py-3 font-semibold whitespace-nowrap">{tr("Rain Risk", "बारिश जोखिम", "বৃষ্টির ঝুঁকি")}</th>
              <th className="py-3 font-semibold text-right whitespace-nowrap">
                {tr("Mandi (₹/Qtl)", "मंडी (₹/क्विं.)", "মান্ডি (₹/কুই.)")}
              </th>
              <th className="py-3 pl-6 pr-4 font-semibold w-48 whitespace-nowrap">
                {tr("Field Readiness", "खेत की तैयारी", "মাঠের প্রস্তুতি")}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#D8D1BD]/60 bg-white">
            {computedRows.map((row, rowIdx) => {
              const isCaution = row.rainRisk.startsWith("Moderate") || row.score < 85;
              const isHighMandi = row.mandiRate >= 2320;
              const useOchreBar = isCaution || (!factors.spray && factors.mandi && isHighMandi);

              return (
                <tr
                  key={row.id}
                  ref={(el) => {
                    if (el) rowRefs.current.set(row.id, el);
                    else rowRefs.current.delete(row.id);
                  }}
                  style={{ transitionDelay: `${rowIdx * 45}ms` }}
                  onClick={() => {
                    saveActiveDistrictId(row.id);
                    router.push(`/workspace?tab=overview&district=${row.id}`);
                  }}
                  className="group cursor-pointer hover:bg-[#F4F8F2] transition-all duration-300"
                >
                  <td className="sticky left-0 z-10 bg-white group-hover:bg-[#F4F8F2] py-3.5 pl-4 pr-3 font-bold text-[#172213] whitespace-nowrap transition-colors">
                    <span className="inline-flex items-center gap-1.5 group-hover:text-[#336021]">
                      <span>{lang === "bn" ? row.bnName : row.name}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </span>
                  </td>
                  <td className="py-3.5 text-[#4A5544] whitespace-nowrap">{row.primaryCrop}</td>
                  <td className="py-3.5 font-mono text-[#172213] tabular-nums whitespace-nowrap">
                    {row.soilPh}
                  </td>
                  <td className={`py-3.5 font-medium whitespace-nowrap ${isCaution ? "text-[#9A4A0B]" : "text-[#4A5544]"}`}>
                    {row.rainRisk}
                  </td>
                  <td className="num-inr py-3.5 text-right font-bold text-[#172213] whitespace-nowrap">
                    ₹{row.mandiRate.toLocaleString("en-IN")}
                  </td>
                  <td className="py-3.5 pl-6 pr-4">
                    <div className="flex items-center gap-2.5">
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#ECE8DF]">
                        <div
                          style={{
                            transform: `scaleX(${row.score / 100})`,
                            transformOrigin: "left center",
                          }}
                          className={`h-full w-full rounded-full transition-transform duration-500 ease-out ${
                            useOchreBar ? "bg-[#E68C3A]" : "bg-[#336021]"
                          }`}
                        />
                      </div>
                      <span
                        className={`w-7 text-right font-mono font-bold tabular-nums ${
                          useOchreBar ? "text-[#9A4A0B]" : "text-[#336021]"
                        }`}
                      >
                        {row.score}
                      </span>
                      <span className="hidden sm:inline-block w-11 text-right font-mono text-[10px] font-semibold text-[#336021] opacity-0 group-hover:opacity-100 transition-opacity">
                        Open →
                      </span>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
