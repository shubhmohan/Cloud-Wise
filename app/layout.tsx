import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "CloudWise · ABES Cloud advisor",
  description: "Service-model and cost advisor for ABES Cloud. Compare IaaS, PaaS, SaaS and on-premise costs.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="site-header">
          <div className="header-inner">
            <Link href="/" className="brand">
              CloudWise<span>ABES Cloud advisor</span>
            </Link>
            <nav className="nav">
              <Link href="/">Advisor</Link>
              <Link href="/how-we-decide">How we decide</Link>
              <Link href="/scenarios">Saved scenarios</Link>
            </nav>
          </div>
        </header>
        {children}
        <footer className="site-footer">
          CloudWise · Problem 2 · All costs are simulated with the fictional ABES Cloud rate card.
        </footer>
      </body>
    </html>
  );
}
