"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  AgroRole,
  AgroUserIdentity,
  INITIAL_SSR_IDENTITY,
  generateAgroUid,
  loadStoredIdentity,
  saveStoredIdentity,
} from "@/lib/userIdentity";

interface IdentityContextValue {
  identity: AgroUserIdentity;
  isLoaded: boolean;
  updateIdentity: (patch: Partial<AgroUserIdentity>) => void;
  switchRole: (role: AgroRole) => void;
  isIdModalOpen: boolean;
  setIsIdModalOpen: (open: boolean) => void;
  isAuthModalOpen: boolean;
  setIsAuthModalOpen: (open: boolean) => void;
  replayTrigger: number;
  triggerReplayIntro: () => void;
}

const IdentityContext = createContext<IdentityContextValue | null>(null);

export function IdentityProvider({ children }: { children: React.ReactNode }) {
  const [identity, setIdentity] = useState<AgroUserIdentity>(INITIAL_SSR_IDENTITY);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isIdModalOpen, setIsIdModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [replayTrigger, setReplayTrigger] = useState(0);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      setIdentity(loadStoredIdentity());
      setIsLoaded(true);
    });
    return () => cancelAnimationFrame(id);
  }, []);

  const updateIdentity = (patch: Partial<AgroUserIdentity>) => {
    setIdentity((prev) => {
      const next = { ...prev, ...patch };
      saveStoredIdentity(next);
      return next;
    });
  };

  const switchRole = (role: AgroRole) => {
    setIdentity((prev) => {
      const next: AgroUserIdentity = {
        ...prev,
        role,
        uid: generateAgroUid(role),
        name:
          prev.authProvider === "guest"
            ? role === "seller"
              ? "Subhashis Mondal"
              : "Arjun Chatterjee"
            : prev.name,
      };
      saveStoredIdentity(next);
      return next;
    });
  };

  const triggerReplayIntro = () => {
    try {
      window.sessionStorage.removeItem("agronova_intro_seen");
    } catch {
      // ignore
    }
    setReplayTrigger((n) => n + 1);
  };

  return (
    <IdentityContext.Provider
      value={{
        identity,
        isLoaded,
        updateIdentity,
        switchRole,
        isIdModalOpen,
        setIsIdModalOpen,
        isAuthModalOpen,
        setIsAuthModalOpen,
        replayTrigger,
        triggerReplayIntro,
      }}
    >
      {children}
    </IdentityContext.Provider>
  );
}

export function useIdentity() {
  const ctx = useContext(IdentityContext);
  if (!ctx) {
    throw new Error("useIdentity must be used within IdentityProvider");
  }
  return ctx;
}
