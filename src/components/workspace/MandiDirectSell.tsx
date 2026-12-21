"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Store,
  Plus,
  Trash2,
  TrendingUp,
  TrendingDown,
  ChevronDown,
  Check,
  CheckCircle2,
  Gavel,
} from "lucide-react";
import { INITIAL_MANDI_RATES, WB_DISTRICTS, type MandiRateItem } from "@/data/wbDistricts";
import { useLanguage } from "@/context/LanguageContext";
import { useIdentity } from "@/context/IdentityContext";
import { emitToast } from "@/components/ToastProvider";

export interface FpoLot {
  id: string;
  crop: string;
  quantityQtl: number;
  askPrice: number;
  district: string;
  sellerUid: string;
  createdAt: string;
  status?: "active" | "sold";
  buyerBid?: number;
}

const LOTS_KEY = "agronova_fpo_lots_v1";
const LEDGER_KEY = "agronova_ledger_v1";
const MANDI_RATES_CACHE_KEY = "agronova_mandi_rates_v1";

export function MandiDirectSell() {
  const { lang, tr } = useLanguage();
  const { identity } = useIdentity();

  const [lots, setLots] = useState<FpoLot[]>([]);
  const [mandiRates, setMandiRates] = useState<MandiRateItem[]>(INITIAL_MANDI_RATES);
  const [ratesSource, setRatesSource] = useState<"live-agmarknet" | "wb-benchmark">("wb-benchmark");
  const [crop, setCrop] = useState("Swarna Paddy");
  const [quantityQtl, setQuantityQtl] = useState("25");
  const [askPrice, setAskPrice] = useState("2380");
  const [district, setDistrict] = useState(identity.district || "Purba Bardhaman");
  const [districtOpen, setDistrictOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const districtRef = useRef<HTMLDivElement | null>(null);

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
              status: "active",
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

  useEffect(() => {
    let active = true;
    const rafId = requestAnimationFrame(() => {
      if (!active) return;
      try {
        const cached = window.localStorage.getItem(MANDI_RATES_CACHE_KEY);
        if (cached) {
          const parsed = JSON.parse(cached) as {
            rates?: MandiRateItem[];
            source?: "live-agmarknet" | "wb-benchmark";
          };
          if (Array.isArray(parsed.rates) && parsed.rates.length > 0) {
            setMandiRates(parsed.rates);
            if (parsed.source) setRatesSource(parsed.source);
          }
        }
      } catch {
        // ignore
      }
    });

    fetch("/api/mandi/rates")
      .then(async (res) => {
        if (!active || !res.ok) return;
        const json = (await res.json()) as {
          rates?: MandiRateItem[];
          source?: "live-agmarknet" | "wb-benchmark";
        };
        if (Array.isArray(json.rates) && json.rates.length > 0) {
          setMandiRates(json.rates);
          const src = json.source === "live-agmarknet" ? "live-agmarknet" : "wb-benchmark";
          setRatesSource(src);
          try {
            window.localStorage.setItem(
              MANDI_RATES_CACHE_KEY,
              JSON.stringify({ rates: json.rates, source: src })
            );
          } catch {
            // ignore
          }
        }
      })
      .catch(() => {
        // offline: keep cached/benchmark rates
      });

    return () => {
      active = false;
      cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (districtRef.current && !districtRef.current.contains(e.target as Node)) {
        setDistrictOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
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
      status: "active",
    };
    saveLots([nextLot, ...lots]);
    const msg = tr(
      `Published ${qty} Qtl ${crop.trim()} lot in ${district}.`,
      `${district} में ${qty} क्विंटल ${crop.trim()} लॉट प्रकाशित।`,
      `${district}-এ ${qty} কুইন্টাল ${crop.trim()} লট প্রকাশিত হয়েছে।`
    );
    setNotice(msg);
    emitToast(msg, "success");
  };

  const handleRequestBid = (id: string) => {
    const next = lots.map((lot) => {
      if (lot.id !== id) return lot;
      const bid = lot.askPrice + 45;
      return { ...lot, buyerBid: bid };
    });
    saveLots(next);
  };

  const handleMarkAsSold = (lot: FpoLot) => {
    const salePrice = lot.buyerBid || lot.askPrice;
    const totalRevenue = Math.round(lot.quantityQtl * salePrice);

    try {
      const raw = window.localStorage.getItem(LEDGER_KEY);
      const existing = raw ? (JSON.parse(raw) as unknown[]) : [];
      const newEntry = {
        id: `tx-sale-${Date.now()}`,
        type: "income",
        category: "Harvest Sale",
        description: `${lot.crop} (${lot.quantityQtl} Qtl @ ₹${salePrice}/Qtl · ${lot.district})`,
        amount: totalRevenue,
        date: new Date().toISOString().slice(0, 10),
      };
      window.localStorage.setItem(
        LEDGER_KEY,
        JSON.stringify([newEntry, ...existing])
      );
    } catch {
      // ignore
    }

    const next = lots.map((item) =>
      item.id === lot.id ? { ...item, status: "sold" as const } : item
    );
    saveLots(next);
    setNotice(
      tr(
        `Marked sold! Logged +₹${totalRevenue.toLocaleString("en-IN")} to Profit & Spend Ledger.`,
        `बिक्री दर्ज! +₹${totalRevenue.toLocaleString("en-IN")} मुनाफा खाते में जोड़ा गया।`,
        `বিক্রয় সম্পন্ন! লাভের খাতায় +₹${totalRevenue.toLocaleString("en-IN")} যোগ হয়েছে।`
      )
    );
  };

  const handleDeleteLot = (id: string) => {
    saveLots(lots.filter((l) => l.id !== id));
  };

  const estimatedTotal = Math.max(
    0,
    Math.round((Number(quantityQtl) || 0) * (Number(askPrice) || 0))
  );

  return (
    <div className="space-y-6">
      {/* Live Wholesale Mandi Table */}
      <div className="agro-card p-6">
        <div className="flex flex-wrap items-start justify-between gap-2 mb-4">
          <div>
            <h2 className="text-base font-bold text-[#172213] flex items-center gap-2">
              <Store className="h-4 w-4 text-[#336021]" />
              <span>
                {tr(
                  "West Bengal Live Mandi Rates (₹ / Quintal)",
                  "पश्चिम बंगाल लाइव मंडी भाव (₹ / क्विंटल)",
                  "পশ্চিমবঙ্গ লাইভ মান্ডি দর (₹ / কুইন্টাল)"
                )}
              </span>
            </h2>
            <p className="text-xs text-[#4A5544] mt-0.5">
              {tr(
                "0% FPO commission direct trade benchmarks.",
                "0% FPO कमीशन सीधा मंडी व्यापार भाव।",
                "০% FPO কমিশন সরাসরি বিক্রয়ের বাজার দর।"
              )}
            </p>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider shrink-0 ${
              ratesSource === "live-agmarknet"
                ? "border-[#336021]/30 bg-[#EBF2E7] text-[#336021]"
                : "border-[#D8D1BD] bg-[#ECE8DF] text-[#4A5544]"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                ratesSource === "live-agmarknet" ? "bg-[#336021]" : "bg-[#E68C3A]"
              }`}
            />
            {ratesSource === "live-agmarknet" ? "Live Agmarknet" : "WB Benchmark"}
          </span>
        </div>

        {/* Mobile Stacked Cards (< sm): Crop, Grade, Rate & 24h directly visible */}
        <div className="space-y-2.5 sm:hidden">
          {mandiRates.map((m) => (
            <div
              key={m.id}
              className="rounded-xl border border-[#D8D1BD] bg-[#F4F2EF]/60 p-3 space-y-1.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#172213] truncate">
                    {lang === "bn" ? m.bnCrop : m.crop}
                  </div>
                  <div className="text-[11px] text-[#4A5544] truncate">
                    {m.mandi} · <span className="text-[#6C7566]">{m.district}</span>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="num-inr text-sm font-bold text-[#172213] tabular-nums">
                    ₹{m.pricePerQtl.toLocaleString("en-IN")}
                  </div>
                  <div className="text-[10px] text-[#6C7566]">/ Qtl</div>
                </div>
              </div>
              <div className="flex items-center justify-between pt-0.5">
                <span className="rounded-full border border-[#D8D1BD] bg-[#ECE8DF] px-2 py-0.5 text-[10px] font-medium text-[#172213]">
                  {m.grade}
                </span>
                <span
                  className={`inline-flex items-center gap-0.5 font-mono text-[11px] font-semibold tabular-nums ${
                    m.changePct >= 0 ? "text-[#336021]" : "text-[#9E2A2B]"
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
              </div>
            </div>
          ))}
        </div>

        {/* Desktop & Tablet 5-Column Table (sm+) */}
        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full min-w-[540px] text-left text-xs">
            <thead>
              <tr className="border-b border-[#D8D1BD] text-[#6C7566]">
                <th className="pb-2.5 font-semibold">{tr("Crop", "फसल", "ফসল")}</th>
                <th className="pb-2.5 font-semibold">
                  {tr("Mandi / District", "मंडी / जिला", "মান্ডি / জেলা")}
                </th>
                <th className="pb-2.5 font-semibold">{tr("Grade", "ग्रेड", "গ্রেড")}</th>
                <th className="pb-2.5 font-semibold text-right">
                  {tr("Rate (₹/Qtl)", "भाव (₹/क्विं.)", "দর (₹/কুই.)")}
                </th>
                <th className="pb-2.5 font-semibold text-right">
                  {tr("24h", "24 घंटे", "২৪ ঘ.")}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D8D1BD]/60">
              {mandiRates.map((m) => (
                <tr key={m.id} className="hover:bg-[#F4F2EF]">
                  <td className="py-3 font-semibold text-[#172213]">
                    {lang === "bn" ? m.bnCrop : m.crop}
                  </td>
                  <td className="py-3 text-[#4A5544]">
                    {m.mandi} · <span className="text-[#6C7566]">{m.district}</span>
                  </td>
                  <td className="py-3">
                    <span className="rounded-full border border-[#D8D1BD] bg-[#ECE8DF] px-2 py-0.5 text-[10px] font-medium text-[#172213]">
                      {m.grade}
                    </span>
                  </td>
                  <td className="num-inr py-3 text-right font-bold text-[#172213]">
                    ₹{m.pricePerQtl.toLocaleString("en-IN")}
                  </td>
                  <td className="py-3 text-right font-mono tabular-nums">
                    <span
                      className={`inline-flex items-center gap-0.5 font-semibold ${
                        m.changePct >= 0 ? "text-[#336021]" : "text-[#9E2A2B]"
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

      {/* Direct FPO Lot Publisher (Spacious Responsive Grid) */}
      <div className="agro-card p-6 space-y-5">
        <div>
          <h3 className="text-base font-bold text-[#172213]">
            {tr(
              "Publish Direct FPO Sale Lot (0% Middleman)",
              "सीधा FPO बिक्री लॉट प्रकाशित करें (0% बिचौलिया)",
              "সরাসরি FPO বিক্রয় লট প্রকাশ করুন"
            )}
          </h3>
          <p className="text-xs text-[#4A5544] mt-0.5">
            {tr(
              "List your harvest directly to verified FPO buyers and log completed sales straight to your Profit Ledger.",
              "सत्यापित FPO खरीदारों को अपनी फसल सीधे बेचें और बिक्री मुनाफा खाते में जोड़ें।",
              "যাচাইকৃত FPO ক্রেতাদের কাছে সরাসরি ফসল বিক্রি করুন।"
            )}
          </p>
        </div>

        <form onSubmit={handlePublishLot} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#4A5544]">
                {tr("Crop Name", "फसल का नाम", "ফসলের নাম")}
              </label>
              <input
                type="text"
                value={crop}
                onChange={(e) => setCrop(e.target.value)}
                placeholder="Swarna Paddy"
                required
                className="h-11 min-h-[44px] w-full rounded-xl border border-[#D8D1BD] bg-[#F4F2EF]/60 px-3.5 py-2.5 text-xs text-[#172213] placeholder:text-[#6C7566] focus:border-[#336021] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#4A5544]">
                {tr("Quantity (Quintals)", "मात्रा (क्विंटल)", "পরিমাণ (কুইন্টাল)")}
              </label>
              <input
                type="number"
                min={1}
                value={quantityQtl}
                onChange={(e) => setQuantityQtl(e.target.value)}
                placeholder="25"
                required
                className="h-11 min-h-[44px] w-full rounded-xl border border-[#D8D1BD] bg-[#F4F2EF]/60 px-3.5 py-2.5 text-xs font-mono text-[#172213] tabular-nums focus:border-[#336021] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#4A5544]">
                {tr("Expected Rate (₹ / Qtl)", "अपेक्षित भाव (₹ / क्विं.)", "প্রত্যাশিত দর (₹ / কুই.)")}
              </label>
              <input
                type="number"
                min={100}
                value={askPrice}
                onChange={(e) => setAskPrice(e.target.value)}
                placeholder="2380"
                required
                className="h-11 min-h-[44px] w-full rounded-xl border border-[#D8D1BD] bg-[#F4F2EF]/60 px-3.5 py-2.5 text-xs font-mono text-[#172213] tabular-nums focus:border-[#336021] focus:bg-white focus:outline-none"
              />
            </div>

            {/* Custom Light-Mode District Dropdown (ZERO clipped pills) */}
            <div ref={districtRef} className="relative space-y-1">
              <label className="text-xs font-semibold text-[#4A5544]">
                {tr("District", "जिला", "জেলা")}
              </label>
              <button
                type="button"
                onClick={() => setDistrictOpen((o) => !o)}
                aria-expanded={districtOpen}
                className="tap-target flex h-11 min-h-[44px] w-full items-center justify-between rounded-xl border border-[#D8D1BD] bg-[#F4F2EF]/60 px-3.5 py-2.5 text-xs font-semibold text-[#172213] hover:border-[#336021] cursor-pointer"
              >
                <span className="truncate">{district}</span>
                <ChevronDown className="h-4 w-4 text-[#6C7566] shrink-0" />
              </button>
              {districtOpen && (
                <div className="absolute right-0 z-30 mt-1 max-h-56 w-full overflow-y-auto rounded-2xl border border-[#D8D1BD] bg-white p-1.5 shadow-[0_12px_30px_rgba(23,34,19,0.12)]">
                  {WB_DISTRICTS.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => {
                        setDistrict(d.name);
                        setDistrictOpen(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs cursor-pointer ${
                        district === d.name
                          ? "bg-[#EBF2E7] font-semibold text-[#336021]"
                          : "text-[#4A5544] hover:bg-[#ECE8DF]"
                      }`}
                    >
                      <span>{d.name}</span>
                      {district === d.name && <Check className="h-3.5 w-3.5" />}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E68C3A]/45 bg-[#FDF2E6] px-4 py-3">
            <div className="text-xs text-[#172213]">
              <span>{tr("Estimated Sale Value:", "अनुमानित बिक्री मूल्य:", "আনুমানিক বিক্রয় মূল্য:")} </span>
              <strong className="num-inr text-base font-bold text-[#9A4A0B]">
                ₹{estimatedTotal.toLocaleString("en-IN")}
              </strong>
            </div>
            <button
              type="submit"
              className="btn-harvest tap-target inline-flex items-center justify-center gap-1.5 rounded-xl px-5 py-2.5 text-xs font-bold shadow-xs cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>
                {tr("Publish Direct Sale Lot", "बिक्री लॉट प्रकाशित करें", "বিক্রয় লট প্রকাশ করুন")}
              </span>
            </button>
          </div>
        </form>

        {notice && (
          <div className="rounded-xl border border-[#336021]/25 bg-[#EBF2E7] px-4 py-2.5 text-xs font-medium text-[#336021]">
            {notice}
          </div>
        )}

        {/* Active Listings */}
        <div className="space-y-2.5 pt-2">
          {lots.map((lot) => (
            <div
              key={lot.id}
              className="flex flex-col gap-3 rounded-2xl border border-[#D8D1BD] bg-[#F4F2EF] p-4 text-xs sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold text-[#172213]">{lot.crop}</span>
                  {lot.status === "sold" && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#EBF2E7] px-2 py-0.5 text-[10px] font-bold text-[#336021]">
                      <CheckCircle2 className="h-3 w-3" />
                      SOLD
                    </span>
                  )}
                  {lot.buyerBid && lot.status !== "sold" && (
                    <span className="num-inr rounded-full bg-[#FDF2E6] border border-[#E68C3A]/45 px-2.5 py-0.5 text-[10px] font-bold text-[#9A4A0B]">
                      FPO Bid: ₹{lot.buyerBid.toLocaleString("en-IN")}/Qtl
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-[#4A5544]">
                  {lot.district} ·{" "}
                  <span className="font-mono text-[#336021]">{lot.sellerUid}</span>{" "}
                  · {lot.createdAt}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                <div className="mr-2">
                  <div className="num-inr font-bold text-[#172213]">
                    ₹{lot.askPrice.toLocaleString("en-IN")}/Qtl
                  </div>
                  <div className="num-inr text-[11px] text-[#4A5544]">
                    {lot.quantityQtl} Qtl · ₹
                    {(lot.quantityQtl * lot.askPrice).toLocaleString("en-IN")}
                  </div>
                </div>

                {lot.status !== "sold" && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleRequestBid(lot.id)}
                      className="tap-target inline-flex items-center gap-1 rounded-xl border border-[#E68C3A]/45 bg-[#FDF2E6] px-3 py-2 text-[11px] font-semibold text-[#9A4A0B] hover:bg-[#E68C3A]/20 transition-colors cursor-pointer"
                    >
                      <Gavel className="h-3.5 w-3.5" />
                      <span>{tr("Request Buyer Bid", "बोली मंगाएं", "ক্রেতার দর নিন")}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMarkAsSold(lot)}
                      className="btn-harvest tap-target inline-flex items-center gap-1 rounded-xl px-3 py-2 text-[11px] font-bold cursor-pointer"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>
                        {tr("Mark as Sold → Ledger", "बिका हुआ दर्ज करें", "বিক্রিত → খাতা")}
                      </span>
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={() => handleDeleteLot(lot.id)}
                  aria-label="Delete Lot"
                  className="tap-target inline-flex items-center justify-center rounded-xl border border-[#D8D1BD] bg-white p-2 text-[#6C7566] hover:border-[#9E2A2B]/40 hover:bg-[#FBECEB] hover:text-[#9E2A2B] transition-colors cursor-pointer"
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
