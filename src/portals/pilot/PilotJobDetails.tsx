import { useState, type ChangeEvent, type FormEvent } from "react";
import heroPoster from "../../../assets/hero-poster.jpg";
import { Icon } from "../../components/ui/Icons";
import { EmptyState, Modal, StatusBadge } from "../../components/ui/SharedUI";
import { useSkyPulse } from "../../context/SkyPulseContext";
import type { DeliverableFile, Pilot, PilotMissionStep } from "../../types/skypulse";
import { formatDateShort, formatINR } from "../../utils/format";

const MISSION_STEPS: PilotMissionStep[] = [
  "Assigned",
  "Accepted",
  "In Progress",
  "Completed",
  "Cancelled",
];

function formatBytes(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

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
    addDeliverableFile,
    removeDeliverableFile,
    notify,
  } = useSkyPulse();

  const myJobs = bookings.filter((b) => b.pilotId === pilot.id);
  const job = myJobs.find((b) => b.id === bookingId) || myJobs[0] || null;
  const [deliverableInput, setDeliverableInput] = useState(job?.deliverableUrl || "");
  const [uploadKind, setUploadKind] = useState<DeliverableFile["kind"]>("Photo");
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [previewFile, setPreviewFile] = useState<DeliverableFile | null>(null);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState("");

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
  const mapsQuery = encodeURIComponent(`${job.venue}, ${job.city}`);
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${mapsQuery}`;

  function handleDeliverableSubmit(e: FormEvent) {
    e.preventDefault();
    if (!job || !deliverableInput.trim()) return;
    submitDeliverable(job.id, deliverableInput.trim());
  }

  function handleFileSelection(e: ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || !files.length || !job) return;
    const selectedFiles = Array.from(files);

    setUploadProgress(20);
    window.setTimeout(() => setUploadProgress(70), 200);
    window.setTimeout(() => {
      selectedFiles.forEach((f) => {
        const inferredKind: DeliverableFile["kind"] = f.type.startsWith("video/")
          ? "Video"
          : f.type.startsWith("image/")
            ? "Photo"
            : uploadKind;
        const previewUrl =
          f.type.startsWith("image/") || f.type.startsWith("video/")
            ? URL.createObjectURL(f)
            : undefined;

        addDeliverableFile(job.id, {
          name: f.name,
          kind: inferredKind,
          sizeLabel: formatBytes(f.size),
          url: previewUrl,
        });
      });
      setUploadProgress(100);
      window.setTimeout(() => setUploadProgress(null), 450);
    }, 450);

    e.target.value = "";
  }

  function handleRejectSubmit(e: FormEvent) {
    e.preventDefault();
    if (!job || !rejectReason.trim()) return;
    respondToJob(job.id, false, rejectReason.trim());
    setRejectOpen(false);
    setRejectReason("");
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
              {job.venue}, {job.city} · GPS {job.coordinates}
            </p>
          </div>

          {job.missionStep === "Assigned" && (
            <div style={{ display: "flex", gap: 8 }}>
              <button type="button" className="sp-button" onClick={() => respondToJob(job.id, true)}>
                Accept Mission
              </button>
              <button
                type="button"
                className="sp-button sp-button-danger"
                onClick={() => setRejectOpen(true)}
              >
                Reject with Reason
              </button>
            </div>
          )}
        </div>

        <div>
          <div
            style={{
              fontSize: 12,
              fontWeight: 600,
              textTransform: "uppercase",
              letterSpacing: "0.04em",
              marginBottom: 10,
              opacity: 0.65,
            }}
          >
            Job Status Tracking (Assigned → Accepted → In Progress → Completed / Cancelled)
          </div>
          <div className="sp-stepper" style={{ gridTemplateColumns: "repeat(5, minmax(0, 1fr))" }}>
            {MISSION_STEPS.map((step, idx) => {
              const isCurrent = job.missionStep === step;
              const isDone =
                step !== "Cancelled" && currentIdx > idx && job.missionStep !== "Cancelled";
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
            <h3>Location, Navigation & Client Brief</h3>
            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="sp-button sp-button-sm sp-button-cerulean"
            >
              <Icon name="mapPin" size={14} />
              Open in Maps
            </a>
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
            <strong style={{ fontSize: 13 }}>Special Venue & Shot Instructions</strong>
            <p style={{ fontSize: 13.5 }}>{job.shotBrief}</p>
            <p style={{ fontSize: 12, opacity: 0.78 }}>{job.adminNotes}</p>
          </div>

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button
              type="button"
              className="sp-button sp-button-sm sp-button-dark"
              onClick={() =>
                notify("Client Contact", `Contact ${job.customerName}: ${job.customerPhone}`, "info")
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

          <div className="sp-checklist" style={{ marginTop: 6 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <strong style={{ fontSize: 13 }}>DGCA Pre-Flight Safety Checklist</strong>
              <span className="sp-pill">
                {checkedCount} / {job.checklist.length} Verified
              </span>
            </div>
            {job.checklist.map((item) => (
              <label key={item.id} className="sp-check-row">
                <input
                  type="checkbox"
                  checked={item.checked}
                  onChange={() => toggleChecklistItem(job.id, item.id)}
                />
                <span
                  style={{
                    textDecoration: item.checked ? "line-through" : "none",
                    opacity: item.checked ? 0.68 : 1,
                  }}
                >
                  {item.label}
                </span>
              </label>
            ))}
          </div>
        </section>

        <section className="sp-card">
          <div className="sp-card-head">
            <div>
              <h3>Deliverable Upload Previews ({job.code})</h3>
              <p style={{ fontSize: 12, opacity: 0.7 }}>
                Select drone photos, 4K videos & project files for instant local upload preview.
              </p>
            </div>
          </div>

          <div className="sp-form-grid-2">
            <label className="sp-field">
              Deliverable Type
              <select
                value={uploadKind}
                onChange={(e) => setUploadKind(e.target.value as DeliverableFile["kind"])}
              >
                <option value="Photo">Drone Photographs (RAW / JPG)</option>
                <option value="Video">Drone Videos (4K / ProRes)</option>
                <option value="Project File">Project / Telemetry Files</option>
              </select>
            </label>
            <label className="sp-field">
              Select Files to Preview
              <input
                type="file"
                multiple
                accept="image/*,video/*,.zip,.csv,.srt,.dng"
                onChange={handleFileSelection}
                style={{ padding: 7 }}
              />
            </label>
          </div>

          {uploadProgress !== null && (
            <div className="sp-bar-row">
              <div className="sp-bar-meta">
                <span>Preparing local preview for {job.code}…</span>
                <strong>{uploadProgress}%</strong>
              </div>
              <div className="sp-bar-track">
                <div className="sp-bar-fill" style={{ width: `${uploadProgress}%` }} />
              </div>
            </div>
          )}

          <div className="sp-list">
            <strong style={{ fontSize: 13 }}>Uploaded File Previews ({job.deliverables.length})</strong>
            {job.deliverables.length === 0 ? (
              <div className="sp-list-row" style={{ fontSize: 12.5, opacity: 0.7 }}>
                No deliverable files attached to {job.code} yet.
              </div>
            ) : (
              job.deliverables.map((file) => (
                <div key={file.id} className="sp-list-row" style={{ gap: 10 }}>
                  {file.url && file.kind === "Photo" ? (
                    <img
                      src={file.url}
                      alt={file.name}
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: 10,
                        objectFit: "cover",
                        flexShrink: 0,
                      }}
                    />
                  ) : (
                    <div
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: 10,
                        background: "var(--sp-powder)",
                        display: "grid",
                        placeItems: "center",
                        flexShrink: 0,
                      }}
                    >
                      <Icon name={file.kind === "Video" ? "drone" : "clipboard"} size={18} />
                    </div>
                  )}
                  <div className="sp-cell-stack" style={{ flex: 1, minWidth: 0 }}>
                    <strong style={{ overflow: "hidden", textOverflow: "ellipsis" }}>
                      {file.name}
                    </strong>
                    <span>
                      {file.kind} · {file.sizeLabel} · Added {file.uploadedAt}
                    </span>
                  </div>
                  <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
                    <button
                      type="button"
                      className="sp-button sp-button-sm sp-button-ghost"
                      onClick={() => setPreviewFile(file)}
                    >
                      Preview
                    </button>
                    <button
                      type="button"
                      className="sp-icon-btn"
                      aria-label={`Remove ${file.name}`}
                      onClick={() => removeDeliverableFile(job.id, file.id)}
                    >
                      <Icon name="trash" size={14} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <form className="sp-form" onSubmit={handleDeliverableSubmit} style={{ marginTop: 6 }}>
            <label className="sp-field">
              Deliverable Reference / Folder Link
              <input
                type="url"
                placeholder="https://drive.skypulse.in/deliverables/..."
                value={deliverableInput}
                onChange={(e) => setDeliverableInput(e.target.value)}
                required
              />
            </label>
            <button type="submit" className="sp-button">
              Save Delivery Link for {job.code}
              <Icon name="arrow" size={16} />
            </button>
          </form>
        </section>
      </div>

      <Modal
        open={Boolean(previewFile)}
        onClose={() => setPreviewFile(null)}
        eyebrow={`${job.code} · ${previewFile?.kind || "File"}`}
        title={previewFile?.name || "File Preview"}
      >
        {previewFile && (
          <div style={{ display: "grid", gap: 14 }}>
            {previewFile.url && previewFile.kind === "Photo" && (
              <img
                src={previewFile.url}
                alt={previewFile.name}
                style={{ width: "100%", maxHeight: 360, objectFit: "contain", borderRadius: 16, background: "#14223d" }}
              />
            )}
            {previewFile.url && previewFile.kind === "Video" && (
              <video
                src={previewFile.url}
                controls
                style={{ width: "100%", maxHeight: 360, borderRadius: 16, background: "#14223d" }}
              />
            )}
            {!previewFile.url && (
              <div style={{ position: "relative", borderRadius: 16, overflow: "hidden" }}>
                <img
                  src={heroPoster}
                  alt="Sample aerial frame preview"
                  style={{ width: "100%", height: 220, objectFit: "cover" }}
                />
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    background: "linear-gradient(0deg, rgba(20,34,61,0.85), transparent 60%)",
                    display: "flex",
                    alignItems: "flex-end",
                    padding: 16,
                    color: "#EDEEE8",
                  }}
                >
                  <span>
                    Demo deliverable preview · {previewFile.kind} ({previewFile.sizeLabel})
                  </span>
                </div>
              </div>
            )}
            <div className="sp-detail-kv">
              <div>
                <span>Booking ID</span>
                <strong>{job.code}</strong>
              </div>
              <div>
                <span>File Size & Time</span>
                <strong>
                  {previewFile.sizeLabel} · {previewFile.uploadedAt}
                </strong>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={rejectOpen}
        onClose={() => setRejectOpen(false)}
        eyebrow={job.code}
        title="Reject Assignment"
        width="sm"
      >
        <form className="sp-form" onSubmit={handleRejectSubmit}>
          <label className="sp-field">
            Reason for rejection
            <textarea
              required
              rows={3}
              placeholder="Explain why you cannot take this assignment..."
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
            />
          </label>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
            <button type="button" className="sp-button sp-button-ghost" onClick={() => setRejectOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="sp-button sp-button-danger">
              Submit Rejection
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}
