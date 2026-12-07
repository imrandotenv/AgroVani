"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  Calculator,
  Check,
  ChevronDown,
  CloudSun,
  Globe,
  Menu,
  QrCode,
  Stethoscope,
  Store,
  Wallet,
  X,
} from "lucide-react";
import { useIdentity } from "@/context/IdentityContext";
import { AppLanguage, useLanguage } from "@/context/LanguageContext";
import { getShortUid } from "@/lib/userIdentity";
import { AgroNovaLogo } from "@/components/AgroNovaLogo";

interface NavItem {
  href: string;
  label: string;
  shortLabel: string;
  active: boolean;
}

function useTopNavItems(): NavItem[] {
  const pathname = usePathname();
  const { tr } = useLanguage();

  return [
    {
      href: "/",
      label: tr("Home", "होम", "হোম"),
      shortLabel: tr("Home", "होम", "হোম"),
      active: pathname === "/",
    },
    {
      href: "/workspace",
      label: tr("Workspace", "वर्कस्पेस", "ওয়ার্কস্পেস"),
      shortLabel: tr("Workspace", "वर्कस्पेस", "ওয়ার্কস্পেস"),
      active: pathname.startsWith("/workspace"),
    },
    {
      href: "/id",
      label: tr("Verify ID", "ID जांचें", "আইডি"),
      shortLabel: tr("Verify ID", "ID", "আইডি"),
      active: pathname === "/id",
    },
  ];
}

function DesktopCenterNav() {
  const items = useTopNavItems();
  return (
    <nav
      aria-label="Primary Navigation"
      className="hidden lg:flex items-center gap-1 rounded-full border border-zinc-200/80 bg-zinc-100/85 p-1 whitespace-nowrap shrink-0"
    >
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={item.active ? "page" : undefined}
          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[13px] whitespace-nowrap shrink-0 transition-all ${
            item.active
              ? "bg-[#047857] text-white font-semibold shadow-sm"
              : "text-zinc-600 hover:bg-white hover:text-zinc-950 font-medium"
          }`}
        >
          {item.active && (
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-emerald-200 shrink-0"
            />
          )}
          <span>{item.label}</span>
        </Link>
      ))}
    </nav>
  );
}

function MobileActiveBadge() {
  const items = useTopNavItems();
  const active = items.find((i) => i.active);
  if (!active) return null;
  return (
    <span className="lg:hidden hidden min-[380px]:inline-flex items-center rounded-full border border-emerald-200/80 bg-emerald-50 px-1.5 sm:px-2 py-0.5 text-[9.5px] sm:text-[10px] font-semibold text-[#047857] max-w-[68px] sm:max-w-[110px] truncate whitespace-nowrap">
      · {active.shortLabel}
    </span>
  );
}

function MobileSlideMenu({ onClose }: { onClose: () => void }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { tr } = useLanguage();
  const items = useTopNavItems();
  const tabParam = searchParams.get("tab");
  const activeWorkspaceTab =
    tabParam && ["overview", "npk", "doctor", "mandi", "ledger"].includes(tabParam)
      ? tabParam
      : "overview";

  const workspaceTools = [
    {
      key: "overview",
      href: "/workspace?tab=overview",
      label: tr("Weather & District", "मौसम और जिला", "আবহাওয়া ও জেলা"),
      icon: <CloudSun className="h-3.5 w-3.5 shrink-0" />,
    },
    {
      key: "npk",
      href: "/workspace?tab=npk",
      label: tr("Seed & NPK", "बीज और खाद", "বীজ ও সার"),
      icon: <Calculator className="h-3.5 w-3.5 shrink-0" />,
    },
    {
      key: "doctor",
      href: "/workspace?tab=doctor",
      label: tr("Crop Doctor & Camera", "फसल डॉक्टर", "ফসল ডাক্তার"),
      icon: <Stethoscope className="h-3.5 w-3.5 shrink-0" />,
    },
    {
      key: "mandi",
      href: "/workspace?tab=mandi",
      label: tr("Mandi & Sell", "मंडी और बिक्री", "মান্ডি ও বিক্রয়"),
      icon: <Store className="h-3.5 w-3.5 shrink-0" />,
    },
    {
      key: "ledger",
      href: "/workspace?tab=ledger",
      label: tr("Profit & Spend", "मुनाफा और खर्च", "লাভ ও খরচ"),
      icon: <Wallet className="h-3.5 w-3.5 shrink-0" />,
    },
  ];

  const homeItem = items[0];
  const workspaceItem = items[1];
  const verifyIdItem = items[2];

  return (
    <div className="lg:hidden absolute top-full left-0 right-0 max-h-[calc(100dvh-64px)] overflow-y-auto border-t border-zinc-200/80 bg-white/95 backdrop-blur-xl px-4 py-3 shadow-lg">
      <div className="flex flex-col gap-2.5">
        <Link
          href={homeItem.href}
          onClick={onClose}
          aria-current={homeItem.active ? "page" : undefined}
          className={`flex min-h-[44px] items-center justify-between rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
            homeItem.active
              ? "border-[#047857] bg-[#047857] text-white shadow-sm"
              : "border-zinc-200 bg-[#F7F9F8] text-[#111814] hover:bg-zinc-100"
          }`}
        >
          <span>{homeItem.label}</span>
          {homeItem.active && (
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-emerald-200 shrink-0"
            />
          )}
        </Link>

        <div className="rounded-2xl border border-zinc-200/90 bg-[#F7F9F8]/80 p-2">
          <Link
            href={workspaceItem.href}
            onClick={onClose}
            aria-current={workspaceItem.active ? "page" : undefined}
            className={`flex min-h-[44px] items-center justify-between rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
              workspaceItem.active
                ? "border-[#047857] bg-[#047857] text-white shadow-sm"
                : "border-zinc-200 bg-white text-[#111814] hover:bg-zinc-100"
            }`}
          >
            <span>{workspaceItem.label}</span>
            {workspaceItem.active && (
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-emerald-200 shrink-0"
              />
            )}
          </Link>

          <div className="mt-2 grid grid-cols-2 gap-1.5">
            {workspaceTools.map((tool, index) => {
              const isToolActive =
                pathname.startsWith("/workspace") && activeWorkspaceTab === tool.key;
              return (
                <Link
                  key={tool.key}
                  href={tool.href}
                  onClick={onClose}
                  aria-current={isToolActive ? "page" : undefined}
                  className={`flex min-h-[40px] items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11px] font-semibold transition-colors ${
                    index === workspaceTools.length - 1 ? "col-span-2" : ""
                  } ${
                    isToolActive
                      ? "border-emerald-300 bg-emerald-50 text-[#047857]"
                      : "border-zinc-200/80 bg-white text-zinc-700 hover:bg-zinc-50 hover:text-[#111814]"
                  }`}
                >
                  {tool.icon}
                  <span className="truncate">{tool.label}</span>
                </Link>
              );
            })}
          </div>
        </div>

        <Link
          href={verifyIdItem.href}
          onClick={onClose}
          aria-current={verifyIdItem.active ? "page" : undefined}
          className={`flex min-h-[44px] items-center justify-between rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
            verifyIdItem.active
              ? "border-[#047857] bg-[#047857] text-white shadow-sm"
              : "border-zinc-200 bg-[#F7F9F8] text-[#111814] hover:bg-zinc-100"
          }`}
        >
          <span>{verifyIdItem.label}</span>
          {verifyIdItem.active && (
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-emerald-200 shrink-0"
            />
          )}
        </Link>
      </div>
    </div>
  );
}

const LANGUAGE_CHOICES: {
  code: AppLanguage;
  shortCode: string;
  label: string;
}[] = [
  { code: "en", shortCode: "EN", label: "English" },
  { code: "hi", shortCode: "हिं", label: "हिन्दी (Hindi)" },
  { code: "bn", shortCode: "বাং", label: "বাংলা (Bengali)" },
];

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
  const [scrollPct, setScrollPct] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);

  const lastScrollYRef = useRef(0);
  const scrollAnchorYRef = useRef(0);
  const scrollDirRef = useRef<1 | -1 | 0>(0);
  const rafIdRef = useRef<number | null>(null);
  const pauseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const headerRef = useRef<HTMLElement>(null);
  const langPopoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    lastScrollYRef.current = window.scrollY;
    scrollAnchorYRef.current = window.scrollY;

    const handleScroll = () => {
      if (pauseTimerRef.current) {
        clearTimeout(pauseTimerRef.current);
      }

      pauseTimerRef.current = setTimeout(() => {
        setHidden(false);
        scrollAnchorYRef.current = window.scrollY;
      }, 600);

      if (rafIdRef.current !== null) return;
      rafIdRef.current = window.requestAnimationFrame(() => {
        rafIdRef.current = null;
        const currentY = window.scrollY;
        const frameDelta = currentY - lastScrollYRef.current;
        lastScrollYRef.current = currentY;

        if (frameDelta > 0 && scrollDirRef.current !== 1) {
          scrollDirRef.current = 1;
          scrollAnchorYRef.current = Math.max(0, currentY - frameDelta);
        } else if (frameDelta < 0 && scrollDirRef.current !== -1) {
          scrollDirRef.current = -1;
          scrollAnchorYRef.current = currentY - frameDelta;
        }

        const dirDelta = currentY - scrollAnchorYRef.current;

        const maxScroll =
          document.documentElement.scrollHeight - window.innerHeight;
        const pct =
          maxScroll > 20 && currentY > 4
            ? Math.min(100, Math.max(0, Math.round((currentY / maxScroll) * 100)))
            : 0;
        setScrollPct(pct);

        if (currentY < 48 || dirDelta < -4) {
          setHidden(false);
          scrollAnchorYRef.current = currentY;
        } else if (dirDelta > 6 && currentY > 80) {
          setHidden(true);
          scrollAnchorYRef.current = currentY;
        }
      });
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (e.clientY <= 32) {
        setHidden(false);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("mousemove", handleMouseMove, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("mousemove", handleMouseMove);
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
      }
      if (pauseTimerRef.current) {
        clearTimeout(pauseTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!langOpen && !mobileMenuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (langOpen && langPopoverRef.current && !langPopoverRef.current.contains(target)) {
        setLangOpen(false);
      }
      if (mobileMenuOpen && headerRef.current && !headerRef.current.contains(target)) {
        setMobileMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLangOpen(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [langOpen, mobileMenuOpen]);

  const isHeaderVisible =
    !hidden || isAuthModalOpen || isIdModalOpen || mobileMenuOpen || langOpen;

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

  const currentLangChoice =
    LANGUAGE_CHOICES.find((c) => c.code === lang) ?? LANGUAGE_CHOICES[0];

  return (
    <header
      ref={headerRef}
      className={`fixed top-0 left-0 right-0 z-50 h-[64px] lg:h-[68px] border-b border-zinc-200/80 bg-white/90 backdrop-blur-xl shadow-[0_8px_24px_-12px_rgba(15,23,42,0.12)] transition-transform duration-300 ease-out ${
        isHeaderVisible ? "translate-y-0" : "-translate-y-full"
      }`}
    >
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-1 sm:gap-2 px-2 sm:px-6 lg:px-8">
        {/* Zone 1 (Left): Brand Logo + Mobile Active Page Indicator */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0 min-w-0">
          <Link
            href="/"
            className="flex items-center gap-1.5 sm:gap-2 shrink-0 whitespace-nowrap focus:outline-none"
          >
            <AgroNovaLogo size={32} className="h-7 w-7 sm:h-8 sm:w-8 lg:h-[34px] lg:w-[34px] shrink-0" />
            <div className="flex flex-col leading-none">
              <span className="text-[11.5px] sm:text-[15px] font-bold tracking-tight text-[#111814] whitespace-nowrap">
                Agro Nova
              </span>
              <span className="hidden xl:inline text-[10px] font-medium uppercase tracking-wider text-[#047857] whitespace-nowrap">
                Seed to Sale
              </span>
            </div>
          </Link>
          <Suspense fallback={null}>
            <MobileActiveBadge />
          </Suspense>
        </div>

        {/* Zone 2 (Center, lg+): 3-Item Active Pill Rail */}
        <DesktopCenterNav />

        {/* Zone 3 (Right): Compact Language Dropdown + Auth/Account + Hamburger */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          {/* Language Dropdown Pill */}
          <div ref={langPopoverRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setLangOpen((v) => !v);
              }}
              aria-label="Language Selector"
              aria-expanded={langOpen}
              aria-haspopup="menu"
              className="inline-flex min-h-[44px] items-center gap-0.5 sm:gap-1 rounded-full border border-zinc-200 bg-zinc-50/90 px-2 sm:px-2.5 py-1.5 text-[10.5px] sm:text-xs font-semibold text-[#111814] hover:bg-white transition-colors whitespace-nowrap cursor-pointer"
            >
              <Globe className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-[#047857] shrink-0" />
              <span>{currentLangChoice.shortCode}</span>
              <ChevronDown className="hidden sm:inline h-3 w-3 text-zinc-500 shrink-0" />
            </button>

            {langOpen && (
              <div
                role="menu"
                aria-label="Choose Language"
                className="absolute right-0 top-full mt-2 w-44 rounded-2xl border border-zinc-200 bg-white p-1.5 shadow-xl"
              >
                {LANGUAGE_CHOICES.map((opt) => {
                  const selected = opt.code === lang;
                  return (
                    <button
                      key={opt.code}
                      type="button"
                      role="menuitemradio"
                      aria-checked={selected}
                      onClick={() => {
                        setLang(opt.code);
                        setLangOpen(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-medium transition-colors cursor-pointer ${
                        selected
                          ? "bg-emerald-50 text-[#047857] font-semibold"
                          : "text-zinc-700 hover:bg-zinc-50"
                      }`}
                    >
                      <span>{opt.label}</span>
                      {selected && <Check className="h-3.5 w-3.5 text-[#047857]" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {isLoaded && isAuthenticated ? (
            <button
              type="button"
              onClick={() => setIsIdModalOpen(true)}
              className="flex min-h-[40px] sm:min-h-[44px] items-center gap-1.5 sm:gap-2 rounded-full border border-zinc-200 bg-white pl-1.5 pr-2 sm:pr-3 py-1 shadow-xs hover:border-emerald-300 hover:bg-emerald-50/30 transition-colors cursor-pointer"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#047857] text-[11px] font-bold text-white shrink-0">
                {initials}
              </span>
              <span className="hidden sm:flex flex-col items-start leading-tight text-left">
                <span className="text-xs font-semibold text-[#111814] max-w-[110px] truncate">
                  {identity.name}
                </span>
                <span className="flex items-center gap-1 text-[10px] font-mono text-zinc-500 tabular-nums">
                  <span
                    className={`font-sans font-semibold ${
                      identity.role === "seller"
                        ? "text-[#047857]"
                        : "text-amber-700"
                    }`}
                  >
                    {roleLabel}
                  </span>
                  <span>·</span>
                  <span>{shortId}</span>
                </span>
              </span>
              <QrCode className="h-3.5 w-3.5 text-[#047857] shrink-0" />
            </button>
          ) : (
            <div className="flex items-center gap-1 sm:gap-1.5">
              <button
                type="button"
                onClick={() => openAuthModal("login")}
                className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-zinc-300 bg-white px-2 sm:px-3.5 text-[10.5px] sm:text-xs font-semibold text-zinc-900 hover:bg-zinc-50 transition-colors whitespace-nowrap cursor-pointer"
              >
                {tr("Log In", "लॉग इन", "লগ ইন")}
              </button>
              <button
                type="button"
                onClick={() => openAuthModal("signup")}
                className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#047857] px-2 sm:px-3.5 text-[10.5px] sm:text-xs font-semibold text-white shadow-xs hover:bg-emerald-800 transition-colors whitespace-nowrap cursor-pointer"
              >
                {tr("Sign Up", "साइन अप", "সাইন আপ")}
              </button>
            </div>
          )}

          {/* Mobile / Tablet Hamburger Button (< 1024px) */}
          <button
            type="button"
            onClick={() => {
              setLangOpen(false);
              setMobileMenuOpen((v) => !v);
            }}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            className="lg:hidden inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-zinc-200 bg-white text-[#111814] hover:bg-zinc-50 cursor-pointer"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Slide-Down Mobile Menu (< 1024px) */}
      {mobileMenuOpen && (
        <Suspense fallback={null}>
          <MobileSlideMenu onClose={() => setMobileMenuOpen(false)} />
        </Suspense>
      )}

      {/* 2px Top Reading / Scroll Progress Hairline */}
      <div
        aria-hidden="true"
        data-testid="scroll-progress-bar"
        style={{ width: `${scrollPct}%` }}
        className="pointer-events-none absolute bottom-0 left-0 h-[2px] bg-gradient-to-r from-[#047857] to-emerald-400 transition-[width] duration-75"
      />
    </header>
  );
}
