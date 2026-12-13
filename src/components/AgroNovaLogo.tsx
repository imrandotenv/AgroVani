import React from "react";

interface AgroNovaLogoProps {
  size?: number;
  className?: string;
}

export function AgroNovaLogo({ size = 38, className = "" }: AgroNovaLogoProps) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/logo.svg"
      alt="Agro Nova"
      width={size}
      height={size}
      className={`shrink-0 rounded-xl border border-[#D8D1BD]/85 shadow-xs ${className}`}
    />
  );
}
