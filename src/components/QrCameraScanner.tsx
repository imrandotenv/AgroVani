"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Html5Qrcode } from "html5-qrcode";
import { Camera, X, AlertCircle, Link2 } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

interface QrCameraScannerProps {
  onClose: () => void;
  onDetected?: (url: string) => void;
}

export function QrCameraScanner({ onClose, onDetected }: QrCameraScannerProps) {
  const router = useRouter();
  const { t } = useLanguage();
  const [error, setError] = useState<string | null>(null);
  const [manualInput, setManualInput] = useState("");
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const containerId = "agronova-qr-reader";

  const handleDecodedText = (decodedText: string) => {
    try {
      let targetPath = "/id";
      if (decodedText.includes("/id?data=")) {
        const url = new URL(decodedText);
        targetPath = `/id${url.search}`;
      } else if (decodedText.startsWith("data=")) {
        targetPath = `/id?${decodedText}`;
      } else {
        targetPath = `/id?data=${encodeURIComponent(decodedText)}`;
      }
      if (onDetected) {
        onDetected(targetPath);
      } else {
        onClose();
        router.push(targetPath);
      }
    } catch {
      onClose();
      router.push(`/id?data=${encodeURIComponent(decodedText)}`);
    }
  };

  useEffect(() => {
    let active = true;
    const startScanner = async () => {
      try {
        const qr = new Html5Qrcode(containerId);
        scannerRef.current = qr;
        await qr.start(
          { facingMode: "environment" },
          { fps: 10, qrbox: { width: 220, height: 220 } },
          (decodedText) => {
            if (!active) return;
            active = false;
            qr.stop().catch(() => {});
            handleDecodedText(decodedText);
          },
          () => {
            // ignore frame decode misses
          }
        );
      } catch {
        if (active) {
          setError(
            t(
              "Camera unavailable or permission denied. Paste an Agro Nova /id?data=... link below.",
              "ক্যামেরা পাওয়া যায়নি বা অনুমতি দেওয়া হয়নি। নিচে Agro Nova /id?data=... লিংক পেস্ট করুন।"
            )
          );
        }
      }
    };

    startScanner();

    return () => {
      active = false;
      if (scannerRef.current) {
        const current = scannerRef.current;
        if (current.isScanning) {
          current.stop().catch(() => {});
        }
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#172213]/50 backdrop-blur-xs p-4">
      <div className="w-full max-w-md rounded-2xl border border-[#D8D1BD] bg-white p-5 shadow-[0_20px_50px_rgba(23,34,19,0.2)]">
        <div className="flex items-center justify-between border-b border-[#D8D1BD] pb-3">
          <div className="flex items-center gap-2">
            <Camera className="h-4 w-4 text-[#336021]" />
            <h3 className="text-sm font-bold text-[#172213]">
              {t("Scan Buyer / Seller QR", "ক্রেতা / বিক্রেতার QR স্ক্যান করুন")}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close scanner"
            className="rounded-full p-1.5 text-[#6C7566] hover:bg-[#ECE8DF] hover:text-[#172213] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4">
          <div
            id={containerId}
            className="min-h-[240px] w-full overflow-hidden rounded-xl border border-[#D8D1BD] bg-[#172213]"
          />
          {error && (
            <div className="mt-3 flex items-start gap-2 rounded-xl border border-[#E68C3A]/45 bg-[#FDF2E6] p-3 text-xs text-[#9A4A0B]">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-[#9A4A0B]" />
              <span>{error}</span>
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (manualInput.trim()) {
              handleDecodedText(manualInput.trim());
            }
          }}
          className="mt-4 flex items-center gap-2"
        >
          <div className="relative flex-1">
            <Link2 className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#6C7566]" />
            <input
              type="text"
              value={manualInput}
              onChange={(e) => setManualInput(e.target.value)}
              placeholder={t("Paste /id?data=... URL", "/id?data=... লিংক পেস্ট করুন")}
              className="w-full rounded-xl border border-[#D8D1BD] bg-[#F4F2EF] pl-8 pr-3 py-2.5 text-xs text-[#172213] placeholder:text-[#6C7566] focus:border-[#336021] focus:bg-white focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="btn-primary tap-target rounded-xl px-4 py-2.5 text-xs font-semibold cursor-pointer"
          >
            {t("Verify", "যাচাই")}
          </button>
        </form>
      </div>
    </div>
  );
}
