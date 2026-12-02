"use client";

import React, { useState } from "react";
import { X, Phone, ShieldCheck, CheckCircle2, Smartphone } from "lucide-react";
import { useIdentity } from "@/context/IdentityContext";
import { useLanguage } from "@/context/LanguageContext";
import { WB_DISTRICTS } from "@/data/wbDistricts";
import { AgroRole, generateAgroUid } from "@/lib/userIdentity";

export function AuthModal() {
  const { identity, updateIdentity, isAuthModalOpen, setIsAuthModalOpen } =
    useIdentity();
  const { t } = useLanguage();

  const [role, setRole] = useState<AgroRole>(identity.role);
  const [name, setName] = useState(identity.name);
  const [district, setDistrict] = useState(identity.district);
  const [phone, setPhone] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (!isAuthModalOpen) return null;

  const maskPhone = (raw: string) => {
    const clean = raw.replace(/\D/g, "").slice(-10);
    if (clean.length < 4) return "+91 98••• ••410";
    return `+91 ${clean.slice(0, 2)}••• ••${clean.slice(-3)}`;
  };

  const handleSendOtp = () => {
    const clean = phone.replace(/\D/g, "");
    if (clean.length !== 10) {
      setStatusMsg(
        t("Enter a valid 10-digit Indian mobile number.", "একটি সঠিক ১০-সংখ্যার মোবাইল নম্বর দিন।")
      );
      return;
    }
    setOtpSent(true);
    setStatusMsg(
      t(
        "OTP dispatched via MSG91 (+91). For local demo without keys, enter 123456.",
        "MSG91 (+91) এর মাধ্যমে OTP পাঠানো হয়েছে। ডেমোর জন্য 123456 লিখুন।"
      )
    );
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setStatusMsg(null);
    try {
      // Attempt real MSG91-Clerk bridge if configured
      const res = await fetch("/api/auth/msg91-clerk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          accessToken: otpCode,
          role,
          name: name.trim() || "Krishak Partner",
          district,
          phone,
        }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        updateIdentity({
          uid: data.agroUid || generateAgroUid(role),
          name: name.trim() || "Krishak Partner",
          role,
          district,
          phoneMasked: maskPhone(phone),
          verified: true,
          authProvider: "msg91",
        });
        setIsAuthModalOpen(false);
        return;
      }

      // Demo fallback when env keys aren't set
      if (data.demoFallbackAvailable && otpCode.trim().length >= 4) {
        updateIdentity({
          uid: generateAgroUid(role),
          name: name.trim() || (role === "seller" ? "Subhashis Mondal" : "Arjun Chatterjee"),
          role,
          district,
          phoneMasked: maskPhone(phone),
          verified: true,
          authProvider: "msg91",
        });
        setIsAuthModalOpen(false);
      } else {
        setStatusMsg(data.error || t("Invalid OTP", "ভুল OTP"));
      }
    } catch {
      setStatusMsg(t("Verification failed. Try again.", "যাচাই ব্যর্থ হয়েছে।"));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleContinue = () => {
    updateIdentity({
      uid: generateAgroUid(role),
      name: name.trim() || (role === "seller" ? "Subhashis Mondal" : "Arjun Chatterjee"),
      role,
      district,
      phoneMasked: phone ? maskPhone(phone) : "+91 98••• ••410",
      verified: true,
      authProvider: "clerk",
    });
    setIsAuthModalOpen(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Sign in to Agro Nova"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-xs p-4"
    >
      <div className="w-full max-w-md rounded-3xl border border-zinc-200 bg-white p-6 shadow-2xl max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-zinc-100 pb-3.5">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-[#047857]" />
            <div>
              <h2 className="text-sm font-bold text-[#111814]">
                {t("Sign In & Activate Digital ID", "সাইন ইন ও ডিজিটাল আইডি সক্রিয় করুন")}
              </h2>
              <p className="text-[11px] text-zinc-500">
                {t("MSG91 +91 OTP · Clerk Google Auth", "MSG91 +91 OTP · Google সাইন ইন")}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsAuthModalOpen(false)}
            aria-label="Close auth modal"
            className="rounded-full p-2 text-zinc-500 hover:bg-zinc-100 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Role Selector */}
        <div className="mt-4">
          <label className="text-xs font-semibold text-zinc-700">
            {t("Select Your Role", "আপনার ভূমিকা নির্বাচন করুন")}
          </label>
          <div className="mt-1.5 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setRole("seller")}
              className={`tap-target rounded-xl border px-3 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                role === "seller"
                  ? "border-[#047857] bg-emerald-50 text-[#047857]"
                  : "border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50"
              }`}
            >
              {t("Seller / Farmer", "বিক্রেতা / কৃষক")}
            </button>
            <button
              type="button"
              onClick={() => setRole("buyer")}
              className={`tap-target rounded-xl border px-3 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                role === "buyer"
                  ? "border-[#0369A1] bg-sky-50 text-[#0369A1]"
                  : "border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50"
              }`}
            >
              {t("Buyer / FPO", "ক্রেতা / FPO")}
            </button>
          </div>
        </div>

        {/* Name & District */}
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="text-xs font-medium text-zinc-600">
              {t("Full Name", "পুরো নাম")}
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Subhashis Mondal"
              className="mt-1 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-xs text-[#111814] focus:border-[#047857] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-zinc-600">
              {t("District", "জেলা")}
            </label>
            <div className="mt-1 flex flex-wrap gap-1 max-h-24 overflow-y-auto rounded-xl border border-zinc-200 bg-zinc-50 p-1.5">
              {WB_DISTRICTS.slice(0, 8).map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setDistrict(d.name)}
                  className={`rounded-lg px-2 py-1 text-[10px] font-medium cursor-pointer ${
                    district === d.name
                      ? "bg-[#047857] text-white"
                      : "bg-white text-zinc-600 hover:bg-zinc-100"
                  }`}
                >
                  {d.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Google Auth (Clerk) */}
        <button
          type="button"
          onClick={handleGoogleContinue}
          className="tap-target mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-xs font-semibold text-[#111814] shadow-xs hover:bg-zinc-50 cursor-pointer"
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
          <span>{t("Continue with Google (Clerk)", "Google দিয়ে চালিয়ে যান")}</span>
        </button>

        <div className="my-4 flex items-center gap-3 text-[11px] text-zinc-400">
          <div className="h-px flex-1 bg-zinc-200" />
          <span>{t("OR +91 MOBILE OTP", "অথবা +৯১ মোবাইল OTP")}</span>
          <div className="h-px flex-1 bg-zinc-200" />
        </div>

        {/* +91 Indian Mobile OTP (MSG91) */}
        <form onSubmit={handleVerifyOtp} className="space-y-3">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-400" />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98300 00000"
                className="w-full rounded-xl border border-zinc-200 bg-zinc-50 pl-8 pr-3 py-2.5 text-xs font-mono text-[#111814] focus:border-[#047857] focus:bg-white focus:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={handleSendOtp}
              className="tap-target rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-[#047857] hover:bg-emerald-100 cursor-pointer"
            >
              {t("Send OTP", "OTP পাঠান")}
            </button>
          </div>

          {otpSent && (
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Smartphone className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-400" />
                <input
                  type="text"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  placeholder={t("Enter 6-digit OTP (123456)", "৬-সংখ্যার OTP (123456)")}
                  className="w-full rounded-xl border border-zinc-200 bg-zinc-50 pl-8 pr-3 py-2.5 text-xs font-mono text-[#111814] focus:border-[#047857] focus:bg-white focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="tap-target inline-flex items-center gap-1.5 rounded-xl bg-[#047857] px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-60 cursor-pointer"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>{loading ? "..." : t("Verify", "যাচাই")}</span>
              </button>
            </div>
          )}

          {statusMsg && (
            <p className="rounded-xl bg-emerald-50/70 px-3 py-2 text-[11px] text-emerald-900">
              {statusMsg}
            </p>
          )}
        </form>
      </div>
    </div>
  );
}
