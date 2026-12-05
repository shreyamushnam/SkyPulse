import { useState } from "react";
import { Icon } from "../../components/ui/Icons";
import { StatCard, StatusBadge, SvgTrendChart, type ChartPoint } from "../../components/ui/SharedUI";
import { useSkyPulse } from "../../context/SkyPulseContext";
import type { AdminModule } from "../../types/skypulse";
import { formatDateShort, formatINR } from "../../utils/format";

const REVENUE_SERIES: Record<"7D" | "30D" | "90D", ChartPoint[]> = {
  "7D": [
    { label: "Nov 29", value: 24000 },
    { label: "Nov 30", value: 35000 },
    { label: "Dec 01", value: 28000 },
    { label: "Dec 02", value: 42000 },
    { label: "Dec 03", value: 58000 },
    { label: "Dec 04", value: 49500 },
    { label: "Dec 05", value: 76500 },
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
  const { bookings, customers, pilots, payments, assignPilotToBooking, setPilotVerification } =
    useSkyPulse();
  const [range, setRange] = useState<"7D" | "30D" | "90D">("30D");

  const collectedRevenue = payments
    .filter((p) => p.status !== "Refunded")
    .reduce((sum, p) => sum + p.paidAmount, 0);
  const pendingPaymentsTotal = payments
    .filter((p) => p.status === "Pending" || p.status === "Partial")
    .reduce((sum, p) => sum + (p.totalAmount - p.paidAmount), 0);

  const newBookingsCount = bookings.filter((b) => b.status === "Pending").length;
  const confirmedCount = bookings.filter(
    (b) => b.status === "Confirmed" || b.status === "Assigned" || b.status === "In Progress"
  ).length;
  const completedCount = bookings.filter((b) => b.status === "Completed").length;
  const cancelledCount = bookings.filter((b) => b.status === "Cancelled").length;

  const unassignedBookings = bookings.filter(
    (b) => !b.pilotId && b.status !== "Cancelled" && b.status !== "Completed"
  );
  const availablePilots = pilots.filter((p) => p.availability === "Online");
  const verifiedPilots = pilots.filter((p) => p.verification === "Verified");
  const pendingVerifications = pilots.filter((p) => p.verification === "Pending Review");

  const upcomingAssignments = bookings
    .filter((b) => b.status === "In Progress" || b.status === "Assigned" || b.status === "Confirmed")
    .slice(0, 5);
  const recentBookings = bookings.slice(0, 4);

  return (
    <>
      <div className="sp-stats-grid">
        <StatCard
          label="Revenue Collected"
          value={formatINR(collectedRevenue)}
          hint={`Pending payments: ${formatINR(pendingPaymentsTotal)}`}
          icon="wallet"
          accent="cerulean"
        />
        <StatCard
          label="Total Bookings"
          value={bookings.length}
          hint={`${newBookingsCount} new · ${confirmedCount} active · ${completedCount} done · ${cancelledCount} cancelled`}
          icon="calendar"
          accent="powder"
        />
        <StatCard
          label="Available Pilots"
          value={`${availablePilots.length} / ${pilots.length}`}
          hint={`${verifiedPilots.length} DGCA verified partners`}
          icon="pilot"
        />
        <StatCard
          label="Total Customers"
          value={customers.length}
          hint={`${customers.filter((c) => c.vip).length} VIP accounts`}
          icon="users"
        />
      </div>

      <section className="sp-card" style={{ padding: "14px 20px" }}>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <StatusBadge status={`New: ${newBookingsCount}`} />
            <StatusBadge status={`Confirmed / Active: ${confirmedCount}`} />
            <StatusBadge status={`Completed: ${completedCount}`} />
            <StatusBadge status={`Cancelled: ${cancelledCount}`} />
          </div>
          <span style={{ fontSize: 12, opacity: 0.72 }}>
            Pending Receivables: <strong>{formatINR(pendingPaymentsTotal)}</strong>
          </span>
        </div>
      </section>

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
              Standard Shoot (₹10,000), Full Day Rental (₹30,000), and Swarm/LED contracts.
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
                  <select
                    className="sp-select"
                    style={{ width: "100%", minHeight: 36, fontSize: 12.5 }}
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

      <div className="sp-grid-2">
        <section className="sp-card">
          <div className="sp-card-head">
            <h3>Recent Bookings</h3>
            <button
              type="button"
              className="sp-button sp-button-sm sp-button-ghost"
              onClick={() => onNavigate("bookings")}
            >
              All Bookings
              <Icon name="arrow" size={14} />
            </button>
          </div>
          <div className="sp-list">
            {recentBookings.map((b) => (
              <div key={b.id} className="sp-list-row">
                <div className="sp-cell-stack">
                  <strong>
                    {b.code} · {b.customerName}
                  </strong>
                  <span>
                    {b.packageTitle} · {b.city} · {formatDateShort(b.date)}
                  </span>
                </div>
                <div style={{ textAlign: "right" }}>
                  <strong>{formatINR(b.amount)}</strong>
                  <div style={{ marginTop: 4 }}>
                    <StatusBadge status={b.status} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="sp-card">
          <div className="sp-card-head">
            <h3>Upcoming Assignments</h3>
            <button
              type="button"
              className="sp-button sp-button-sm sp-button-ghost"
              onClick={() => onNavigate("pilots")}
            >
              Pilot Roster
              <Icon name="arrow" size={14} />
            </button>
          </div>
          <div className="sp-list">
            {upcomingAssignments.map((op) => (
              <div key={op.id} className="sp-list-row">
                <div className="sp-cell-stack">
                  <strong>
                    {op.code} · {op.pilotName || "Unassigned"}
                  </strong>
                  <span>
                    {op.venue}, {op.city} · {formatDateShort(op.date)}
                  </span>
                </div>
                <StatusBadge status={op.missionStep} />
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
