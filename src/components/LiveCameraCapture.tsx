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
  Sparkles,
  ShieldCheck,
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
  const { lang, tr } = useLanguage();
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
  const [visionMode, setVisionMode] = useState<
    "idle" | "analyzing" | "vision-ai" | "rule-fallback"
  >("idle");
  const [safetyWaitText, setSafetyWaitText] = useState<string | null>(null);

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
        tr(
          "Camera API unavailable in this browser. Use Upload Leaf Photo or Try Sample Paddy Leaf below.",
          "इस ब्राउज़र में कैमरा उपलब्ध नहीं है। नीचे पत्ती की फोटो अपलोड करें।",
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
        tr(
          "Camera permission denied or no webcam detected. Use Upload Leaf Photo or Try Sample Paddy Leaf.",
          "कैमरा अनुमति नहीं मिली। नीचे फोटो अपलोड करें या नमूना धान पत्ती आज़माएं।",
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
    const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
    setAnalysis(res);
    setCapturedUrl(dataUrl);
    setSafetyWaitText(null);

    if (!res.isLeaf) {
      setVisionMode("idle");
      return;
    }

    setVisionMode("analyzing");

    fetch("/api/doctor/diagnose", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        imageDataUrl: dataUrl,
        lang,
        crop: "paddy",
      }),
    })
      .then(async (r) => {
        if (!r.ok) {
          setVisionMode("rule-fallback");
          onDiagnosisSaved?.({
            source: "camera",
            issue: res.condition,
            chemical: res.chemicalRemedy,
            organic: res.organicRemedy,
          });
          return;
        }
        const diag = (await r.json()) as {
          issue?: string;
          confidence?: number;
          chemicalRemedy?: string;
          organicRemedy?: string;
          safetyWaitPeriod?: string;
          mode?: "vision-ai" | "rule-fallback";
        };

        if (diag.mode === "vision-ai" && diag.issue && diag.chemicalRemedy && diag.organicRemedy) {
          setVisionMode("vision-ai");
          setSafetyWaitText(diag.safetyWaitPeriod || null);
          const merged: LeafAnalysisResult = {
            ...res,
            condition: diag.issue,
            confidencePct: diag.confidence ?? res.confidencePct,
            chemicalRemedy: diag.chemicalRemedy,
            organicRemedy: diag.organicRemedy,
          };
          setAnalysis(merged);
          onDiagnosisSaved?.({
            source: "camera",
            issue: merged.condition,
            chemical: merged.chemicalRemedy,
            organic: merged.organicRemedy,
          });
        } else {
          setVisionMode("rule-fallback");
          if (diag.safetyWaitPeriod) {
            setSafetyWaitText(diag.safetyWaitPeriod);
          }
          onDiagnosisSaved?.({
            source: "camera",
            issue: res.condition,
            chemical: res.chemicalRemedy,
            organic: res.organicRemedy,
          });
        }
      })
      .catch(() => {
        setVisionMode("rule-fallback");
        onDiagnosisSaved?.({
          source: "camera",
          issue: res.condition,
          chemical: res.chemicalRemedy,
          organic: res.organicRemedy,
        });
      });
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

  const handleSampleLeaf = () => {
    stopAllTracks();
    setCameraError(null);
    const img = new window.Image();
    img.crossOrigin = "anonymous";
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
    img.src = "/images/crop-doctor-leaf.jpg";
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
    <div className="agro-card h-full flex flex-col justify-between p-4 sm:p-6 space-y-4">
      <div>
        <h2 className="text-base font-bold text-[#172213] flex items-center gap-2">
          <Camera className="h-4 w-4 text-[#336021]" />
          <span>{tr("Live Camera Leaf Scanner", "लाइव कैमरा पत्ती स्कैनर", "লাইভ ক্যামেরা পাতা স্ক্যানার")}</span>
        </h2>
        <p className="mt-1 text-xs text-[#4A5544]">
          <span className="sm:hidden">
            {tr(
              "Point your camera at a crop leaf in daylight, upload a photo, or tap Sample Leaf.",
              "दिन की रोशनी में फसल की पत्ती पर कैमरा रखें, फोटो अपलोड करें या नमूना पत्ती चुनें।",
              "দিনের আলোয় ফসলের পাতার দিকে ক্যামেরা ধরুন বা নমুনা পাতা চাপুন।"
            )}
          </span>
          <span className="hidden sm:inline">
            {tr(
              "Point your camera at a crop leaf in daylight, upload a photo, or try a sample paddy leaf.",
              "दिन की रोशनी में फसल की पत्ती पर कैमरा रखें, फोटो अपलोड करें या नमूना पत्ती जांचें।",
              "দিনের আলোয় ফসলের পাতার দিকে ক্যামেরা ধরুন বা ছবি আপলোড করুন।"
            )}
          </span>
        </p>
      </div>

      {/* Primary Action Buttons */}
      <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2">
        {!streaming ? (
          <button
            type="button"
            onClick={() => startCamera(cameraFacing)}
            className="btn-primary tap-target w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold cursor-pointer"
          >
            <Camera className="h-4 w-4" />
            <span>{tr("Open Live Camera", "लाइव कैमरा खोलें", "লাইভ ক্যামেরা খুলুন")}</span>
          </button>
        ) : (
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={handleCaptureLeaf}
              className="btn-primary tap-target inline-flex flex-1 sm:flex-initial items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold cursor-pointer"
            >
              <Camera className="h-3.5 w-3.5" />
              <span>{tr("Capture Leaf", "फोटो लें", "ছবি তুলুন")}</span>
            </button>
            <button
              type="button"
              onClick={handleSwitchCamera}
              className="btn-secondary tap-target inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-semibold cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>{tr("Switch Camera", "कैमरा बदलें", "ক্যামেরা বদলান")}</span>
            </button>
            <button
              type="button"
              onClick={stopAllTracks}
              className="tap-target inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#9E2A2B]/30 bg-[#FBECEB] px-3 py-2.5 text-xs font-semibold text-[#9E2A2B] hover:bg-[#9E2A2B] hover:text-white transition-colors cursor-pointer"
            >
              <StopCircle className="h-3.5 w-3.5" />
              <span>{tr("Stop", "बंद करें", "বন্ধ করুন")}</span>
            </button>
          </div>
        )}

        <div className="grid grid-cols-2 sm:flex gap-2 w-full sm:w-auto">
          <label className="btn-secondary tap-target inline-flex items-center justify-center gap-1.5 rounded-xl px-3 sm:px-4 py-2.5 text-xs font-semibold whitespace-nowrap cursor-pointer">
            <Upload className="h-4 w-4 text-[#336021] shrink-0" />
            <span className="sm:hidden">{tr("Upload Leaf", "फोटो अपलोड", "পাতা আপলোড")}</span>
            <span className="hidden sm:inline">{tr("Upload Leaf Photo", "पत्ती फोटो अपलोड", "পাতার ছবি আপলোড")}</span>
            <input
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>

          <button
            type="button"
            onClick={handleSampleLeaf}
            className="btn-harvest tap-target inline-flex items-center justify-center gap-1.5 rounded-xl px-3 sm:px-3.5 py-2.5 text-xs font-bold whitespace-nowrap cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5 shrink-0" />
            <span className="sm:hidden">{tr("Sample Leaf", "नमूना पत्ती", "নমুনা পাতা")}</span>
            <span className="hidden sm:inline">{tr("Try Sample Paddy Leaf", "नमूना धान पत्ती जांचें", "নমুনা ধান পাতা")}</span>
          </button>
        </div>
      </div>

      {/* Dashed Daylight Capture Guide (when idle) */}
      {!streaming && !capturedUrl && (
        <div className="relative flex min-h-[240px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#D8D1BD] bg-[#F4F2EF] px-6 py-10 text-center">
          {/* Botanical Green Corner Framing Guides */}
          <span aria-hidden="true" className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 rounded-tl-md border-t-2 border-l-2 border-[#336021]" />
          <span aria-hidden="true" className="pointer-events-none absolute top-3.5 right-3.5 h-4 w-4 rounded-tr-md border-t-2 border-r-2 border-[#336021]" />
          <span aria-hidden="true" className="pointer-events-none absolute bottom-3.5 left-3.5 h-4 w-4 rounded-bl-md border-b-2 border-l-2 border-[#336021]" />
          <span aria-hidden="true" className="pointer-events-none absolute bottom-3.5 right-3.5 h-4 w-4 rounded-br-md border-b-2 border-r-2 border-[#336021]" />

          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EBF2E7] text-[#336021]">
            <Leaf className="h-6 w-6" />
          </span>
          <div className="mt-3 text-xs font-bold text-[#172213]">
            {tr(
              "Daylight Leaf Framing Guide",
              "दिन की रोशनी में पत्ती फ्रेम करें",
              "দিনের আলোয় পাতা ফ্রেমে রাখুন"
            )}
          </div>
          <p className="mt-1 max-w-xs text-[11px] leading-relaxed text-[#4A5544]">
            {tr(
              "Center a single leaf 15–20 cm from your camera. Non-leaf screenshots and logos are automatically blocked.",
              "कैमरे से 15–20 सेमी दूर एक पत्ती रखें। गैर-पत्ती चित्र स्वचालित रूप से ब्लॉक हो जाते हैं।",
              "ক্যামেরা থেকে ১৫–২০ সেমি দূরে একটি পাতা রাখুন।"
            )}
          </p>
        </div>
      )}

      {/* Live Video Viewfinder with Framing Reticle */}
      {streaming && (
        <div className="relative overflow-hidden rounded-2xl border border-[#D8D1BD] bg-[#172213]">
          <video
            ref={videoRef}
            playsInline
            autoPlay
            muted
            className="h-64 w-full object-cover"
          />
          <div className="pointer-events-none absolute inset-6 rounded-2xl border-2 border-dashed border-[#E68C3A]" />
        </div>
      )}

      {/* Captured Preview */}
      {!streaming && capturedUrl && (
        <div className="relative h-52 w-full overflow-hidden rounded-2xl border border-[#D8D1BD] bg-[#F4F2EF]">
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
        <div className="flex flex-col gap-2 rounded-2xl border border-[#E68C3A]/45 bg-[#FDF2E6] p-3.5 text-xs text-[#9A4A0B]">
          <div className="flex items-start gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-[#9A4A0B]" />
            <span>{cameraError}</span>
          </div>
          <label className="inline-flex w-fit items-center gap-1.5 rounded-lg border border-[#E68C3A]/50 bg-white px-3 py-1.5 text-[11px] font-semibold text-[#9A4A0B] cursor-pointer">
            <Upload className="h-3.5 w-3.5" />
            <span>{tr("Pick Leaf Photo Now", "अभी फोटो चुनें", "এখনই ছবি বাছুন")}</span>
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
        <div className="flex items-start gap-2.5 rounded-2xl border border-[#E68C3A]/45 bg-[#FDF2E6] p-4 text-xs text-[#9A4A0B]">
          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-[#9A4A0B]" />
          <div>
            <div className="font-bold">{tr("Scan Rejected", "स्कैन अस्वीकृत", "স্ক্যান বাতিল")}</div>
            <p className="mt-0.5">{analysis.message}</p>
          </div>
        </div>
      )}

      {analysis && analysis.isLeaf && (
        <div className="rounded-2xl border border-[#D8D1BD] bg-[#F4F2EF] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-[#336021]" />
              <span className="text-sm font-bold text-[#172213]">
                {analysis.condition}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {visionMode === "analyzing" && (
                <span className="rounded-full border border-[#D8D1BD] bg-white px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#4A5544]">
                  {tr("Checking Vision AI…", "जांच जारी…", "যাচাই হচ্ছে…")}
                </span>
              )}
              {visionMode === "vision-ai" && (
                <span className="rounded-full border border-[#336021]/30 bg-[#336021] px-2.5 py-0.5 font-mono text-[10px] font-bold text-white">
                  Vision AI
                </span>
              )}
              {visionMode === "rule-fallback" && (
                <span className="rounded-full border border-[#E68C3A]/45 bg-[#FDF2E6] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#9A4A0B]">
                  Offline Rule Mode
                </span>
              )}
              <span className="rounded-full bg-[#EBF2E7] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#336021] tabular-nums">
                {analysis.confidencePct}% {tr("Match", "मिलान", "মিল")}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div className="rounded-xl border border-[#1E5668]/25 bg-[#EAF2F5] p-3 text-xs">
              <div className="flex items-center gap-1 font-bold text-[#1E5668]">
                <FlaskConical className="h-3.5 w-3.5" />
                <span>{tr("Chemical Remedy", "रासायनिक उपचार", "রাসায়নিক প্রতিকার")}</span>
              </div>
              <p className="mt-1 text-[#172213]">{analysis.chemicalRemedy}</p>
            </div>
            <div className="rounded-xl border border-[#336021]/25 bg-[#EBF2E7] p-3 text-xs">
              <div className="flex items-center gap-1 font-bold text-[#336021]">
                <Leaf className="h-3.5 w-3.5" />
                <span>{tr("Organic Remedy", "जैविक उपचार", "জৈব প্রতিকার")}</span>
              </div>
              <p className="mt-1 text-[#172213]">{analysis.organicRemedy}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-[#E68C3A]/45 bg-[#FDF2E6] px-3 py-2 text-[11px] text-[#9A4A0B]">
            <ShieldCheck className="h-4 w-4 text-[#9A4A0B] shrink-0" />
            <span>
              {safetyWaitText ||
                tr(
                  "Safety Wait Period: Allow 7–10 days pre-harvest wait after chemical spray.",
                  "सुरक्षा प्रतीक्षा अवधि: रासायनिक छिड़काव के बाद कटाई से पहले 7–10 दिन रुकें।",
                  "নিরাপত্তা অপেক্ষা সময়: রাসায়নিক স্প্রের পর ফসল কাটার আগে ৭–১০ দিন অপেক্ষা করুন।"
                )}
            </span>
          </div>

          <button
            type="button"
            onClick={handleListenAudio}
            className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold cursor-pointer"
          >
            <Volume2 className="h-3.5 w-3.5 text-[#336021]" />
            <span>{tr("Listen Audio (EN / हिन्दी / বাংলা)", "ऑडियो सुनें", "অডিও শুনুন")}</span>
          </button>
        </div>
      )}

      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
}
