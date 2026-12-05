import { useState, type FormEvent } from "react";
import { Icon } from "../../components/ui/Icons";
import { EmptyState, Modal, StatusBadge } from "../../components/ui/SharedUI";
import { useSkyPulse } from "../../context/SkyPulseContext";
import type { Pilot, PilotMissionStep } from "../../types/skypulse";
import { formatDateShort, formatINR } from "../../utils/format";

type JobFilterTab = "All" | PilotMissionStep;

export function PilotJobs({
  pilot,
  onOpenJob,
}: {
  pilot: Pilot;
  onOpenJob: (bookingId: string) => void;
}) {
  const { bookings, respondToJob } = useSkyPulse();
  const [tab, setTab] = useState<JobFilterTab>("All");
  const [search, setSearch] = useState("");
  const [rejectJobId, setRejectJobId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  const myJobs = bookings.filter((b) => b.pilotId === pilot.id);

  const filtered = myJobs.filter((b) => {
    const matchesTab = tab === "All" || b.missionStep === tab;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      b.code.toLowerCase().includes(q) ||
      b.customerName.toLowerCase().includes(q) ||
      b.venue.toLowerCase().includes(q) ||
      b.packageTitle.toLowerCase().includes(q);

    return matchesTab && matchesSearch;
  });

  const tabs: JobFilterTab[] = ["All", "Assigned", "Accepted", "In Progress", "Completed", "Cancelled"];

  function handleRejectSubmit(e: FormEvent) {
    e.preventDefault();
    if (!rejectJobId || !rejectReason.trim()) return;
    respondToJob(rejectJobId, false, rejectReason.trim());
    setRejectJobId(null);
    setRejectReason("");
  }

  return (
    <>
      <section className="sp-card">
        <div className="sp-toolbar">
          <div className="sp-search-box">
            <Icon name="search" size={16} />
            <input
              type="search"
              placeholder="Search booking ID, customer, venue or service…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="sp-tabs">
            {tabs.map((t) => (
              <button
                key={t}
                type="button"
                className={`sp-tab ${tab === t ? "active" : ""}`}
                onClick={() => setTab(t)}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon="briefcase"
            title="No assigned jobs in this view"
            description="Check another status tab or keep your availability Online for new dispatch requests."
          />
        ) : (
          <div className="sp-grid-2">
            {filtered.map((job) => (
              <article key={job.id} className="sp-card" style={{ background: "#ffffff", padding: 20, gap: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10 }}>
                  <div>
                    <span className="sp-pill sp-pill-powder">{job.code}</span>
                    <h3 style={{ marginTop: 8, fontSize: 18 }}>{job.packageTitle}</h3>
                    <span style={{ fontSize: 12, opacity: 0.72 }}>
                      Client: {job.customerName} ({job.customerPhone})
                    </span>
                  </div>
                  <StatusBadge status={job.missionStep} />
                </div>

                <div style={{ display: "grid", gap: 6, fontSize: 13, opacity: 0.85 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <Icon name="mapPin" size={15} />
                    <span>
                      {job.venue}, {job.city}
                    </span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <Icon name="clock" size={15} />
                    <span>
                      {formatDateShort(job.date)} · {job.timeSlot} ({job.durationHours} hrs)
                    </span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <Icon name="clipboard" size={15} />
                    <span>{job.shotBrief}</span>
                  </div>
                </div>

                <div
                  style={{
                    marginTop: "auto",
                    paddingTop: 12,
                    borderTop: "1px solid var(--sp-border)",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 8,
                    flexWrap: "wrap",
                  }}
                >
                  <div>
                    <span style={{ fontSize: 11.5, opacity: 0.65, display: "block" }}>Pilot Payout</span>
                    <strong style={{ fontSize: 16 }}>{formatINR(job.pilotPayout)}</strong>
                  </div>

                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    {job.missionStep === "Assigned" && (
                      <>
                        <button
                          type="button"
                          className="sp-button sp-button-sm"
                          onClick={() => respondToJob(job.id, true)}
                        >
                          Accept
                        </button>
                        <button
                          type="button"
                          className="sp-button sp-button-sm sp-button-danger"
                          onClick={() => {
                            setRejectJobId(job.id);
                            setRejectReason("");
                          }}
                        >
                          Reject
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      className="sp-button sp-button-sm sp-button-dark"
                      onClick={() => onOpenJob(job.id)}
                    >
                      Job Details
                      <Icon name="arrow" size={14} />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <Modal
        open={Boolean(rejectJobId)}
        onClose={() => setRejectJobId(null)}
        eyebrow="Assignment Response"
        title="Reject Assignment"
        width="sm"
      >
        <form className="sp-form" onSubmit={handleRejectSubmit}>
          <label className="sp-field">
            Reason for rejecting this assignment
            <textarea
              required
              rows={3}
              placeholder="e.g., Equipment conflict, airspace restriction, or travel overlap..."
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
            />
          </label>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
            <button
              type="button"
              className="sp-button sp-button-ghost"
              onClick={() => setRejectJobId(null)}
            >
              Cancel
            </button>
            <button type="submit" className="sp-button sp-button-danger">
              Confirm Rejection
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}
