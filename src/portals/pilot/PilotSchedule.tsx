import { useState, type FormEvent } from "react";
import { StatusBadge } from "../../components/ui/SharedUI";
import { useSkyPulse } from "../../context/SkyPulseContext";
import type { Pilot, PilotAvailability } from "../../types/skypulse";
import { formatDateShort, formatINR } from "../../utils/format";

const DAYS_OF_WEEK = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const TODAY_ISO = "2026-12-05";

export function PilotSchedule({
  pilot,
  onOpenJob,
}: {
  pilot: Pilot;
  onOpenJob: (bookingId: string) => void;
}) {
  const { bookings, togglePilotBlockedDate, setPilotAvailability, updatePilot, notify } =
    useSkyPulse();

  const [viewMode, setViewMode] = useState<"Daily" | "Weekly" | "Monthly">("Monthly");
  const [workingHours, setWorkingHours] = useState(pilot.workingHours);
  const [radiusKm, setRadiusKm] = useState(pilot.serviceRadiusKm);

  const year = 2026;
  const monthIndex = 11; // December 2026
  const firstDayDow = new Date(year, monthIndex, 1).getDay(); // 2 (Tuesday)
  const daysInMonth = 31;

  const myJobs = bookings.filter((b) => b.pilotId === pilot.id && b.status !== "Cancelled");
  const dailyJobs = myJobs.filter((b) => b.date === TODAY_ISO);
  const weeklyJobs = myJobs.filter((b) => b.date >= "2026-12-01" && b.date <= "2026-12-10");
  const upcomingJobs = myJobs.filter((b) => b.status !== "Completed");
  const completedJobs = myJobs.filter((b) => b.status === "Completed");

  const cells: (number | null)[] = [
    ...Array.from({ length: firstDayDow }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  function toIso(day: number): string {
    return `${year}-12-${String(day).padStart(2, "0")}`;
  }

  function handleSavePrefs(e: FormEvent) {
    e.preventDefault();
    updatePilot(pilot.id, { workingHours, serviceRadiusKm: radiusKm });
  }

  return (
    <>
      <div className="sp-grid-main-side">
        <section className="sp-card">
          <div className="sp-card-head">
            <div>
              <span className="sp-pill sp-pill-powder">December 2026</span>
              <h2 style={{ marginTop: 6 }}>Flight Schedule & Time-Off</h2>
              <p style={{ fontSize: 12.5, opacity: 0.72 }}>
                Switch between Daily, Weekly, and Monthly calendar views.
              </p>
            </div>
            <div className="sp-tabs">
              {(["Daily", "Weekly", "Monthly"] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  className={`sp-tab ${viewMode === mode ? "active" : ""}`}
                  onClick={() => setViewMode(mode)}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          {viewMode === "Monthly" && (
            <>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <span className="sp-badge sp-badge-cerulean">Booked Shoot</span>
                <span className="sp-badge sp-badge-danger">Blocked / Off</span>
              </div>
              <div className="sp-cal-grid">
                {DAYS_OF_WEEK.map((dow) => (
                  <div key={dow} className="sp-cal-dow">
                    {dow}
                  </div>
                ))}
                {cells.map((day, idx) => {
                  if (!day) {
                    return <div key={`empty-${idx}`} className="sp-cal-day sp-cal-day-muted" />;
                  }
                  const iso = toIso(day);
                  const jobOnDay = myJobs.find((j) => j.date === iso);
                  const isBlocked = pilot.blockedDates.includes(iso);

                  return (
                    <button
                      key={iso}
                      type="button"
                      disabled={Boolean(jobOnDay)}
                      className={`sp-cal-day ${
                        jobOnDay ? "sp-cal-day-booked" : isBlocked ? "sp-cal-day-blocked" : ""
                      }`}
                      onClick={() => {
                        togglePilotBlockedDate(pilot.id, iso);
                        notify(
                          isBlocked ? "Date Opened" : "Date Blocked",
                          `${formatDateShort(iso)} updated in dispatch availability.`,
                          "info"
                        );
                      }}
                    >
                      <strong>{day}</strong>
                      {jobOnDay ? (
                        <span className="sp-cal-tag">{jobOnDay.code.slice(-4)}</span>
                      ) : isBlocked ? (
                        <span className="sp-cal-tag">Blocked</span>
                      ) : (
                        <span style={{ fontSize: 10, opacity: 0.55 }}>Open</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {viewMode === "Daily" && (
            <div className="sp-list">
              <strong style={{ fontSize: 13 }}>
                Today&apos;s Flight Roster ({formatDateShort(TODAY_ISO)})
              </strong>
              {dailyJobs.length === 0 ? (
                <div className="sp-list-row">No flights scheduled for today.</div>
              ) : (
                dailyJobs.map((j) => (
                  <div key={j.id} className="sp-list-row" style={{ flexWrap: "wrap" }}>
                    <div className="sp-cell-stack">
                      <strong>
                        {j.timeSlot} · {j.code} ({j.packageTitle})
                      </strong>
                      <span>
                        {j.venue}, {j.city} · {j.customerName}
                      </span>
                    </div>
                    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      <StatusBadge status={j.missionStep} />
                      <button
                        type="button"
                        className="sp-button sp-button-sm sp-button-dark"
                        onClick={() => onOpenJob(j.id)}
                      >
                        Open
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {viewMode === "Weekly" && (
            <div className="sp-list">
              <strong style={{ fontSize: 13 }}>This Week&apos;s Assignments (Dec 01 – Dec 10)</strong>
              {weeklyJobs.length === 0 ? (
                <div className="sp-list-row">No flights scheduled this week.</div>
              ) : (
                weeklyJobs.map((j) => (
                  <div key={j.id} className="sp-list-row" style={{ flexWrap: "wrap" }}>
                    <div className="sp-cell-stack">
                      <strong>
                        {formatDateShort(j.date)} · {j.code} — {j.packageTitle}
                      </strong>
                      <span>
                        {j.timeSlot} · {j.venue}, {j.city}
                      </span>
                    </div>
                    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      <StatusBadge status={j.missionStep} />
                      <button
                        type="button"
                        className="sp-button sp-button-sm sp-button-ghost"
                        onClick={() => onOpenJob(j.id)}
                      >
                        Brief
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </section>

        <section className="sp-card sp-card-powder">
          <div className="sp-card-head">
            <div>
              <span className="sp-pill">Availability Controls</span>
              <h3 style={{ marginTop: 6 }}>Shift & Radius</h3>
            </div>
            <StatusBadge status={pilot.availability} />
          </div>

          <div className="sp-tabs">
            {(["Online", "On Mission", "Offline"] as PilotAvailability[]).map((st) => (
              <button
                key={st}
                type="button"
                className={`sp-tab ${pilot.availability === st ? "active" : ""}`}
                onClick={() => setPilotAvailability(pilot.id, st)}
              >
                {st}
              </button>
            ))}
          </div>

          <form className="sp-form" onSubmit={handleSavePrefs}>
            <label className="sp-field">
              Preferred Flight Window
              <input value={workingHours} onChange={(e) => setWorkingHours(e.target.value)} />
            </label>
            <label className="sp-field">
              Max Dispatch Radius (km from {pilot.city})
              <input
                type="number"
                min={20}
                max={500}
                value={radiusKm}
                onChange={(e) => setRadiusKm(Number(e.target.value) || 50)}
              />
            </label>
            <button type="submit" className="sp-button sp-button-dark">
              Save Availability Preferences
            </button>
          </form>

          <div className="sp-list" style={{ marginTop: 6 }}>
            <strong style={{ fontSize: 13 }}>Upcoming Assignments ({upcomingJobs.length})</strong>
            {upcomingJobs.map((j) => (
              <div key={j.id} className="sp-list-row">
                <div className="sp-cell-stack">
                  <strong>
                    {formatDateShort(j.date)} · {j.packageTitle}
                  </strong>
                  <span>
                    {j.city} · {j.timeSlot}
                  </span>
                </div>
                <button
                  type="button"
                  className="sp-button sp-button-sm sp-button-ghost"
                  onClick={() => onOpenJob(j.id)}
                >
                  Open
                </button>
              </div>
            ))}

            <strong style={{ fontSize: 13, marginTop: 6 }}>Completed Jobs ({completedJobs.length})</strong>
            {completedJobs.map((j) => (
              <div key={j.id} className="sp-list-row">
                <div className="sp-cell-stack">
                  <strong>
                    {j.code} · {j.packageTitle}
                  </strong>
                  <span>
                    {formatDateShort(j.date)} · {formatINR(j.pilotPayout)}
                  </span>
                </div>
                <StatusBadge status={j.status} />
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
