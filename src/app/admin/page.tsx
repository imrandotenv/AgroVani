import React from "react";
import Link from "next/link";
import { ShieldCheck, ArrowLeft } from "lucide-react";

export default function AdminPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 pb-24">
      <div className="agro-card p-8 space-y-4">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#336021]/20 bg-[#EBF2E7] px-3 py-1 text-xs font-semibold text-[#336021]">
          <ShieldCheck className="h-4 w-4" />
          <span>FPO & Admin Oversight Portal</span>
        </div>
        <h1 className="text-2xl font-bold text-[#172213]">
          Agro Nova Governance & Mandi Verification
        </h1>
        <p className="text-sm text-[#4A5544] leading-relaxed max-w-2xl">
          Protected by Clerk 2-Role RBAC middleware (<code className="font-mono text-xs bg-[#ECE8DF] text-[#172213] px-1.5 py-0.5 rounded">src/middleware.ts</code>).
          When Clerk environment keys are configured, only authenticated FPO admins can access this route.
        </p>
        <div className="pt-2">
          <Link
            href="/workspace"
            className="btn-primary tap-target inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Return to Farmer Workspace</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
