"use client";

import { useState } from "react";
import type { Workload } from "@/lib/calculator";
import { SYSTEM } from "@/lib/config";
import { TEMPLATES, templateToWorkload } from "@/lib/templates";

interface Props {
  workload: Workload;
  onChange: (w: Workload) => void;
  onCalculate: () => void;
  onCalculateWith: (w: Workload) => void;
  loading: boolean;
}

export default function WorkloadForm({
  workload,
  onChange,
  onCalculate,
  onCalculateWith,
  loading,
}: Props) {
  const [templateId, setTemplateId] = useState(TEMPLATES[0].id);
  const [description, setDescription] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiNote, setAiNote] = useState<string | null>(null);

  const update = (patch: Partial<Workload>) => {
    setTemplateId("custom");
    onChange({ ...workload, ...patch });
  };

  const applyTemplate = (id: string) => {
    const t = TEMPLATES.find((x) => x.id === id);
    if (!t) return;
    setTemplateId(id);
    setAiNote(null);
    setAiError(null);
    onChange(templateToWorkload(t));
  };

  const updateTraffic = (hour: number, value: number) => {
    const traffic = [...workload.traffic];
    traffic[hour] = Number.isFinite(value) ? Math.max(0, value) : 0;
    update({ traffic });
  };

  const fillWithAi = async () => {
    setAiError(null);
    setAiNote(null);
    if (description.trim().length < 8) {
      setAiError("Write a sentence or two about your workload first.");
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
      if (!res.ok) {
        const detail = Array.isArray(data.details) ? ` (${data.details.join(" ")})` : "";
        setAiError(`${data.error ?? "AI helper failed."}${detail}`);
        return;
      }
      setTemplateId("custom");
      setAiNote(data.summary ?? "Form filled from your description.");
      onCalculateWith(data.workload as Workload);
    } catch {
      setAiError("Could not reach the server. Try again.");
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <section className="card">
      <h2>1. Describe your workload</h2>

      <div className="ai-box">
        <label className="label" htmlFor="ai-description">
          Plain-English helper (optional)
        </label>
        <textarea
          id="ai-description"
          rows={2}
          placeholder='Example: "A college ERP for 800 students and staff, used mostly 9am to 6pm, 200 GB files, data must stay on campus."'
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <div className="row-between">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={fillWithAi}
            disabled={aiLoading}
          >
            {aiLoading ? "Thinking..." : "Fill form with AI"}
          </button>
          {aiNote && <span className="notice notice-success">{aiNote}</span>}
          {aiError && <span className="notice notice-error">{aiError}</span>}
        </div>
      </div>

      <h2>2. Workload details</h2>

      <div className="template-row">
        <span className="muted">Traffic template:</span>
        {TEMPLATES.map((t) => (
          <button
            key={t.id}
            type="button"
            title={t.description}
            className={`chip ${templateId === t.id ? "chip-active" : ""}`}
            onClick={() => applyTemplate(t.id)}
          >
            {t.name}
          </button>
        ))}
        {templateId === "custom" && <span className="chip chip-active">Custom</span>}
      </div>

      <div className="form-grid">
        <div className="field">
          <label htmlFor="users">Users</label>
          <input
            id="users"
            type="number"
            min={1}
            value={workload.users}
            onChange={(e) => update({ users: e.target.value === "" ? 0 : Number(e.target.value) })}
          />
        </div>
        <div className="field">
          <label htmlFor="storage">Storage (GB)</label>
          <input
            id="storage"
            type="number"
            min={0}
            value={workload.storageGb}
            onChange={(e) => update({ storageGb: e.target.value === "" ? 0 : Number(e.target.value) })}
          />
        </div>
        <div className="field">
          <label htmlFor="dataOut">Data transfer out (GB per month)</label>
          <input
            id="dataOut"
            type="number"
            min={0}
            value={workload.dataOutGb}
            onChange={(e) => update({ dataOutGb: e.target.value === "" ? 0 : Number(e.target.value) })}
          />
        </div>
        <div className="field checkbox-field">
          <label>
            <input
              type="checkbox"
              checked={workload.needsOsControl}
              onChange={(e) => update({ needsOsControl: e.target.checked })}
            />
            Need OS-level control
          </label>
          <label>
            <input
              type="checkbox"
              checked={workload.dataOnCampus}
              onChange={(e) => update({ dataOnCampus: e.target.checked })}
            />
            Data must stay on campus
          </label>
        </div>
      </div>

      <div className="field" style={{ marginTop: 16 }}>
        <label>
          24-hour traffic curve (requests per second for each hour)
        </label>
        <div className="traffic-grid">
          {workload.traffic.map((value, hour) => (
            <div className="traffic-cell" key={hour}>
              <span>{String(hour).padStart(2, "0")}:00</span>
              <input
                type="number"
                min={0}
                aria-label={`Hour ${hour} requests per second`}
                value={value}
                onChange={(e) =>
                  updateTraffic(hour, e.target.value === "" ? 0 : Number(e.target.value))
                }
              />
            </div>
          ))}
        </div>
        <p className="muted small">
          Target utilisation is {SYSTEM.targetUtilisation * 100}% per instance. Minimum{" "}
          {SYSTEM.minInstances} instance per hour. Scale-up delay is{" "}
          {SYSTEM.scaleUpDelayHours} hour.
        </p>
      </div>

      <div className="row-end">
        <button type="button" className="btn btn-primary" onClick={onCalculate} disabled={loading}>
          {loading ? "Calculating..." : "Calculate recommendation and costs"}
        </button>
      </div>
    </section>
  );
}
