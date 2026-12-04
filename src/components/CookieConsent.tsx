"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Cookie, X, SlidersHorizontal, ShieldCheck } from "lucide-react";
import { emitToast } from "@/components/ToastProvider";

interface ConsentState {
  essential: true;
  optionalMapsAnalytics: boolean;
  updatedAt: string;
}

const CONSENT_KEY = "agronova_cookie_consent_v1";

export function CookieConsent() {
  const [showBanner, setShowBanner] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [optionalEnabled, setOptionalEnabled] = useState(true);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      try {
        const raw = window.localStorage.getItem(CONSENT_KEY);
        if (!raw) {
          setShowBanner(true);
        } else {
          const parsed = JSON.parse(raw) as ConsentState;
          setOptionalEnabled(Boolean(parsed.optionalMapsAnalytics));
        }
      } catch {
        setShowBanner(true);
      }
    });

    const onOpenSettings = () => {
      setShowModal(true);
    };

    window.addEventListener("agronova:open-cookie-settings", onOpenSettings);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener(
        "agronova:open-cookie-settings",
        onOpenSettings
      );
    };
  }, []);

  const saveConsent = (optionalMapsAnalytics: boolean) => {
    const payload: ConsentState = {
      essential: true,
      optionalMapsAnalytics,
      updatedAt: new Date().toISOString(),
    };
    try {
      window.localStorage.setItem(CONSENT_KEY, JSON.stringify(payload));
    } catch {
      // ignore
    }
    setOptionalEnabled(optionalMapsAnalytics);
    setShowBanner(false);
    setShowModal(false);
    emitToast("Cookie preferences saved", "success");
  };

  return (
    <>
      {/* Non-Intrusive Bottom-Left Cookie Banner (Never collides with bottom-right DualAiDock) */}
      {showBanner && !showModal && (
        <div
          role="region"
          aria-label="Cookie Consent"
          className="fixed bottom-20 left-3 right-20 z-40 sm:bottom-4 sm:left-4 sm:right-auto sm:max-w-md rounded-2xl border border-zinc-200/90 bg-white/95 p-3.5 sm:p-4 shadow-xl backdrop-blur-md"
        >
          <div className="flex items-start gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-[#047857]">
              <Cookie className="h-4 w-4" />
            </span>
            <div className="space-y-2.5 flex-1">
              <p className="text-xs leading-relaxed text-zinc-700">
                Agro Nova uses essential local storage for your offline ledger,
                language, and QR pass, plus optional Windy radar embeds.{" "}
                <Link href="/cookies" className="font-semibold text-[#047857] underline">
                  Cookie Policy
                </Link>
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => saveConsent(true)}
                  className="rounded-xl bg-[#047857] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-emerald-800 cursor-pointer"
                >
                  Accept All
                </button>
                <button
                  type="button"
                  onClick={() => saveConsent(false)}
                  className="rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-[11px] font-semibold text-zinc-800 hover:bg-zinc-50 cursor-pointer"
                >
                  Essential Only
                </button>
                <button
                  type="button"
                  onClick={() => setShowModal(true)}
                  className="inline-flex items-center gap-1 rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-[11px] font-semibold text-zinc-700 hover:bg-zinc-50 cursor-pointer"
                >
                  <SlidersHorizontal className="h-3 w-3" />
                  <span>Preferences</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowModal(true)}
                  className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-semibold text-zinc-600 hover:text-[#111814] cursor-pointer"
                >
                  <SlidersHorizontal className="h-3 w-3" />
                  <span>Preferences</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Cookie Preferences Modal */}
      {showModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Cookie Preferences"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-xs p-4"
        >
          <div className="w-full max-w-md rounded-3xl border border-zinc-200 bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-[#047857]" />
                <h2 className="text-sm font-bold text-[#111814]">
                  Cookie & Storage Preferences
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                aria-label="Close preferences"
                className="rounded-full p-1.5 text-zinc-500 hover:bg-zinc-100 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50/60 p-3.5">
                <div className="pr-3">
                  <div className="font-bold text-[#111814]">
                    Essential Offline Storage
                  </div>
                  <p className="text-[11px] text-zinc-600 mt-0.5">
                    Required for auth session, language, profit ledger, and QR pass.
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-[#047857] px-2.5 py-1 text-[10px] font-bold text-white">
                  Always On
                </span>
              </div>

              <label className="flex items-center justify-between rounded-2xl border border-zinc-200 bg-[#F7F9F8] p-3.5 cursor-pointer">
                <div className="pr-3">
                  <div className="font-bold text-[#111814]">
                    Optional Maps & Radar Embeds
                  </div>
                  <p className="text-[11px] text-zinc-600 mt-0.5">
                    Enables live Windy satellite rain radar embeds & telemetry.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={optionalEnabled}
                  onChange={(e) => setOptionalEnabled(e.target.checked)}
                  className="h-4 w-4 accent-[#047857] cursor-pointer"
                />
              </label>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => saveConsent(false)}
                className="tap-target rounded-xl border border-zinc-200 bg-white px-4 py-2 text-xs font-semibold text-zinc-800 hover:bg-zinc-50 cursor-pointer"
              >
                Essential Only
              </button>
              <button
                type="button"
                onClick={() => saveConsent(optionalEnabled)}
                className="tap-target rounded-xl bg-[#047857] px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
              >
                Save Preferences
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
