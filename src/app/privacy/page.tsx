import React from "react";
import Link from "next/link";
import { ShieldCheck, ArrowLeft } from "lucide-react";

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 pb-28">
      <div className="agro-card p-6 sm:p-10 space-y-6">
        <div>
          <div className="kicker-mono">LEGAL · PRIVACY POLICY</div>
          <h1 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-[#111814]">
            Your Farm Data{" "}
            <span className="font-editorial">Stays Yours</span>
          </h1>
          <p className="mt-2 text-xs text-zinc-500 font-mono">
            Effective: December 2026 · Agro Nova — Seed to Sale
          </p>
        </div>

        <div className="space-y-5 text-sm leading-relaxed text-zinc-700">
          <section className="space-y-1.5">
            <h2 className="text-base font-bold text-[#111814] flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#047857]" />
              <span>1. On-Device Camera Processing</span>
            </h2>
            <p>
              Crop leaf frames captured via <strong>Open Live Camera</strong> or{" "}
              <strong>Upload Leaf Photo</strong> are analyzed locally inside your
              browser using an offscreen HTML5 Canvas pigment guard. Images are
              never uploaded to external servers without your explicit action.
            </p>
          </section>

          <section className="space-y-1.5">
            <h2 className="text-base font-bold text-[#111814]">
              2. GPS & Location Telemetry
            </h2>
            <p>
              When you tap <strong>Locate My Farm</strong>, your device latitude and
              longitude are used solely to fetch live Open-Meteo weather forecasts
              and align the Windy rain radar to your field. Coordinates are never
              sold or shared with third-party advertisers.
            </p>
          </section>

          <section className="space-y-1.5">
            <h2 className="text-base font-bold text-[#111814]">
              3. Local Storage Ownership
            </h2>
            <p>
              Your Profit & Spend Ledger (<code>agronova_ledger_v1</code>), Direct
              FPO sale lots (<code>agronova_fpo_lots_v1</code>), Crop Doctor
              diagnostic history, and Digital ID profile (<code>agronova_user</code>)
              live directly in your browser&apos;s <code>localStorage</code> so they
              remain accessible offline.
            </p>
          </section>

          <section className="space-y-1.5">
            <h2 className="text-base font-bold text-[#111814]">
              4. Authentication (MSG91 +91 OTP & Clerk Google Auth)
            </h2>
            <p>
              When configured in production, +91 mobile verification is processed via
              MSG91 OTP widgets and unified identity tokens are managed via Clerk.
              Only your masked phone number, display name, district, and Buyer/Seller
              role are encoded into your scannable QR pass.
            </p>
          </section>

          <section className="space-y-1.5">
            <h2 className="text-base font-bold text-[#111814]">
              5. Data Deletion
            </h2>
            <p>
              You may delete individual ledger entries, FPO lots, or sign out at any
              time. Clearing your browser site data permanently erases all locally
              stored records.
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
            href="/cookies"
            className="tap-target inline-flex items-center rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-xs font-semibold text-[#111814] hover:bg-zinc-50"
          >
            Cookie & Storage Policy
          </Link>
        </div>
      </div>
    </div>
  );
}
