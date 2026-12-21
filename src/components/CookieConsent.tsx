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
      {/* Compact Non-Intrusive Bottom Cookie Bar (Sits above MobileBottomDock, clears right-side DualAiDock FAB) */}
      {showBanner && !showModal && (
        <div
          role="region"
          aria-label="Cookie Consent"
          className="fixed bottom-20 left-3 right-3 z-40 md:bottom-4 md:left-4 md:right-auto md:max-w-[640px] rounded-2xl border border-[#D8D1BD] bg-white/95 px-3 py-2.5 sm:px-3.5 shadow-[0_8px_24px_rgba(23,34,19,0.10)] backdrop-blur-md"
        >
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#D8D1BD] bg-[#EBF2E7] text-[#336021]">
                <Cookie className="h-3.5 w-3.5" />
              </span>
              <p className="text-[11px] leading-snug text-[#4A5544]">
                Essential storage for offline ledger & QR pass, plus optional radar embeds.{" "}
                <Link href="/cookies" className="font-semibold text-[#336021] hover:text-[#274B18] underline whitespace-nowrap">
                  Cookie Policy
                </Link>
              </p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => saveConsent(true)}
                className="btn-primary rounded-lg px-2.5 py-1.5 text-[11px] font-semibold whitespace-nowrap cursor-pointer"
              >
                Accept All
              </button>
              <button
                type="button"
                onClick={() => saveConsent(false)}
                className="btn-secondary rounded-lg px-2.5 py-1.5 text-[11px] font-semibold whitespace-nowrap cursor-pointer"
              >
                Essential Only
              </button>
              <button
                type="button"
                onClick={() => setShowModal(true)}
                aria-label="Cookie Preferences"
                className="btn-secondary inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-semibold whitespace-nowrap cursor-pointer"
              >
                <SlidersHorizontal className="h-3 w-3" />
                <span className="hidden sm:inline">Preferences</span>
              </button>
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#172213]/45 backdrop-blur-xs p-4"
        >
          <div className="surface-card w-full max-w-md rounded-3xl p-6 shadow-[0_20px_50px_rgba(23,34,19,0.18)] space-y-4">
            <div className="flex items-center justify-between border-b border-[#D8D1BD] pb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-[#336021]" />
                <h2 className="text-sm font-bold text-[#172213]">
                  Cookie & Storage Preferences
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                aria-label="Close preferences"
                className="rounded-full p-1.5 text-[#6C7566] hover:bg-[#ECE8DF] hover:text-[#172213] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between rounded-2xl border border-[#336021]/30 bg-[#EBF2E7] p-3.5">
                <div className="pr-3">
                  <div className="font-bold text-[#172213]">
                    Essential Offline Storage
                  </div>
                  <p className="text-[11px] text-[#4A5544] mt-0.5">
                    Required for auth session, language, profit ledger, and QR pass.
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-[#336021] px-2.5 py-1 text-[10px] font-bold text-white">
                  Always On
                </span>
              </div>

              <label className="flex items-center justify-between rounded-2xl border border-[#D8D1BD] bg-[#F4F2EF] p-3.5 cursor-pointer">
                <div className="pr-3">
                  <div className="font-bold text-[#172213]">
                    Optional Maps & Radar Embeds
                  </div>
                  <p className="text-[11px] text-[#4A5544] mt-0.5">
                    Enables live Windy satellite rain radar embeds & telemetry.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={optionalEnabled}
                  onChange={(e) => setOptionalEnabled(e.target.checked)}
                  className="h-4 w-4 accent-[#336021] cursor-pointer"
                />
              </label>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => saveConsent(false)}
                className="btn-secondary tap-target rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer"
              >
                Essential Only
              </button>
              <button
                type="button"
                onClick={() => saveConsent(optionalEnabled)}
                className="btn-primary tap-target rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer"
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
