import React from "react";
import Link from "next/link";
import { ShieldCheck, ArrowLeft, MapPin, QrCode, Store, CloudSun } from "lucide-react";

export default function AdminPage() {
  const hasClerk =
    Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) &&
    Boolean(process.env.CLERK_SECRET_KEY) &&
    !process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY?.includes("your_clerk");
  const hasQrProd = Boolean(process.env.AGRONOVA_QR_SECRET?.trim());
  const hasMandiLive = Boolean(process.env.DATA_GOV_API_KEY?.trim());
  const hasGemini = Boolean(process.env.GEMINI_API_KEY?.trim());

  const checks = [
    {
      label: "Clerk RBAC Proxy (src/proxy.ts)",
      status: hasClerk ? "Active" : "Env Unset",
      detail: hasClerk
        ? "Only authenticated admin / fpo_admin sessions may access /admin."
        : "Set Clerk publishable & secret keys to enforce live RBAC.",
      ok: hasClerk,
      icon: ShieldCheck,
    },
    {
      label: "QR Pass Signing (/api/id/sign)",
      status: hasQrProd ? "HMAC-PROD" : "HMAC-DEV",
      detail: hasQrProd
        ? "Production secret active for tamper-evident mandi gate QR passes."
        : "Using local dev fallback secret. Set AGRONOVA_QR_SECRET for production.",
      ok: hasQrProd,
      icon: QrCode,
    },
    {
      label: "Mandi Feed (/api/mandi/rates)",
      status: hasMandiLive ? "Live Agmarknet" : "WB Benchmark",
      detail: hasMandiLive
        ? "Connected to data.gov.in West Bengal Agmarknet with 30-min cache."
        : "Serving verified West Bengal benchmark rates. Set DATA_GOV_API_KEY for live feed.",
      ok: hasMandiLive,
      icon: Store,
    },
    {
      label: "Vision Crop Doctor (/api/doctor/diagnose)",
      status: hasGemini ? "Vision AI" : "Rule Fallback",
      detail: hasGemini
        ? "Gemini Vision endpoint configured with safe 8s timeout."
        : "Running deterministic RGB Leaf Guard + 7-symptom fallback. Set GEMINI_API_KEY to enable.",
      ok: hasGemini,
      icon: CloudSun,
    },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 pb-28">
      <div className="agro-card p-6 sm:p-8 space-y-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 rounded-md border border-[#336021]/25 bg-[#EBF2E7] px-2.5 py-1 text-[11px] font-medium text-[#336021]">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>FPO &amp; Admin Operational Readiness</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#172213]">
            Agro Nova Governance &amp; System Status
          </h1>
          <p className="text-sm text-[#4A5544] leading-relaxed max-w-2xl">
            Protected by Next.js 16 proxy RBAC (<code className="font-mono text-xs bg-[#ECE8DF] text-[#172213] px-1.5 py-0.5 rounded">src/proxy.ts</code>).
            Below is the live server environment readiness across all 23 West Bengal districts.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {checks.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="rounded-xl border border-[#D8D1BD] bg-[#F4F2EF]/60 p-4 space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#172213]">
                    <Icon className="h-4 w-4 text-[#336021] shrink-0" />
                    <span>{item.label}</span>
                  </div>
                  <span
                    className={`shrink-0 rounded-md border px-2 py-0.5 font-mono text-[11px] font-medium ${
                      item.ok
                        ? "border-[#336021]/30 bg-[#EBF2E7] text-[#336021]"
                        : "border-[#D8D1BD] bg-white text-[#4A5544]"
                    }`}
                  >
                    {item.status}
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-[#4A5544]">
                  {item.detail}
                </p>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#D8D1BD] pt-4">
          <div className="inline-flex items-center gap-1.5 text-xs text-[#4A5544]">
            <MapPin className="h-3.5 w-3.5 text-[#336021]" />
            <span>23 West Bengal Districts · Offline PWA (`agronova-v1`)</span>
          </div>
          <Link
            href="/workspace"
            className="btn-primary tap-target inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Return to Farmer Workspace</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
