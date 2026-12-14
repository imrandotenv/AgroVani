"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Home, CloudSun, Sparkles, Store, Wallet } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

function MobileBottomDockInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { tr } = useLanguage();
  const currentTab = searchParams.get("tab") || "overview";

  const leftItems = [
    {
      href: "/",
      label: tr("Home", "होम", "হোম"),
      icon: <Home className="h-4 w-4" />,
      active: pathname === "/",
    },
    {
      href: "/workspace?tab=overview",
      label: tr("Weather", "मौसम", "আবহাওয়া"),
      icon: <CloudSun className="h-4 w-4" />,
      active: pathname === "/workspace" && currentTab === "overview",
    },
  ];

  const rightItems = [
    {
      href: "/workspace?tab=mandi",
      label: tr("Mandi", "मंडी", "মান্ডি"),
      icon: <Store className="h-4 w-4" />,
      active: pathname === "/workspace" && currentTab === "mandi",
    },
    {
      href: "/workspace?tab=ledger",
      label: tr("Ledger", "खाता", "খাতা"),
      icon: <Wallet className="h-4 w-4" />,
      active: pathname === "/workspace" && currentTab === "ledger",
    },
  ];

  return (
    <nav
      aria-label="Mobile Quick Navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 grid grid-cols-5 items-end gap-1 bg-[#F4F2EF]/96 backdrop-blur-xl border-t border-[#D8D1BD] px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-[0_-4px_18px_rgba(23,34,19,0.06)]"
    >
      {leftItems.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={item.active ? "page" : undefined}
          className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1 text-[10px] font-semibold transition-colors ${
            item.active
              ? "bg-[#EBF2E7] text-[#336021]"
              : "text-[#4A5544] hover:bg-[#ECE8DF]/70 hover:text-[#172213]"
          }`}
        >
          {item.icon}
          <span className="whitespace-nowrap">{item.label}</span>
        </Link>
      ))}

      {/* Center Raised Agro AI Action Button */}
      <div className="flex flex-col items-center justify-end pb-0.5">
        <button
          type="button"
          onClick={() => window.dispatchEvent(new CustomEvent("agronova:toggle-ai"))}
          aria-label="Toggle Agro AI Assistant"
          className="relative -mt-4 flex h-12 w-full max-w-[68px] flex-col items-center justify-center gap-0.5 rounded-2xl bg-[#336021] text-white shadow-[0_6px_16px_rgba(51,96,33,0.32)] ring-2 ring-[#F4F2EF] hover:bg-[#274B18] active:scale-95 transition-all cursor-pointer"
        >
          <span className="relative flex items-center justify-center">
            <Sparkles className="h-4 w-4 text-white" />
            <span className="absolute -top-0.5 -right-1.5 h-2 w-2 rounded-full bg-[#E68C3A] ring-1 ring-[#336021]" />
          </span>
          <span className="text-[10px] font-bold tracking-tight whitespace-nowrap">
            Agro AI
          </span>
        </button>
      </div>

      {rightItems.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={item.active ? "page" : undefined}
          className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1 text-[10px] font-semibold transition-colors ${
            item.active
              ? "bg-[#EBF2E7] text-[#336021]"
              : "text-[#4A5544] hover:bg-[#ECE8DF]/70 hover:text-[#172213]"
          }`}
        >
          {item.icon}
          <span className="whitespace-nowrap">{item.label}</span>
        </Link>
      ))}
    </nav>
  );
}

export function MobileBottomDock() {
  return (
    <Suspense fallback={null}>
      <MobileBottomDockInner />
    </Suspense>
  );
}
