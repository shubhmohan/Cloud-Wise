"use client";

import { ArrowUpRight, Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useLayoutEffect, useState } from "react";
import { CloudWiseMark } from "./CelestialElements";

const NAV_ITEMS = [
  { href: "/", label: "Advisor" },
  { href: "/how-we-decide", label: "Methodology" },
  { href: "/scenarios", label: "Scenarios" },
  { href: "/about", label: "About" },
] as const;

function isRouteActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  if (href === "/scenarios") return pathname === "/scenarios" || pathname.startsWith("/scenario/");
  return pathname === href;
}

function DesktopNavLinks() {
  const pathname = usePathname();

  return (
    <ul className="hidden items-center gap-1 md:flex">
      {NAV_ITEMS.map((item) => {
        const active = isRouteActive(pathname, item.href);
        return (
          <li key={item.href} className="relative">
            <Link
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`relative inline-flex items-center px-3.5 py-2 text-xs font-medium uppercase tracking-[0.16em] transition-colors ${
                active ? "text-[#71344F]" : "text-[#4E5861] hover:text-[#20232A]"
              }`}
            >
              {item.label}
              {active && (
                <motion.span
                  layoutId="cloudwise-nav-indicator"
                  transition={{ type: "spring", stiffness: 360, damping: 32 }}
                  className="absolute inset-x-3 -bottom-0.5 h-[2px] rounded-full bg-[#71344F]"
                />
              )}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function DesktopNavFallback() {
  return (
    <ul className="hidden items-center gap-1 md:flex">
      {NAV_ITEMS.map((item) => (
        <li key={item.href}>
          <Link
            href={item.href}
            className="inline-flex items-center px-3.5 py-2 text-xs font-medium uppercase tracking-[0.16em] text-[#4E5861]"
          >
            {item.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

function MobileNavLinks({ onClose }: { onClose: () => void }) {
  const pathname = usePathname();

  return (
    <ul className="flex flex-col gap-1">
      {NAV_ITEMS.map((item) => {
        const active = isRouteActive(pathname, item.href);
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              onClick={onClose}
              aria-current={active ? "page" : undefined}
              className={`flex items-center justify-between rounded-xl px-4 py-3 text-sm font-medium uppercase tracking-[0.14em] transition-colors ${
                active
                  ? "bg-[#71344F]/10 text-[#71344F]"
                  : "text-[#20232A] hover:bg-[#E7E0D5]/60"
              }`}
            >
              <span>{item.label}</span>
              {active && <span className="h-1.5 w-1.5 rotate-45 bg-[#71344F]" aria-hidden="true" />}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export default function SiteHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);

  // Close transient mobile drawer if Next.js Activity hides this header or route state shifts
  useLayoutEffect(() => {
    return () => setMobileOpen(false);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const handleEstimateClick = () => {
    setMobileOpen(false);
    if (typeof window !== "undefined") {
      const target = document.getElementById("advisor-workspace");
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#B79A6C]/28 bg-[#F4F0E8]/94 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="group flex items-center gap-3 rounded-lg pr-2 transition-opacity hover:opacity-90"
        >
          <CloudWiseMark className="h-8 w-8 shrink-0 transition-transform duration-300 group-hover:scale-105" />
          <div className="flex flex-col leading-none">
            <span className="font-editorial text-xl font-semibold tracking-[0.14em] text-[#20232A] sm:text-2xl">
              CLOUDWISE
            </span>
            <span className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.22em] text-[#7A5F34]">
              Olympus × Aether
            </span>
          </div>
        </Link>

        <nav aria-label="Primary">
          <Suspense fallback={<DesktopNavFallback />}>
            <DesktopNavLinks />
          </Suspense>
        </nav>

        <div className="flex items-center gap-2.5">
          <Link
            href="/#advisor-workspace"
            onClick={handleEstimateClick}
            className="hidden items-center gap-1.5 rounded-full bg-[#71344F] px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#F9F7F2] shadow-sm transition-all hover:bg-[#54243B] hover:shadow-md sm:inline-flex"
          >
            <span>Start an Estimate</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>

          <button
            type="button"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            onClick={() => setMobileOpen((open) => !open)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#B79A6C]/40 bg-[#F9F7F2] text-[#20232A] transition-colors hover:border-[#71344F] hover:text-[#71344F] md:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" aria-hidden="true" /> : <Menu className="h-4 w-4" aria-hidden="true" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-nav-drawer"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="border-t border-[#B79A6C]/25 bg-[#F9F7F2]/98 px-4 pb-5 pt-3 shadow-xl md:hidden"
          >
            <nav aria-label="Mobile navigation">
              <Suspense fallback={null}>
                <MobileNavLinks onClose={() => setMobileOpen(false)} />
              </Suspense>
            </nav>
            <div className="mt-3 border-t border-[#E7E0D5] pt-3">
              <Link
                href="/#advisor-workspace"
                onClick={handleEstimateClick}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#71344F] px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#F9F7F2] transition-colors hover:bg-[#54243B]"
              >
                <span>Start an Estimate</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
