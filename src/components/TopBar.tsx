"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  CloudSun,
  Camera,
  Store,
  QrCode,
  RotateCcw,
  UserCheck,
} from "lucide-react";
import { useIdentity } from "@/context/IdentityContext";
import { useLanguage } from "@/context/LanguageContext";
import { getShortUid } from "@/lib/userIdentity";

export function TopBar() {
  const pathname = usePathname();
  const { lang, setLang, t } = useLanguage();
  const {
    identity,
    isLoaded,
    setIsIdModalOpen,
    setIsAuthModalOpen,
    triggerReplayIntro,
  } = useIdentity();

  const navLinks = [
    { href: "/", label: t("Overview", "হোম") },
    { href: "/#tools", label: t("Tools", "টুলস") },
    { href: "/#rural-impact", label: t("Rural Impact", "গ্রামীণ প্রভাব") },
    { href: "/workspace", label: t("Workspace", "ওয়ার্কস্পেস") },
    { href: "/id", label: t("Verify ID", "আইডি যাচাই") },
  ];

  const shortId = getShortUid(identity.uid);
  const roleLabel =
    identity.role === "seller"
      ? t("Seller", "বিক্রেতা")
      : t("Buyer", "ক্রেতা");

  const initials = identity.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-zinc-200/80 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          {/* Top-Left: Custom Geometric SVG Leaf Emblem + Brand */}
          <Link
            href="/"
            className="flex items-center gap-2.5 shrink-0 focus:outline-none"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#047857] text-white shadow-xs">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-5 w-5"
                aria-hidden="true"
              >
                <path
                  d="M12 3C7.5 3 4 6.8 4 11.5C4 16.2 7.5 20 12 20C16.5 20 20 16.2 20 11.5C20 8.5 18.6 5.8 16.2 4.2"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <path
                  d="M12 20V9M12 14L16.5 9.5M12 12L8.5 8.5"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <div className="flex flex-col leading-none">
              <span className="text-base font-bold tracking-tight text-[#111814]">
                Agro Nova
              </span>
              <span className="text-[10px] font-medium uppercase tracking-wider text-emerald-700">
                Seed to Sale
              </span>
            </div>
          </Link>

          {/* Center Navigation (Desktop) */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-1 rounded-full border border-zinc-200/70 bg-zinc-50/70 px-2 py-1"
          >
            {navLinks.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href.replace("/#", "/"));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    active && !item.href.includes("#")
                      ? "bg-white text-[#111814] shadow-xs"
                      : "text-zinc-600 hover:text-[#111814]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Top-Right: EN | বাংলা Pill, Replay Intro, Account Identity Pill */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Language Toggle */}
            <div
              role="group"
              aria-label="Language Selector"
              className="flex items-center rounded-full border border-zinc-200 bg-zinc-100/80 p-0.5 text-xs"
            >
              <button
                type="button"
                onClick={() => setLang("en")}
                className={`rounded-full px-2.5 py-1 font-medium transition-colors cursor-pointer ${
                  lang === "en"
                    ? "bg-white text-[#111814] shadow-xs"
                    : "text-zinc-500 hover:text-zinc-800"
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang("bn")}
                className={`rounded-full px-2.5 py-1 font-medium transition-colors cursor-pointer ${
                  lang === "bn"
                    ? "bg-white text-[#111814] shadow-xs"
                    : "text-zinc-500 hover:text-zinc-800"
                }`}
              >
                বাংলা
              </button>
            </div>

            {/* Replay Intro Button */}
            <button
              type="button"
              onClick={triggerReplayIntro}
              title={t("Replay Intro", "ইন্ট্রো দেখুন")}
              aria-label={t("Replay Intro", "ইন্ট্রো দেখুন")}
              className="hidden sm:inline-flex h-9 w-9 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50 hover:text-[#047857] transition-colors cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
            </button>

            {/* Account Identity Pill */}
            <button
              type="button"
              onClick={() => setIsIdModalOpen(true)}
              className="flex items-center gap-2 rounded-full border border-zinc-200 bg-white pl-1.5 pr-3 py-1 shadow-xs hover:border-emerald-300 hover:bg-emerald-50/30 transition-colors cursor-pointer"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-700 text-[11px] font-bold text-white shrink-0">
                {isLoaded ? initials : "AN"}
              </span>
              <span className="hidden sm:flex flex-col items-start leading-tight text-left">
                <span className="text-xs font-semibold text-[#111814] max-w-[110px] truncate">
                  {isLoaded ? identity.name : "Guest Farmer"}
                </span>
                <span className="flex items-center gap-1 text-[10px] font-mono text-zinc-500 tabular-nums">
                  <span
                    className={`font-sans font-semibold ${
                      identity.role === "seller"
                        ? "text-emerald-700"
                        : "text-sky-700"
                    }`}
                  >
                    {roleLabel}
                  </span>
                  <span>·</span>
                  <span>{shortId}</span>
                </span>
              </span>
              <QrCode className="h-3.5 w-3.5 text-emerald-700 sm:hidden" />
            </button>

            {/* Sign In button for guests */}
            {identity.authProvider === "guest" && (
              <button
                type="button"
                onClick={() => setIsAuthModalOpen(true)}
                className="hidden lg:inline-flex items-center gap-1.5 rounded-full bg-[#111814] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                <UserCheck className="h-3.5 w-3.5" />
                <span>{t("Sign In", "সাইন ইন")}</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Floating Frosted-Glass Bottom Pill Dock (< 768px) */}
      <nav
        aria-label="Mobile Quick Navigation"
        className="fixed bottom-3 left-1/2 z-40 flex -translate-x-1/2 items-center gap-1 rounded-full border border-zinc-200/90 bg-white/90 px-2.5 py-1.5 shadow-[0_10px_30px_-8px_rgba(15,23,42,0.18)] backdrop-blur-md md:hidden"
      >
        <Link
          href="/"
          className={`flex flex-col items-center justify-center rounded-full px-3 py-1.5 text-[10px] font-medium transition-colors ${
            pathname === "/"
              ? "bg-emerald-50 text-[#047857]"
              : "text-zinc-600 hover:text-[#111814]"
          }`}
        >
          <Home className="h-4 w-4 mb-0.5" />
          <span>{t("Home", "হোম")}</span>
        </Link>
        <Link
          href="/workspace?tab=overview"
          className="flex flex-col items-center justify-center rounded-full px-3 py-1.5 text-[10px] font-medium text-zinc-600 hover:text-[#047857]"
        >
          <CloudSun className="h-4 w-4 mb-0.5" />
          <span>{t("Weather", "আবহাওয়া")}</span>
        </Link>
        <Link
          href="/workspace?tab=doctor"
          className="flex flex-col items-center justify-center rounded-full px-3 py-1.5 text-[10px] font-medium text-zinc-600 hover:text-[#047857]"
        >
          <Camera className="h-4 w-4 mb-0.5" />
          <span>{t("Doctor", "ডাক্তার")}</span>
        </Link>
        <Link
          href="/workspace?tab=mandi"
          className="flex flex-col items-center justify-center rounded-full px-3 py-1.5 text-[10px] font-medium text-zinc-600 hover:text-[#047857]"
        >
          <Store className="h-4 w-4 mb-0.5" />
          <span>{t("Mandi", "মান্ডি")}</span>
        </Link>
        <button
          type="button"
          onClick={() => setIsIdModalOpen(true)}
          className="flex flex-col items-center justify-center rounded-full px-3 py-1.5 text-[10px] font-medium text-[#047857] bg-emerald-50/70 whitespace-nowrap cursor-pointer"
        >
          <QrCode className="h-4 w-4 mb-0.5" />
          <span className="whitespace-nowrap">{t("ID QR", "আইডি")}</span>
        </button>
      </nav>
    </>
  );
}
