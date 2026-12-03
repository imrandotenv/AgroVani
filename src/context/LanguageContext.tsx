"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export type AppLanguage = "en" | "hi" | "bn";

interface LanguageContextValue {
  lang: AppLanguage;
  setLang: (lang: AppLanguage) => void;
  t: (en: string, bn: string, hi?: string) => string;
  tr: (en: string, hi: string, bn: string) => string;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: "en",
  setLang: () => {},
  t: (en) => en,
  tr: (en) => en,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<AppLanguage>("en");

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      try {
        const saved = window.localStorage.getItem("agronova_lang");
        if (saved === "en" || saved === "hi" || saved === "bn") {
          setLangState(saved);
          document.documentElement.dataset.lang = saved;
        } else {
          document.documentElement.dataset.lang = "en";
        }
      } catch {
        // ignore
      }
    });
    return () => cancelAnimationFrame(id);
  }, []);

  const setLang = (next: AppLanguage) => {
    setLangState(next);
    if (typeof document !== "undefined") {
      document.documentElement.dataset.lang = next;
    }
    try {
      window.localStorage.setItem("agronova_lang", next);
    } catch {
      // ignore
    }
  };

  const t = (en: string, bn: string, hi?: string) =>
    lang === "bn" ? bn : lang === "hi" ? (hi ?? en) : en;

  const tr = (en: string, hi: string, bn: string) =>
    lang === "hi" ? hi : lang === "bn" ? bn : en;

  return (
    <LanguageContext.Provider value={{ lang, setLang, t, tr }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
