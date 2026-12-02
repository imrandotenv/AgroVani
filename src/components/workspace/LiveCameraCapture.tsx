"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  Camera,
  RefreshCw,
  Upload,
  CheckCircle2,
  AlertTriangle,
  StopCircle,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

interface LiveCameraCaptureProps {
  onLeafValidated?: (result: { greenRatio: number; previewUrl: string }) => void;
}

export function LiveCameraCapture({ onLeafValidated }: LiveCameraCaptureProps) {
  const { t } = useLanguage();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [streaming, setStreaming] = useState(false);
  const [facingMode, setFacingMode] = useState<"environment" | "user">("environment");
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [capturedUrl, setCapturedUrl] = useState<string | null>(null);
  const [validation, setValidation] = useState<{
    valid: boolean;
    message: string;
    greenPct: number;
  } | null>(null);

  const stopTracks = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((tr) => tr.stop());
      streamRef.current = null;
    }
    setStreaming(false);
  };

  useEffect(() => {
    return () => {
      stopTracks();
    };
  }, []);

  const startCamera = async (mode: "environment" | "user" = facingMode) => {
    stopTracks();
    setCameraError(null);
    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia
    ) {
      setCameraError(
        t(
          "Live camera API is unavailable in this browser. Use Upload Leaf Photo below.",
          "এই ব্রাউজারে লাইভ ক্যামেরা উপলব্ধ নয়। নিচে পাতার ছবি আপলোড করুন।"
        )
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: mode, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      streamRef.current = stream;
      setStreaming(true);
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      });
    } catch {
      setCameraError(
        t(
          "Camera permission denied or no webcam detected. Use Upload Leaf Photo below.",
          "ক্যামেরা অনুমতি দেওয়া হয়নি বা ওয়েবক্যাম পাওয়া যায়নি। নিচে ছবি আপলোড করুন।"
        )
      );
    }
  };

  const toggleFacing = () => {
    const next = facingMode === "environment" ? "user" : "environment";
    setFacingMode(next);
    if (streaming) {
      startCamera(next);
    }
  };

  const validateCanvasLeaf = (canvas: HTMLCanvasElement) => {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const { width, height } = canvas;
    const imgData = ctx.getImageData(0, 0, width, height).data;

    let leafTonePixels = 0;
    let totalSampled = 0;
    let nearWhitePixels = 0;

    for (let i = 0; i < imgData.length; i += 16) {
      const r = imgData[i];
      const g = imgData[i + 1];
      const b = imgData[i + 2];
      totalSampled++;

      // Organic green/olive/yellow-green leaf spectrum
      if (g > b + 12 && g >= r - 18 && g > 45) {
        leafTonePixels++;
      }
      if (r > 235 && g > 235 && b > 235) {
        nearWhitePixels++;
      }
    }

    const greenPct = Math.round((leafTonePixels / Math.max(1, totalSampled)) * 100);
    const whitePct = Math.round((nearWhitePixels / Math.max(1, totalSampled)) * 100);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
    setCapturedUrl(dataUrl);

    if (whitePct > 70 || greenPct < 10) {
      setValidation({
        valid: false,
        greenPct,
        message: t(
          `Rejected (${greenPct}% leaf tone): Looks like a screenshot, logo, or non-plant surface. Point camera at a crop leaf in daylight.`,
          `বাতিল (${greenPct}% সবুজ পাতা): এটি ফসলের পাতার মতো মনে হচ্ছে না। দিনের আলোয় পাতার ছবি তুলুন।`
        ),
      });
    } else {
      setValidation({
        valid: true,
        greenPct,
        message: t(
          `Leaf verified (${greenPct}% organic chlorophyll signature). Match symptoms below for exact treatment.`,
          `পাতা যাচাই হয়েছে (${greenPct}% ক্লোরোফিল সংকেত)। নিচে লক্ষণ মিলিয়ে প্রতিকার দেখুন।`
        ),
      });
      onLeafValidated?.({ greenRatio: greenPct, previewUrl: dataUrl });
    }
  };

  const captureFrame = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    validateCanvasLeaf(canvas);
    stopTracks();
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new window.Image();
      img.onload = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const maxW = 640;
        const scale = Math.min(1, maxW / img.width);
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        validateCanvasLeaf(canvas);
      };
      if (typeof reader.result === "string") {
        img.src = reader.result;
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="rounded-2xl border border-zinc-200/80 bg-[#F7F9F8] p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Camera className="h-4 w-4 text-[#047857]" />
          <span className="text-xs font-bold text-[#111814]">
            {t("Live Leaf Camera Viewfinder", "লাইভ পাতার ক্যামেরা")}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!streaming ? (
            <button
              type="button"
              onClick={() => startCamera(facingMode)}
              className="tap-target inline-flex items-center gap-1.5 rounded-xl bg-[#047857] px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
            >
              <Camera className="h-3.5 w-3.5" />
              <span>{t("Open Live Camera", "ক্যামেরা খুলুন")}</span>
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={toggleFacing}
                className="tap-target inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50 cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>
                  {facingMode === "environment"
                    ? t("Rear", "পিছনে")
                    : t("Front", "সামনে")}
                </span>
              </button>
              <button
                type="button"
                onClick={captureFrame}
                className="tap-target inline-flex items-center gap-1.5 rounded-xl bg-[#047857] px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
              >
                <Camera className="h-3.5 w-3.5" />
                <span>{t("Capture Leaf", "ছবি তুলুন")}</span>
              </button>
              <button
                type="button"
                onClick={stopTracks}
                className="tap-target inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-100 cursor-pointer"
              >
                <StopCircle className="h-3.5 w-3.5" />
                <span>{t("Stop", "বন্ধ")}</span>
              </button>
            </>
          )}

          <label className="tap-target inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#111814] hover:bg-zinc-50 cursor-pointer">
            <Upload className="h-3.5 w-3.5 text-[#047857]" />
            <span>{t("Upload Leaf Photo", "ছবি আপলোড")}</span>
            <input
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {streaming && (
        <div className="overflow-hidden rounded-xl border border-zinc-300 bg-black">
          <video
            ref={videoRef}
            playsInline
            muted
            className="h-60 w-full object-cover"
          />
        </div>
      )}

      {!streaming && capturedUrl && (
        <div className="relative h-52 w-full overflow-hidden rounded-xl border border-zinc-200 bg-white">
          <Image
            src={capturedUrl}
            alt="Captured leaf preview"
            fill
            unoptimized
            className="object-cover"
          />
        </div>
      )}

      {cameraError && (
        <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-amber-700" />
          <span>{cameraError}</span>
        </div>
      )}

      {validation && (
        <div
          className={`flex items-start gap-2 rounded-xl border p-3 text-xs ${
            validation.valid
              ? "border-emerald-200 bg-emerald-50 text-emerald-900"
              : "border-red-200 bg-red-50 text-red-900"
          }`}
        >
          {validation.valid ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-[#047857]" />
          ) : (
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-red-600" />
          )}
          <span>{validation.message}</span>
        </div>
      )}

      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
}
