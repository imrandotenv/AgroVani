"use client";

import React from "react";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { ExternalLink } from "lucide-react";
import { AgroNovaLogo } from "@/components/AgroNovaLogo";

export function Footer() {
  const { tr } = useLanguage();

  const openCookieSettings = () => {
    window.dispatchEvent(new CustomEvent("agronova:open-cookie-settings"));
  };

  return (
    <footer className="relative border-t border-[#D8D1BD] bg-[#FAF9F6] pb-24 md:pb-24">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
          {/* Col 1: Brand */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <AgroNovaLogo size={34} />
              <div>
                <div className="text-sm font-bold text-[#172213]">Agro Nova</div>
                <div className="text-[10px] font-medium uppercase tracking-wider text-[#336021]">
                  Seed to Sale
                </div>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-[#4A5544] max-w-xs">
              {tr(
                "Weather-smart planning, live crop doctor, and direct zero-commission mandi trade for West Bengal.",
                "पश्चिम बंगाल के किसानों के लिए मौसम-स्मार्ट योजना, फसल डॉक्टर और शून्य कमीशन मंडी व्यापार।",
                "পশ্চিমবঙ্গের কৃষকদের জন্য আবহাওয়া-স্মার্ট পরিকল্পনা, ফসল ডাক্তার ও সরাসরি মান্ডি বাণিজ্য।"
              )}
            </p>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#336021]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#336021]" />
              <span>23 WB Districts Live</span>
            </div>
          </div>

          {/* Col 2: Platform */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#172213]">
              {tr("Platform", "मंच", "প্ল্যাটফর্ম")}
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-[#4A5544]">
              <li>
                <Link href="/workspace" className="hover:text-[#336021] transition-colors">
                  {tr("Workspace", "वर्कस्पेस", "ওয়ার্কস্পেস")}
                </Link>
              </li>
              <li>
                <Link href="/#field-matrix" className="hover:text-[#336021] transition-colors">
                  {tr("Field Matrix", "फील्ड मैट्रिक्स", "ফিল্ড ম্যাট্রিক্স")}
                </Link>
              </li>
              <li>
                <Link href="/id" className="hover:text-[#336021] transition-colors">
                  {tr("Verify ID", "ID जांचें", "আইডি যাচাই")}
                </Link>
              </li>
              <li>
                <Link href="/workspace?tab=doctor" className="hover:text-[#336021] transition-colors">
                  {tr("Crop Doctor", "फसल डॉक्टर", "ফসল ডাক্তার")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Legal */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#172213]">
              {tr("Legal", "कानूनी", "আইনি")}
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-[#4A5544]">
              <li>
                <Link href="/privacy" className="hover:text-[#336021] transition-colors">
                  {tr("Privacy Policy", "गोपनीयता नीति", "গোপনীয়তা নীতি")}
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-[#336021] transition-colors">
                  {tr("Terms of Service", "सेवा की शर्तें", "পরিষেবার শর্তাবলী")}
                </Link>
              </li>
              <li>
                <Link href="/cookies" className="hover:text-[#336021] transition-colors">
                  {tr("Cookie Policy", "कुकी नीति", "কুকি নীতি")}
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={openCookieSettings}
                  className="hover:text-[#336021] transition-colors cursor-pointer"
                >
                  {tr("Cookie Settings", "कुकी सेटिंग्स", "কুকি সেটিংস")}
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-[#D8D1BD] pt-5 text-xs text-[#6C7566] sm:flex-row">
          <p>
            © 2026 Agro Nova ·{" "}
            {tr("Built for Rural West Bengal", "ग्रामीण पश्चिम बंगाल के लिए निर्मित", "গ্রামীণ পশ্চিমবঙ্গের জন্য নির্মিত")}
          </p>
          <a
            href="https://github.com/imrandotenv/AgroVani"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-medium text-[#4A5544] hover:text-[#336021] transition-colors"
          >
            <span>GitHub</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>
    </footer>
  );
}
