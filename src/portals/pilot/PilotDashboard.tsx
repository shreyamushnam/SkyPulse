import { Icon } from "../../components/ui/Icons";
import { StatCard, StatusBadge } from "../../components/ui/SharedUI";
import { useSkyPulse } from "../../context/SkyPulseContext";
import type { Pilot, PilotAvailability, PilotModule } from "../../types/skypulse";
import { formatDateShort, formatINR } from "../../utils/format";

interface PilotDashboardProps {
  pilot: Pilot;
  onNavigate: (mod: PilotModule) => void;
  onOpenJob: (bookingId: string) => void;
}

const TODAY_ISO = "2026-12-05";

export function PilotDashboard({ pilot, onNavigate, onOpenJob }: PilotDashboardProps) {
  const { bookings, setPilotAvailability, respondToJob } = useSkyPulse();

  const myJobs = bookings.filter((b) => b.pilotId === pilot.id);
  const pendingAssignments = myJobs.filter((b) => b.missionStep === "Assigned");
  const todaysJobs = myJobs.filter((b) => b.date === TODAY_ISO && b.status !== "Cancelled");
  const upcomingJobs = myJobs.filter(
    (b) => b.date > TODAY_ISO && b.status !== "Completed" && b.status !== "Cancelled"
  );
  const completedJobs = myJobs.filter((b) => b.status === "Completed");
  const nextMission = todaysJobs[0] || upcomingJobs[0] || pendingAssignments[0] || null;

  return (
    <>
      <section className="sp-card sp-card-dark">
        <div className="sp-card-head">
          <div>
            <span className="sp-pill">Flight Readiness</span>
            <h2 style={{ marginTop: 8, fontSize: 26 }}>
              Welcome back, <em>{pilot.name.split(" ")[0]}.</em>
            </h2>
            <p style={{ fontSize: 13, opacity: 0.78, marginTop: 4 }}>
              Base: {pilot.city} · {pilot.rpcNumber} · Service Radius {pilot.serviceRadiusKm} km
            </p>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 8, alignItems: "flex-start" }}>
            <span style={{ fontSize: 11.5, opacity: 0.75, textTransform: "uppercase", letterSpacing: "0.05em" }}>
              Live Dispatch Status
            </span>
            <div className="sp-tabs">
              {(["Online", "On Mission", "Offline"] as PilotAvailability[]).map((st) => (
                <button
                  key={st}
                  type="button"
                  className={`sp-button sp-button-sm ${
                    pilot.availability === st ? "" : "sp-button-outline"
                  }`}
                  style={
                    pilot.availability === st
                      ? undefined
                      : { color: "#EDEEE8", borderColor: "rgba(237,238,232,0.3)" }
                  }
                  onClick={() => setPilotAvailability(pilot.id, st)}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="sp-stats-grid">
        <StatCard
          label="Today's Jobs"
          value={todaysJobs.length}
          hint={`${upcomingJobs.length} upcoming · ${pendingAssignments.length} pending accept`}
          icon="clock"
          accent="cerulean"
        />
        <StatCard
          label="Monthly Earnings"
          value={formatINR(pilot.monthlyEarnings)}
          hint={`Day rate ${formatINR(pilot.dayRate)}`}
          icon="wallet"
          accent="powder"
        />
        <StatCard
          label="Completed Jobs"
          value={pilot.completedJobs + completedJobs.length}
          hint={`${pilot.flightHours} total flight hours`}
          icon="drone"
        />
        <StatCard
          label="Assigned Total"
          value={myJobs.length}
          hint={`★ ${pilot.rating.toFixed(1)} partner rating`}
          icon="star"
        />
      </div>

      <div className="sp-grid-main-side">
        <section className="sp-card">
          <div className="sp-card-head">
            <div>
              <span className="sp-pill sp-pill-powder">Next Mission Brief</span>
              <h3 style={{ marginTop: 6 }}>
                {nextMission ? `${nextMission.code} · ${nextMission.packageTitle}` : "No Active Missions"}
              </h3>
            </div>
            {nextMission && <StatusBadge status={nextMission.missionStep} />}
          </div>

          {nextMission ? (
            <>
              <div className="sp-detail-kv">
                <div>
                  <span>Venue & City</span>
                  <strong>
                    {nextMission.venue}, {nextMission.city}
                  </strong>
                </div>
                <div>
                  <span>Schedule</span>
                  <strong>
                    {formatDateShort(nextMission.date)} · {nextMission.timeSlot}
                  </strong>
                </div>
                <div>
                  <span>Client</span>
                  <strong>{nextMission.customerName}</strong>
                </div>
                <div>
                  <span>Your Payout</span>
                  <strong>{formatINR(nextMission.pilotPayout)}</strong>
                </div>
              </div>

              <p style={{ fontSize: 13.5, opacity: 0.85 }}>{nextMission.shotBrief}</p>

              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <button
                  type="button"
                  className="sp-button"
                  onClick={() => onOpenJob(nextMission.id)}
                >
                  Open Mission & Uploads
                  <Icon name="arrow" size={16} />
                </button>
                <button
                  type="button"
                  className="sp-button sp-button-ghost"
                  onClick={() => onNavigate("jobs")}
                >
                  All Assigned Jobs ({myJobs.length})
                </button>
                <button
                  type="button"
                  className="sp-button sp-button-ghost"
                  onClick={() => onNavigate("earnings")}
                >
                  Earnings History
                </button>
              </div>
            </>
          ) : (
            <div className="sp-list-row">
              <span>You are clear for new bookings. Keep your schedule updated!</span>
              <button type="button" className="sp-button sp-button-sm" onClick={() => onNavigate("schedule")}>
                Open Schedule
              </button>
            </div>
          )}
        </section>

        <section className="sp-card sp-card-powder">
          <div className="sp-card-head">
            <div>
              <span className="sp-pill">Flight Conditions</span>
              <h3 style={{ marginTop: 6 }}>{pilot.city} Airspace & Weather</h3>
            </div>
            <Icon name="wind" size={22} />
          </div>

          <div className="sp-list">
            <div className="sp-list-row">
              <span>Surface Wind (10m)</span>
              <strong>10 kt WNW (Safe)</strong>
            </div>
            <div className="sp-list-row">
              <span>KP Geomagnetic Index</span>
              <strong>2.1 (Optimal GPS)</strong>
            </div>
            <div className="sp-list-row">
              <span>Visibility & Ceiling</span>
              <strong>9.5 km · Clear</strong>
            </div>
            <div className="sp-list-row">
              <span>DGCA RPC Validity</span>
              <StatusBadge status={pilot.verification} />
            </div>
          </div>
        </section>
      </div>

      {pendingAssignments.length > 0 && (
        <section className="sp-card">
          <div className="sp-card-head">
            <div>
              <h3>Pending Assignments ({pendingAssignments.length})</h3>
              <p style={{ fontSize: 12.5, opacity: 0.72 }}>
                Accept or open job brief to reject with a reason.
              </p>
            </div>
          </div>

          <div className="sp-list">
            {pendingAssignments.map((job) => (
              <div key={job.id} className="sp-list-row" style={{ flexWrap: "wrap" }}>
                <div className="sp-cell-stack">
                  <strong>
                    {job.code} · {job.packageTitle} ({formatINR(job.pilotPayout)} payout)
                  </strong>
                  <span>
                    {job.venue}, {job.city} · {formatDateShort(job.date)} ({job.timeSlot})
                  </span>
                </div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <button
                    type="button"
                    className="sp-button sp-button-sm"
                    onClick={() => respondToJob(job.id, true)}
                  >
                    Accept Job
                  </button>
                  <button
                    type="button"
                    className="sp-button sp-button-sm sp-button-dark"
                    onClick={() => onOpenJob(job.id)}
                  >
                    Brief / Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
