"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ShieldCheck,
  MapPin,
  Phone,
  Calendar,
  AlertTriangle,
  ArrowLeft,
  QrCode,
} from "lucide-react";
import { decodeUserPayload } from "@/lib/userIdentity";
import { useIdentity } from "@/context/IdentityContext";
import { useLanguage } from "@/context/LanguageContext";
import { AgroNovaLogo } from "@/components/AgroNovaLogo";

function VerifiedIdContent() {
  const searchParams = useSearchParams();
  const { identity: localIdentity, setIsIdModalOpen } = useIdentity();
  const { t } = useLanguage();

  const rawData = searchParams.get("data");
  const decoded = rawData ? decodeUserPayload(rawData) : null;

  // If ?data= is provided but invalid, show graceful error state
  if (rawData && !decoded) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16">
        <div className="agro-card p-8 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <h1 className="text-lg font-bold text-[#111814]">
            {t("Invalid or Unverified User QR", "অবৈধ বা যাচাইবিহীন QR পাস")}
          </h1>
          <p className="text-xs text-zinc-600 leading-relaxed">
            {t(
              "This verification link could not be decoded. Ask the buyer or seller to show a fresh Agro Nova QR code.",
              "এই যাচাইকরণ লিংকটি পড়া যায়নি। ক্রেতা বা বিক্রেতাকে নতুন Agro Nova QR কোড দেখাতে বলুন।"
            )}
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <Link
              href="/"
              className="tap-target inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-xs font-semibold text-[#111814] hover:bg-zinc-50"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{t("Back Home", "হোমে ফিরুন")}</span>
            </Link>
            <button
              type="button"
              onClick={() => setIsIdModalOpen(true)}
              className="tap-target inline-flex items-center gap-1.5 rounded-xl bg-[#047857] px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
            >
              <QrCode className="h-3.5 w-3.5" />
              <span>{t("My Digital ID", "আমার ডিজিটাল আইডি")}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const user = decoded || localIdentity;
  const isSeller = user.role === "seller";

  return (
    <div className="mx-auto max-w-xl px-4 py-12 pb-24">
      <div className="agro-card overflow-hidden">
        {/* Top Verified Banner */}
        <div
          className={`px-6 py-5 text-white ${
            isSeller ? "bg-[#047857]" : "bg-[#0369A1]"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider">
              <AgroNovaLogo size={20} className="rounded-md border-0" />
              <ShieldCheck className="h-3.5 w-3.5" />
              {decoded
                ? t("QR Verified Trade Pass", "QR যাচাইকৃত ট্রেড পাস", "QR सत्यापित ट्रेड पास")
                : t("Active Local Identity", "সক্রিয় স্থানীয় পরিচয়", "सक्रिय स्थानीय पहचान")}
            </span>
            <span className="font-mono text-xs font-semibold opacity-90">
              {isSeller ? "SELLER" : "BUYER"}
            </span>
          </div>
          <h1 className="mt-4 text-2xl font-bold tracking-tight">{user.name}</h1>
          <p className="mt-1 font-mono text-sm text-white/90 tabular-nums">
            {user.uid}
          </p>
        </div>

        {/* Details */}
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-zinc-200/80 bg-[#F7F9F8] p-3.5">
              <div className="flex items-center gap-1.5 text-[11px] text-zinc-500">
                <MapPin className="h-3.5 w-3.5 text-emerald-700" />
                <span>{t("District", "জেলা")}</span>
              </div>
              <div className="mt-1 text-sm font-bold text-[#111814]">
                {user.district}, West Bengal
              </div>
            </div>
            <div className="rounded-xl border border-zinc-200/80 bg-[#F7F9F8] p-3.5">
              <div className="flex items-center gap-1.5 text-[11px] text-zinc-500">
                <Phone className="h-3.5 w-3.5 text-emerald-700" />
                <span>{t("Registered Phone", "নিবন্ধিত ফোন")}</span>
              </div>
              <div className="mt-1 font-mono text-sm font-bold text-[#111814] tabular-nums">
                {user.phoneMasked}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-zinc-200/80 bg-white px-4 py-3 text-xs">
            <span className="flex items-center gap-1.5 text-zinc-500">
              <Calendar className="h-3.5 w-3.5" />
              <span>{t("Member Since", "সদস্য হয়েছেন")}</span>
            </span>
            <span className="font-mono font-semibold text-[#111814] tabular-nums">
              {user.joinedAt}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <Link
              href="/workspace"
              className="tap-target inline-flex items-center gap-1.5 rounded-xl bg-[#111814] px-4 py-2.5 text-xs font-semibold text-white hover:bg-zinc-800"
            >
              <span>{t("Open Workspace", "ওয়ার্কস্পেস খুলুন")}</span>
            </Link>
            <button
              type="button"
              onClick={() => setIsIdModalOpen(true)}
              className="tap-target inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-xs font-semibold text-[#111814] hover:bg-zinc-50 cursor-pointer"
            >
              <QrCode className="h-3.5 w-3.5 text-[#047857]" />
              <span>{t("Show / Scan QR", "QR দেখুন / স্ক্যান করুন")}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function VerifiedIdPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-xl px-4 py-12">
          <div className="h-72 animate-pulse rounded-3xl border border-zinc-200 bg-white" />
        </div>
      }
    >
      <VerifiedIdContent />
    </Suspense>
  );
}
