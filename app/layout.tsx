import type { Metadata } from "next";
import { Cormorant_Garamond, IBM_Plex_Mono, Manrope } from "next/font/google";
import MotionProvider from "@/components/MotionProvider";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-manrope",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-ibm-plex-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "CloudWise · Cloud Service Model & Cost Advisor",
  description:
    "Navigate cloud computing with clarity. Compare IaaS, PaaS, SaaS, and on-premise costs with 24-hour elasticity simulation on the illustrative ABES Cloud rate card.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${manrope.variable} ${ibmPlexMono.variable}`}
    >
      <body className="min-h-screen bg-[#F4F0E8] text-[#20232A] selection:bg-[#71344F] selection:text-[#F9F7F2]">
        <div
          aria-hidden="true"
          className="grain-texture pointer-events-none fixed inset-0 z-50 opacity-[0.028]"
        />
        <a href="#main-content" className="skip-link visually-hidden">
          Skip to main content
        </a>
        <MotionProvider>
          <div className="relative flex min-h-screen flex-col">
            <SiteHeader />
            <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
              {children}
            </main>
            <SiteFooter />
          </div>
        </MotionProvider>
      </body>
    </html>
  );
}
