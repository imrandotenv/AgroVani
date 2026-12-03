"use client";

import React from "react";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { useIdentity } from "@/context/IdentityContext";
import { MapPin, Mic, ShieldCheck, ExternalLink, RotateCcw } from "lucide-react";

export function Footer() {
  const { t } = useLanguage();
  const { triggerReplayIntro } = useIdentity();

  return (
    <footer className="border-t border-zinc-200/80 bg-white pb-24 md:pb-10 safe-bottom">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Column 1: Brand & Mission */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#047857] text-white">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="h-4 w-4"
                  aria-hidden="true"
                >
                  <path
                    d="M12 3C7.5 3 4 6.8 4 11.5C4 16.2 7.5 20 12 20C16.5 20 20 16.2 20 11.5"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <path
                    d="M12 20V9M12 14L16.5 9.5M12 12L8.5 8.5"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <div>
                <div className="text-sm font-bold text-[#111814]">
                  Agro Nova
                </div>
                <div className="text-[10px] font-medium uppercase tracking-wider text-emerald-700">
                  Seed to Sale
                </div>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-zinc-600 max-w-xs">
              {t(
                "Precision weather, Bigha-native planning, live crop diagnostics, and zero-commission mandi trade for rural West Bengal.",
                "গ্রামীণ পশ্চিমবঙ্গের কৃষকদের জন্য নিখুঁত আবহাওয়া, বিঘা-ভিত্তিক পরিকল্পনা, ফসল ডাক্তার এবং সরাসরি মান্ডি বাণিজ্য।"
              )}
            </p>
          </div>

          {/* Column 2: Farmer Tools */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#111814]">
              {t("Farmer Tools", "কৃষক টুলস")}
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-zinc-600">
              <li>
                <Link
                  href="/workspace?tab=overview"
                  className="hover:text-[#047857] transition-colors"
                >
                  {t("Weather & Rain Radar", "আবহাওয়া ও বৃষ্টি রাডার")}
                </Link>
              </li>
              <li>
                <Link
                  href="/workspace?tab=npk"
                  className="hover:text-[#047857] transition-colors"
                >
                  {t("Bigha Seed & NPK Planner", "বিঘা বীজ ও সার ক্যালকুলেটর")}
                </Link>
              </li>
              <li>
                <Link
                  href="/workspace?tab=doctor"
                  className="hover:text-[#047857] transition-colors"
                >
                  {t("Live Camera Crop Doctor", "লাইভ ক্যামেরা ফসল ডাক্তার")}
                </Link>
              </li>
              <li>
                <Link
                  href="/workspace?tab=mandi"
                  className="hover:text-[#047857] transition-colors"
                >
                  {t("Mandi Rates & Profit Ledger", "মান্ডি দর ও লাভের খাতা")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Identity & Trust */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#111814]">
              {t("Identity & Trust", "পরিচয় ও বিশ্বাস")}
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-zinc-600">
              <li>
                <Link
                  href="/id"
                  className="hover:text-[#047857] transition-colors inline-flex items-center gap-1"
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" />
                  <span>{t("Buyer / Seller QR Verify", "ক্রেতা/বিক্রেতা QR যাচাই")}</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/workspace?tab=mandi"
                  className="hover:text-[#047857] transition-colors"
                >
                  {t("Direct FPO Network (0% Fee)", "সরাসরি FPO নেটওয়ার্ক (০% ফি)")}
                </Link>
              </li>
              <li>
                <Link
                  href="/admin"
                  className="hover:text-[#047857] transition-colors"
                >
                  {t("Admin & FPO Portal", "অ্যাডমিন ও FPO পোর্টাল")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Support & Region */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#111814]">
              {t("Support & Region", "সহায়তা ও অঞ্চল")}
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-zinc-600">
              <li className="flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-emerald-700 shrink-0" />
                <span>{t("West Bengal · 23 Districts", "পশ্চিমবঙ্গ · ২৩ জেলা")}</span>
              </li>
              <li className="flex items-center gap-1.5">
                <Mic className="h-3.5 w-3.5 text-sky-700 shrink-0" />
                <span>{t("EN / বাংলা Voice Support", "ইংরেজি ও বাংলা ভয়েস সহায়তা")}</span>
              </li>
              <li>
                <a
                  href="https://github.com/imrandotenv/AgroVani"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 hover:text-[#047857] transition-colors"
                >
                  <span>GitHub Repository</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={triggerReplayIntro}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 hover:underline cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>{t("Replay Intro", "ইন্ট্রো দেখুন")}</span>
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-zinc-200/70 pt-6 text-xs text-zinc-500 sm:flex-row">
          <p>
            © 2026 Agro Nova · Seed to Sale.{" "}
            {t("Built for Rural West Bengal.", "গ্রামীণ পশ্চিমবঙ্গের জন্য নির্মিত।")}
          </p>
          <div className="flex items-center gap-4">
            <Link href="/workspace" className="hover:text-zinc-800">
              {t("Workspace", "ওয়ার্কস্পেস")}
            </Link>
            <Link href="/id" className="hover:text-zinc-800">
              {t("Verify Pass", "পাস যাচাই")}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
