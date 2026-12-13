"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import QRCode from "qrcode";
import {
  X,
  Copy,
  Check,
  Download,
  ScanLine,
  MapPin,
  Phone,
  ExternalLink,
  LogOut,
  LogIn,
} from "lucide-react";
import { useIdentity } from "@/context/IdentityContext";
import { useLanguage } from "@/context/LanguageContext";
import { encodeUserPayload } from "@/lib/userIdentity";
import { QrCameraScanner } from "./QrCameraScanner";
import { AgroNovaLogo } from "@/components/AgroNovaLogo";

export function UserIdCardModal() {
  const {
    identity,
    isAuthenticated,
    switchRole,
    signOut,
    isIdModalOpen,
    setIsIdModalOpen,
    openAuthModal,
  } = useIdentity();
  const { t } = useLanguage();

  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [copied, setCopied] = useState(false);
  const [showScanner, setShowScanner] = useState(false);

  const encoded = encodeUserPayload(identity);
  const relativePassUrl = `/id?data=${encoded}`;

  useEffect(() => {
    if (!isIdModalOpen) return;
    const origin =
      typeof window !== "undefined" ? window.location.origin : "https://agronova.in";
    const fullUrl = `${origin}${relativePassUrl}`;
    QRCode.toDataURL(fullUrl, {
      width: 280,
      margin: 2,
      color: {
        dark: "#172213",
        light: "#FFFFFF",
      },
    })
      .then((url) => setQrDataUrl(url))
      .catch(() => {});
  }, [isIdModalOpen, relativePassUrl]);

  if (!isIdModalOpen) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(identity.uid);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  const handleDownloadQr = () => {
    if (!qrDataUrl) return;
    const a = document.createElement("a");
    a.href = qrDataUrl;
    a.download = `${identity.uid}-QR.png`;
    a.click();
  };

  return (
    <>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Digital Buyer / Seller ID Pass"
        className="fixed inset-0 z-50 flex items-center justify-center bg-[#172213]/45 backdrop-blur-xs p-4"
      >
        <div className="w-full max-w-md rounded-3xl border border-[#D8D1BD] bg-white p-6 shadow-[0_20px_50px_rgba(23,34,19,0.18)] max-h-[92vh] overflow-y-auto">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-[#D8D1BD] pb-3.5">
            <div className="flex items-center gap-2.5">
              <AgroNovaLogo size={34} />
              <div>
                <h2 className="text-sm font-bold text-[#172213]">
                  {t("Agro Nova Digital ID", "অ্যাগ্রো নোভা ডিজিটাল আইডি", "एग्रो नोवा डिजिटल ID")}
                </h2>
                <p className="text-[11px] text-[#6C7566]">
                  {t("Verified Mandi & FPO Trade Pass", "যাচাইকৃত মান্ডি ও FPO ট্রেড পাস")}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsIdModalOpen(false)}
              aria-label="Close ID modal"
              className="rounded-full p-2 text-[#6C7566] hover:bg-[#ECE8DF] hover:text-[#172213] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Role Switcher */}
          <div className="mt-4 flex items-center justify-between rounded-xl bg-[#ECE8DF] p-1.5 border border-[#D8D1BD]">
            <button
              type="button"
              onClick={() => switchRole("seller")}
              className={`flex-1 rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer ${
                identity.role === "seller"
                  ? "bg-white text-[#336021] shadow-xs"
                  : "text-[#4A5544] hover:text-[#172213]"
              }`}
            >
              {t("Seller / Farmer", "বিক্রেতা / কৃষক")}
            </button>
            <button
              type="button"
              onClick={() => switchRole("buyer")}
              className={`flex-1 rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer ${
                identity.role === "buyer"
                  ? "bg-white text-[#9A4A0B] shadow-xs"
                  : "text-[#4A5544] hover:text-[#172213]"
              }`}
            >
              {t("Buyer / FPO Trader", "ক্রেতা / ব্যবসায়ী")}
            </button>
          </div>

          {/* Identity Summary */}
          <div className="mt-4 rounded-2xl border border-[#D8D1BD] bg-[#F4F2EF] p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                    identity.role === "seller"
                      ? "bg-[#EBF2E7] text-[#336021]"
                      : "bg-[#FDF2E6] text-[#9A4A0B]"
                  }`}
                >
                  {identity.role === "seller"
                    ? t("Verified Seller", "যাচাইকৃত বিক্রেতা")
                    : t("Verified Buyer", "যাচাইকৃত ক্রেতা")}
                </span>
                <h3 className="mt-2 text-lg font-bold text-[#172213]">
                  {identity.name}
                </h3>
                <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-[#4A5544]">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-[#336021]" />
                    {identity.district}
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                    <Phone className="h-3.5 w-3.5 text-[#6C7566]" />
                    {identity.phoneMasked}
                  </span>
                </div>
              </div>
            </div>

            {/* UID Copy Strip */}
            <div className="mt-3 flex items-center justify-between rounded-xl border border-[#D8D1BD] bg-white px-3 py-2">
              <span className="font-mono text-xs font-semibold text-[#172213] tabular-nums">
                {identity.uid}
              </span>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-[#336021] hover:bg-[#EBF2E7] cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>{t("Copied", "কপি হয়েছে")}</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>{t("Copy ID", "কপি")}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Scannable QR Code */}
          <div className="mt-4 flex flex-col items-center rounded-2xl border border-[#D8D1BD] bg-white p-4">
            {qrDataUrl ? (
              <Image
                src={qrDataUrl}
                alt={`QR Pass for ${identity.uid}`}
                width={176}
                height={176}
                unoptimized
                className="h-44 w-44 rounded-lg border border-[#D8D1BD]"
              />
            ) : (
              <div className="h-44 w-44 animate-pulse rounded-lg bg-[#ECE8DF]" />
            )}
            <p className="mt-2 text-[11px] text-[#4A5544] text-center">
              {t(
                "Scan at any West Bengal Mandi to verify identity in 1 second.",
                "১ সেকেন্ডে পরিচয় যাচাই করতে যেকোনো মান্ডিতে স্ক্যান করুন।"
              )}
            </p>
          </div>

          {/* Action Buttons */}
          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleDownloadQr}
              className="btn-secondary tap-target inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-semibold cursor-pointer"
            >
              <Download className="h-3.5 w-3.5 text-[#336021]" />
              <span>{t("Download QR", "QR ডাউনলোড")}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowScanner(true)}
              className="btn-primary tap-target inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-semibold cursor-pointer"
            >
              <ScanLine className="h-3.5 w-3.5" />
              <span>{t("Scan User QR", "অন্য QR স্ক্যান")}</span>
            </button>
          </div>

          <div className="mt-2.5 grid grid-cols-2 gap-2.5">
            <Link
              href={relativePassUrl}
              onClick={() => setIsIdModalOpen(false)}
              className="tap-target inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#D8D1BD] bg-[#F4F2EF] px-3 py-2.5 text-xs font-medium text-[#172213] hover:bg-[#ECE8DF]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>{t("Open Public Pass", "পাস দেখুন")}</span>
            </Link>
            {isAuthenticated ? (
              <button
                type="button"
                onClick={signOut}
                className="tap-target inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#9E2A2B]/30 bg-[#FBECEB] px-3 py-2.5 text-xs font-semibold text-[#9E2A2B] hover:bg-[#9E2A2B] hover:text-white transition-colors cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>{t("Sign Out", "সাইন আউট")}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setIsIdModalOpen(false);
                  openAuthModal("login");
                }}
                className="tap-target inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#D8D1BD] bg-[#F4F2EF] px-3 py-2.5 text-xs font-medium text-[#172213] hover:bg-[#ECE8DF] cursor-pointer"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>{t("Log In / Sign Up", "লগ ইন / সাইন আপ")}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {showScanner && (
        <QrCameraScanner
          onClose={() => setShowScanner(false)}
          onDetected={(url) => {
            setShowScanner(false);
            setIsIdModalOpen(false);
            window.location.href = url;
          }}
        />
      )}
    </>
  );
}
