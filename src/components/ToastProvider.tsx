"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { CheckCircle2, Info, AlertTriangle } from "lucide-react";

export type ToastVariant = "success" | "info" | "warning";

interface ToastItem {
  id: number;
  message: string;
  variant: ToastVariant;
}

interface ToastContextValue {
  showToast: (message: string, variant?: ToastVariant) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function emitToast(
  message: string,
  variant: ToastVariant = "success"
): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent("agronova:toast", { detail: { message, variant } })
  );
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const showToast = useCallback(
    (message: string, variant: ToastVariant = "success") => {
      const id = Date.now() + Math.floor(Math.random() * 1000);
      setToasts((prev) => [...prev.slice(-2), { id, message, variant }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 2500);
    },
    []
  );

  useEffect(() => {
    const onToast = (e: Event) => {
      const custom = e as CustomEvent<{
        message?: string;
        variant?: ToastVariant;
      }>;
      if (custom.detail?.message) {
        showToast(custom.detail.message, custom.detail.variant ?? "success");
      }
    };
    window.addEventListener("agronova:toast", onToast);
    return () => window.removeEventListener("agronova:toast", onToast);
  }, [showToast]);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {/* Non-blocking Top-Center Warm Editorial Toast Stack */}
      <div
        aria-live="polite"
        className="pointer-events-none fixed top-20 left-1/2 z-[60] flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 flex-col items-center gap-2"
      >
        {toasts.map((toast) => {
          const icon =
            toast.variant === "warning" ? (
              <AlertTriangle className="h-4 w-4 shrink-0 text-[#9A4A0B]" />
            ) : toast.variant === "info" ? (
              <Info className="h-4 w-4 shrink-0 text-[#336021]" />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#336021]" />
            );

          const borderCls =
            toast.variant === "warning"
              ? "border-[#E68C3A] bg-[#FDF2E6]/95"
              : toast.variant === "info"
              ? "border-[#D8D1BD] bg-white/95"
              : "border-[#336021]/35 bg-[#EBF2E7]/95";

          return (
            <div
              key={toast.id}
              role="status"
              data-testid="agronova-toast"
              className={`pointer-events-auto inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold text-[#172213] shadow-[0_8px_24px_rgba(23,34,19,0.12)] backdrop-blur-md ${borderCls}`}
            >
              {icon}
              <span>{toast.message}</span>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    return { showToast: emitToast };
  }
  return ctx;
}
