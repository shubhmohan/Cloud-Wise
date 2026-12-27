import { ArrowRight, Calculator, Cpu, Globe, Layers, ShieldCheck, Sparkles } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import oracleStillLife from "@/app/assets/oracle-still-life.jpg";
import { TempleDivider } from "@/components/CelestialElements";
import {
  DATA_TRANSFER,
  IAAS_VMS,
  ON_PREMISE,
  PAAS,
  RESERVED_IAAS,
  SAAS,
  STORAGE,
  SYSTEM,
} from "@/lib/config";
import { formatINR } from "@/lib/format";

export const metadata: Metadata = {
  title: "Methodology · CloudWise",
  description:
    "Explore the exact rules, ABES Cloud rate card, and mathematical formulas driving CloudWise recommendations and 24-hour elasticity simulations.",
};

export default function HowWeDecidePage() {
  const reservedPerVm =
    SYSTEM.hoursPerMonth * IAAS_VMS.large.pricePerHour * (1 - RESERVED_IAAS.discount);
  const savingPerHourOfDay = IAAS_VMS.large.pricePerHour * SYSTEM.daysPerMonth;
  const mixedBreakEvenHours = Math.floor(reservedPerVm / savingPerHourOfDay) + 1;

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-10 sm:px-6 lg:px-8">
      {/* Editorial Header Banner */}
      <section className="marble-card overflow-hidden rounded-[2rem] p-6 sm:p-10 lg:p-12">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#B79A6C]/50 bg-[#F9F7F2] px-3.5 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-[#7A5F34]">
              Deterministic Advisory Architecture
            </span>
            <h1 className="font-editorial mt-5 text-5xl font-medium leading-[0.95] text-[#20232A] sm:text-6xl">
              How CloudWise <em className="font-normal italic text-[#71344F]">Decides</em>
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#4E5861] sm:text-lg">
              Every recommendation, rupee figure, and SLA warning is produced deterministically by
              auditable formulas in <code className="font-mono text-[#71344F]">lib/calculator.ts</code>{" "}
              governed by a single configuration file: <code className="font-mono text-[#354D5C]">lib/config.ts</code>.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/#advisor-workspace"
                className="inline-flex items-center gap-2 rounded-full bg-[#71344F] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#F9F7F2] transition-colors hover:bg-[#54243B]"
              >
                <span>Test in Advisor</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link
                href="/scenarios"
                className="inline-flex items-center gap-2 rounded-full border border-[#354D5C]/25 bg-[#F9F7F2] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#20232A] transition-colors hover:border-[#71344F] hover:text-[#71344F]"
              >
                <span>Inspect Saved Scenarios</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative mx-auto max-w-sm overflow-hidden rounded-t-full rounded-b-2xl border border-[#B79A6C]/50 bg-[#E7E0D5] shadow-2xl">
              <Image
                src={oracleStillLife}
                alt="Classical marble draped sculpture beside a fluted arch and brushed gold orbital rings floating in sunlit mist"
                placeholder="blur"
                quality={85}
                sizes="(max-width: 1024px) 90vw, 420px"
                className="aspect-[4/4.2] w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <TempleDivider label="Section I · Decision Logic" className="my-12" />

      {/* Decision Trees: Service Model + Deployment Model */}
      <section aria-labelledby="decision-trees-heading" className="grid gap-6 lg:grid-cols-2">
        <h2 id="decision-trees-heading" className="visually-hidden">
          Service and Deployment Decision Trees
        </h2>

        {/* Service Model Matrix */}
        <article className="marble-card rounded-3xl p-6 sm:p-8">
          <div className="flex items-center justify-between border-b border-[#B79A6C]/25 pb-4">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#71344F]">
                Tree 01
              </span>
              <h3 className="font-editorial mt-1 text-3xl font-medium text-[#20232A]">
                Service Model Selection
              </h3>
            </div>
            <Layers className="h-5 w-5 text-[#71344F]" aria-hidden="true" />
          </div>

          <ol className="mt-5 space-y-4">
            <li className="rounded-2xl border border-[#71344F]/30 bg-[#F9F7F2] p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#71344F]">
                  Rule 1 · IaaS
                </span>
                <code className="font-mono text-[11px] text-[#4E5861]">needsOsControl === true</code>
              </div>
              <p className="mt-1.5 text-sm text-[#4E5861]">
                Selected whenever your workload requires root SSH access, custom OS packages, or
                kernel-level control. The team manages the guest OS and runtime.
              </p>
            </li>

            <li className="rounded-2xl border border-[#B79A6C]/40 bg-[#F9F7F2] p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#7A5F34]">
                  Rule 2 · SaaS
                </span>
                <code className="font-mono text-[11px] text-[#4E5861]">
                  users &le; 25 &amp;&amp; peak &le; 50 req/s
                </code>
              </div>
              <p className="mt-1.5 text-sm text-[#4E5861]">
                For compact teams with low peak request volume and no OS customization needs, a
                turnkey subscription removes operational overhead completely.
              </p>
            </li>

            <li className="rounded-2xl border border-[#354D5C]/25 bg-[#F9F7F2] p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#354D5C]">
                  Rule 3 · PaaS (Default)
                </span>
                <code className="font-mono text-[11px] text-[#4E5861]">All other workloads</code>
              </div>
              <p className="mt-1.5 text-sm text-[#4E5861]">
                You deploy application code while the cloud provider manages OS patching, runtime
                containers, and single-instance elasticity.
              </p>
            </li>
          </ol>
        </article>

        {/* Deployment Model Matrix */}
        <article className="marble-card rounded-3xl p-6 sm:p-8">
          <div className="flex items-center justify-between border-b border-[#B79A6C]/25 pb-4">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#354D5C]">
                Tree 02
              </span>
              <h3 className="font-editorial mt-1 text-3xl font-medium text-[#20232A]">
                Deployment Model Selection
              </h3>
            </div>
            <Globe className="h-5 w-5 text-[#354D5C]" aria-hidden="true" />
          </div>

          <ol className="mt-5 space-y-4">
            <li className="rounded-2xl border border-[#71344F]/30 bg-[#F9F7F2] p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#71344F]">
                  Rule 1 · Hybrid
                </span>
                <code className="font-mono text-[11px] text-[#4E5861]">
                  dataOnCampus &amp;&amp; peak &ge; 2 &times; min
                </code>
              </div>
              <p className="mt-1.5 text-sm text-[#4E5861]">
                When sensitive data must remain on campus AND peak traffic is at least 2&times; the
                quietest hourly trough, keep data local and burst stateless compute to public cloud.
              </p>
            </li>

            <li className="rounded-2xl border border-[#B79A6C]/40 bg-[#F9F7F2] p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#7A5F34]">
                  Rule 2 · Private
                </span>
                <code className="font-mono text-[11px] text-[#4E5861]">
                  dataOnCampus &amp;&amp; steady load
                </code>
              </div>
              <p className="mt-1.5 text-sm text-[#4E5861]">
                Data residency stays on campus and demand does not exhibit steep 2&times; bursts,
                making a dedicated private campus deployment coherent.
              </p>
            </li>

            <li className="rounded-2xl border border-[#354D5C]/25 bg-[#F9F7F2] p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#354D5C]">
                  Rule 3 · Public Cloud
                </span>
                <code className="font-mono text-[11px] text-[#4E5861]">!dataOnCampus</code>
              </div>
              <p className="mt-1.5 text-sm text-[#4E5861]">
                Without campus data residency mandates, multi-tenant public cloud offers elastic
                capacity with zero hardware amortization.
              </p>
            </li>
          </ol>

          <p className="mt-4 text-xs text-[#4E5861]">
            Note: Community deployment is not triggered because workload inputs model a single
            organization rather than a federated consortium.
          </p>
        </article>
      </section>

      <TempleDivider label="Section II · ABES Cloud Rate Card" className="my-12" />

      {/* Rate Card Ledger */}
      <section aria-labelledby="rate-card-heading" className="marble-card rounded-3xl p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#B79A6C]/25 pb-4">
          <div>
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#7A5F34]">
              Fictional Illustrative Schedule (lib/config.ts)
            </span>
            <h2 id="rate-card-heading" className="font-editorial mt-1 text-3xl font-medium text-[#20232A]">
              Cost Formulas ({SYSTEM.daysPerMonth} Days = {SYSTEM.hoursPerMonth} Hours)
            </h2>
          </div>
          <span className="rounded-full border border-[#71344F]/35 bg-[#71344F]/10 px-3.5 py-1 font-mono text-[11px] text-[#71344F]">
            Not live AWS / Azure / GCP pricing
          </span>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {(Object.keys(IAAS_VMS) as Array<keyof typeof IAAS_VMS>).map((key) => {
            const vm = IAAS_VMS[key];
            return (
              <div key={key} className="rounded-2xl border border-[#354D5C]/15 bg-[#F9F7F2] p-4">
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#7A5F34]">
                  IaaS Compute · {key}
                </span>
                <h3 className="font-editorial mt-1 text-2xl font-medium text-[#20232A]">{vm.label}</h3>
                <p className="tabular-nums-mono mt-2 text-lg font-semibold text-[#71344F]">
                  ₹{vm.pricePerHour}/hr · {vm.capacityRps} req/s
                </p>
                <p className="mt-1 text-xs text-[#4E5861]">
                  Reserved tier: {RESERVED_IAAS.discount * 100}% off (₹
                  {(vm.pricePerHour * (1 - RESERVED_IAAS.discount)).toFixed(2)}/hr) billed for all{" "}
                  {SYSTEM.hoursPerMonth} hours.
                </p>
              </div>
            );
          })}

          <div className="rounded-2xl border border-[#354D5C]/15 bg-[#F9F7F2] p-4">
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#354D5C]">
              Platform As A Service
            </span>
            <h3 className="font-editorial mt-1 text-2xl font-medium text-[#20232A]">PaaS Runtime</h3>
            <p className="tabular-nums-mono mt-2 text-lg font-semibold text-[#354D5C]">
              ₹{PAAS.pricePerHour}/hr · {PAAS.capacityRps} req/s
            </p>
            <p className="mt-1 text-xs text-[#4E5861]">
              Scales one managed application instance at a time across {SYSTEM.daysPerMonth} days.
            </p>
          </div>

          <div className="rounded-2xl border border-[#354D5C]/15 bg-[#F9F7F2] p-4">
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#354D5C]">
              Software As A Service
            </span>
            <h3 className="font-editorial mt-1 text-2xl font-medium text-[#20232A]">SaaS Seat</h3>
            <p className="tabular-nums-mono mt-2 text-lg font-semibold text-[#354D5C]">
              ₹{SAAS.pricePerUserPerMonth}/user/month
            </p>
            <p className="mt-1 text-xs text-[#4E5861]">
              Flat per-seat monthly subscription with unlimited request capacity.
            </p>
          </div>

          <div className="rounded-2xl border border-[#354D5C]/15 bg-[#F9F7F2] p-4">
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#71344F]">
              On-Premise &amp; Utilities
            </span>
            <h3 className="font-editorial mt-1 text-2xl font-medium text-[#20232A]">
              Hardware + Extras
            </h3>
            <p className="tabular-nums-mono mt-2 text-sm font-semibold text-[#20232A]">
              {formatINR(ON_PREMISE.oneTimeCost)} / {ON_PREMISE.amortiseMonths} mo +{" "}
              {formatINR(ON_PREMISE.monthlyUpkeep)}/mo
            </p>
            <p className="mt-1 text-xs text-[#4E5861]">
              Storage (₹{STORAGE.pricePerGbMonth}/GB-mo) + Data Transfer Out (₹
              {DATA_TRANSFER.pricePerGb}/GB) added to every option.
            </p>
          </div>
        </div>
      </section>

      <TempleDivider label="Section III · Elasticity & Optimization" className="my-12" />

      {/* Equations: Elasticity, Mixed Plan, Break-even, AI Validation */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="marble-card rounded-3xl p-6 sm:p-8">
          <div className="flex items-center gap-2 text-[#71344F]">
            <Cpu className="h-5 w-5" aria-hidden="true" />
            <span className="font-mono text-[10px] uppercase tracking-[0.18em]">
              24-Hour Simulation
            </span>
          </div>
          <h2 className="font-editorial mt-2 text-3xl font-medium text-[#20232A]">
            Elasticity &amp; 1-Hour Lag Equations
          </h2>
          <div className="mt-4 rounded-2xl bg-[#20232A] p-4 font-mono text-xs leading-relaxed text-[#F9F7F2]">
            instancesNeeded(h) = max({SYSTEM.minInstances}, ceil(rps(h) / (capacity &times;{" "}
            {SYSTEM.targetUtilisation})))
            <br />
            available(0) = required(0)
            <br />
            available(h) = max({SYSTEM.minInstances}, required(h - {SYSTEM.scaleUpDelayHours}))
            <br />
            slaBreach(h) = available(h) &lt; required(h)
          </div>
          <ul className="mt-4 space-y-2.5 text-sm text-[#4E5861]">
            <li>
              <strong className="text-[#20232A]">Over-provisioning waste %:</strong>{" "}
              (fixedPeakInstanceHours &minus; requiredInstanceHours) &divide; fixedPeakInstanceHours
              &times; 100.
            </li>
            <li>
              <strong className="text-[#20232A]">Monthly savings by scaling:</strong>{" "}
              (fixedPeakInstanceHours &minus; requiredInstanceHours) &times; hourlyVmPrice &times;{" "}
              {SYSTEM.daysPerMonth} days.
            </li>
          </ul>
        </section>

        <section className="marble-card rounded-3xl p-6 sm:p-8">
          <div className="flex items-center gap-2 text-[#7A5F34]">
            <Calculator className="h-5 w-5" aria-hidden="true" />
            <span className="font-mono text-[10px] uppercase tracking-[0.18em]">
              Mixed Plan &amp; Break-Even
            </span>
          </div>
          <h2 className="font-editorial mt-2 text-3xl font-medium text-[#20232A]">
            Baseline &amp; 36-Month Amortization
          </h2>
          <div className="mt-4 space-y-3 text-sm leading-relaxed text-[#4E5861]">
            <p>
              <strong className="text-[#20232A]">Mixed Baseline:</strong> For VM Large, one reserved
              instance costs {formatINR(reservedPerVm)}/mo and offsets {formatINR(savingPerHourOfDay)}
              /mo per active daily hour. It therefore breaks even whenever needed for{" "}
              <strong className="text-[#71344F]">{mixedBreakEvenHours}+ hours/day</strong> (the{" "}
              {mixedBreakEvenHours}th-largest hourly demand).
            </p>
            <p>
              <strong className="text-[#20232A]">On-Premise Break-Even:</strong> Plots cumulative
              on-premise expenditure ({formatINR(ON_PREMISE.oneTimeCost)} + running upkeep &times; m)
              against cumulative cloud spend across {ON_PREMISE.amortiseMonths} months.
            </p>
          </div>

          <div className="olympus-sky-panel mt-5 rounded-2xl p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#20232A]">
              <ShieldCheck className="h-4 w-4 text-[#71344F]" aria-hidden="true" />
              <span>AI Workload Parser Contract</span>
              <Sparkles className="h-3.5 w-3.5 text-[#7A5F34]" aria-hidden="true" />
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[#4E5861]">
              When <code className="font-mono">GROQ_API_KEY</code> or{" "}
              <code className="font-mono">HUGGINGFACE_API_KEY</code> is present,{" "}
              <code className="font-mono">POST /api/parse-workload</code> validates the returned JSON
              with the exact <code className="font-mono">validateWorkload()</code> rules used by{" "}
              <code className="font-mono">/api/estimate</code>. Unconfigured servers return HTTP 503
              without fabricating data.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
