"use client";

import React from "react";
import Link from "next/link";
import { Cookie, ArrowLeft, SlidersHorizontal } from "lucide-react";

export default function CookiesPage() {
  const openSettings = () => {
    window.dispatchEvent(new CustomEvent("agronova:open-cookie-settings"));
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 pb-28">
      <div className="agro-card p-6 sm:p-10 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="kicker-mono">LEGAL · COOKIE & STORAGE POLICY</div>
            <h1 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-[#172213]">
              Cookies &{" "}
              <span className="font-editorial">Offline</span> Storage
            </h1>
          </div>
          <button
            type="button"
            onClick={openSettings}
            className="btn-primary tap-target inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold cursor-pointer"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Open Cookie Settings</span>
          </button>
        </div>

        <p className="text-sm leading-relaxed text-[#4A5544]">
          Agro Nova minimizes tracking cookies and relies primarily on browser{" "}
          <code className="font-mono text-xs bg-[#ECE8DF] text-[#172213] px-1.5 py-0.5 rounded">localStorage</code> so rural farmers retain fast offline access to
          their ledger, language, and digital QR pass.
        </p>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] text-left text-xs">
            <thead>
              <tr className="border-b border-[#D8D1BD] text-[#6C7566]">
                <th className="pb-2.5 font-semibold">Category</th>
                <th className="pb-2.5 font-semibold">Storage Key / Provider</th>
                <th className="pb-2.5 font-semibold">Purpose</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D8D1BD]/60 text-[#4A5544]">
              <tr>
                <td className="py-3 font-semibold text-[#336021]">Essential</td>
                <td className="py-3 font-mono text-[#172213]">agronova_user</td>
                <td className="py-3">Active Seller/Buyer identity & QR pass state</td>
              </tr>
              <tr>
                <td className="py-3 font-semibold text-[#336021]">Essential</td>
                <td className="py-3 font-mono text-[#172213]">agronova_lang</td>
                <td className="py-3">Saves EN / हिन्दी / বাংলা language preference</td>
              </tr>
              <tr>
                <td className="py-3 font-semibold text-[#336021]">Essential</td>
                <td className="py-3 font-mono text-[#172213]">agronova_ledger_v1</td>
                <td className="py-3">Offline Profit & Spend Tracker entries</td>
              </tr>
              <tr>
                <td className="py-3 font-semibold text-[#336021]">Essential</td>
                <td className="py-3 font-mono text-[#172213]">agronova_cookie_consent_v1</td>
                <td className="py-3">Remembers your consent preferences</td>
              </tr>
              <tr>
                <td className="py-3 font-semibold text-[#1E5668]">Optional</td>
                <td className="py-3 font-mono text-[#172213]">embed.windy.com</td>
                <td className="py-3">Interactive satellite rain radar embeds</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="pt-4 border-t border-[#D8D1BD] flex flex-wrap gap-3">
          <Link
            href="/"
            className="btn-secondary tap-target inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Agro Nova</span>
          </Link>
          <button
            type="button"
            onClick={openSettings}
            className="tap-target inline-flex items-center gap-2 rounded-xl border border-[#336021]/25 bg-[#EBF2E7] px-4 py-2.5 text-xs font-semibold text-[#336021] hover:bg-[#336021] hover:text-white transition-colors cursor-pointer"
          >
            <Cookie className="h-3.5 w-3.5" />
            <span>Manage Preferences</span>
          </button>
        </div>
      </div>
    </div>
  );
}
