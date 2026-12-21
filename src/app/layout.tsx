import type { Metadata } from "next";
import {
  Inter,
  Plus_Jakarta_Sans,
  Newsreader,
  IBM_Plex_Mono,
  Noto_Sans_Devanagari,
  Hind_Siliguri,
} from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";
import { LanguageProvider } from "@/context/LanguageContext";
import { IdentityProvider } from "@/context/IdentityContext";
import { TopBar } from "@/components/TopBar";
import { Footer } from "@/components/Footer";
import { UserIdCardModal } from "@/components/UserIdCardModal";
import { AuthModal } from "@/components/AuthModal";
import { DualAiDock } from "@/components/DualAiDock";
import { CookieConsent } from "@/components/CookieConsent";
import { MobileBottomDock } from "@/components/MobileBottomDock";
import { ToastProvider } from "@/components/ToastProvider";
import { SwRegister } from "@/components/SwRegister";

const inter = Inter({
  variable: "--font-sans",
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-display",
  weight: ["600", "700", "800"],
  subsets: ["latin"],
});

const newsreader = Newsreader({
  variable: "--font-newsreader",
  weight: ["400"],
  style: ["italic"],
  subsets: ["latin"],
});

const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-ibm-plex-mono",
  weight: ["400", "500", "600"],
  subsets: ["latin"],
});

const notoDevanagari = Noto_Sans_Devanagari({
  variable: "--font-hi",
  weight: ["400", "500", "600", "700"],
  subsets: ["devanagari"],
});

const hindSiliguri = Hind_Siliguri({
  variable: "--font-bn",
  weight: ["400", "500", "600", "700"],
  subsets: ["bengali"],
});

export const metadata: Metadata = {
  title: "Agro Nova — Seed to Sale | West Bengal Precision Agriculture",
  description:
    "23-district West Bengal live weather & Windy radar, Bigha-native NPK planner, Live Camera Crop Doctor, Direct Mandi, and QR-verified Buyer/Seller IDs.",
  manifest: "/manifest.json",
};

const hasValidClerkKey =
  Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) &&
  !process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY?.includes("your_clerk");

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const appShell = (
    <LanguageProvider>
      <IdentityProvider>
        <ToastProvider>
          <TopBar />
          <main className="flex-1">{children}</main>
          <Footer />
          <UserIdCardModal />
          <AuthModal />
          <DualAiDock />
          <MobileBottomDock />
          <CookieConsent />
          <SwRegister />
        </ToastProvider>
      </IdentityProvider>
    </LanguageProvider>
  );

  return (
    <html
      lang="en"
      className={`${inter.variable} ${plusJakarta.variable} ${newsreader.variable} ${ibmPlexMono.variable} ${notoDevanagari.variable} ${hindSiliguri.variable} antialiased`}
    >
      <body className="min-h-screen flex flex-col bg-[#F4F2EF] text-[#172213]">
        {hasValidClerkKey ? <ClerkProvider>{appShell}</ClerkProvider> : appShell}
      </body>
    </html>
  );
}
