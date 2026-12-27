import { ArrowRight, Cloud, Database, FileText, Server, Shield } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { TempleDivider } from "@/components/CelestialElements";
import SystemHealthBadge from "@/components/SystemHealthBadge";

export const metadata: Metadata = {
  title: "About · CloudWise",
  description:
    "About the CloudWise Olympus × Aether observatory, serverless architecture, and illustrative ABES Cloud rate card.",
};

const STACK_LAYERS = [
  {
    layer: "Frontend Observatory",
    model: "PaaS · Next.js 16 + React 19",
    detail:
      "Server-rendered routes with Cache Components, Recharts visualizations, Motion animations, and client-side jsPDF report synthesis.",
    icon: Cloud,
  },
  {
    layer: "Stateless Advisor APIs",
    model: "Serverless Route Handlers",
    detail:
      "Deterministic estimation (/api/estimate), scenario CRUD (/api/scenarios), health telemetry (/api/health), and optional AI parsing (/api/parse-workload).",
    icon: Server,
  },
  {
    layer: "Persistent Scenario Vault",
    model: "Managed Neon Postgres / Local JSON",
    detail:
      "Stores scenario IDs, titles, and JSONB workload definitions over TLS when DATABASE_URL is configured, with seamless local-file fallback.",
    icon: Database,
  },
  {
    layer: "Optional AI Synthesis",
    model: "SaaS · Groq or Hugging Face API",
    detail:
      "Translates plain-English workload descriptions into validated schema JSON via server-side environment keys — zero client-exposed secrets.",
    icon: Shield,
  },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-10 sm:px-6 lg:px-8">
      <section className="marble-card rounded-[2rem] p-6 sm:p-10 lg:p-12">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#71344F]">
              Vision &amp; Architecture
            </span>
            <h1 className="font-editorial mt-3 text-5xl font-medium leading-[0.96] text-[#20232A] sm:text-6xl">
              Olympus <em className="font-normal italic text-[#354D5C]">&times;</em> Aether
            </h1>
            <p className="mt-5 text-base leading-relaxed text-[#4E5861] sm:text-lg">
              CloudWise bridges classical architectural clarity with cloud-economics engineering.
              Designed for Problem 2 (Cloud Service-Model &amp; Cost Advisor), it demystifies
              how architectural requirements translate into real hourly elasticity, SLA lag risk, and
              36-month capital amortization.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/#advisor-workspace"
                className="inline-flex items-center gap-2 rounded-full bg-[#71344F] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#F9F7F2] transition-colors hover:bg-[#54243B]"
              >
                <span>Open Cloud Advisor</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link
                href="/how-we-decide"
                className="inline-flex items-center gap-2 rounded-full border border-[#354D5C]/25 bg-[#F9F7F2] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#20232A] transition-colors hover:border-[#71344F] hover:text-[#71344F]"
              >
                <FileText className="h-3.5 w-3.5 text-[#7A5F34]" aria-hidden="true" />
                <span>Read Full Methodology</span>
              </Link>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-4 lg:col-span-5">
            <SystemHealthBadge />
            <div className="rounded-2xl border border-[#B79A6C]/40 bg-[#F9F7F2] p-5 text-xs leading-relaxed text-[#4E5861]">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#7A5F34]">
                Rate Card Disclaimer
              </p>
              <p className="mt-2">
                All monetary outputs are computed in Indian Rupees (₹) from the{" "}
                <strong className="text-[#20232A]">fictional ABES Cloud rate card</strong> in{" "}
                <code className="font-mono text-[#71344F]">lib/config.ts</code>. They are
                educational simulations and do not reflect live AWS, Azure, or Google Cloud billing.
              </p>
            </div>
          </div>
        </div>
      </section>

      <TempleDivider label="Zero-Cost Serverless Architecture" className="my-12" />

      <section aria-labelledby="stack-heading" className="grid gap-5 md:grid-cols-2">
        <h2 id="stack-heading" className="visually-hidden">
          System Stack Layers
        </h2>
        {STACK_LAYERS.map((item) => {
          const Icon = item.icon;
          return (
            <article key={item.layer} className="marble-card rounded-3xl p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#7A5F34]">
                    {item.model}
                  </span>
                  <h3 className="font-editorial mt-1 text-2xl font-medium text-[#20232A]">
                    {item.layer}
                  </h3>
                </div>
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-[#B79A6C]/40 bg-[#F9F7F2] text-[#71344F]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[#4E5861]">{item.detail}</p>
            </article>
          );
        })}
      </section>
    </div>
  );
}
