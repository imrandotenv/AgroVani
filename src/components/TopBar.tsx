"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, CloudSun, Camera, Store, QrCode } from "lucide-react";
import { useIdentity } from "@/context/IdentityContext";
import { useLanguage } from "@/context/LanguageContext";
import { getShortUid } from "@/lib/userIdentity";
import { AgroNovaLogo } from "@/components/AgroNovaLogo";

export function TopBar() {
  const pathname = usePathname();
  const { lang, setLang, tr } = useLanguage();
  const {
    identity,
    isAuthenticated,
    isLoaded,
    isIdModalOpen,
    isAuthModalOpen,
    setIsIdModalOpen,
    openAuthModal,
  } = useIdentity();

  const [hidden, setHidden] = useState(false);
  const lastScrollYRef = useRef(0);
  const pauseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    lastScrollYRef.current = window.scrollY;

    const handleScroll = () => {
      const currentY = window.scrollY;
      const deltaY = currentY - lastScrollYRef.current;
      lastScrollYRef.current = currentY;

      if (pauseTimerRef.current) {
        clearTimeout(pauseTimerRef.current);
      }

      if (currentY < 40 || deltaY < -4) {
        setHidden(false);
      } else if (deltaY > 6 && currentY > 80) {
        setHidden(true);
      }

      // Reveal header smoothly when scrolling pauses (600ms idle)
      pauseTimerRef.current = setTimeout(() => {
        setHidden(false);
      }, 600);
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (e.clientY <= 24) {
        setHidden(false);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("mousemove", handleMouseMove, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("mousemove", handleMouseMove);
      if (pauseTimerRef.current) {
        clearTimeout(pauseTimerRef.current);
      }
    };
  }, []);

  const isHeaderVisible = !hidden || isAuthModalOpen || isIdModalOpen;

  const navLinks = [
    { href: "/", label: tr("Overview", "होम", "হোম") },
    { href: "/#tools", label: tr("Tools", "टूल्स", "টুলস") },
    { href: "/#field-matrix", label: tr("Field Matrix", "फील्ड मैट्रिक्स", "ফিল্ড ম্যাট্রিক্স") },
    { href: "/workspace", label: tr("Workspace", "वर्कस्पेस", "ওয়ার্কস্পেস") },
    { href: "/id", label: tr("Verify ID", "ID जांचें", "আইডি যাচাই") },
  ];

  const shortId = getShortUid(identity.uid);
  const roleLabel =
    identity.role === "seller"
      ? tr("Seller", "विक्रेता", "বিক্রেতা")
      : tr("Buyer", "खरीदार", "ক্রেতা");

  const initials = identity.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <>
      <header
        className={`sticky top-0 z-40 w-full border-b border-zinc-200/80 bg-white/90 backdrop-blur-xl shadow-[0_8px_24px_-12px_rgba(15,23,42,0.12)] transition-transform duration-300 ease-out safe-top ${
          isHeaderVisible ? "translate-y-0" : "-translate-y-full"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-1.5 sm:gap-3 px-2.5 sm:px-6 lg:px-8">
          {/* Top-Left: Custom Agro Nova SVG Logo + Brand */}
          <Link
            href="/"
            className="flex items-center gap-2 shrink-0 focus:outline-none"
          >
            <AgroNovaLogo size={38} className="h-8 w-8 sm:h-9 sm:w-9" />
            <div className="flex flex-col leading-none">
              <span className="text-xs sm:text-base font-bold tracking-tight text-[#111814] whitespace-nowrap">
                Agro Nova
              </span>
              <span className="hidden xs:inline sm:inline text-[9px] sm:text-[10px] font-medium uppercase tracking-wider text-emerald-700 whitespace-nowrap">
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

          {/* Top-Right: EN | हिन्दी | বাংলা Pill + Always-Visible Log In / Sign Up OR Account Pill */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            {/* Trilingual Language Toggle */}
            <div
              role="group"
              aria-label="Language Selector"
              className="flex items-center rounded-full border border-zinc-200 bg-zinc-100/80 p-0.5 text-[10px] sm:text-xs"
            >
              <button
                type="button"
                onClick={() => setLang("en")}
                className={`rounded-full px-1.5 sm:px-2.5 py-1 font-medium transition-colors cursor-pointer ${
                  lang === "en"
                    ? "bg-white text-[#111814] shadow-xs"
                    : "text-zinc-500 hover:text-zinc-800"
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang("hi")}
                className={`rounded-full px-1.5 sm:px-2.5 py-1 font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  lang === "hi"
                    ? "bg-white text-[#111814] shadow-xs"
                    : "text-zinc-500 hover:text-zinc-800"
                }`}
              >
                हिन्दी
              </button>
              <button
                type="button"
                onClick={() => setLang("bn")}
                className={`rounded-full px-1.5 sm:px-2.5 py-1 font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  lang === "bn"
                    ? "bg-white text-[#111814] shadow-xs"
                    : "text-zinc-500 hover:text-zinc-800"
                }`}
              >
                বাংলা
              </button>
            </div>

            {isLoaded && isAuthenticated ? (
              /* Logged-In Account Identity Pill */
              <button
                type="button"
                onClick={() => setIsIdModalOpen(true)}
                className="flex items-center gap-1.5 sm:gap-2 rounded-full border border-zinc-200 bg-white pl-1.5 pr-2 sm:pr-3 py-1 shadow-xs hover:border-emerald-300 hover:bg-emerald-50/30 transition-colors cursor-pointer"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-700 text-[11px] font-bold text-white shrink-0">
                  {initials}
                </span>
                <span className="flex flex-col items-start leading-tight text-left">
                  <span className="text-[11px] sm:text-xs font-semibold text-[#111814] max-w-[68px] sm:max-w-[120px] truncate">
                    {identity.name}
                  </span>
                  <span className="flex items-center gap-1 text-[9px] sm:text-[10px] font-mono text-zinc-500 tabular-nums">
                    <span
                      className={`font-sans font-semibold ${
                        identity.role === "seller"
                          ? "text-emerald-700"
                          : "text-amber-700"
                      }`}
                    >
                      {roleLabel}
                    </span>
                    <span className="hidden sm:inline">·</span>
                    <span className="hidden sm:inline">{shortId}</span>
                  </span>
                </span>
                <QrCode className="h-3.5 w-3.5 text-emerald-700 shrink-0" />
              </button>
            ) : (
              /* Always-Visible Log In & Sign Up Buttons (Desktop & Mobile) */
              <div className="flex items-center gap-1 sm:gap-1.5">
                <button
                  type="button"
                  onClick={() => openAuthModal("login")}
                  className="inline-flex min-h-[44px] h-11 items-center justify-center rounded-full border border-zinc-300 bg-white px-2 sm:px-4 text-[11px] sm:text-sm font-semibold text-zinc-900 hover:bg-zinc-50 transition-colors whitespace-nowrap cursor-pointer"
                >
                  {tr("Log In", "लॉग इन", "লগ ইন")}
                </button>
                <button
                  type="button"
                  onClick={() => openAuthModal("signup")}
                  className="inline-flex min-h-[44px] h-11 items-center justify-center rounded-full bg-emerald-700 px-2.5 sm:px-4 text-[11px] sm:text-sm font-semibold text-white shadow-xs hover:bg-emerald-800 transition-colors whitespace-nowrap cursor-pointer"
                >
                  {tr("Sign Up", "साइन अप", "সাইন আপ")}
                </button>
              </div>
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
          <span className="whitespace-nowrap">{tr("Home", "होम", "হোম")}</span>
        </Link>
        <Link
          href="/workspace?tab=overview"
          className="flex flex-col items-center justify-center rounded-full px-3 py-1.5 text-[10px] font-medium text-zinc-600 hover:text-[#047857]"
        >
          <CloudSun className="h-4 w-4 mb-0.5" />
          <span className="whitespace-nowrap">{tr("Weather", "मौसम", "আবহাওয়া")}</span>
        </Link>
        <Link
          href="/workspace?tab=doctor"
          className="flex flex-col items-center justify-center rounded-full px-3 py-1.5 text-[10px] font-medium text-zinc-600 hover:text-[#047857]"
        >
          <Camera className="h-4 w-4 mb-0.5" />
          <span className="whitespace-nowrap">{tr("Doctor", "डॉक्टर", "ডাক্তার")}</span>
        </Link>
        <Link
          href="/workspace?tab=mandi"
          className="flex flex-col items-center justify-center rounded-full px-3 py-1.5 text-[10px] font-medium text-zinc-600 hover:text-[#047857]"
        >
          <Store className="h-4 w-4 mb-0.5" />
          <span className="whitespace-nowrap">{tr("Mandi", "मंडी", "মান্ডি")}</span>
        </Link>
        <button
          type="button"
          onClick={() => setIsIdModalOpen(true)}
          className="flex flex-col items-center justify-center rounded-full px-3 py-1.5 text-[10px] font-medium text-[#047857] bg-emerald-50/70 whitespace-nowrap cursor-pointer"
        >
          <QrCode className="h-4 w-4 mb-0.5" />
          <span className="whitespace-nowrap">{tr("ID QR", "ID QR", "আইডি")}</span>
        </button>
      </nav>
    </>
  );
}
