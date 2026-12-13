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
      className="hidden lg:flex items-center gap-1 rounded-full border border-[#D8D1BD] bg-[#ECE8DF] p-1 whitespace-nowrap shrink-0"
    >
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={item.active ? "page" : undefined}
          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[13px] whitespace-nowrap shrink-0 transition-all ${
            item.active
              ? "bg-[#336021] text-white font-semibold shadow-xs"
              : "text-[#4A5544] hover:bg-white hover:text-[#172213] font-medium"
          }`}
        >
          {item.active && (
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-[#E68C3A] shrink-0"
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
    <span className="lg:hidden hidden min-[380px]:inline-flex items-center rounded-full border border-[#D8D1BD] bg-[#EBF2E7] px-1.5 sm:px-2 py-0.5 text-[9.5px] sm:text-[10px] font-semibold text-[#336021] max-w-[68px] sm:max-w-[110px] truncate whitespace-nowrap">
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
    <div className="lg:hidden absolute top-full left-0 right-0 max-h-[calc(100dvh-64px)] overflow-y-auto border-t border-[#D8D1BD] bg-[#F4F2EF]/95 backdrop-blur-xl px-4 py-3 shadow-[0_8px_24px_rgba(23,34,19,0.08)]">
      <div className="flex flex-col gap-2.5">
        <Link
          href={homeItem.href}
          onClick={onClose}
          aria-current={homeItem.active ? "page" : undefined}
          className={`flex min-h-[44px] items-center justify-between rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
            homeItem.active
              ? "border-[#336021] bg-[#336021] text-white shadow-xs"
              : "border-[#D8D1BD] bg-white text-[#172213] hover:bg-[#ECE8DF]"
          }`}
        >
          <span>{homeItem.label}</span>
          {homeItem.active && (
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-[#E68C3A] shrink-0"
            />
          )}
        </Link>

        <div className="rounded-2xl border border-[#D8D1BD] bg-[#ECE8DF]/75 p-2">
          <Link
            href={workspaceItem.href}
            onClick={onClose}
            aria-current={workspaceItem.active ? "page" : undefined}
            className={`flex min-h-[44px] items-center justify-between rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
              workspaceItem.active
                ? "border-[#336021] bg-[#336021] text-white shadow-xs"
                : "border-[#D8D1BD] bg-white text-[#172213] hover:bg-[#ECE8DF]"
            }`}
          >
            <span>{workspaceItem.label}</span>
            {workspaceItem.active && (
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-[#E68C3A] shrink-0"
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
                      ? "border-[#336021] bg-[#EBF2E7] text-[#336021]"
                      : "border-[#D8D1BD] bg-white text-[#4A5544] hover:bg-[#ECE8DF] hover:text-[#172213]"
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
              ? "border-[#336021] bg-[#336021] text-white shadow-xs"
              : "border-[#D8D1BD] bg-white text-[#172213] hover:bg-[#ECE8DF]"
          }`}
        >
          <span>{verifyIdItem.label}</span>
          {verifyIdItem.active && (
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-[#E68C3A] shrink-0"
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
  const [showProgress, setShowProgress] = useState(false);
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

    const syncScrollMetrics = (currentY: number) => {
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;
      const pct =
        maxScroll > 20 && currentY > 4
          ? Math.min(100, Math.max(0, Math.round((currentY / maxScroll) * 100)))
          : 0;
      setScrollPct(pct);
      setShowProgress(currentY >= 24 && maxScroll > 20);
    };

    const initRaf = window.requestAnimationFrame(() => {
      syncScrollMetrics(window.scrollY);
    });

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

        syncScrollMetrics(currentY);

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
      window.cancelAnimationFrame(initRaf);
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

  const initials =
    identity.name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((n) => n[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "U";

  const currentLangChoice =
    LANGUAGE_CHOICES.find((c) => c.code === lang) ?? LANGUAGE_CHOICES[0];

  return (
    <header
      ref={headerRef}
      className={`fixed top-0 left-0 right-0 z-50 h-[64px] lg:h-[68px] border-b border-[#D8D1BD] bg-[#F4F2EF]/92 backdrop-blur-xl shadow-[0_1px_2px_rgba(23,34,19,0.04)] transition-transform duration-300 ease-out ${
        isHeaderVisible ? "translate-y-0" : "-translate-y-full"
      }`}
    >
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-1 sm:gap-2 px-4 sm:px-6 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:items-center lg:px-8">
        {/* Zone 1 (Left): Brand Logo + Mobile Active Page Indicator */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0 min-w-0 lg:justify-self-start">
          <Link
            href="/"
            className="flex items-center gap-1.5 sm:gap-2 shrink-0 whitespace-nowrap focus:outline-none"
          >
            <AgroNovaLogo size={32} className="h-7 w-7 sm:h-8 sm:w-8 lg:h-[34px] lg:w-[34px] shrink-0" />
            <div className="flex flex-col leading-none">
              <span className="text-[11.5px] sm:text-[15px] font-bold tracking-tight text-[#172213] whitespace-nowrap">
                Agro Nova
              </span>
              <span className="hidden xl:inline text-[10px] font-medium uppercase tracking-wider text-[#336021] whitespace-nowrap">
                Seed to Sale
              </span>
            </div>
          </Link>
          <Suspense fallback={null}>
            <MobileActiveBadge />
          </Suspense>
        </div>

        {/* Zone 2 (Center, lg+): 3-Item Active Pill Rail */}
        <div className="hidden lg:flex lg:justify-self-center">
          <DesktopCenterNav />
        </div>

        {/* Zone 3 (Right): Compact Language Dropdown + Auth/Account + Hamburger */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0 lg:justify-self-end">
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
              className="btn-secondary inline-flex min-h-[44px] items-center gap-0.5 sm:gap-1 rounded-full px-2 sm:px-2.5 py-1.5 text-[10.5px] sm:text-xs font-semibold whitespace-nowrap cursor-pointer"
            >
              <Globe className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-[#336021] shrink-0" />
              <span>{currentLangChoice.shortCode}</span>
              <ChevronDown className="hidden sm:inline h-3 w-3 text-[#4A5544] shrink-0" />
            </button>

            {langOpen && (
              <div
                role="menu"
                aria-label="Choose Language"
                className="absolute right-0 top-full mt-2 w-44 rounded-2xl border border-[#D8D1BD] bg-white p-1.5 shadow-[0_12px_30px_rgba(23,34,19,0.1)]"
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
                          ? "bg-[#EBF2E7] text-[#336021] font-semibold"
                          : "text-[#4A5544] hover:bg-[#ECE8DF] hover:text-[#172213]"
                      }`}
                    >
                      <span>{opt.label}</span>
                      {selected && <Check className="h-3.5 w-3.5 text-[#336021]" />}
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
              className="flex min-h-[42px] items-center gap-2.5 rounded-full border border-[#D8D1BD] bg-white py-1 pl-1.5 pr-3 shadow-xs transition-colors hover:border-[#336021] hover:bg-[#ECE8DF]/40 cursor-pointer"
            >
              <span className="flex h-[30px] w-[30px] items-center justify-center rounded-full bg-[#336021] text-[11px] font-bold text-white shrink-0">
                {initials}
              </span>
              <span className="hidden sm:flex flex-col items-start leading-tight text-left">
                <span className="capitalize text-[13px] font-semibold text-[#172213] max-w-[135px] truncate">
                  {identity.name}
                </span>
                <span className="text-[11px] font-mono text-[#4A5544] tabular-nums whitespace-nowrap">
                  {roleLabel} · {shortId}
                </span>
              </span>
              <QrCode className="h-4 w-4 text-[#336021] shrink-0" />
            </button>
          ) : (
            <div className="flex items-center gap-1 sm:gap-1.5">
              <button
                type="button"
                onClick={() => openAuthModal("login")}
                className="btn-secondary inline-flex min-h-[44px] items-center justify-center rounded-full px-2 sm:px-3.5 text-[10.5px] sm:text-xs font-semibold whitespace-nowrap cursor-pointer"
              >
                {tr("Log In", "लॉग इन", "লগ ইন")}
              </button>
              <button
                type="button"
                onClick={() => openAuthModal("signup")}
                className="btn-primary inline-flex min-h-[44px] items-center justify-center rounded-full px-2 sm:px-3.5 text-[10.5px] sm:text-xs font-semibold shadow-xs whitespace-nowrap cursor-pointer"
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
            className="btn-secondary lg:hidden inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full cursor-pointer"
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
        className={`pointer-events-none absolute bottom-0 left-0 h-[2px] bg-[#336021] transition-[width,opacity] duration-200 ${
          showProgress ? "opacity-100" : "opacity-0"
        }`}
      />
    </header>
  );
}
