"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  AgroRole,
  AgroUserIdentity,
  INITIAL_SSR_IDENTITY,
  generateAgroUid,
  loadAuthUser,
  saveAuthUser,
} from "@/lib/userIdentity";

export type AuthModalTab = "login" | "signup";

interface IdentityContextValue {
  identity: AgroUserIdentity;
  isAuthenticated: boolean;
  isLoaded: boolean;
  loginWithIdentity: (user: AgroUserIdentity) => void;
  updateIdentity: (patch: Partial<AgroUserIdentity>) => void;
  switchRole: (role: AgroRole) => void;
  signOut: () => void;
  isIdModalOpen: boolean;
  setIsIdModalOpen: (open: boolean) => void;
  isAuthModalOpen: boolean;
  setIsAuthModalOpen: (open: boolean) => void;
  authModalTab: AuthModalTab;
  setAuthModalTab: (tab: AuthModalTab) => void;
  openAuthModal: (tab: AuthModalTab) => void;
  replayTrigger: number;
  triggerReplayIntro: () => void;
}

const IdentityContext = createContext<IdentityContextValue | null>(null);

export function IdentityProvider({ children }: { children: React.ReactNode }) {
  const [authUser, setAuthUser] = useState<AgroUserIdentity | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isIdModalOpen, setIsIdModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState<AuthModalTab>("login");
  const [replayTrigger, setReplayTrigger] = useState(0);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const saved = loadAuthUser();
      setAuthUser(saved);
      setIsLoaded(true);
    });
    return () => cancelAnimationFrame(id);
  }, []);

  const identity = authUser || INITIAL_SSR_IDENTITY;
  const isAuthenticated = Boolean(authUser && authUser.authProvider !== "guest");

  const loginWithIdentity = (user: AgroUserIdentity) => {
    setAuthUser(user);
    saveAuthUser(user);
  };

  const updateIdentity = (patch: Partial<AgroUserIdentity>) => {
    setAuthUser((prev) => {
      const base = prev || INITIAL_SSR_IDENTITY;
      const next = { ...base, ...patch };
      saveAuthUser(next);
      return next;
    });
  };

  const switchRole = (role: AgroRole) => {
    setAuthUser((prev) => {
      const base = prev || INITIAL_SSR_IDENTITY;
      const next: AgroUserIdentity = {
        ...base,
        role,
        uid: generateAgroUid(role),
      };
      if (prev) {
        saveAuthUser(next);
      }
      return next;
    });
  };

  const signOut = () => {
    setAuthUser(null);
    saveAuthUser(null);
    setIsIdModalOpen(false);
  };

  const openAuthModal = (tab: AuthModalTab) => {
    setAuthModalTab(tab);
    setIsAuthModalOpen(true);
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
        isAuthenticated,
        isLoaded,
        loginWithIdentity,
        updateIdentity,
        switchRole,
        signOut,
        isIdModalOpen,
        setIsIdModalOpen,
        isAuthModalOpen,
        setIsAuthModalOpen,
        authModalTab,
        setAuthModalTab,
        openAuthModal,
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
