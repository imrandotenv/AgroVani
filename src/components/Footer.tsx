"use client";

import React from "react";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { useIdentity } from "@/context/IdentityContext";
import { MapPin, Mic, ShieldCheck, ExternalLink, RotateCcw } from "lucide-react";
import { AgroNovaLogo } from "@/components/AgroNovaLogo";

export function Footer() {
  const { tr } = useLanguage();
  const { triggerReplayIntro } = useIdentity();

  return (
    <footer className="border-t border-zinc-200/80 bg-white pb-24 md:pb-10 safe-bottom">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Column 1: Brand & Mission */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <AgroNovaLogo size={34} />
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
              {tr(
                "Precision weather, Bigha-native planning, live crop diagnostics, and zero-commission mandi trade for rural West Bengal.",
                "ग्रामीण किसानों के लिए सटीक मौसम, बीघा-आधारित योजना, लाइव फसल डॉक्टर और शून्य कमीशन मंडी व्यापार।",
                "গ্রামীণ পশ্চিমবঙ্গের কৃষকদের জন্য নিখুঁত আবহাওয়া, বিঘা-ভিত্তিক পরিকল্পনা, ফসল ডাক্তার এবং সরাসরি মান্ডি বাণিজ্য।"
              )}
            </p>
          </div>

          {/* Column 2: Farmer Tools */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#111814]">
              {tr("Farmer Tools", "किसान टूल्स", "কৃষক টুলস")}
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-zinc-600">
              <li>
                <Link
                  href="/workspace?tab=overview"
                  className="hover:text-[#047857] transition-colors"
                >
                  {tr("Weather & Rain Radar", "मौसम और बारिश रडार", "আবহাওয়া ও বৃষ্টি রাডার")}
                </Link>
              </li>
              <li>
                <Link
                  href="/workspace?tab=npk"
                  className="hover:text-[#047857] transition-colors"
                >
                  {tr("Bigha Seed & NPK Planner", "बीघा बीज और खाद कैलकुलेटर", "বিঘা বীজ ও সার ক্যালকুলেটর")}
                </Link>
              </li>
              <li>
                <Link
                  href="/workspace?tab=doctor"
                  className="hover:text-[#047857] transition-colors"
                >
                  {tr("Live Camera Crop Doctor", "लाइव कैमरा फसल डॉक्टर", "লাইভ ক্যামেরা ফসল ডাক্তার")}
                </Link>
              </li>
              <li>
                <Link
                  href="/workspace?tab=ledger"
                  className="hover:text-[#047857] transition-colors"
                >
                  {tr("Mandi Rates & Profit Tracker", "मंडी भाव और मुनाफा खाता", "মান্ডি দর ও লাভের খাতা")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Identity & Trust */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#111814]">
              {tr("Identity & Trust", "पहचान और विश्वास", "পরিচয় ও বিশ্বাস")}
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-zinc-600">
              <li>
                <Link
                  href="/id"
                  className="hover:text-[#047857] transition-colors inline-flex items-center gap-1"
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" />
                  <span>{tr("Buyer / Seller QR Verify", "खरीदार / विक्रेता QR जांच", "ক্রেতা/বিক্রেতা QR যাচাই")}</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/workspace?tab=mandi"
                  className="hover:text-[#047857] transition-colors"
                >
                  {tr("Direct FPO Network (0% Fee)", "सीधा FPO नेटवर्क (0% शुल्क)", "সরাসরি FPO নেটওয়ার্ক (০% ফি)")}
                </Link>
              </li>
              <li>
                <Link
                  href="/admin"
                  className="hover:text-[#047857] transition-colors"
                >
                  {tr("Admin & FPO Portal", "एडमिन और FPO पोर्टल", "অ্যাডমিন ও FPO পোর্টাল")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Support & Region */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#111814]">
              {tr("Support & Region", "सहायता और क्षेत्र", "সহায়তা ও অঞ্চল")}
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-zinc-600">
              <li className="flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-emerald-700 shrink-0" />
                <span>{tr("West Bengal · 23 Districts", "पश्चिम बंगाल · 23 जिले", "পশ্চিমবঙ্গ · ২৩ জেলা")}</span>
              </li>
              <li className="flex items-center gap-1.5">
                <Mic className="h-3.5 w-3.5 text-sky-700 shrink-0" />
                <span>{tr("EN / हिन्दी / বাংলা Voice", "EN / हिन्दी / বাংলা आवाज़", "EN / हिन्दी / বাংলা ভয়েস")}</span>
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
                  <span>{tr("Replay Intro", "इंट्रो फिर से देखें", "ইন্ট্রো দেখুন")}</span>
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-zinc-200/70 pt-6 text-xs text-zinc-500 sm:flex-row">
          <p>
            © 2026 Agro Nova · Seed to Sale.{" "}
            {tr("Built for Rural India.", "ग्रामीण किसानों के लिए निर्मित।", "গ্রামীণ পশ্চিমবঙ্গের জন্য নির্মিত।")}
          </p>
          <div className="flex items-center gap-4">
            <Link href="/workspace" className="hover:text-zinc-800">
              {tr("Workspace", "वर्कस्पेস", "ওয়ার্কস্পেস")}
            </Link>
            <Link href="/id" className="hover:text-zinc-800">
              {tr("Verify Pass", "पास जांचें", "পাস যাচাই")}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
