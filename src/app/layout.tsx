import type { Metadata } from "next";
import { Inter, Hind, Hind_Siliguri, JetBrains_Mono, Newsreader } from "next/font/google";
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

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const hind = Hind({
  variable: "--font-hind",
  weight: ["400", "500", "600", "700"],
  subsets: ["devanagari", "latin"],
});

const hindSiliguri = Hind_Siliguri({
  variable: "--font-hind-siliguri",
  weight: ["400", "500", "600", "700"],
  subsets: ["bengali", "latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

const newsreader = Newsreader({
  variable: "--font-serif",
  weight: ["400"],
  style: ["italic"],
  subsets: ["latin"],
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
        <TopBar />
        <main className="flex-1">{children}</main>
        <Footer />
        <UserIdCardModal />
        <AuthModal />
        <DualAiDock />
        <CookieConsent />
      </IdentityProvider>
    </LanguageProvider>
  );

  return (
    <html
      lang="en"
      className={`${inter.variable} ${hind.variable} ${hindSiliguri.variable} ${jetbrainsMono.variable} ${newsreader.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {hasValidClerkKey ? <ClerkProvider>{appShell}</ClerkProvider> : appShell}
      </body>
    </html>
  );
}
