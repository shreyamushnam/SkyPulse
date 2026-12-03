import { useState } from "react";
import { Icon } from "../../components/ui/Icons";
import { StatCard, StatusBadge, SvgTrendChart, type ChartPoint } from "../../components/ui/SharedUI";
import { useSkyPulse } from "../../context/SkyPulseContext";
import type { AdminModule } from "../../types/skypulse";
import { formatDateShort, formatINR } from "../../utils/format";

const REVENUE_SERIES: Record<"7D" | "30D" | "90D", ChartPoint[]> = {
  "7D": [
    { label: "Nov 27", value: 24000 },
    { label: "Nov 28", value: 35000 },
    { label: "Nov 29", value: 28000 },
    { label: "Nov 30", value: 42000 },
    { label: "Dec 01", value: 58000 },
    { label: "Dec 02", value: 49500 },
    { label: "Dec 03", value: 76500 },
  ],
  "30D": [
    { label: "Wk 1", value: 94000 },
    { label: "Wk 2", value: 128000 },
    { label: "Wk 3", value: 162000 },
    { label: "Wk 4", value: 215000 },
    { label: "Now", value: 248500 },
  ],
  "90D": [
    { label: "Sep", value: 290000 },
    { label: "Oct", value: 410000 },
    { label: "Nov", value: 535000 },
    { label: "Dec (Proj)", value: 640000 },
  ],
};

export function AdminOverview({ onNavigate }: { onNavigate: (mod: AdminModule) => void }) {
  const { bookings, pilots, payments, assignPilotToBooking, setPilotVerification } = useSkyPulse();
  const [range, setRange] = useState<"7D" | "30D" | "90D">("30D");

  const collectedRevenue = payments
    .filter((p) => p.status !== "Refunded")
    .reduce((sum, p) => sum + p.paidAmount, 0);

  const activeBookings = bookings.filter((b) =>
    ["Pending", "Confirmed", "Assigned", "In Flight"].includes(b.status)
  );
  const unassignedBookings = bookings.filter(
    (b) => !b.pilotId && b.status !== "Cancelled" && b.status !== "Completed"
  );
  const onlinePilots = pilots.filter((p) => p.availability === "Online" || p.availability === "On Mission");
  const pendingVerifications = pilots.filter((p) => p.verification === "Pending Review");
  const verifiedPilots = pilots.filter((p) => p.verification === "Verified");

  const todayOps = bookings
    .filter((b) => b.status === "In Flight" || b.status === "Assigned")
    .slice(0, 5);

  const utilizationPct = Math.round(
    (onlinePilots.length / Math.max(pilots.length, 1)) * 100
  );

  return (
    <>
      <div className="sp-stats-grid">
        <StatCard
          label="Collected Revenue"
          value={formatINR(collectedRevenue)}
          hint={`${payments.filter((p) => p.status === "Paid").length} settled invoices`}
          icon="wallet"
          accent="cerulean"
        />
        <StatCard
          label="Active Bookings"
          value={activeBookings.length}
          hint={`${unassignedBookings.length} awaiting pilot dispatch`}
          icon="calendar"
          accent="powder"
        />
        <StatCard
          label="Pilots Ready / Active"
          value={`${onlinePilots.length} / ${pilots.length}`}
          hint={`${verifiedPilots.length} DGCA verified partners`}
          icon="pilot"
        />
        <StatCard
          label="Fleet Utilization"
          value={`${utilizationPct}%`}
          hint="Live regional partner readiness"
          icon="drone"
        />
      </div>

      <div className="sp-grid-main-side">
        <section className="sp-card">
          <div className="sp-card-head">
            <div>
              <span className="sp-pill sp-pill-powder">Revenue Telemetry</span>
              <h2 style={{ marginTop: 6 }}>Booking & Revenue Trend</h2>
            </div>
            <div className="sp-tabs">
              {(["7D", "30D", "90D"] as const).map((period) => (
                <button
                  key={period}
                  type="button"
                  className={`sp-tab ${range === period ? "active" : ""}`}
                  onClick={() => setRange(period)}
                >
                  {period}
                </button>
              ))}
            </div>
          </div>

          <SvgTrendChart data={REVENUE_SERIES[range]} height={210} />

          <div className="sp-toolbar" style={{ paddingTop: 4 }}>
            <span style={{ fontSize: 12.5, opacity: 0.72 }}>
              Includes Standard Shoot (₹10,000), Full Day Rental (₹30,000), and Swarm/LED contracts.
            </span>
            <button
              type="button"
              className="sp-button sp-button-sm sp-button-ghost"
              onClick={() => onNavigate("analytics")}
            >
              Open Full Analytics
              <Icon name="arrow" size={14} />
            </button>
          </div>
        </section>

        <section className="sp-card sp-card-powder">
          <div className="sp-card-head">
            <div>
              <span className="sp-pill">Dispatch Queue</span>
              <h2 style={{ marginTop: 6 }}>Unassigned Bookings</h2>
            </div>
            <button
              type="button"
              className="sp-button sp-button-sm sp-button-dark"
              onClick={() => onNavigate("bookings")}
            >
              Manage All
            </button>
          </div>

          {unassignedBookings.length === 0 ? (
            <div className="sp-list-row">
              <div>
                <strong>All active shoots assigned</strong>
                <div style={{ fontSize: 12, opacity: 0.72 }}>Every confirmed flight has a pilot.</div>
              </div>
              <StatusBadge status="Verified" />
            </div>
          ) : (
            <div className="sp-list">
              {unassignedBookings.map((bkg) => (
                <div key={bkg.id} className="sp-list-row" style={{ flexDirection: "column", alignItems: "stretch" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                    <div className="sp-cell-stack">
                      <strong>
                        {bkg.code} · {bkg.packageTitle}
                      </strong>
                      <span>
                        {bkg.city} · {formatDateShort(bkg.date)} · {formatINR(bkg.amount)}
                      </span>
                    </div>
                    <StatusBadge status={bkg.status} />
                  </div>
                  <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    <select
                      className="sp-select"
                      style={{ flex: 1, minHeight: 36, fontSize: 12.5 }}
                      defaultValue=""
                      aria-label={`Assign pilot to ${bkg.code}`}
                      onChange={(e) => {
                        if (e.target.value) assignPilotToBooking(bkg.id, e.target.value);
                      }}
                    >
                      <option value="">Quick-assign verified pilot…</option>
                      {verifiedPilots.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} ({p.city} · {p.availability})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              ))}
            </div>
          )}

          {pendingVerifications.length > 0 && (
            <div className="sp-list" style={{ marginTop: 4 }}>
              <strong style={{ fontSize: 12.5 }}>Pending Pilot Verification</strong>
              {pendingVerifications.map((pil) => (
                <div key={pil.id} className="sp-list-row">
                  <div className="sp-cell-stack">
                    <strong>{pil.name}</strong>
                    <span>
                      {pil.city} · {pil.rpcNumber}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="sp-button sp-button-sm"
                    onClick={() => setPilotVerification(pil.id, "Verified")}
                  >
                    Approve
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <section className="sp-card">
        <div className="sp-card-head">
          <div>
            <h3>Active & Upcoming Flight Operations</h3>
            <p style={{ fontSize: 12.5, opacity: 0.7 }}>
              Live status synced with the SkyPulse Pilot Partner Application.
            </p>
          </div>
          <button
            type="button"
            className="sp-button sp-button-sm sp-button-ghost"
            onClick={() => onNavigate("bookings")}
          >
            View All Bookings
            <Icon name="arrow" size={14} />
          </button>
        </div>

        <div className="sp-list">
          {todayOps.map((op) => (
            <div key={op.id} className="sp-list-row" style={{ flexWrap: "wrap" }}>
              <div className="sp-cell-stack">
                <strong>
                  {op.code} · {op.customerName} — {op.packageTitle}
                </strong>
                <span>
                  {op.venue}, {op.city} · {formatDateShort(op.date)} ({op.timeSlot})
                </span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                <span style={{ fontSize: 12.5, fontWeight: 500 }}>
                  Pilot: <strong>{op.pilotName || "Unassigned"}</strong>
                </span>
                <StatusBadge status={op.missionStep} />
                <StatusBadge status={op.status} />
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
