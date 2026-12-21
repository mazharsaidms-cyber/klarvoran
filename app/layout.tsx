import { headers } from "next/headers";
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Manrope, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { OrganizationStructuredData } from "@/components/StructuredData";
import { ScrollReveal } from "@/components/ScrollReveal";
import { AdsConsent } from "@/components/AdsConsent";
import { siteConfig } from "@/lib/site-config";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono-num",
  subsets: ["latin"],
  display: "swap",
  weight: ["500", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `Job- & Bewerbungscoaching Rhein-Main | ${siteConfig.name}`,
    template: `%s – ${siteConfig.name}`,
  },
  description: siteConfig.description,
  openGraph: {
    type: "website",
    locale: siteConfig.locale,
    siteName: siteConfig.name,
    title: `Job- & Bewerbungscoaching Rhein-Main | ${siteConfig.name}`,
    description: siteConfig.description,
  },
  twitter: {
    card: "summary_large_image",
    title: `Job- & Bewerbungscoaching Rhein-Main | ${siteConfig.name}`,
    description: siteConfig.description,
  },
  alternates: {
    canonical: "/",
  },
  verification: {
    google: "HXQPvD3_EClL3KarTLI5WNO7i--j9hCmxxwya6G2Cd4",
  },
  appleWebApp: {
    capable: true,
    title: "KlarVoran",
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = { themeColor: "#1b222e" };

export default async function RootLayout({ children }: { children: ReactNode }) {
  await headers(); // Per-request rendering keeps the CSP nonce unique.
  return (
    <html lang="de" className={`${manrope.variable} ${jetbrainsMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <a href="#main-content" className="skip-link">
          Zum Hauptinhalt springen
        </a>
        <Header />
        <main id="main-content" tabIndex={-1} className="min-w-0 flex-1 outline-none">
          {children}
        </main>
        <Footer />
        <WhatsAppButton />
        <ScrollReveal />
        <OrganizationStructuredData />
        <AdsConsent />
      </body>
    </html>
  );
}
