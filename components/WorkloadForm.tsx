"use client";

import { AlertCircle, CheckCircle2, Cpu, Database, Globe2, Server, Sparkles, Users, Wand2 } from "lucide-react";
import { useState } from "react";
import type { Workload } from "@/lib/calculator";
import { DATA_TRANSFER, IAAS_VMS, STORAGE, type VmSizeKey } from "@/lib/config";
import { formatNumber } from "@/lib/format";
import { TEMPLATES, templateToWorkload } from "@/lib/templates";
import InfoToggletip from "./InfoToggletip";
import TrafficCurveEditor from "./TrafficCurveEditor";

interface WorkloadFormProps {
  workload: Workload;
  vmSize: VmSizeKey;
  onChange: (w: Workload) => void;
  onVmSizeChange: (vm: VmSizeKey) => void;
  onCalculate: () => void;
  onCalculateWith: (w: Workload, vm: VmSizeKey) => void;
  loading: boolean;
}

const SAMPLE_PROMPTS = [
  "A university portal for 1,200 students used 8am to 6pm, 350 GB files, data must stay on campus.",
  "A food delivery platform for 4,000 users with sharp lunch and dinner peaks, 500 GB transfer, public cloud.",
];

export default function WorkloadForm({
  workload,
  vmSize,
  onChange,
  onVmSizeChange,
  onCalculate,
  onCalculateWith,
  loading,
}: WorkloadFormProps) {
  const [templateId, setTemplateId] = useState<string>(TEMPLATES[0].id);
  const [description, setDescription] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiStatus, setAiStatus] = useState<{
    kind: "success" | "unavailable" | "error";
    message: string;
  } | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{
    users?: string;
    storageGb?: string;
    dataOutGb?: string;
  }>({});

  const update = (patch: Partial<Workload>) => {
    setTemplateId("custom");
    onChange({ ...workload, ...patch });
  };

  const applyTemplate = (id: string) => {
    const t = TEMPLATES.find((x) => x.id === id);
    if (!t) return;
    setTemplateId(id);
    setAiStatus(null);
    setFieldErrors({});
    const next = templateToWorkload(t);
    onChange(next);
    onCalculateWith(next, vmSize);
  };

  const validateAndSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: typeof fieldErrors = {};
    if (!Number.isFinite(workload.users) || workload.users < 1) {
      errs.users = "Enter at least 1 expected user.";
    }
    if (!Number.isFinite(workload.storageGb) || workload.storageGb < 0) {
      errs.storageGb = "Storage must be 0 GB or greater.";
    }
    if (!Number.isFinite(workload.dataOutGb) || workload.dataOutGb < 0) {
      errs.dataOutGb = "Data transfer must be 0 GB or greater.";
    }
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) {
      return;
    }
    onCalculate();
  };

  const fillWithAi = async () => {
    setAiStatus(null);
    if (description.trim().length < 8) {
      setAiStatus({
        kind: "error",
        message: "Describe your application in at least one or two sentences first.",
      });
      return;
    }
    setAiLoading(true);
    try {
      const res = await fetch("/api/parse-workload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description }),
      });
      const data = await res.json();
      if (res.status === 503) {
        setAiStatus({
          kind: "unavailable",
          message:
            data.error ??
            "AI workload parser is not configured on this server (missing GROQ_API_KEY or HUGGINGFACE_API_KEY). Select a preset template or fill in the parameters directly below — no synthetic results were fabricated.",
        });
        return;
      }
      if (!res.ok) {
        const detail = Array.isArray(data.details) ? ` (${data.details.join(" ")})` : "";
        setAiStatus({
          kind: "error",
          message: `${data.error ?? "AI workload parser could not interpret that prompt."}${detail}`,
        });
        return;
      }
      setTemplateId("custom");
      setFieldErrors({});
      setAiStatus({
        kind: "success",
        message: data.summary ?? "Workload fields populated from your plain-English description.",
      });
      onCalculateWith(data.workload as Workload, vmSize);
    } catch {
      setAiStatus({
        kind: "unavailable",
        message:
          "Unable to reach the workload parsing service right now. Choose a preset template or configure the fields manually.",
      });
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <form onSubmit={validateAndSubmit} noValidate className="space-y-6">
      {/* Step 1: Presets & Plain-English Synthesis */}
      <div className="marble-card rounded-3xl p-5 sm:p-8">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#B79A6C]/25 pb-4">
          <div>
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#7A5F34]">
              Step I · Workload Archetype
            </span>
            <h2 className="font-editorial mt-1 text-3xl font-medium text-[#20232A]">
              Choose a Preset or Describe in Plain English
            </h2>
          </div>
          {templateId === "custom" && (
            <span className="rounded-full border border-[#71344F]/35 bg-[#71344F]/10 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.12em] text-[#71344F]">
              Custom Configuration
            </span>
          )}
        </div>

        {/* Preset Template Cards */}
        <div className="mt-5">
          <span className="block font-mono text-[11px] uppercase tracking-[0.14em] text-[#4E5861]">
            Curated Workload Templates
          </span>
          <div className="mt-3 grid gap-3 md:grid-cols-3">
            {TEMPLATES.map((t) => {
              const active = templateId === t.id;
              const peak = Math.max(...t.traffic);
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => applyTemplate(t.id)}
                  aria-pressed={active}
                  className={`group flex flex-col justify-between rounded-2xl border p-4 text-left transition-all ${
                    active
                      ? "border-[#71344F] bg-[#F9F7F2] shadow-[0_12px_28px_-16px_rgba(113,52,79,0.45)] ring-1 ring-[#71344F]/30"
                      : "border-[#354D5C]/15 bg-[#F4F0E8]/75 hover:border-[#B79A6C] hover:bg-[#F9F7F2]"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-editorial text-xl font-semibold text-[#20232A]">
                        {t.name}
                      </span>
                      <span
                        className={`h-2.5 w-2.5 rounded-full transition-colors ${
                          active ? "bg-[#71344F]" : "bg-[#B79A6C]/40 group-hover:bg-[#B79A6C]"
                        }`}
                        aria-hidden="true"
                      />
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#4E5861]">{t.description}</p>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2 border-t border-[#E7E0D5] pt-2.5 font-mono text-[11px] text-[#354D5C]">
                    <span>{formatNumber(t.users)} users</span>
                    <span>·</span>
                    <span>{formatNumber(peak)} req/s peak</span>
                    {t.dataOnCampus && (
                      <>
                        <span>·</span>
                        <span className="text-[#71344F]">On-campus</span>
                      </>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Plain-English AI Helper */}
        <div className="olympus-sky-panel mt-6 rounded-2xl p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#71344F]" aria-hidden="true" />
              <label
                htmlFor="ai-description"
                className="text-sm font-semibold text-[#20232A]"
              >
                Plain-English Workload Parser (Optional)
              </label>
              <InfoToggletip
                label="Explain plain-English workload parser"
                title="AI Synthesis"
              >
                When a free Groq or Hugging Face API key is configured on the server, this sends
                your sentence to <code className="font-mono">/api/parse-workload</code> and validates
                every field against the schema. If unavailable, nothing is fabricated.
              </InfoToggletip>
            </div>
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#4E5861]">
              POST /api/parse-workload
            </span>
          </div>

          <textarea
            id="ai-description"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder='Example: "A college ERP for 800 students and staff, busy 9am to 6pm, 200 GB storage, data must stay on campus."'
            className="mt-3 w-full rounded-xl border border-[#354D5C]/25 bg-[#F9F7F2] px-3.5 py-2.5 text-sm text-[#20232A] placeholder:text-[#66727B]"
          />

          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#4E5861]">
                Try:
              </span>
              {SAMPLE_PROMPTS.map((sample, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setDescription(sample)}
                  className="rounded-full border border-[#354D5C]/20 bg-[#F9F7F2]/80 px-2.5 py-1 text-[11px] text-[#354D5C] transition-colors hover:border-[#71344F] hover:text-[#71344F]"
                >
                  {idx === 0 ? "Campus Portal" : "Food Delivery"}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={fillWithAi}
              disabled={aiLoading}
              className="inline-flex items-center gap-2 rounded-full border border-[#354D5C] bg-[#354D5C] px-4 py-2 text-xs font-semibold tracking-wide text-[#F9F7F2] transition-colors hover:bg-[#20232A] disabled:opacity-60"
            >
              <Wand2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{aiLoading ? "Parsing Workload..." : "Synthesize Parameters"}</span>
            </button>
          </div>

          {aiStatus && (
            <div
              role={aiStatus.kind === "error" ? "alert" : "status"}
              className={`mt-3 flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed ${
                aiStatus.kind === "success"
                  ? "border-[#354D5C]/30 bg-[#F9F7F2] text-[#20232A]"
                  : aiStatus.kind === "unavailable"
                    ? "border-[#B79A6C]/60 bg-[#F9F7F2] text-[#354D5C]"
                    : "border-[#71344F]/40 bg-[#71344F]/10 text-[#54243B]"
              }`}
            >
              {aiStatus.kind === "success" ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#354D5C]" aria-hidden="true" />
              ) : (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#71344F]" aria-hidden="true" />
              )}
              <div>
                {aiStatus.kind === "unavailable" && (
                  <strong className="mr-1 font-semibold text-[#71344F]">
                    AI Parser Fallback:
                  </strong>
                )}
                <span>{aiStatus.message}</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Step 2: Numerical Parameters, Governance, VM Size & 24h Traffic */}
      <div className="marble-card rounded-3xl p-5 sm:p-8">
        <div className="border-b border-[#B79A6C]/25 pb-4">
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#7A5F34]">
            Step II · Capacity &amp; Sovereignty Parameters
          </span>
          <h2 className="font-editorial mt-1 text-3xl font-medium text-[#20232A]">
            Configure Scale, Compliance &amp; Hourly Demand
          </h2>
        </div>

        {/* Core Numeric Inputs */}
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-[#354D5C]/15 bg-[#F9F7F2]/85 p-4">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="users" className="flex items-center gap-2 text-sm font-semibold text-[#20232A]">
                <Users className="h-4 w-4 text-[#71344F]" aria-hidden="true" />
                <span>Expected Users</span>
              </label>
              <InfoToggletip label="Explain expected users" title="SaaS Seat Scaling">
                Total active users. SaaS pricing scales directly at ₹150/user/month. Also influences
                whether SaaS is recommended for smaller teams (&le; 25 users).
              </InfoToggletip>
            </div>
            <p id="users-hint" className="mt-1 text-xs text-[#4E5861]">
              Monthly seat count (min 1 user).
            </p>
            <input
              id="users"
              type="number"
              min={1}
              required
              aria-describedby={fieldErrors.users ? "users-hint users-error" : "users-hint"}
              aria-invalid={Boolean(fieldErrors.users)}
              value={workload.users}
              onChange={(e) => {
                setFieldErrors((p) => ({ ...p, users: undefined }));
                update({ users: e.target.value === "" ? 0 : Number(e.target.value) });
              }}
              className="tabular-nums-mono mt-2.5 w-full rounded-xl border border-[#354D5C]/25 bg-white px-3.5 py-2.5 text-base font-medium text-[#20232A]"
            />
            {fieldErrors.users && (
              <p id="users-error" className="mt-1.5 text-xs font-medium text-[#71344F]">
                {fieldErrors.users}
              </p>
            )}
          </div>

          <div className="rounded-2xl border border-[#354D5C]/15 bg-[#F9F7F2]/85 p-4">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="storage" className="flex items-center gap-2 text-sm font-semibold text-[#20232A]">
                <Database className="h-4 w-4 text-[#71344F]" aria-hidden="true" />
                <span>Storage Required</span>
              </label>
              <InfoToggletip label="Explain storage requirements" title="Storage Ledger">
                Persistent storage in GB. Billed at ₹{STORAGE.pricePerGbMonth}/GB-month across all
                five options for a fair baseline comparison.
              </InfoToggletip>
            </div>
            <p id="storage-hint" className="mt-1 text-xs text-[#4E5861]">
              Volume in GB (₹{STORAGE.pricePerGbMonth}/GB-mo).
            </p>
            <div className="relative mt-2.5">
              <input
                id="storage"
                type="number"
                min={0}
                required
                aria-describedby={fieldErrors.storageGb ? "storage-hint storage-error" : "storage-hint"}
                aria-invalid={Boolean(fieldErrors.storageGb)}
                value={workload.storageGb}
                onChange={(e) => {
                  setFieldErrors((p) => ({ ...p, storageGb: undefined }));
                  update({ storageGb: e.target.value === "" ? 0 : Number(e.target.value) });
                }}
                className="tabular-nums-mono w-full rounded-xl border border-[#354D5C]/25 bg-white py-2.5 pl-3.5 pr-12 text-base font-medium text-[#20232A]"
              />
              <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 font-mono text-xs text-[#4E5861]">
                GB
              </span>
            </div>
            {fieldErrors.storageGb && (
              <p id="storage-error" className="mt-1.5 text-xs font-medium text-[#71344F]">
                {fieldErrors.storageGb}
              </p>
            )}
          </div>

          <div className="rounded-2xl border border-[#354D5C]/15 bg-[#F9F7F2]/85 p-4">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="dataOut" className="flex items-center gap-2 text-sm font-semibold text-[#20232A]">
                <Globe2 className="h-4 w-4 text-[#71344F]" aria-hidden="true" />
                <span>Outbound Transfer</span>
              </label>
              <InfoToggletip label="Explain outbound data transfer" title="Egress Cost">
                Monthly outbound bandwidth in GB. Billed at ₹{DATA_TRANSFER.pricePerGb}/GB and added
                consistently across every cloud and on-premise option.
              </InfoToggletip>
            </div>
            <p id="dataOut-hint" className="mt-1 text-xs text-[#4E5861]">
              Monthly egress in GB (₹{DATA_TRANSFER.pricePerGb}/GB).
            </p>
            <div className="relative mt-2.5">
              <input
                id="dataOut"
                type="number"
                min={0}
                required
                aria-describedby={fieldErrors.dataOutGb ? "dataOut-hint dataOut-error" : "dataOut-hint"}
                aria-invalid={Boolean(fieldErrors.dataOutGb)}
                value={workload.dataOutGb}
                onChange={(e) => {
                  setFieldErrors((p) => ({ ...p, dataOutGb: undefined }));
                  update({ dataOutGb: e.target.value === "" ? 0 : Number(e.target.value) });
                }}
                className="tabular-nums-mono w-full rounded-xl border border-[#354D5C]/25 bg-white py-2.5 pl-3.5 pr-12 text-base font-medium text-[#20232A]"
              />
              <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 font-mono text-xs text-[#4E5861]">
                GB
              </span>
            </div>
            {fieldErrors.dataOutGb && (
              <p id="dataOut-error" className="mt-1.5 text-xs font-medium text-[#71344F]">
                {fieldErrors.dataOutGb}
              </p>
            )}
          </div>
        </div>

        {/* Governance Constraints + VM Size Selection */}
        <div className="mt-5 grid gap-5 lg:grid-cols-12">
          {/* Governance Flags */}
          <fieldset className="rounded-2xl border border-[#354D5C]/15 bg-[#F9F7F2]/85 p-4 lg:col-span-5">
            <legend className="px-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[#7A5F34]">
              Control &amp; Sovereignty
            </legend>
            <div className="mt-1 space-y-3">
              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#E7E0D5] bg-[#F4F0E8]/60 p-3 transition-colors hover:border-[#71344F]/40">
                <input
                  type="checkbox"
                  checked={workload.needsOsControl}
                  onChange={(e) => update({ needsOsControl: e.target.checked })}
                  className="mt-0.5 h-4 w-4 rounded accent-[#71344F]"
                />
                <span>
                  <span className="block text-sm font-semibold text-[#20232A]">
                    Requires OS-level control
                  </span>
                  <span className="mt-0.5 block text-xs text-[#4E5861]">
                    Root SSH access, custom kernel modules, or bespoke system daemons (steers toward IaaS).
                  </span>
                </span>
              </label>

              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#E7E0D5] bg-[#F4F0E8]/60 p-3 transition-colors hover:border-[#71344F]/40">
                <input
                  type="checkbox"
                  checked={workload.dataOnCampus}
                  onChange={(e) => update({ dataOnCampus: e.target.checked })}
                  className="mt-0.5 h-4 w-4 rounded accent-[#71344F]"
                />
                <span>
                  <span className="block text-sm font-semibold text-[#20232A]">
                    Data must remain on campus
                  </span>
                  <span className="mt-0.5 block text-xs text-[#4E5861]">
                    Residency mandate keeps data local; steady loads favor Private, bursty peaks favor Hybrid.
                  </span>
                </span>
              </label>
            </div>
          </fieldset>

          {/* VM Size Selector */}
          <fieldset className="rounded-2xl border border-[#354D5C]/15 bg-[#F9F7F2]/85 p-4 lg:col-span-7">
            <legend className="flex items-center gap-2 px-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[#7A5F34]">
              <span>IaaS Virtual Machine Tier (Applies to IaaS &amp; Elasticity)</span>
            </legend>
            <div className="mt-2 grid gap-2.5 sm:grid-cols-3">
              {(Object.keys(IAAS_VMS) as VmSizeKey[]).map((key) => {
                const vm = IAAS_VMS[key];
                const selected = vmSize === key;
                return (
                  <label
                    key={key}
                    className={`flex cursor-pointer flex-col justify-between rounded-xl border p-3 transition-all ${
                      selected
                        ? "border-[#71344F] bg-white shadow-sm ring-1 ring-[#71344F]/30"
                        : "border-[#E7E0D5] bg-[#F4F0E8]/65 hover:border-[#B79A6C]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-editorial text-lg font-semibold capitalize text-[#20232A]">
                        <Server className="h-3.5 w-3.5 text-[#71344F]" aria-hidden="true" />
                        {key}
                      </span>
                      <input
                        type="radio"
                        name="vmSize"
                        value={key}
                        checked={selected}
                        onChange={() => onVmSizeChange(key)}
                        className="h-4 w-4 accent-[#71344F]"
                      />
                    </div>
                    <div className="mt-2 space-y-0.5 font-mono text-[11px] text-[#4E5861]">
                      <div>
                        {vm.vcpu} vCPU · {vm.ramGb} GB RAM
                      </div>
                      <div className="text-[#20232A]">
                        ₹{vm.pricePerHour}/hr · {vm.capacityRps} req/s
                      </div>
                    </div>
                  </label>
                );
              })}
            </div>
            <p className="mt-2.5 flex items-center gap-1.5 text-xs text-[#4E5861]">
              <Cpu className="h-3.5 w-3.5 shrink-0 text-[#7A5F34]" aria-hidden="true" />
              <span>
                Smaller tiers provide finer auto-scaling granularity while maintaining ₹0.04/req-s capacity parity.
              </span>
            </p>
          </fieldset>
        </div>

        {/* Interactive 24-Hour Traffic Curve */}
        <div className="mt-6">
          <TrafficCurveEditor
            traffic={workload.traffic}
            onChange={(nextTraffic) => update({ traffic: nextTraffic })}
            onResetTemplate={() => {
              const t = TEMPLATES.find((x) => x.id === templateId) ?? TEMPLATES[0];
              applyTemplate(t.id);
            }}
          />
        </div>

        {/* Primary Submit Row */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#B79A6C]/25 pt-5">
          <p className="text-xs text-[#4E5861]">
            Sends workload payload directly to <code className="font-mono text-[#71344F]">POST /api/estimate</code>.
          </p>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#71344F] px-7 py-3.5 text-sm font-semibold tracking-wide text-[#F9F7F2] shadow-[0_14px_30px_-14px_rgba(113,52,79,0.55)] transition-all hover:bg-[#54243B] disabled:opacity-60 sm:w-auto"
          >
            <span>{loading ? "Calculating Observatory Model..." : "Calculate Recommendation & Costs"}</span>
          </button>
        </div>
      </div>
    </form>
  );
}
