import React from "react";
import Link from "next/link";
import { FileCheck2, ArrowLeft } from "lucide-react";

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 pb-28">
      <div className="agro-card p-6 sm:p-10 space-y-6">
        <div>
          <div className="kicker-mono">LEGAL · TERMS OF SERVICE</div>
          <h1 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-[#111814]">
            Fair & Transparent{" "}
            <span className="font-editorial">Mandi</span> Terms
          </h1>
          <p className="mt-2 text-xs text-zinc-500 font-mono">
            Effective: December 2026 · West Bengal Agricultural Network
          </p>
        </div>

        <div className="space-y-5 text-sm leading-relaxed text-zinc-700">
          <section className="space-y-1.5">
            <h2 className="text-base font-bold text-[#111814] flex items-center gap-2">
              <FileCheck2 className="h-4 w-4 text-[#047857]" />
              <span>1. Scope of Service</span>
            </h2>
            <p>
              Agro Nova — Seed to Sale provides weather telemetry, Bigha-native NPK
              calculators, preliminary crop symptom guidance, direct FPO listing
              tools, and QR identity passes for farmers, FPOs, and agricultural
              buyers across West Bengal&apos;s 23 districts.
            </p>
          </section>

          <section className="space-y-1.5">
            <h2 className="text-base font-bold text-[#111814]">
              2. Agronomic & ICAR Extension Advisory Disclaimer
            </h2>
            <p>
              All fertilizer dosages, pesticide spray-safety indicators, and Crop
              Doctor remedies are informational decision-support guides aligned with
              standard extension practices. For severe pest outbreaks, soil
              toxicity, or resistant blights, always consult your local{" "}
              <strong>Krishi Vigyan Kendra (KVK)</strong> or Block Agriculture
              Officer before chemical application.
            </p>
          </section>

          <section className="space-y-1.5">
            <h2 className="text-base font-bold text-[#111814]">
              3. Direct FPO Listing Responsibility
            </h2>
            <p>
              Sellers publishing direct harvest lots in the Mandi workspace are
              responsible for accurate crop variety, moisture grade, and quintal
              weight declarations. Agro Nova charges 0% commission and does not act
              as an escrow intermediary.
            </p>
          </section>

          <section className="space-y-1.5">
            <h2 className="text-base font-bold text-[#111814]">
              4. Fair Use of Buyer & Seller QR Identity Passes
            </h2>
            <p>
              Unique IDs (<code>AN-SLR-WB-XXXXXX</code> and{" "}
              <code>AN-BYR-WB-XXXXXX</code>) are issued for transparent mandi
              gate verification. Impersonation, tampering with QR payloads, or
              automated scraping is strictly prohibited.
            </p>
          </section>
        </div>

        <div className="pt-4 border-t border-zinc-200/80 flex flex-wrap gap-3">
          <Link
            href="/"
            className="tap-target inline-flex items-center gap-2 rounded-xl bg-[#047857] px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Agro Nova</span>
          </Link>
          <Link
            href="/privacy"
            className="tap-target inline-flex items-center rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-xs font-semibold text-[#111814] hover:bg-zinc-50"
          >
            Privacy Policy
          </Link>
        </div>
      </div>
    </div>
  );
}
