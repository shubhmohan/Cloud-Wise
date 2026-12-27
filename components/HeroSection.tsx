"use client";

import { ArrowDownRight, Compass, Sparkles } from "lucide-react";
import { motion, useScroll, useTransform } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import heroOlympus from "@/app/assets/hero-olympus.jpg";
import { SYSTEM } from "@/lib/config";
import { CelestialAstrolabe } from "./CelestialElements";

interface HeroSectionProps {
  onExploreClick?: () => void;
}

export default function HeroSection({ onExploreClick }: HeroSectionProps) {
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const parallaxY = useTransform(scrollYProgress, [0, 1], [0, 56]);
  const astrolabeRotate = useTransform(scrollYProgress, [0, 1], [0, 28]);

  return (
    <section
      ref={heroRef}
      aria-label="CloudWise introduction"
      className="relative overflow-hidden border-b border-[#B79A6C]/30 bg-[#F4F0E8]"
    >
      {/* Monumental cloudscape visual layer */}
      <div className="relative mx-auto max-w-7xl px-4 pb-8 pt-8 sm:px-6 sm:pt-12 lg:px-8 lg:pb-12 lg:pt-14">
        <div className="relative overflow-hidden rounded-[2rem] border border-[#B79A6C]/35 bg-[#E7E0D5] shadow-[0_32px_90px_-42px_rgba(53,77,92,0.35)]">
          {/* Background generated architectural artwork with subtle parallax */}
          <motion.div
            style={{ y: parallaxY }}
            className="pointer-events-none absolute -inset-y-8 inset-x-0"
          >
            <Image
              src={heroOlympus}
              alt="Monumental ivory marble Greek temple arch emerging above sunlit clouds with floating celestial spheres"
              fill
              preload
              placeholder="blur"
              quality={85}
              sizes="(max-width: 768px) 100vw, 1280px"
              className="object-cover object-right opacity-90 sm:object-center"
            />
          </motion.div>

          {/* Editorial atmospheric gradient veils for pristine contrast on left + bottom */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#F4F0E8]/96 via-[#F4F0E8]/88 to-[#F4F0E8]/45 sm:via-[#F4F0E8]/82 sm:to-[#F4F0E8]/15 lg:to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#F4F0E8]/90 via-transparent to-[#D9E1E4]/25"
          />

          {/* Drifting cloud mist accents */}
          <div
            aria-hidden="true"
            className="animate-cloud-drift pointer-events-none absolute -bottom-14 -left-16 h-56 w-[65%] rounded-full bg-[#F9F7F2]/65 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="animate-cloud-drift pointer-events-none absolute -top-12 right-12 h-48 w-80 rounded-full bg-[#D9E1E4]/45 blur-3xl"
          />

          {/* Celestial astrolabe ornament behind the arch */}
          <motion.div
            aria-hidden="true"
            style={{ rotate: astrolabeRotate }}
            className="pointer-events-none absolute -right-16 top-6 hidden h-80 w-80 opacity-65 md:block lg:right-12 lg:top-8 lg:h-[26rem] lg:w-[26rem]"
          >
            <CelestialAstrolabe className="animate-slow-orbit h-full w-full" />
          </motion.div>

          {/* Foreground editorial composition */}
          <div className="relative z-10 grid items-end gap-8 px-6 pb-8 pt-12 sm:px-10 sm:pb-10 sm:pt-16 lg:grid-cols-12 lg:px-14 lg:pb-12 lg:pt-20">
            <div className="lg:col-span-7">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                className="inline-flex items-center gap-2.5 rounded-full border border-[#B79A6C]/45 bg-[#F9F7F2]/85 px-3.5 py-1.5 backdrop-blur-sm"
              >
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#71344F]" aria-hidden="true" />
                <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-[#354D5C] sm:text-[11px] sm:tracking-[0.2em]">
                  Olympus × Aether · Cloud Observatory
                </span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                className="font-editorial mt-6 text-5xl font-medium leading-[0.94] tracking-[-0.02em] text-[#20232A] sm:text-6xl lg:text-[5.25rem]"
              >
                Command the <em className="font-normal italic text-[#354D5C]">Clouds.</em>
                <br />
                Master the <em className="font-normal italic text-[#71344F]">Cost.</em>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
                className="mt-6 max-w-xl text-base leading-relaxed text-[#4E5861] sm:text-lg"
              >
                Navigate the complexity of cloud computing with clarity, intelligence and
                confidence. Model IaaS, PaaS, SaaS, and on-premise architecture across a live
                24-hour elasticity horizon.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="mt-8 flex flex-wrap items-center gap-3.5"
              >
                <a
                  href="#advisor-workspace"
                  onClick={(e) => {
                    if (onExploreClick) {
                      e.preventDefault();
                      onExploreClick();
                    }
                  }}
                  className="inline-flex items-center gap-2 rounded-full bg-[#71344F] px-6 py-3.5 text-sm font-semibold tracking-wide text-[#F9F7F2] shadow-[0_14px_30px_-12px_rgba(113,52,79,0.55)] transition-all hover:-translate-y-0.5 hover:bg-[#54243B]"
                >
                  <span>Explore Cloud Advisor</span>
                  <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                </a>

                <Link
                  href="/how-we-decide"
                  className="inline-flex items-center gap-2 rounded-full border border-[#354D5C]/30 bg-[#F9F7F2]/90 px-6 py-3.5 text-sm font-semibold tracking-wide text-[#20232A] backdrop-blur-sm transition-all hover:border-[#71344F]/60 hover:bg-[#F9F7F2] hover:text-[#71344F]"
                >
                  <Compass className="h-4 w-4 text-[#7A5F34]" aria-hidden="true" />
                  <span>Discover How It Works</span>
                </Link>
              </motion.div>
            </div>

            {/* Subtle editorial floating insight badge on right side on desktop */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="hidden lg:col-span-5 lg:flex lg:justify-end"
            >
              <div className="animate-orb-float max-w-xs rounded-2xl border border-[#B79A6C]/45 bg-[#F9F7F2]/88 p-5 shadow-xl backdrop-blur-md">
                <div className="flex items-center justify-between border-b border-[#E7E0D5] pb-2.5">
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#7A5F34]">
                    Simulation Horizon
                  </span>
                  <Sparkles className="h-3.5 w-3.5 text-[#71344F]" aria-hidden="true" />
                </div>
                <p className="font-editorial mt-3 text-xl font-medium leading-snug text-[#20232A]">
                  {SYSTEM.hoursPerDay}h elasticity curves &times; {SYSTEM.daysPerMonth} days
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#4E5861]">
                  Targets <strong className="font-semibold text-[#20232A]">{SYSTEM.targetUtilisation * 100}%</strong>{" "}
                  utilisation with a <strong className="font-semibold text-[#20232A]">{SYSTEM.scaleUpDelayHours}-hour</strong>{" "}
                  provisioning lag and mixed-baseline optimization.
                </p>
              </div>
            </motion.div>
          </div>

          {/* Bottom editorial information strip */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.34, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 border-t border-[#B79A6C]/35 bg-[#F9F7F2]/88 backdrop-blur-md"
          >
            <div className="grid divide-y divide-[#B79A6C]/25 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              <div className="px-6 py-4 sm:px-7">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#71344F]">
                  01 · Decision Oracle
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#4E5861]">
                  Matches OS control, user count, and on-campus residency to IaaS, PaaS, SaaS, or Hybrid.
                </p>
              </div>
              <div className="px-6 py-4 sm:px-7">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#354D5C]">
                  02 · Five-Model Ledger
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#4E5861]">
                  Separates compute, storage (₹2/GB), and egress (₹5/GB) across 5 deployment options.
                </p>
              </div>
              <div className="px-6 py-4 sm:px-7">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#7A5F34]">
                  03 · Illustrative Rate Card
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#4E5861]">
                  Powered by the fictional ABES Cloud schedule in ₹ — built for transparent advisory modeling.
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
