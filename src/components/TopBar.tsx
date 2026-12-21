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
  LogOut,
  Menu,
  QrCode,
  Stethoscope,
  Store,
  User,
  Wallet,
  X,
} from "lucide-react";
import { useIdentity } from "@/context/IdentityContext";
import { AppLanguage, useLanguage } from "@/context/LanguageContext";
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
      href: "/#field-matrix",
      label: tr("Field Matrix", "फील्ड मैट्रिक्स", "ফিল্ড ম্যাট্রিক্স"),
      shortLabel: tr("Matrix", "मैट्रिक्स", "ম্যাট্রিক্স"),
      active: false,
    },
    {
      href: "/id",
      label: tr("Verify ID", "ID जांचें", "আইডি"),
      shortLabel: tr("Verify ID", "ID", "আইডি"),
      active: pathname === "/id",
    },
  ];
}

const BENTO_TILE_CLS =
  "pointer-events-auto h-12 sm:h-14 rounded-2xl border border-[#D8D1BD] bg-[#FAF9F6] shadow-[0_1px_3px_rgba(23,34,19,0.05)]";

function DesktopBentoNav() {
  const items = useTopNavItems();
  return (
    <nav
      aria-label="Primary Navigation"
      className={`hidden lg:flex lg:justify-self-center items-center gap-1 px-1.5 whitespace-nowrap shrink-0 ${BENTO_TILE_CLS}`}
    >
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={item.active ? "page" : undefined}
          className={`px-3.5 py-2 rounded-xl text-[13.5px] whitespace-nowrap flex items-center transition-colors ${
            item.active
              ? "bg-[#EBF2E7] text-[#336021] font-semibold"
              : "text-[#172213]/75 font-medium hover:text-[#172213] hover:bg-[#172213]/[0.04]"
          }`}
        >
          <span>{item.label}</span>
        </Link>
      ))}
    </nav>
  );
}

function MobileSlideMenu({ onClose }: { onClose: () => void }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { tr } = useLanguage();
  const {
    identity,
    isAuthenticated,
    isLoaded,
    setIsIdModalOpen,
    openAuthModal,
    signOut,
  } = useIdentity();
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
      label: tr("Weather", "मौसम", "আবহাওয়া"),
      icon: <CloudSun className="h-3.5 w-3.5 shrink-0" />,
    },
    {
      key: "npk",
      href: "/workspace?tab=npk",
      label: tr("Seed & NPK", "बीज व खाद", "বীজ ও সার"),
      icon: <Calculator className="h-3.5 w-3.5 shrink-0" />,
    },
    {
      key: "doctor",
      href: "/workspace?tab=doctor",
      label: tr("Crop Doctor", "फसल डॉक्टर", "ফসল ডাক্তার"),
      icon: <Stethoscope className="h-3.5 w-3.5 shrink-0" />,
    },
    {
      key: "mandi",
      href: "/workspace?tab=mandi",
      label: tr("Mandi & Sell", "मंडी बिक्री", "মান্ডি বিক্রয়"),
      icon: <Store className="h-3.5 w-3.5 shrink-0" />,
    },
    {
      key: "ledger",
      href: "/workspace?tab=ledger",
      label: tr("Profit & Spend", "मुनाफा खाता", "লাভ ও খরচ"),
      icon: <Wallet className="h-3.5 w-3.5 shrink-0" />,
    },
  ];

  const homeItem = items[0];
  const workspaceItem = items[1];
  const matrixItem = items[2];
  const verifyIdItem = items[3];

  return (
    <div className="pointer-events-auto lg:hidden absolute top-full left-3 right-3 z-50 max-h-[calc(100dvh-76px)] overflow-y-auto rounded-2xl border border-[#E2DFD5] bg-[#FAF9F5] p-3 shadow-[0_14px_38px_rgba(26,28,24,0.14)]">
      <div className="flex flex-col gap-2">
        <Link
          href={homeItem.href}
          onClick={onClose}
          aria-current={homeItem.active ? "page" : undefined}
          className={`flex min-h-[40px] items-center justify-between rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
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

        <div className="rounded-xl border border-[#D8D1BD] bg-[#ECE8DF] p-2">
          <Link
            href={workspaceItem.href}
            onClick={onClose}
            aria-current={workspaceItem.active ? "page" : undefined}
            className={`flex min-h-[38px] items-center justify-between rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
              workspaceItem.active
                ? "border-[#336021] bg-[#336021] text-white shadow-xs"
                : "border-[#D8D1BD] bg-white text-[#172213] hover:bg-[#ECE8DF]"
            }`}
          >
            <span>{tr("Workspace (5 Tools)", "वर्कस्पेस (5 टूल्स)", "ওয়ার্কস্পেস (৫টি টুল)")}</span>
            {workspaceItem.active && (
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-[#E68C3A] shrink-0"
              />
            )}
          </Link>

          <div className="mt-1.5 grid grid-cols-2 gap-1.5">
            {workspaceTools.map((tool, index) => {
              const isToolActive =
                pathname.startsWith("/workspace") && activeWorkspaceTab === tool.key;
              return (
                <Link
                  key={tool.key}
                  href={tool.href}
                  onClick={onClose}
                  aria-current={isToolActive ? "page" : undefined}
                  className={`flex min-h-[34px] items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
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

        <div className="grid grid-cols-2 gap-2">
          <Link
            href={matrixItem.href}
            onClick={onClose}
            className="flex min-h-[40px] items-center justify-between rounded-xl border border-[#D8D1BD] bg-white px-3 py-2 text-xs font-semibold text-[#172213] hover:bg-[#ECE8DF] transition-colors"
          >
            <span className="truncate">{matrixItem.label}</span>
          </Link>

          <Link
            href={verifyIdItem.href}
            onClick={onClose}
            aria-current={verifyIdItem.active ? "page" : undefined}
            className={`flex min-h-[40px] items-center justify-between rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
              verifyIdItem.active
                ? "border-[#336021] bg-[#336021] text-white shadow-xs"
                : "border-[#D8D1BD] bg-white text-[#172213] hover:bg-[#ECE8DF]"
            }`}
          >
            <span className="truncate">{verifyIdItem.label}</span>
            {verifyIdItem.active && (
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-[#E68C3A] shrink-0"
              />
            )}
          </Link>
        </div>

        {isLoaded && (
          isAuthenticated ? (
            <div className="grid grid-cols-2 gap-2 border-t border-[#D8D1BD] pt-2">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  setIsIdModalOpen(true);
                }}
                className="flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#D8D1BD] bg-white px-3 py-2 text-xs font-semibold text-[#172213] hover:bg-[#ECE8DF] transition-colors cursor-pointer"
              >
                <User className="h-3.5 w-3.5 text-[#336021] shrink-0" />
                <span className="truncate capitalize">{identity.name}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  signOut();
                }}
                className="flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-[#9E2A2B]/30 bg-[#FBECEB] px-3 py-2 text-xs font-semibold text-[#9E2A2B] hover:bg-[#9E2A2B] hover:text-white transition-colors cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5 shrink-0" />
                <span>{tr("Sign Out", "साइन आउट", "সাইন আউট")}</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2 border-t border-[#D8D1BD] pt-2">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  openAuthModal("login");
                }}
                className="flex min-h-[40px] items-center justify-center rounded-xl border border-[#D8D1BD] bg-white px-3 py-2 text-xs font-semibold text-[#172213] hover:bg-[#ECE8DF] transition-colors cursor-pointer"
              >
                {tr("Log In", "लॉग इन", "লগ ইন")}
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  openAuthModal("signup");
                }}
                className="flex min-h-[40px] items-center justify-center rounded-xl bg-[#336021] px-3 py-2 text-xs font-semibold text-white hover:bg-[#274B18] transition-colors cursor-pointer"
              >
                {tr("Sign Up", "साइन अप", "সাইন আপ")}
              </button>
            </div>
          )
        )}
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
    <>
      {mobileMenuOpen && (
        <div
          aria-hidden="true"
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 top-16 z-40 bg-[#172213]/35 backdrop-blur-xs lg:hidden"
        />
      )}
      <header
        ref={headerRef}
        className={`sticky top-0 z-50 pointer-events-none transition-transform duration-300 ease-out ${
          isHeaderVisible ? "translate-y-0" : "-translate-y-full"
        }`}
      >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-1 min-[380px]:gap-1.5 px-1.5 min-[380px]:px-3 pt-2.5 pb-1 sm:px-4 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:items-center lg:gap-2.5 lg:px-8">
        {/* Cell 1: Brand Bento Tile (Left) */}
        <Link
          href="/"
          className={`${BENTO_TILE_CLS} lg:justify-self-start flex items-center gap-1.5 sm:gap-2.5 px-2 min-[380px]:px-2.5 sm:px-3.5 shrink-0 whitespace-nowrap focus:outline-none hover:border-[#336021]/40 transition-colors`}
        >
            <AgroNovaLogo size={32} className="h-[26px] w-[26px] sm:h-8 sm:w-8 shrink-0" />
            <div className="flex flex-col leading-none">
              <span className="font-display text-[13px] sm:text-[15px] font-bold tracking-tight text-[#172213] whitespace-nowrap">
                Agro Nova
              </span>
              <span className="hidden min-[400px]:inline text-[11px] font-semibold uppercase tracking-wider text-[#336021] whitespace-nowrap">
                Seed to Sale
              </span>
            </div>
          </Link>

          {/* Cell 2: Navigation Bento Tile (Centered on lg+) */}
          <DesktopBentoNav />

          {/* Right Group: Cell 3 (Language) + Cell 4 (Account & QR / Auth) + Mobile Menu Tile */}
          <div className="flex items-center gap-1 min-[380px]:gap-1.5 lg:gap-2.5 shrink-0 lg:justify-self-end">
            {/* Cell 3: Language Bento Tile */}
            <div ref={langPopoverRef} className="relative pointer-events-auto">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setLangOpen((v) => !v);
                }}
                aria-label="Language Selector"
                aria-expanded={langOpen}
                aria-haspopup="menu"
                className={`${BENTO_TILE_CLS} flex items-center justify-center gap-1 sm:gap-1.5 px-1.5 min-[380px]:px-2 sm:px-3 text-[12px] sm:text-[13px] font-medium text-[#172213] hover:bg-[#172213]/[0.04] transition-colors whitespace-nowrap cursor-pointer`}
              >
                <Globe className="h-3.5 w-3.5 text-[#336021] shrink-0" />
                <span>{currentLangChoice.shortCode}</span>
                <ChevronDown className="hidden sm:inline h-3.5 w-3.5 text-[#4A5544] shrink-0" />
              </button>

              {langOpen && (
                <div
                  role="menu"
                  aria-label="Choose Language"
                  className="absolute right-0 top-full mt-2 w-44 rounded-2xl border border-[#D8D1BD] bg-[#FAF9F6] p-1.5 shadow-[0_12px_30px_rgba(23,34,19,0.12)]"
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
                            : "text-[#4A5544] hover:bg-[#172213]/[0.04] hover:text-[#172213]"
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

            {/* Cell 4: Account & QR Bento Tile (or Auth Tile) */}
            {isLoaded && isAuthenticated ? (
              <div
                className={`${BENTO_TILE_CLS} flex items-center gap-1.5 px-1.5 sm:pl-2.5 sm:pr-1.5 whitespace-nowrap`}
              >
                <button
                  type="button"
                  onClick={() => setIsIdModalOpen(true)}
                  aria-label="Open Account and Profile"
                  className="flex items-center gap-2 rounded-xl px-1 py-1 hover:bg-[#172213]/[0.04] transition-colors cursor-pointer"
                >
                  <span className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-full bg-[#336021] text-[11px] font-bold text-white shrink-0">
                    {initials}
                  </span>
                  <span className="hidden sm:inline text-[13px] font-medium text-[#172213] max-w-[130px] truncate capitalize">
                    {identity.name}
                  </span>
                </button>
                <span aria-hidden="true" className="hidden sm:block h-5 w-px bg-[#D8D1BD] shrink-0" />
                <button
                  type="button"
                  onClick={() => setIsIdModalOpen(true)}
                  aria-label="Open User QR Pass"
                  className="hidden sm:flex items-center justify-center p-1.5 rounded-lg text-[#336021] hover:bg-[#EBF2E7] transition-colors cursor-pointer"
                >
                  <QrCode className="h-4 w-4 shrink-0" />
                </button>
              </div>
            ) : (
              <div className={`${BENTO_TILE_CLS} flex items-center gap-0.5 sm:gap-1 px-0.5 min-[380px]:px-1 sm:px-1.5 whitespace-nowrap`}>
                <button
                  type="button"
                  onClick={() => openAuthModal("login")}
                  className="min-h-[40px] rounded-xl px-1.5 min-[380px]:px-2 sm:px-3 py-1.5 sm:py-2 text-[11px] min-[380px]:text-[12px] sm:text-[13px] font-medium text-[#172213] hover:bg-[#172213]/[0.04] transition-colors whitespace-nowrap cursor-pointer inline-flex items-center justify-center"
                >
                  {tr("Log In", "लॉग इन", "লগ ইন")}
                </button>
                <button
                  type="button"
                  onClick={() => openAuthModal("signup")}
                  className="min-h-[40px] rounded-xl bg-[#336021] px-1.5 min-[380px]:px-2 sm:px-3.5 py-1.5 sm:py-2 text-[11px] min-[380px]:text-[12px] sm:text-[13px] font-medium text-white hover:bg-[#274B18] transition-colors whitespace-nowrap cursor-pointer inline-flex items-center justify-center"
                >
                  {tr("Sign Up", "साइन अप", "সাইন আপ")}
                </button>
              </div>
            )}

            {/* Mobile / Tablet Hamburger Bento Tile (< lg) */}
            <button
              type="button"
              onClick={() => {
                setLangOpen(false);
                setMobileMenuOpen((v) => !v);
              }}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
              className={`lg:hidden ${BENTO_TILE_CLS} w-9 min-[380px]:w-10 sm:w-12 flex items-center justify-center text-[#172213] hover:bg-[#172213]/[0.04] transition-colors cursor-pointer shrink-0`}
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Slide-Down Mobile Bento Menu (< 1024px) */}
        {mobileMenuOpen && (
          <Suspense fallback={null}>
            <MobileSlideMenu onClose={() => setMobileMenuOpen(false)} />
          </Suspense>
        )}
      </header>
    </>
  );
}
