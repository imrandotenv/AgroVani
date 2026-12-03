"use client";

import React from "react";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { ShieldCheck, ExternalLink } from "lucide-react";
import { AgroNovaLogo } from "@/components/AgroNovaLogo";

export function Footer() {
  const { tr } = useLanguage();

  const openCookieSettings = () => {
    window.dispatchEvent(new CustomEvent("agronova:open-cookie-settings"));
  };

  return (
    <footer className="relative border-t border-zinc-200 bg-white pb-28 sm:pb-20 safe-bottom">
      {/* Subtle Emerald Accent Hairline */}
      <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-[#047857]/40 to-transparent" />

      <div className="mx-auto max-w-7xl px-4 pt-12 pb-6 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Column 1: Brand & Open Source */}
          <div className="space-y-3.5">
            <div className="flex items-center gap-2.5">
              <AgroNovaLogo size={36} />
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
            <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold text-[#047857]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#047857]" />
              <span>23 WB Districts · Open-Meteo + Windy</span>
            </div>
            <div>
              <a
                href="https://github.com/imrandotenv/AgroVani"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-zinc-300 bg-[#F7F9F8] px-3.5 py-1.5 text-xs font-semibold text-[#111814] hover:border-emerald-300 hover:bg-emerald-50/50 transition-colors"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="h-3.5 w-3.5"
                  aria-hidden="true"
                >
                  <path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
                  />
                </svg>
                <span>GitHub Repository</span>
                <ExternalLink className="h-3 w-3 text-zinc-400" />
              </a>
            </div>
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
                  {tr("Live Weather & Radar", "मौसम और बारिश रडार", "আবহাওয়া ও বৃষ্টি রাডার")}
                </Link>
              </li>
              <li>
                <Link
                  href="/workspace?tab=npk"
                  className="hover:text-[#047857] transition-colors"
                >
                  {tr("Seed & NPK Planner", "बीघा बीज और खाद कैलकुलेटर", "বিঘা বীজ ও সার ক্যালকুলেটর")}
                </Link>
              </li>
              <li>
                <Link
                  href="/workspace?tab=doctor"
                  className="hover:text-[#047857] transition-colors"
                >
                  {tr("Crop Doctor & Camera", "लाइव कैमरा फसल डॉक्टर", "লাইভ ক্যামেরা ফসল ডাক্তার")}
                </Link>
              </li>
              <li>
                <Link
                  href="/workspace?tab=mandi"
                  className="hover:text-[#047857] transition-colors"
                >
                  {tr("Direct Mandi", "सीधी मंडी", "সরাসরি মান্ডি")}
                </Link>
              </li>
              <li>
                <Link
                  href="/workspace?tab=ledger"
                  className="hover:text-[#047857] transition-colors"
                >
                  {tr("Profit & Spend", "मुनाफा और खर्च खाता", "লাভ ও খরচের খাতা")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Trust & Platform */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#111814]">
              {tr("Trust & Platform", "भरोसा और मंच", "বিশ্বাস ও প্ল্যাটফর্ম")}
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
                  href="/#field-matrix"
                  className="hover:text-[#047857] transition-colors"
                >
                  {tr("Field Matrix", "फील्ड मैट्रिक्स", "ফিল্ড ম্যাট্রিক্স")}
                </Link>
              </li>
              <li>
                <Link
                  href="/#rural-impact"
                  className="hover:text-[#047857] transition-colors"
                >
                  {tr("Rural Impact", "ग्रामीण प्रभाव", "গ্রামীণ প্রভাব")}
                </Link>
              </li>
              <li>
                <Link
                  href="/admin"
                  className="hover:text-[#047857] transition-colors"
                >
                  {tr("Admin Portal", "एडमिन पोर्टल", "অ্যাডমিন পোর্টাল")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Legal & Compliance */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#111814]">
              {tr("Legal & Compliance", "कानूनी और नियम", "আইনি ও নীতি")}
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-zinc-600">
              <li>
                <Link
                  href="/privacy"
                  className="hover:text-[#047857] transition-colors"
                >
                  {tr("Privacy Policy", "गोपनीयता नीति", "গোপনীয়তা নীতি")}
                </Link>
              </li>
              <li>
                <Link
                  href="/terms"
                  className="hover:text-[#047857] transition-colors"
                >
                  {tr("Terms of Service", "सेवा की शर्तें", "পরিষেবার শর্তাবলী")}
                </Link>
              </li>
              <li>
                <Link
                  href="/cookies"
                  className="hover:text-[#047857] transition-colors"
                >
                  {tr("Cookie Policy", "कुकी नीति", "কুকি নীতি")}
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={openCookieSettings}
                  className="hover:text-[#047857] transition-colors cursor-pointer"
                >
                  {tr("Cookie Settings", "कुकी सेटिंग्स", "কুকি সেটিংস")}
                </button>
              </li>
              <li>
                <a
                  href="https://github.com/imrandotenv/AgroVani"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-[#047857] transition-colors"
                >
                  <span>GitHub Source</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-zinc-200/70 pt-6 text-xs text-zinc-500 sm:flex-row">
          <p>
            © 2026 Agro Nova ·{" "}
            {tr("Built for Rural West Bengal", "ग्रामीण पश्चिम बंगाल के लिए निर्मित", "গ্রামীণ পশ্চিমবঙ্গের জন্য নির্মিত")}
          </p>
          <div className="flex items-center gap-4">
            <Link href="/privacy" className="hover:text-zinc-800">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-zinc-800">
              Terms
            </Link>
            <Link href="/cookies" className="hover:text-zinc-800">
              Cookies
            </Link>
            <a
              href="https://github.com/imrandotenv/AgroVani"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-zinc-800"
            >
              GitHub
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
