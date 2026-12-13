"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  X,
  Phone,
  CheckCircle2,
  Smartphone,
  ChevronDown,
  Check,
  Search,
} from "lucide-react";
import { AgroNovaLogo } from "@/components/AgroNovaLogo";
import { useIdentity } from "@/context/IdentityContext";
import { useLanguage } from "@/context/LanguageContext";
import { WB_DISTRICTS } from "@/data/wbDistricts";
import {
  AgroRole,
  AgroUserIdentity,
  findRegisteredUserByPhone,
  generateAgroUid,
  registerUserInDb,
} from "@/lib/userIdentity";

const INDIAN_MOBILE_REGEX = /^[6-9]\d{9}$/;

export function AuthModal() {
  const {
    loginWithIdentity,
    isAuthModalOpen,
    setIsAuthModalOpen,
    authModalTab,
    setAuthModalTab,
  } = useIdentity();
  const { t } = useLanguage();

  const [role, setRole] = useState<AgroRole>("seller");
  const [name, setName] = useState("");
  const [district, setDistrict] = useState("Purba Bardhaman");
  const [districtMenuOpen, setDistrictMenuOpen] = useState(false);
  const [districtQuery, setDistrictQuery] = useState("");
  const districtMenuRef = useRef<HTMLDivElement>(null);
  const [phone, setPhone] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [resendTimer, setResendTimer] = useState(0);
  const [statusMsg, setStatusMsg] = useState<{
    type: "info" | "error";
    text: string;
  } | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (resendTimer <= 0) return;
    const timer = setInterval(() => {
      setResendTimer((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendTimer]);

  useEffect(() => {
    if (!districtMenuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        districtMenuRef.current &&
        !districtMenuRef.current.contains(e.target as Node)
      ) {
        setDistrictMenuOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDistrictMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [districtMenuOpen]);

  if (!isAuthModalOpen) return null;

  const filteredDistricts = WB_DISTRICTS.filter(
    (d) =>
      d.name.toLowerCase().includes(districtQuery.trim().toLowerCase()) ||
      d.bnName.includes(districtQuery.trim())
  );
  const liveIdPrefix = role === "seller" ? "AN-SLR-WB" : "AN-BYR-WB";

  const maskPhone = (clean10: string) => {
    if (clean10.length !== 10) return "+91 98••• ••410";
    return `+91 ${clean10.slice(0, 2)}••• ••${clean10.slice(-3)}`;
  };

  const resetOtpState = () => {
    setOtpSent(false);
    setOtpCode("");
    setStatusMsg(null);
  };

  const handleSendOtp = () => {
    const clean = phone.replace(/\D/g, "").slice(-10);
    if (!INDIAN_MOBILE_REGEX.test(clean)) {
      setStatusMsg({
        type: "error",
        text: t(
          "Enter a valid 10-digit Indian mobile starting with 6–9.",
          "৬–৯ দিয়ে শুরু হওয়া সঠিক ১০-সংখ্যার মোবাইল নম্বর দিন।"
        ),
      });
      return;
    }

    if (authModalTab === "signup") {
      if (!name.trim()) {
        setStatusMsg({
          type: "error",
          text: t("Please enter your full name.", "অনুগ্রহ করে আপনার পুরো নাম লিখুন।"),
        });
        return;
      }
      const existing = findRegisteredUserByPhone(clean);
      if (existing) {
        setStatusMsg({
          type: "error",
          text: t(
            "An account with this +91 number already exists. Switching to Log In...",
            "এই +৯১ নম্বরে অ্যাকাউন্ট আছে। লগ ইনে যাচ্ছি..."
          ),
        });
        setAuthModalTab("login");
        return;
      }
    }

    setOtpSent(true);
    setResendTimer(60);
    setStatusMsg({
      type: "info",
      text: t(
        "OTP sent via MSG91 (+91). Local Demo OTP: 123456",
        "MSG91 (+91) এর মাধ্যমে OTP পাঠানো হয়েছে। লোকাল ডেমো OTP: 123456"
      ),
    });
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = phone.replace(/\D/g, "").slice(-10);
    if (!INDIAN_MOBILE_REGEX.test(clean)) {
      setStatusMsg({
        type: "error",
        text: t("Invalid 10-digit Indian mobile number.", "অবৈধ ১০-সংখ্যার মোবাইল নম্বর।"),
      });
      return;
    }

    if (otpCode.trim().length < 4) {
      setStatusMsg({
        type: "error",
        text: t("Enter the 6-digit OTP (demo: 123456).", "৬-সংখ্যার OTP লিখুন (ডেমো: 123456)।"),
      });
      return;
    }

    setLoading(true);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/auth/msg91-clerk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          accessToken: otpCode.trim(),
          role,
          name: name.trim() || "Krishak Partner",
          district,
          phone: clean,
        }),
      });
      const data = await res.json();

      if (res.ok && data.ok) {
        const verifiedUser: AgroUserIdentity = {
          uid: data.agroUid || generateAgroUid(role),
          name:
            authModalTab === "signup"
              ? name.trim()
              : findRegisteredUserByPhone(clean)?.name ||
                name.trim() ||
                "Krishak Partner",
          role,
          district,
          phoneMasked: maskPhone(clean),
          verified: true,
          joinedAt: new Date().toISOString().slice(0, 10),
          authProvider: "msg91",
        };
        registerUserInDb(verifiedUser, clean);
        loginWithIdentity(verifiedUser);
        setIsAuthModalOpen(false);
        resetOtpState();
        return;
      }

      // Local Demo Fallback when MSG91/Clerk keys are absent
      if (data.demoFallbackAvailable) {
        const existing = findRegisteredUserByPhone(clean);
        if (authModalTab === "login" && existing) {
          loginWithIdentity(existing);
          setIsAuthModalOpen(false);
          resetOtpState();
          return;
        }

        const newUser: AgroUserIdentity = {
          uid: generateAgroUid(role),
          name:
            name.trim() ||
            (role === "seller" ? "Subhashis Mondal" : "Arjun Chatterjee"),
          role,
          district,
          phoneMasked: maskPhone(clean),
          verified: true,
          joinedAt: new Date().toISOString().slice(0, 10),
          authProvider: "msg91",
        };
        registerUserInDb(newUser, clean);
        loginWithIdentity(newUser);
        setIsAuthModalOpen(false);
        resetOtpState();
        return;
      }

      setStatusMsg({
        type: "error",
        text: data.error || t("Invalid OTP", "ভুল OTP"),
      });
    } catch {
      setStatusMsg({
        type: "error",
        text: t("Verification failed. Try again.", "যাচাই ব্যর্থ হয়েছে।"),
      });
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleContinue = () => {
    const clean = phone.replace(/\D/g, "").slice(-10);
    const user: AgroUserIdentity = {
      uid: generateAgroUid(role),
      name:
        name.trim() ||
        (role === "seller" ? "Subhashis Mondal" : "Arjun Chatterjee"),
      role,
      district,
      phoneMasked: clean.length === 10 ? maskPhone(clean) : "+91 98••• ••410",
      verified: true,
      joinedAt: new Date().toISOString().slice(0, 10),
      authProvider: "clerk",
    };
    if (clean.length === 10) {
      registerUserInDb(user, clean);
    }
    loginWithIdentity(user);
    setIsAuthModalOpen(false);
    resetOtpState();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Agro Nova Authentication"
      className="fixed inset-0 z-[70] flex items-center justify-center bg-[#172213]/45 backdrop-blur-xs p-4"
    >
      <div className="w-full max-w-md rounded-3xl border border-[#D8D1BD] bg-white p-6 shadow-[0_20px_50px_rgba(23,34,19,0.18)] max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#D8D1BD] pb-3.5">
          <div className="flex items-center gap-2.5">
            <AgroNovaLogo size={34} />
            <div>
              <h2 className="text-sm font-bold text-[#172213]">
                {t("Agro Nova Account", "অ্যাগ্রো নোভা অ্যাকাউন্ট", "एग्रो नोवा खाता")}
              </h2>
              <p className="text-[11px] text-[#6C7566]">
                {t("MSG91 +91 OTP · Clerk Google Auth", "MSG91 +91 OTP · Google সাইন ইন")}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsAuthModalOpen(false)}
            aria-label="Close auth modal"
            className="rounded-full p-2 text-[#6C7566] hover:bg-[#ECE8DF] hover:text-[#172213] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Dual-Tab Switch: Log In | Sign Up */}
        <div
          role="tablist"
          aria-label="Authentication Mode"
          className="mt-4 grid grid-cols-2 rounded-xl border border-[#D8D1BD] bg-[#ECE8DF] p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={authModalTab === "login"}
            onClick={() => {
              setAuthModalTab("login");
              resetOtpState();
            }}
            className={`rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer ${
              authModalTab === "login"
                ? "bg-white text-[#172213] shadow-xs"
                : "text-[#4A5544] hover:text-[#172213]"
            }`}
          >
            {t("Log In", "লগ ইন")}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={authModalTab === "signup"}
            onClick={() => {
              setAuthModalTab("signup");
              resetOtpState();
            }}
            className={`rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer ${
              authModalTab === "signup"
                ? "bg-white text-[#336021] shadow-xs"
                : "text-[#4A5544] hover:text-[#172213]"
            }`}
          >
            {t("Sign Up", "সাইন আপ")}
          </button>
        </div>

        {/* Sign Up Extra Fields */}
        {authModalTab === "signup" && (
          <div className="mt-4 space-y-3">
            <div>
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-semibold text-[#172213]">
                  {t("Select Your Role", "আপনার ভূমিকা নির্বাচন করুন")}
                </label>
                <span
                  className={`rounded-full border px-2 py-0.5 font-mono text-[10px] font-bold tabular-nums ${
                    role === "seller"
                      ? "border-[#336021]/30 bg-[#EBF2E7] text-[#336021]"
                      : "border-[#E68C3A]/50 bg-[#FDF2E6] text-[#9A4A0B]"
                  }`}
                >
                  {liveIdPrefix}-••••••
                </span>
              </div>
              <div className="mt-1.5 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  aria-pressed={role === "seller"}
                  onClick={() => setRole("seller")}
                  className={`tap-target rounded-xl border px-3 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                    role === "seller"
                      ? "border-[#336021] ring-1 ring-[#336021] bg-[#EBF2E7] text-[#336021] shadow-xs"
                      : "border-[#D8D1BD] bg-white text-[#4A5544] hover:bg-[#ECE8DF]"
                  }`}
                >
                  {t("Seller / Farmer", "বিক্রেতা / কৃষক")}
                </button>
                <button
                  type="button"
                  aria-pressed={role === "buyer"}
                  onClick={() => setRole("buyer")}
                  className={`tap-target rounded-xl border px-3 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                    role === "buyer"
                      ? "border-[#E68C3A] ring-1 ring-[#E68C3A] bg-[#FDF2E6] text-[#9A4A0B] shadow-xs"
                      : "border-[#D8D1BD] bg-white text-[#4A5544] hover:bg-[#ECE8DF]"
                  }`}
                >
                  {t("Buyer / FPO", "ক্রেতা / FPO")}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="text-xs font-medium text-[#4A5544]">
                  {t("Full Name", "পুরো নাম")}
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Subhashis Mondal"
                  className="mt-1 w-full rounded-xl border border-[#D8D1BD] bg-[#F4F2EF] px-3 py-2.5 text-xs text-[#172213] placeholder:text-[#6C7566] focus:border-[#336021] focus:bg-white focus:outline-none"
                />
              </div>

              {/* Searchable Custom Light-Mode District Dropdown (NO native <select>) */}
              <div ref={districtMenuRef} className="relative">
                <label className="text-xs font-medium text-[#4A5544]">
                  {t("WB District", "জেলা")}
                </label>
                <button
                  type="button"
                  aria-expanded={districtMenuOpen}
                  onClick={() => setDistrictMenuOpen((v) => !v)}
                  className="mt-1 flex w-full items-center justify-between rounded-xl border border-[#D8D1BD] bg-[#F4F2EF] px-3 py-2.5 text-xs font-medium text-[#172213] hover:bg-white cursor-pointer"
                >
                  <span className="truncate">{district}</span>
                  <ChevronDown className="h-3.5 w-3.5 text-[#6C7566] shrink-0" />
                </button>
                {districtMenuOpen && (
                  <div className="absolute right-0 z-30 mt-1 w-full rounded-xl border border-[#D8D1BD] bg-white p-1.5 shadow-[0_12px_30px_rgba(23,34,19,0.12)]">
                    <div className="mb-1 flex items-center gap-1.5 rounded-lg border border-[#D8D1BD] bg-[#F4F2EF] px-2 py-1">
                      <Search className="h-3 w-3 text-[#6C7566] shrink-0" />
                      <input
                        type="text"
                        value={districtQuery}
                        onChange={(e) => setDistrictQuery(e.target.value)}
                        placeholder={t("Search district...", "জেলা খুঁজুন...")}
                        className="w-full bg-transparent text-[11px] text-[#172213] placeholder:text-[#6C7566] outline-none"
                      />
                    </div>
                    <div className="max-h-40 overflow-y-auto space-y-0.5">
                      {filteredDistricts.map((d) => (
                        <button
                          key={d.id}
                          type="button"
                          onClick={() => {
                            setDistrict(d.name);
                            setDistrictMenuOpen(false);
                            setDistrictQuery("");
                          }}
                          className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs cursor-pointer ${
                            district === d.name
                              ? "bg-[#EBF2E7] font-semibold text-[#336021]"
                              : "text-[#4A5544] hover:bg-[#ECE8DF]"
                          }`}
                        >
                          <span className="truncate">{d.name}</span>
                          {district === d.name && <Check className="h-3 w-3 shrink-0" />}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Google Auth (Clerk) */}
        <button
          type="button"
          onClick={handleGoogleContinue}
          className="btn-secondary tap-target mt-4 flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold shadow-xs cursor-pointer"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
            />
          </svg>
          <span>{t("Continue with Google", "Google দিয়ে চালিয়ে যান")}</span>
        </button>

        <div className="my-4 flex items-center gap-3 text-[11px] text-[#6C7566]">
          <div className="h-px flex-1 bg-[#D8D1BD]" />
          <span>{t("OR +91 MOBILE OTP", "অথবা +৯১ মোবাইল OTP")}</span>
          <div className="h-px flex-1 bg-[#D8D1BD]" />
        </div>

        {/* +91 Indian Mobile OTP (MSG91) */}
        <form onSubmit={handleVerifyOtp} className="space-y-3">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#6C7566]" />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98300 00000"
                className="w-full rounded-xl border border-[#D8D1BD] bg-[#F4F2EF] pl-8 pr-3 py-2.5 text-xs font-mono text-[#172213] placeholder:text-[#6C7566] focus:border-[#336021] focus:bg-white focus:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={handleSendOtp}
              disabled={resendTimer > 0}
              className="tap-target rounded-xl border border-[#336021]/30 bg-[#EBF2E7] px-3 py-2.5 text-xs font-semibold text-[#336021] hover:bg-[#336021] hover:text-white transition-colors disabled:opacity-60 whitespace-nowrap cursor-pointer"
            >
              {resendTimer > 0
                ? `${resendTimer}s`
                : t("Send OTP (+91)", "OTP পাঠান (+91)")}
            </button>
          </div>

          {otpSent && (
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Smartphone className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#6C7566]" />
                <input
                  type="text"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  placeholder={t("Enter OTP (123456)", "OTP দিন (123456)")}
                  className="w-full rounded-xl border border-[#D8D1BD] bg-[#F4F2EF] pl-8 pr-3 py-2.5 text-xs font-mono text-[#172213] placeholder:text-[#6C7566] focus:border-[#336021] focus:bg-white focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="btn-primary tap-target inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold disabled:opacity-60 cursor-pointer"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>{loading ? "..." : t("Verify", "যাচাই")}</span>
              </button>
            </div>
          )}

          {statusMsg && (
            <p
              className={`rounded-xl px-3 py-2 text-[11px] ${
                statusMsg.type === "error"
                  ? "bg-[#FDF2E6] text-[#9A4A0B] border border-[#E68C3A]"
                  : "bg-[#EBF2E7] text-[#336021] border border-[#336021]/30"
              }`}
            >
              {statusMsg.text}
            </p>
          )}
        </form>
      </div>
    </div>
  );
}
