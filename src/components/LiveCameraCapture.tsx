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
  Volume2,
  Leaf,
  FlaskConical,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { analyzeLeafCanvas, LeafAnalysisResult } from "@/lib/leafGuard";

interface LiveCameraCaptureProps {
  onDiagnosisSaved?: (entry: {
    source: "camera";
    issue: string;
    chemical: string;
    organic: string;
  }) => void;
}

export function LiveCameraCapture({ onDiagnosisSaved }: LiveCameraCaptureProps) {
  const { lang, t } = useLanguage();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [streaming, setStreaming] = useState(false);
  const [cameraFacing, setCameraFacing] = useState<"environment" | "user">(
    "environment"
  );
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [capturedUrl, setCapturedUrl] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<LeafAnalysisResult | null>(null);

  const stopAllTracks = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setStreaming(false);
  };

  useEffect(() => {
    return () => {
      stopAllTracks();
    };
  }, []);

  const startCamera = async (facing: "environment" | "user" = cameraFacing) => {
    stopAllTracks();
    setCameraError(null);
    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia
    ) {
      setCameraError(
        t(
          "Camera API unavailable in this browser. Use Upload Leaf Photo below.",
          "এই ব্রাউজারে ক্যামেরা API উপলব্ধ নয়। নিচে পাতার ছবি আপলোড করুন।"
        )
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: facing },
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
          "Camera permission denied or no webcam detected. Use the instant leaf photo picker below.",
          "ক্যামেরা অনুমতি দেওয়া হয়নি বা ওয়েবক্যাম পাওয়া যায়নি। নিচের ফটো পিকার ব্যবহার করুন।"
        )
      );
    }
  };

  const handleSwitchCamera = () => {
    const next = cameraFacing === "environment" ? "user" : "environment";
    setCameraFacing(next);
    if (streaming) {
      startCamera(next);
    }
  };

  const runLeafGuard = (canvas: HTMLCanvasElement) => {
    const res = analyzeLeafCanvas(canvas);
    setAnalysis(res);
    setCapturedUrl(canvas.toDataURL("image/jpeg", 0.85));

    if (res.isLeaf) {
      onDiagnosisSaved?.({
        source: "camera",
        issue: res.condition,
        chemical: res.chemicalRemedy,
        organic: res.organicRemedy,
      });
    }
  };

  const handleCaptureLeaf = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    runLeafGuard(canvas);
    stopAllTracks();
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
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        runLeafGuard(canvas);
      };
      if (typeof reader.result === "string") {
        img.src = reader.result;
      }
    };
    reader.readAsDataURL(file);
  };

  const handleListenAudio = () => {
    if (!analysis || !analysis.isLeaf) return;
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(
      `${analysis.condition}. Chemical remedy: ${analysis.chemicalRemedy}. Organic remedy: ${analysis.organicRemedy}`
    );
    utter.lang = lang === "hi" ? "hi-IN" : lang === "bn" ? "bn-IN" : "en-IN";
    window.speechSynthesis.speak(utter);
  };

  return (
    <div className="agro-card p-6 space-y-4">
      <div>
        <h2 className="text-base font-bold text-[#111814] flex items-center gap-2">
          <Camera className="h-4 w-4 text-[#047857]" />
          <span>{t("Live Camera Leaf Scanner", "লাইভ ক্যামেরা পাতা স্ক্যানার")}</span>
        </h2>
        <p className="mt-1 text-xs text-zinc-500">
          {t(
            "Point your camera at a crop leaf in daylight or upload a leaf photo.",
            "দিনের আলোয় ফসলের পাতার দিকে ক্যামেরা ধরুন বা ছবি আপলোড করুন।"
          )}
        </p>
      </div>

      {/* Primary Action Buttons */}
      <div className="flex flex-wrap items-center gap-2.5">
        {!streaming ? (
          <button
            type="button"
            onClick={() => startCamera(cameraFacing)}
            className="tap-target inline-flex items-center gap-2 rounded-xl bg-[#047857] px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800 transition-colors cursor-pointer"
          >
            <Camera className="h-4 w-4" />
            <span>{t("Open Live Camera", "লাইভ ক্যামেরা খুলুন")}</span>
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={handleCaptureLeaf}
              className="tap-target inline-flex items-center gap-1.5 rounded-xl bg-[#047857] px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
            >
              <Camera className="h-3.5 w-3.5" />
              <span>{t("Capture Leaf", "ছবি তুলুন")}</span>
            </button>
            <button
              type="button"
              onClick={handleSwitchCamera}
              className="tap-target inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>{t("Switch Camera (Front/Rear)", "ক্যামেরা বদলান")}</span>
            </button>
            <button
              type="button"
              onClick={stopAllTracks}
              className="tap-target inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs font-semibold text-red-700 hover:bg-red-100 cursor-pointer"
            >
              <StopCircle className="h-3.5 w-3.5" />
              <span>{t("Stop Camera", "বন্ধ করুন")}</span>
            </button>
          </>
        )}

        <label className="tap-target inline-flex items-center gap-2 rounded-xl border border-zinc-300 bg-white px-4 py-2.5 text-xs font-semibold text-[#111814] hover:bg-zinc-50 cursor-pointer">
          <Upload className="h-4 w-4 text-[#047857]" />
          <span>{t("Upload Leaf Photo", "পাতার ছবি আপলোড")}</span>
          <input
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleFileUpload}
            className="hidden"
          />
        </label>
      </div>

      {/* Live Video Viewfinder with Framing Reticle */}
      {streaming && (
        <div className="relative overflow-hidden rounded-2xl border border-zinc-300 bg-black">
          <video
            ref={videoRef}
            playsInline
            autoPlay
            muted
            className="h-64 w-full object-cover"
          />
          <div className="pointer-events-none absolute inset-6 rounded-2xl border-2 border-dashed border-emerald-400/80" />
        </div>
      )}

      {/* Captured Preview */}
      {!streaming && capturedUrl && (
        <div className="relative h-52 w-full overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-50">
          <Image
            src={capturedUrl}
            alt="Captured leaf frame"
            fill
            unoptimized
            className="object-cover"
          />
        </div>
      )}

      {/* Camera Fallback Notice */}
      {cameraError && (
        <div className="flex flex-col gap-2 rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-950">
          <div className="flex items-start gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-amber-700" />
            <span>{cameraError}</span>
          </div>
          <label className="inline-flex w-fit items-center gap-1.5 rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-[11px] font-semibold text-amber-900 cursor-pointer">
            <Upload className="h-3.5 w-3.5" />
            <span>{t("Pick Leaf Photo Now", "এখনই ছবি বাছুন")}</span>
            <input
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>
        </div>
      )}

      {/* Leaf Validation Guard Output */}
      {analysis && !analysis.isLeaf && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950">
          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-amber-700" />
          <div>
            <div className="font-bold">{t("Scan Rejected", "স্ক্যান বাতিল")}</div>
            <p className="mt-0.5">{analysis.message}</p>
          </div>
        </div>
      )}

      {analysis && analysis.isLeaf && (
        <div className="rounded-2xl border border-emerald-200 bg-[#F7F9F8] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-[#047857]" />
              <span className="text-sm font-bold text-[#111814]">
                {analysis.condition}
              </span>
            </div>
            <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#047857] tabular-nums">
              {analysis.confidencePct}% {t("Match", "মিল")}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div className="rounded-xl border border-sky-200 bg-white p-3 text-xs">
              <div className="flex items-center gap-1 font-bold text-[#0369A1]">
                <FlaskConical className="h-3.5 w-3.5" />
                <span>{t("Chemical Remedy", "রাসায়নিক প্রতিকার")}</span>
              </div>
              <p className="mt-1 text-zinc-700">{analysis.chemicalRemedy}</p>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-white p-3 text-xs">
              <div className="flex items-center gap-1 font-bold text-[#047857]">
                <Leaf className="h-3.5 w-3.5" />
                <span>{t("Organic Remedy", "জৈব প্রতিকার")}</span>
              </div>
              <p className="mt-1 text-zinc-700">{analysis.organicRemedy}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleListenAudio}
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs font-semibold text-[#111814] hover:bg-zinc-50 cursor-pointer"
          >
            <Volume2 className="h-3.5 w-3.5 text-[#047857]" />
            <span>{t("Listen Audio (EN / Bangla)", "অডিও শুনুন")}</span>
          </button>
        </div>
      )}

      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
}
