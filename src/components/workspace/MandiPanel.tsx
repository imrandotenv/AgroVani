"use client";

import React, { useEffect, useState } from "react";
import { Store, Plus, Trash2, TrendingUp, TrendingDown } from "lucide-react";
import { INITIAL_MANDI_RATES, WB_DISTRICTS } from "@/data/wbDistricts";
import { useLanguage } from "@/context/LanguageContext";
import { useIdentity } from "@/context/IdentityContext";

interface FpoLot {
  id: string;
  crop: string;
  quantityQtl: number;
  askPrice: number;
  district: string;
  sellerUid: string;
  createdAt: string;
}

const LOTS_KEY = "agronova_fpo_lots_v1";

export function MandiPanel() {
  const { lang, t } = useLanguage();
  const { identity } = useIdentity();
  const [lots, setLots] = useState<FpoLot[]>([]);
  const [crop, setCrop] = useState("Swarna Paddy");
  const [quantityQtl, setQuantityQtl] = useState("25");
  const [askPrice, setAskPrice] = useState("2380");
  const [district, setDistrict] = useState(identity.district);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      try {
        const raw = window.localStorage.getItem(LOTS_KEY);
        if (raw) {
          setLots(JSON.parse(raw));
        } else {
          const seed: FpoLot[] = [
            {
              id: "lot-seed-1",
              crop: "Gobindobhog Paddy (Grade A)",
              quantityQtl: 40,
              askPrice: 3650,
              district: "Purba Bardhaman",
              sellerUid: "AN-SLR-WB-B74K2M",
              createdAt: "Today",
            },
          ];
          setLots(seed);
          window.localStorage.setItem(LOTS_KEY, JSON.stringify(seed));
        }
      } catch {
        // ignore
      }
    });
    return () => cancelAnimationFrame(id);
  }, []);

  const saveLots = (next: FpoLot[]) => {
    setLots(next);
    try {
      window.localStorage.setItem(LOTS_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handlePublishLot = (e: React.FormEvent) => {
    e.preventDefault();
    const qty = Number(quantityQtl);
    const price = Number(askPrice);
    if (!crop.trim() || qty <= 0 || price <= 0) return;
    const nextLot: FpoLot = {
      id: `lot-${Date.now()}`,
      crop: crop.trim(),
      quantityQtl: qty,
      askPrice: price,
      district,
      sellerUid: identity.uid,
      createdAt: "Just now",
    };
    saveLots([nextLot, ...lots]);
  };

  const handleDeleteLot = (id: string) => {
    saveLots(lots.filter((l) => l.id !== id));
  };

  return (
    <div className="space-y-5">
      {/* Live Wholesale Mandi Table */}
      <div className="agro-card p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-bold text-[#111814] flex items-center gap-2">
              <Store className="h-4 w-4 text-[#047857]" />
              <span>
                {t(
                  "West Bengal Live Mandi Rates (₹ / Quintal)",
                  "পশ্চিমবঙ্গ লাইভ মান্ডি দর (₹ / কুইন্টাল)"
                )}
              </span>
            </h2>
            <p className="text-xs text-zinc-500 mt-0.5">
              {t(
                "0% FPO commission direct trade benchmarks.",
                "০% FPO কমিশন সরাসরি বিক্রয়ের বাজার দর।"
              )}
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[540px] text-left text-xs">
            <thead>
              <tr className="border-b border-zinc-200 text-zinc-500">
                <th className="pb-2.5 font-semibold">{t("Crop", "ফসল")}</th>
                <th className="pb-2.5 font-semibold">{t("Mandi / District", "মান্ডি / জেলা")}</th>
                <th className="pb-2.5 font-semibold">{t("Grade", "গ্রেড")}</th>
                <th className="pb-2.5 font-semibold text-right">
                  {t("Rate (₹/Qtl)", "দর (₹/কুই.)")}
                </th>
                <th className="pb-2.5 font-semibold text-right">
                  {t("24h", "২৪ ঘ.")}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {INITIAL_MANDI_RATES.map((m) => (
                <tr key={m.id} className="hover:bg-zinc-50/70">
                  <td className="py-3 font-semibold text-[#111814]">
                    {lang === "bn" ? m.bnCrop : m.crop}
                  </td>
                  <td className="py-3 text-zinc-600">
                    {m.mandi} · <span className="text-zinc-400">{m.district}</span>
                  </td>
                  <td className="py-3">
                    <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-medium text-zinc-700">
                      {m.grade}
                    </span>
                  </td>
                  <td className="py-3 text-right font-mono font-bold text-[#111814] tabular-nums">
                    ₹{m.pricePerQtl.toLocaleString("en-IN")}
                  </td>
                  <td className="py-3 text-right font-mono tabular-nums">
                    <span
                      className={`inline-flex items-center gap-0.5 font-semibold ${
                        m.changePct >= 0 ? "text-[#047857]" : "text-red-600"
                      }`}
                    >
                      {m.changePct >= 0 ? (
                        <TrendingUp className="h-3 w-3" />
                      ) : (
                        <TrendingDown className="h-3 w-3" />
                      )}
                      {m.changePct >= 0 ? "+" : ""}
                      {m.changePct}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Direct FPO Lot Publisher */}
      <div className="agro-card p-6 space-y-4">
        <h3 className="text-sm font-bold text-[#111814]">
          {t("Publish Direct FPO Sale Lot (0% Middleman)", "সরাসরি FPO বিক্রয় লট প্রকাশ করুন")}
        </h3>

        <form
          onSubmit={handlePublishLot}
          className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5"
        >
          <input
            type="text"
            value={crop}
            onChange={(e) => setCrop(e.target.value)}
            placeholder={t("Crop & Variety", "ফসল ও জাত")}
            className="rounded-xl border border-zinc-200 bg-[#F7F9F8] px-3 py-2.5 text-xs text-[#111814] focus:border-[#047857] focus:bg-white focus:outline-none"
          />
          <input
            type="number"
            min={1}
            value={quantityQtl}
            onChange={(e) => setQuantityQtl(e.target.value)}
            placeholder="Qty (Qtl)"
            className="rounded-xl border border-zinc-200 bg-[#F7F9F8] px-3 py-2.5 text-xs font-mono text-[#111814] focus:border-[#047857] focus:bg-white focus:outline-none"
          />
          <input
            type="number"
            min={100}
            value={askPrice}
            onChange={(e) => setAskPrice(e.target.value)}
            placeholder="₹ / Qtl"
            className="rounded-xl border border-zinc-200 bg-[#F7F9F8] px-3 py-2.5 text-xs font-mono text-[#111814] focus:border-[#047857] focus:bg-white focus:outline-none"
          />
          <div className="flex gap-1 overflow-x-auto rounded-xl border border-zinc-200 bg-[#F7F9F8] p-1">
            {WB_DISTRICTS.slice(0, 5).map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setDistrict(d.name)}
                className={`shrink-0 rounded-lg px-2 py-1 text-[10px] font-medium cursor-pointer ${
                  district === d.name
                    ? "bg-[#047857] text-white"
                    : "text-zinc-600 hover:bg-white"
                }`}
              >
                {d.name}
              </button>
            ))}
          </div>
          <button
            type="submit"
            className="tap-target inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#047857] px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>{t("List Lot", "লট যোগ করুন")}</span>
          </button>
        </form>

        <div className="space-y-2 pt-2">
          {lots.map((lot) => (
            <div
              key={lot.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200/80 bg-[#F7F9F8] px-4 py-3 text-xs"
            >
              <div>
                <div className="font-bold text-[#111814]">{lot.crop}</div>
                <div className="text-[11px] text-zinc-500">
                  {lot.district} ·{" "}
                  <span className="font-mono text-emerald-700">{lot.sellerUid}</span>{" "}
                  · {lot.createdAt}
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right font-mono tabular-nums">
                  <div className="font-bold text-[#111814]">
                    ₹{lot.askPrice.toLocaleString("en-IN")}/Qtl
                  </div>
                  <div className="text-[11px] text-zinc-500">{lot.quantityQtl} Qtl</div>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteLot(lot.id)}
                  aria-label="Remove lot"
                  className="rounded-lg p-2 text-zinc-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
