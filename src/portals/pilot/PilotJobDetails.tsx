import { useState, type FormEvent } from "react";
import { Icon } from "../../components/ui/Icons";
import { EmptyState, StatusBadge } from "../../components/ui/SharedUI";
import { useSkyPulse } from "../../context/SkyPulseContext";
import type { Pilot, PilotMissionStep } from "../../types/skypulse";
import { formatDateShort, formatINR } from "../../utils/format";

const MISSION_STEPS: PilotMissionStep[] = [
  "Accepted",
  "En Route",
  "Pre-Flight",
  "In Flight",
  "Footage Uploaded",
  "Completed",
];

export function PilotJobDetails({
  pilot,
  bookingId,
  onSelectJob,
  onBackToJobs,
}: {
  pilot: Pilot;
  bookingId: string | null;
  onSelectJob: (id: string) => void;
  onBackToJobs: () => void;
}) {
  const {
    bookings,
    respondToJob,
    advanceMissionStep,
    toggleChecklistItem,
    submitDeliverable,
    notify,
  } = useSkyPulse();

  const myJobs = bookings.filter((b) => b.pilotId === pilot.id);
  const job = myJobs.find((b) => b.id === bookingId) || myJobs[0] || null;
  const [deliverableInput, setDeliverableInput] = useState(job?.deliverableUrl || "");

  if (!job) {
    return (
      <section className="sp-card">
        <EmptyState
          icon="clipboard"
          title="No mission selected"
          description="You currently have no active jobs assigned."
          action={
            <button type="button" className="sp-button" onClick={onBackToJobs}>
              Back to Assigned Jobs
            </button>
          }
        />
      </section>
    );
  }

  const currentIdx = MISSION_STEPS.indexOf(job.missionStep);
  const checkedCount = job.checklist.filter((c) => c.checked).length;

  function handleDeliverableSubmit(e: FormEvent) {
    e.preventDefault();
    if (!job || !deliverableInput.trim()) return;
    submitDeliverable(job.id, deliverableInput.trim());
  }

  return (
    <>
      <section className="sp-card">
        <div className="sp-toolbar">
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <button
              type="button"
              className="sp-button sp-button-sm sp-button-ghost"
              onClick={onBackToJobs}
            >
              ← All Jobs
            </button>
            <select
              className="sp-select"
              value={job.id}
              onChange={(e) => {
                const next = myJobs.find((b) => b.id === e.target.value);
                setDeliverableInput(next?.deliverableUrl || "");
                onSelectJob(e.target.value);
              }}
              aria-label="Switch selected mission"
            >
              {myJobs.map((j) => (
                <option key={j.id} value={j.id}>
                  {j.code} — {j.packageTitle} ({j.city})
                </option>
              ))}
            </select>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <StatusBadge status={job.airspaceZone} />
            <StatusBadge status={job.missionStep} />
          </div>
        </div>

        <div className="sp-card-head">
          <div>
            <span className="sp-pill sp-pill-powder">{job.code}</span>
            <h2 style={{ marginTop: 8, fontSize: 26 }}>{job.packageTitle}</h2>
            <p style={{ fontSize: 13.5, opacity: 0.78, marginTop: 4 }}>
              {job.venue}, {job.city} · {job.coordinates}
            </p>
          </div>

          {job.missionStep === "Requested" && (
            <div style={{ display: "flex", gap: 8 }}>
              <button type="button" className="sp-button" onClick={() => respondToJob(job.id, true)}>
                Accept Mission
              </button>
              <button
                type="button"
                className="sp-button sp-button-danger"
                onClick={() => respondToJob(job.id, false)}
              >
                Decline
              </button>
            </div>
          )}
        </div>

        <div>
          <div style={{ fontSize: 12, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 10, opacity: 0.65 }}>
            Mission Execution Stepper (Click step to update status)
          </div>
          <div className="sp-stepper">
            {MISSION_STEPS.map((step, idx) => {
              const isCurrent = job.missionStep === step;
              const isDone = currentIdx > idx;
              return (
                <button
                  key={step}
                  type="button"
                  className={`sp-step-btn ${isCurrent ? "current" : isDone ? "done" : ""}`}
                  onClick={() => advanceMissionStep(job.id, step)}
                >
                  <span style={{ fontSize: 10, opacity: 0.7 }}>0{idx + 1}</span>
                  <span>{step}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <div className="sp-grid-2">
        <section className="sp-card">
          <div className="sp-card-head">
            <h3>Client & Site Briefing</h3>
          </div>

          <div className="sp-detail-kv">
            <div>
              <span>Client Name</span>
              <strong>{job.customerName}</strong>
            </div>
            <div>
              <span>Client Contact</span>
              <strong>{job.customerPhone}</strong>
            </div>
            <div>
              <span>Date & Slot</span>
              <strong>
                {formatDateShort(job.date)} · {job.timeSlot}
              </strong>
            </div>
            <div>
              <span>Guaranteed Payout</span>
              <strong>{formatINR(job.pilotPayout)}</strong>
            </div>
            <div>
              <span>Equipment Required</span>
              <strong>{job.equipmentRequired}</strong>
            </div>
            <div>
              <span>Weather Advisory</span>
              <strong>{job.weatherNote}</strong>
            </div>
          </div>

          <div className="sp-card sp-card-powder" style={{ padding: 15, gap: 6 }}>
            <strong style={{ fontSize: 13 }}>Director Shot List & Brief</strong>
            <p style={{ fontSize: 13.5 }}>{job.shotBrief}</p>
          </div>

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button
              type="button"
              className="sp-button sp-button-sm sp-button-dark"
              onClick={() =>
                notify("Call Initiated", `Dialing client ${job.customerName} (${job.customerPhone})`, "info")
              }
            >
              <Icon name="phone" size={14} />
              Call Client
            </button>
            <button
              type="button"
              className="sp-button sp-button-sm sp-button-ghost"
              onClick={() => notify("Dispatch Pinged", "SkyPulse Ops notified of on-site arrival.", "info")}
            >
              <Icon name="bell" size={14} />
              Notify Dispatch
            </button>
          </div>
        </section>

        <section className="sp-card">
          <div className="sp-card-head">
            <h3>DGCA Pre-Flight Safety Checklist</h3>
            <span className="sp-pill">
              {checkedCount} / {job.checklist.length} Verified
            </span>
          </div>

          <div className="sp-checklist">
            {job.checklist.map((item) => (
              <label key={item.id} className="sp-check-row">
                <input
                  type="checkbox"
                  checked={item.checked}
                  onChange={() => toggleChecklistItem(job.id, item.id)}
                />
                <span style={{ textDecoration: item.checked ? "line-through" : "none", opacity: item.checked ? 0.68 : 1 }}>
                  {item.label}
                </span>
              </label>
            ))}
          </div>

          <form className="sp-form" onSubmit={handleDeliverableSubmit} style={{ marginTop: 6 }}>
            <label className="sp-field">
              Deliverable Footage / Cloud Link
              <input
                type="url"
                placeholder="https://drive.skypulse.in/deliverables/..."
                value={deliverableInput}
                onChange={(e) => setDeliverableInput(e.target.value)}
                required
              />
            </label>
            <button type="submit" className="sp-button">
              Submit Footage & Notify Ops
              <Icon name="arrow" size={16} />
            </button>
          </form>
        </section>
      </div>
    </>
  );
}
