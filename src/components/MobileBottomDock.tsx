"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Home, CloudSun, Camera, Store, Wallet } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

function MobileBottomDockInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { tr } = useLanguage();
  const currentTab = searchParams.get("tab") || "overview";

  const items = [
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
    {
      href: "/workspace?tab=doctor",
      label: tr("Doctor", "डॉक्टर", "ডাক্তার"),
      icon: <Camera className="h-4 w-4" />,
      active: pathname === "/workspace" && currentTab === "doctor",
    },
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
      className="md:hidden fixed bottom-3 inset-x-3 z-40 grid grid-cols-5 items-center rounded-2xl border border-zinc-200/90 bg-white/92 p-1 shadow-lg backdrop-blur-xl"
    >
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={item.active ? "page" : undefined}
          className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1 text-[10px] font-semibold transition-colors ${
            item.active
              ? "bg-[#047857] text-white shadow-sm"
              : "text-zinc-600 hover:text-[#111814]"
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
