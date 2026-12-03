"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Menu, X, QrCode } from "lucide-react";
import { useIdentity } from "@/context/IdentityContext";
import { useLanguage } from "@/context/LanguageContext";
import { getShortUid } from "@/lib/userIdentity";
import { AgroNovaLogo } from "@/components/AgroNovaLogo";

function useNavLinks() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { tr } = useLanguage();
  const currentTab = searchParams.get("tab") || "overview";

  return [
    { href: "/", label: tr("Home", "होम", "হোম"), match: pathname === "/" },
    {
      href: "/workspace?tab=overview",
      label: tr("Weather", "मौसम", "আবহাওয়া"),
      match: pathname === "/workspace" && currentTab === "overview",
    },
    {
      href: "/workspace?tab=npk",
      label: tr("NPK", "NPK", "NPK"),
      match: pathname === "/workspace" && currentTab === "npk",
    },
    {
      href: "/workspace?tab=doctor",
      label: tr("Crop Doctor", "फसल डॉक्टर", "ফসল ডাক্তার"),
      match: pathname === "/workspace" && currentTab === "doctor",
    },
    {
      href: "/workspace?tab=mandi",
      label: tr("Mandi & Sell", "मंडी और बिक्री", "মান্ডি ও বিক্রয়"),
      match: pathname === "/workspace" && currentTab === "mandi",
    },
    {
      href: "/workspace?tab=ledger",
      label: tr("Profit & Ledger", "मुनाफा खाता", "লাভের খাতা"),
      match: pathname === "/workspace" && currentTab === "ledger",
    },
    {
      href: "/id",
      label: tr("Verify ID", "ID जांचें", "আইডি যাচাই"),
      match: pathname.startsWith("/id"),
    },
  ];
}

function DesktopCenterNav() {
  const navLinks = useNavLinks();
  return (
    <nav
      aria-label="Primary Navigation"
      className="hidden xl:flex items-center gap-0.5 rounded-full border border-zinc-200/70 bg-zinc-50/80 px-1.5 py-1"
    >
      {navLinks.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={`rounded-full px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
            item.match
              ? "bg-white text-[#047857] font-semibold shadow-xs"
              : "text-zinc-600 hover:text-[#111814]"
          }`}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

function MobileSlideMenu({ onClose }: { onClose: () => void }) {
  const navLinks = useNavLinks();
  return (
    <div className="xl:hidden border-t border-zinc-200/80 bg-white/95 backdrop-blur-xl px-4 py-3 shadow-lg">
      <div className="grid grid-cols-2 gap-2">
        {navLinks.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            onClick={onClose}
            className={`flex min-h-[44px] items-center rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
              item.match
                ? "border-[#047857] bg-emerald-50 text-[#047857]"
                : "border-zinc-200 bg-[#F7F9F8] text-[#111814] hover:bg-zinc-100"
            }`}
          >
            {item.label}
          </Link>
        ))}
      </div>
    </div>
  );
}

export function TopBar() {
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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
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

      if (currentY < 48 || deltaY < -4) {
        setHidden(false);
      } else if (deltaY > 6 && currentY > 80) {
        setHidden(true);
      }

      pauseTimerRef.current = setTimeout(() => {
        setHidden(false);
      }, 550);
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

  const isHeaderVisible =
    !hidden || isAuthModalOpen || isIdModalOpen || mobileMenuOpen;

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
    <header
      className={`sticky top-0 z-40 w-full border-b border-zinc-200/80 bg-white/92 backdrop-blur-xl shadow-[0_8px_24px_-12px_rgba(15,23,42,0.12)] transition-transform duration-300 ease-out safe-top ${
        isHeaderVisible ? "translate-y-0" : "-translate-y-full"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-1 px-2.5 sm:px-6 lg:px-8">
        {/* Top-Left: Custom Agro Nova SVG Logo + Brand */}
        <Link
          href="/"
          className="flex items-center gap-1.5 sm:gap-2 shrink-0 focus:outline-none"
        >
          <AgroNovaLogo size={36} className="h-8 w-8 sm:h-9 sm:w-9" />
          <div className="flex flex-col leading-none">
            <span className="text-xs sm:text-base font-bold tracking-tight text-[#111814] whitespace-nowrap">
              Agro Nova
            </span>
            <span className="hidden sm:inline text-[10px] font-medium uppercase tracking-wider text-emerald-700 whitespace-nowrap">
              Seed to Sale
            </span>
          </div>
        </Link>

        {/* Center Navigation (Desktop >= 1280px) */}
        <Suspense fallback={<div className="hidden xl:block h-9 w-96" />}>
          <DesktopCenterNav />
        </Suspense>

        {/* Top-Right: Compact Language Pill + Auth / Account Pill + Mobile Hamburger */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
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
              <span className="sm:hidden">हिं</span>
              <span className="hidden sm:inline">हिन्दी</span>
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
              <span className="sm:hidden">বাং</span>
              <span className="hidden sm:inline">বাংলা</span>
            </button>
          </div>

          {isLoaded && isAuthenticated ? (
            <button
              type="button"
              onClick={() => setIsIdModalOpen(true)}
              className="flex min-h-[44px] items-center gap-1.5 sm:gap-2 rounded-full border border-zinc-200 bg-white pl-1.5 pr-2 sm:pr-3 py-1 shadow-xs hover:border-emerald-300 hover:bg-emerald-50/30 transition-colors cursor-pointer"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-700 text-[11px] font-bold text-white shrink-0">
                {initials}
              </span>
              <span className="hidden sm:flex flex-col items-start leading-tight text-left">
                <span className="text-xs font-semibold text-[#111814] max-w-[120px] truncate">
                  {identity.name}
                </span>
                <span className="flex items-center gap-1 text-[10px] font-mono text-zinc-500 tabular-nums">
                  <span
                    className={`font-sans font-semibold ${
                      identity.role === "seller"
                        ? "text-emerald-700"
                        : "text-amber-700"
                    }`}
                  >
                    {roleLabel}
                  </span>
                  <span>·</span>
                  <span>{shortId}</span>
                </span>
              </span>
              <QrCode className="h-3.5 w-3.5 text-emerald-700 shrink-0" />
            </button>
          ) : (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => openAuthModal("login")}
                className="inline-flex min-h-[44px] h-11 items-center justify-center rounded-full border border-zinc-300 bg-white px-2 sm:px-3.5 text-[11px] sm:text-xs font-semibold text-zinc-900 hover:bg-zinc-50 transition-colors whitespace-nowrap cursor-pointer"
              >
                {tr("Log In", "लॉग इन", "লগ ইন")}
              </button>
              <button
                type="button"
                onClick={() => openAuthModal("signup")}
                className="inline-flex min-h-[44px] h-11 items-center justify-center rounded-full bg-emerald-700 px-2.5 sm:px-3.5 text-[11px] sm:text-xs font-semibold text-white shadow-xs hover:bg-emerald-800 transition-colors whitespace-nowrap cursor-pointer"
              >
                {tr("Sign Up", "साइन अप", "সাইন আপ")}
              </button>
            </div>
          )}

          {/* Mobile / Tablet Hamburger Button (< 1280px) */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            className="xl:hidden inline-flex min-h-[44px] min-w-[44px] h-11 w-11 items-center justify-center rounded-full border border-zinc-200 bg-white text-[#111814] hover:bg-zinc-50 cursor-pointer"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Slide-Down Mobile Menu */}
      {mobileMenuOpen && (
        <Suspense fallback={null}>
          <MobileSlideMenu onClose={() => setMobileMenuOpen(false)} />
        </Suspense>
      )}
    </header>
  );
}
