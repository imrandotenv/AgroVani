"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ShieldCheck,
  MapPin,
  Phone,
  Calendar,
  AlertTriangle,
  ArrowLeft,
  QrCode,
  ScanLine,
  Link2,
  Copy,
  Check,
  UserCheck,
} from "lucide-react";
import {
  AgroUserIdentity,
  decodeUserPayload,
  encodeUserPayload,
} from "@/lib/userIdentity";
import { useIdentity } from "@/context/IdentityContext";
import { emitToast } from "@/components/ToastProvider";
import { useLanguage } from "@/context/LanguageContext";
import { AgroNovaLogo } from "@/components/AgroNovaLogo";
import { QrCameraScanner } from "@/components/QrCameraScanner";

const DEMO_SELLER: AgroUserIdentity = {
  uid: "AN-SLR-WB-74B2K9",
  name: "Ramesh Mondal",
  role: "seller",
  district: "Birbhum",
  phoneMasked: "+91 98••• ••345",
  verified: true,
  joinedAt: "2026-02-18",
};

const DEMO_BUYER: AgroUserIdentity = {
  uid: "AN-BYR-WB-91H5M4",
  name: "Hooghly FPO Agro Traders",
  role: "buyer",
  district: "Hooghly",
  phoneMasked: "+91 97••• ••812",
  verified: true,
  joinedAt: "2026-01-11",
};

function formatMemberDate(isoDate: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return isoDate;
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(parsed);
}

function VerifiedIdContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { identity: localIdentity, setIsIdModalOpen } = useIdentity();
  const { tr } = useLanguage();

  const [showScanner, setShowScanner] = useState(false);
  const [pasteValue, setPasteValue] = useState("");
  const [copiedLink, setCopiedLink] = useState(false);
  const [signedDemoSigs, setSignedDemoSigs] = useState<{
    seller?: { sig: string; keyMode: "prod" | "dev" };
    buyer?: { sig: string; keyMode: "prod" | "dev" };
  }>({});
  const resignedDemoRef = useRef<Set<string>>(new Set());
  const [verifyResult, setVerifyResult] = useState<{
    token: string;
    state: "verified" | "tampered" | "offline";
    keyMode: "prod" | "dev" | null;
  } | null>(null);

  const rawData = searchParams.get("data");
  const decoded = rawData ? decodeUserPayload(rawData) : null;
  const isInvalid = Boolean(rawData && !decoded);

  const user = decoded || localIdentity;
  const isSeller = user.role === "seller";

  const verifyState: "idle" | "checking" | "verified" | "tampered" | "offline" =
    !rawData || !decoded
      ? "idle"
      : !decoded.sig
        ? "tampered"
        : verifyResult && verifyResult.token === rawData
          ? verifyResult.state
          : "checking";

  const verifyKeyMode: "prod" | "dev" | null =
    rawData && verifyResult && verifyResult.token === rawData
      ? verifyResult.keyMode
      : null;

  // Auto-sign demo passes on load via /api/id/sign
  useEffect(() => {
    let active = true;
    const signDemo = async (
      demo: AgroUserIdentity
    ): Promise<{ sig: string; keyMode: "prod" | "dev" } | undefined> => {
      try {
        const res = await fetch("/api/id/sign", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: demo.uid,
            name: demo.name,
            role: demo.role,
            district: demo.district,
            phone: demo.phoneMasked,
          }),
        });
        if (!res.ok) return undefined;
        const json = (await res.json()) as { sig?: string; keyMode?: "prod" | "dev" };
        if (!json.sig) return undefined;
        return { sig: json.sig, keyMode: json.keyMode === "prod" ? "prod" : "dev" };
      } catch {
        return undefined;
      }
    };

    Promise.all([signDemo(DEMO_SELLER), signDemo(DEMO_BUYER)]).then(
      ([sellerTok, buyerTok]) => {
        if (!active) return;
        setSignedDemoSigs({ seller: sellerTok, buyer: buyerTok });
      }
    );

    return () => {
      active = false;
    };
  }, []);

  // Verify decoded QR token against /api/id/verify
  useEffect(() => {
    if (!rawData) return;
    const tokenPayload = decodeUserPayload(rawData);
    if (!tokenPayload || !tokenPayload.sig) return;

    let active = true;
    fetch("/api/id/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: tokenPayload.uid,
        name: tokenPayload.name,
        role: tokenPayload.role,
        district: tokenPayload.district,
        phone: tokenPayload.phoneMasked,
        sig: tokenPayload.sig,
      }),
    })
      .then(async (res) => {
        if (!active) return;
        if (!res.ok) {
          setVerifyResult({ token: rawData, state: "offline", keyMode: null });
          return;
        }
        const json = (await res.json()) as { valid?: boolean; keyMode?: "prod" | "dev" };
        const matchedDemo =
          tokenPayload.uid === DEMO_SELLER.uid &&
          tokenPayload.name === DEMO_SELLER.name &&
          tokenPayload.role === DEMO_SELLER.role &&
          tokenPayload.district === DEMO_SELLER.district &&
          tokenPayload.phoneMasked === DEMO_SELLER.phoneMasked
            ? DEMO_SELLER
            : tokenPayload.uid === DEMO_BUYER.uid &&
                tokenPayload.name === DEMO_BUYER.name &&
                tokenPayload.role === DEMO_BUYER.role &&
                tokenPayload.district === DEMO_BUYER.district &&
                tokenPayload.phoneMasked === DEMO_BUYER.phoneMasked
              ? DEMO_BUYER
              : null;

        const cachedDemoKeyMode =
          matchedDemo?.role === "seller"
            ? signedDemoSigs.seller?.keyMode
            : matchedDemo?.role === "buyer"
              ? signedDemoSigs.buyer?.keyMode
              : undefined;

        const shouldResignDemo =
          Boolean(matchedDemo) &&
          !resignedDemoRef.current.has(rawData) &&
          (!json.valid ||
            (cachedDemoKeyMode === "dev" && json.keyMode === "prod"));

        if (matchedDemo && shouldResignDemo) {
          resignedDemoRef.current.add(rawData);
          try {
            const resignRes = await fetch("/api/id/sign", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                id: matchedDemo.uid,
                name: matchedDemo.name,
                role: matchedDemo.role,
                district: matchedDemo.district,
                phone: matchedDemo.phoneMasked,
              }),
            });
            if (active && resignRes.ok) {
              const resigned = (await resignRes.json()) as {
                sig?: string;
                keyMode?: "prod" | "dev";
              };
              if (resigned.sig) {
                const km = resigned.keyMode === "prod" ? "prod" : "dev";
                setSignedDemoSigs((prev) => ({
                  ...prev,
                  [matchedDemo.role]: { sig: resigned.sig!, keyMode: km },
                }));
                const freshToken = encodeUserPayload(matchedDemo, resigned.sig);
                router.replace(`/id?data=${freshToken}`);
                return;
              }
            }
          } catch {
            // fall through to normal verify result
          }
        }

        setVerifyResult({
          token: rawData,
          state: json.valid ? "verified" : "tampered",
          keyMode: json.keyMode ?? null,
        });
      })
      .catch(() => {
        if (!active) return;
        setVerifyResult({ token: rawData, state: "offline", keyMode: null });
      });

    return () => {
      active = false;
    };
  }, [rawData, router, signedDemoSigs.buyer?.keyMode, signedDemoSigs.seller?.keyMode]);

  const handleVerifyPaste = (e: React.FormEvent) => {
    e.preventDefault();
    const val = pasteValue.trim();
    if (!val) return;
    if (val.includes("/id?data=")) {
      try {
        const u = new URL(val);
        router.push(`/id${u.search}`);
        return;
      } catch {
        // fallback below
      }
    }
    const cleanToken = val.startsWith("data=") ? val.slice(5) : val;
    router.push(`/id?data=${encodeURIComponent(cleanToken)}`);
  };

  const handleLoadDemo = async (demoUser: AgroUserIdentity) => {
    const cached =
      demoUser.role === "seller" ? signedDemoSigs.seller : signedDemoSigs.buyer;
    let sig = cached?.sig;
    if (!sig) {
      try {
        const res = await fetch("/api/id/sign", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: demoUser.uid,
            name: demoUser.name,
            role: demoUser.role,
            district: demoUser.district,
            phone: demoUser.phoneMasked,
          }),
        });
        if (res.ok) {
          const json = (await res.json()) as { sig?: string; keyMode?: "prod" | "dev" };
          sig = json.sig;
          if (sig) {
            const km = json.keyMode === "prod" ? "prod" : "dev";
            setSignedDemoSigs((prev) => ({
              ...prev,
              [demoUser.role]: { sig: sig!, keyMode: km },
            }));
          }
        }
      } catch {
        // offline fallback: load unsigned demo pass
      }
    }
    const token = encodeUserPayload(demoUser, sig);
    router.push(`/id?data=${token}`);
  };

  const handleCopyLink = async () => {
    let sig = user.sig;
    if (!sig) {
      try {
        const res = await fetch("/api/id/sign", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: user.uid,
            name: user.name,
            role: user.role,
            district: user.district,
            phone: user.phoneMasked,
          }),
        });
        if (res.ok) {
          const json = (await res.json()) as { sig?: string };
          sig = json.sig;
        }
      } catch {
        // offline fallback: copy unsigned link
      }
    }
    const token = encodeUserPayload(user, sig);
    const origin =
      typeof window !== "undefined" ? window.location.origin : "https://agronova.in";
    try {
      await navigator.clipboard.writeText(`${origin}/id?data=${token}`);
      setCopiedLink(true);
      emitToast(
        tr(
          "Verification link copied",
          "सत्यापन लिंक कॉपी हुआ",
          "যাচাই লিংক কপি হয়েছে"
        ),
        "success"
      );
      setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <>
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 pb-28">
        <div className="mb-6">
          <div className="kicker-mono">
            {tr(
              "Agro Nova · Mandi gate verification",
              "एग्रो नोवा · मंडी गेट सत्यापन",
              "অ্যাগ্রো নোভা · মান্ডি গেট যাচাই"
            )}
          </div>
          <h1 className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-[#172213]">
            {tr("Verify Buyer & Seller", "खरीदार और विक्रेता जांचें", "ক্রেতা ও বিক্রেতা যাচাই")}{" "}
            <span className="font-editorial">QR Pass</span>
          </h1>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch">
          {/* Left Column (lg:col-span-7): Active Verified Identity Card or Invalid QR Card */}
          <div className="lg:col-span-7">
            {isInvalid ? (
              <div className="agro-card p-8 text-center space-y-4">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#FBECEB] text-[#9E2A2B]">
                  <AlertTriangle className="h-6 w-6" />
                </div>
                <h2 className="text-lg font-bold text-[#172213]">
                  {tr(
                    "Invalid or Unverified User QR",
                    "अमान्य या असत्यापित QR पास",
                    "অবৈধ বা যাচাইবিহীন QR পাস"
                  )}
                </h2>
                <p className="text-xs text-[#4A5544] leading-relaxed max-w-md mx-auto">
                  {tr(
                    "This verification link could not be decoded. Ask the buyer or seller to show a fresh Agro Nova QR code or test a demo pass on the right.",
                    "यह सत्यापन लिंक पढ़ा नहीं जा सका। कृपया नया Agro Nova QR कोड स्कैन करें।",
                    "এই যাচাইকরণ লিংকটি পড়া যায়নি। নতুন Agro Nova QR কোড স্ক্যান করুন।"
                  )}
                </p>
                <div className="flex flex-wrap justify-center gap-3 pt-2">
                  <Link
                    href="/id"
                    className="btn-secondary tap-target inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>{tr("Reset View", "रीसेट करें", "রিসেট করুন")}</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => setIsIdModalOpen(true)}
                    className="btn-primary tap-target inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold cursor-pointer"
                  >
                    <QrCode className="h-3.5 w-3.5" />
                    <span>{tr("My Digital ID", "मेरी डिजिटल ID", "আমার ডিজিটাল আইডি")}</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="agro-card h-full overflow-hidden flex flex-col">
                {/* Top Verified Banner */}
                <div
                  className={`px-6 py-5 ${
                    isSeller
                      ? "bg-[#336021] text-[#F4F2EF]"
                      : "bg-[#E68C3A] text-[#172213]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider ${
                        isSeller
                          ? "bg-white/15 text-[#F4F2EF]"
                          : "bg-[#172213]/12 text-[#172213]"
                      }`}
                    >
                      <AgroNovaLogo size={20} className="rounded-md border-0" />
                      <ShieldCheck className="h-3.5 w-3.5" />
                      <span>
                        {decoded
                          ? tr("QR Verified Trade Pass", "QR सत्यापित ट्रेड पास", "QR যাচাইকৃত ট্রেড পাস")
                          : tr("Active Local Identity", "सक्रिय स्थानीय पहचान", "সক্রিয় স্থানীয় পরিচয়")}
                      </span>
                    </span>
                    <span className="font-mono text-xs font-bold tracking-wider">
                      {isSeller
                        ? tr("SELLER", "विक्रेता", "বিক্রেতা")
                        : tr("BUYER", "खरीदार", "ক্রেতা")}
                    </span>
                  </div>
                  <h2 className="mt-4 text-2xl font-bold tracking-tight">
                    {user.name}
                  </h2>
                  <p
                    className={`mt-1 font-mono text-sm font-semibold tabular-nums ${
                      isSeller ? "text-[#F4F2EF]/90" : "text-[#172213]/85"
                    }`}
                  >
                    {user.uid}
                  </p>
                </div>

                {/* Identity Details */}
                <div className="p-6 space-y-4">
                  {/* HMAC Signature Status Badge */}
                  {decoded && verifyState === "verified" && (
                    <div
                      role="status"
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#336021]/30 bg-[#EBF2E7] px-3.5 py-2.5 text-xs font-bold text-[#336021]"
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <ShieldCheck className="h-4 w-4 shrink-0" />
                        <span>VERIFIED TAMPER-EVIDENT PASS</span>
                      </span>
                      {verifyKeyMode && (
                        <span className="rounded-md bg-white/80 px-2 py-0.5 font-mono text-[11px] uppercase text-[#336021]">
                          HMAC-{verifyKeyMode}
                        </span>
                      )}
                    </div>
                  )}
                  {decoded && verifyState === "tampered" && (
                    <div
                      role="alert"
                      className="flex items-center gap-2 rounded-xl border border-[#9E2A2B]/35 bg-[#FBECEB] px-3.5 py-2.5 text-xs font-bold text-[#9E2A2B]"
                    >
                      <AlertTriangle className="h-4 w-4 shrink-0" />
                      <span>TAMPERED OR UNSIGNED PASS</span>
                    </div>
                  )}
                  {decoded && verifyState === "offline" && (
                    <div
                      role="status"
                      className="flex items-center gap-2 rounded-xl border border-[#E68C3A]/45 bg-[#FDF2E6] px-3.5 py-2.5 text-xs font-bold text-[#9A4A0B]"
                    >
                      <AlertTriangle className="h-4 w-4 shrink-0" />
                      <span>OFFLINE MODE — SIGNATURE CHECK PENDING</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="rounded-xl border border-[#D8D1BD] bg-[#F4F2EF] p-3.5">
                      <div className="flex items-center gap-1.5 text-[11px] text-[#6C7566]">
                        <MapPin className="h-3.5 w-3.5 text-[#336021]" />
                        <span>{tr("District", "जिला", "জেলা")}</span>
                      </div>
                      <div className="mt-1 text-sm font-bold text-[#172213]">
                        {user.district}, West Bengal
                      </div>
                    </div>
                    <div className="rounded-xl border border-[#D8D1BD] bg-[#F4F2EF] p-3.5">
                      <div className="flex items-center gap-1.5 text-[11px] text-[#6C7566]">
                        <Phone className="h-3.5 w-3.5 text-[#336021]" />
                        <span>{tr("Registered Phone", "पंजीकृत फ़ोन", "নিবন্ধিত ফোন")}</span>
                      </div>
                      <div className="mt-1 font-mono text-sm font-bold text-[#172213] tabular-nums">
                        {user.phoneMasked}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between rounded-xl border border-[#D8D1BD] bg-white px-4 py-3 text-xs">
                    <span className="flex items-center gap-1.5 text-[#4A5544]">
                      <Calendar className="h-3.5 w-3.5" />
                      <span>{tr("Member Since", "सदस्य तिथि", "সদস্য হয়েছেন")}</span>
                    </span>
                    <span className="font-mono font-semibold text-[#172213] tabular-nums">
                      {formatMemberDate(user.joinedAt)}
                    </span>
                  </div>

                  <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsIdModalOpen(true)}
                      className="btn-primary tap-target inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold whitespace-nowrap cursor-pointer"
                    >
                      <QrCode className="h-3.5 w-3.5 shrink-0" />
                      <span>{tr("Show / Download QR", "QR देखें / डाउनलोड", "QR দেখুন / ডাউনলোড")}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleCopyLink}
                      className="btn-secondary tap-target inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold whitespace-nowrap cursor-pointer"
                    >
                      {copiedLink ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#336021] shrink-0" />
                          <span>{tr("Link Copied", "लिंक कॉपी हुआ", "লিংক কপি হয়েছে")}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5 text-[#6C7566] shrink-0" />
                          <span>{tr("Copy Verification Link", "लिंक कॉपी करें", "লিংক কপি করুন")}</span>
                        </>
                      )}
                    </button>

                    <Link
                      href="/workspace"
                      className="btn-secondary tap-target inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold whitespace-nowrap transition-colors"
                    >
                      <span>{tr("Open Workspace", "वर्कस्पेस खोलें", "ওয়ার্কস্পেস খুলুন")}</span>
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Column (lg:col-span-5): Verify Any Buyer or Seller QR Panel */}
          <div className="agro-card h-full p-6 lg:col-span-5 flex flex-col justify-between space-y-5">
            <div>
              <h2 className="text-base font-bold text-[#172213] flex items-center gap-2">
                <ScanLine className="h-4 w-4 text-[#336021]" />
                <span>
                  {tr(
                    "Verify Any Buyer or Seller QR",
                    "किसी भी खरीदार/विक्रेता का QR जांचें",
                    "যেকোনো ক্রেতা বা বিক্রেতার QR যাচাই"
                  )}
                </span>
              </h2>
              <p className="mt-1 text-xs text-[#4A5544]">
                {tr(
                  "Scan at the mandi gate or paste an Agro Nova verification URL below.",
                  "मंडी गेट पर स्कैन करें या नीचे Agro Nova सत्यापन लिंक पेस्ट करें।",
                  "মান্ডির গেটে স্ক্যান করুন বা নিচে Agro Nova লিংক পেস্ট করুন।"
                )}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowScanner(true)}
              className="btn-primary tap-target flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs font-semibold shadow-xs cursor-pointer"
            >
              <ScanLine className="h-4 w-4" />
              <span>
                {tr("Scan QR with Live Camera", "लाइव कैमरे से QR स्कैन करें", "লাইভ ক্যামেরায় QR স্ক্যান করুন")}
              </span>
            </button>

            <form onSubmit={handleVerifyPaste} className="space-y-2.5">
              <label className="text-xs font-semibold text-[#4A5544]">
                {tr("Paste Verification Link or Token", "सत्यापन लिंक या टोकन पेस्ट करें", "যাচাই লিংক বা টোকেন দিন")}
              </label>
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Link2 className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#6C7566]" />
                  <input
                    type="text"
                    value={pasteValue}
                    onChange={(e) => setPasteValue(e.target.value)}
                    placeholder="https://.../id?data=..."
                    className="h-11 min-h-[44px] w-full rounded-xl border border-[#D8D1BD] bg-[#F4F2EF]/60 pl-8 pr-3 py-2.5 text-xs text-[#172213] placeholder:text-[#6C7566] focus:border-[#336021] focus:bg-white focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="btn-primary tap-target h-11 rounded-xl px-4 py-2.5 text-xs font-semibold transition-colors cursor-pointer"
                >
                  {tr("Verify Now", "जांचें", "যাচাই")}
                </button>
              </div>
            </form>

            {/* 1-Click Judge Demo Chips */}
            <div className="border-t border-[#D8D1BD]/70 pt-4 space-y-2">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6C7566]">
                {tr("Instant Judge Demo Passes", "तुरंत डेमो पास", "তাৎক্ষণিক ডেমো পাস")}
              </div>
              <div className="grid grid-cols-1 gap-2">
                <button
                  type="button"
                  onClick={() => handleLoadDemo(DEMO_SELLER)}
                  className="tap-target flex items-center justify-between rounded-xl border border-[#336021]/25 bg-[#EBF2E7] px-3.5 py-2.5 text-left text-xs font-semibold text-[#336021] hover:bg-[#336021] hover:text-white transition-colors cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2">
                    <UserCheck className="h-3.5 w-3.5" />
                    <span>
                      {tr(
                        "Load Demo Seller (Birbhum)",
                        "डेमो विक्रेता (बीरभूम)",
                        "ডেমো বিক্রেতা (বীরভূম)"
                      )}
                    </span>
                  </span>
                  <span className="font-mono text-[11px]">AN-SLR-WB</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleLoadDemo(DEMO_BUYER)}
                  className="tap-target flex items-center justify-between rounded-xl border border-[#E68C3A]/45 bg-[#FDF2E6] px-3.5 py-2.5 text-left text-xs font-semibold text-[#9A4A0B] hover:bg-[#E68C3A] hover:text-[#172213] transition-colors cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2">
                    <UserCheck className="h-3.5 w-3.5" />
                    <span>
                      {tr(
                        "Load Demo Buyer (Hooghly FPO)",
                        "डेमो खरीदार (हुगली FPO)",
                        "ডেমো ক্রেতা (হুগলি FPO)"
                      )}
                    </span>
                  </span>
                  <span className="font-mono text-[11px]">AN-BYR-WB</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showScanner && (
        <QrCameraScanner
          onClose={() => setShowScanner(false)}
          onDetected={(url) => {
            setShowScanner(false);
            router.push(url);
          }}
        />
      )}
    </>
  );
}

export default function VerifiedIdPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl px-4 py-12">
          <div className="h-80 animate-pulse rounded-3xl border border-[#D8D1BD] bg-[#ECE8DF]" />
        </div>
      }
    >
      <VerifiedIdContent />
    </Suspense>
  );
}
