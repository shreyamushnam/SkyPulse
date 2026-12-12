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
    { label: "Dec", value: 640000 },
  ],
};

export function AdminOverview({ onNavigate }: { onNavigate: (mod: AdminModule) => void }) {
  const {
    bookings,
    customers,
    pilots,
    payments,
    notifications,
    assignPilotToBooking,
    setPilotVerification,
  } = useSkyPulse();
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
  const recentActivity = notifications.slice(0, 5);

  const statusBars = [
    { label: "New (Pending)", count: newBookingsCount, tone: "" },
    { label: "Confirmed / Active", count: confirmedCount, tone: "" },
    { label: "Completed", count: completedCount, tone: "sp-bar-fill-lime" },
    { label: "Cancelled", count: cancelledCount, tone: "" },
  ];
  const maxStatusCount = Math.max(...statusBars.map((s) => s.count), 1);

  const serviceMixMap = new Map<string, number>();
  bookings.forEach((b) => {
    serviceMixMap.set(b.serviceCategory, (serviceMixMap.get(b.serviceCategory) || 0) + 1);
  });
  const serviceMix = Array.from(serviceMixMap.entries()).sort((a, b) => b[1] - a[1]);
  const maxServiceMix = Math.max(...serviceMix.map(([, c]) => c), 1);

  return (
    <>
      <div className="sp-stats-grid">
        <StatCard
          label="Total Revenue"
          value={formatINR(collectedRevenue)}
          hint="Demo settled collections"
          icon="wallet"
          accent="cerulean"
        />
        <StatCard
          label="Pending Payments"
          value={formatINR(pendingPaymentsTotal)}
          hint={`${payments.filter((p) => p.status !== "Paid" && p.status !== "Refunded").length} open invoices`}
          icon="clock"
          accent="powder"
        />
        <StatCard
          label="Total Bookings"
          value={bookings.length}
          hint={`${newBookingsCount} new · ${confirmedCount} confirmed · ${completedCount} completed`}
          icon="calendar"
        />
        <StatCard
          label="Available Pilots"
          value={`${availablePilots.length} / ${pilots.length}`}
          hint={`${verifiedPilots.length} DGCA verified · ${customers.length} total customers`}
          icon="pilot"
        />
      </div>

      {/* Booking Status Breakdown Strip (all 9 required overview metrics visible) */}
      <section className="sp-card" style={{ padding: "14px 20px" }}>
        <div
          style={{
            display: "flex",
            gap: 10,
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <StatusBadge status={`Total: ${bookings.length}`} />
            <StatusBadge status={`New: ${newBookingsCount}`} />
            <StatusBadge status={`Confirmed: ${confirmedCount}`} />
            <StatusBadge status={`Completed: ${completedCount}`} />
            <StatusBadge status={`Cancelled: ${cancelledCount}`} />
          </div>
          <span style={{ fontSize: 12.5, opacity: 0.78 }}>
            Total Customers: <strong>{customers.length}</strong> · Available Pilots:{" "}
            <strong>{availablePilots.length}</strong>
          </span>
        </div>
      </section>

      <div className="sp-grid-main-side">
        <section className="sp-card">
          <div className="sp-card-head">
            <div>
              <span className="sp-pill sp-pill-powder">Monthly Revenue Chart</span>
              <h2 style={{ marginTop: 6 }}>Revenue Trend ({range})</h2>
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

          <SvgTrendChart data={REVENUE_SERIES[range]} height={200} />

          <div className="sp-toolbar" style={{ paddingTop: 4 }}>
            <span style={{ fontSize: 12.5, opacity: 0.72 }}>
              Standard Shoot (₹10,000), Full Day Rental (₹30,000), and Swarm/LED contracts.
            </span>
            <button
              type="button"
              className="sp-button sp-button-sm sp-button-ghost"
              onClick={() => onNavigate("reports")}
            >
              Open Full Reports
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
                <div
                  key={bkg.id}
                  className="sp-list-row"
                  style={{ flexDirection: "column", alignItems: "stretch" }}
                >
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

      {/* Booking Analytics Chart & Booking Status Overview */}
      <div className="sp-grid-2">
        <section className="sp-card">
          <div className="sp-card-head">
            <div>
              <span className="sp-pill sp-pill-powder">Booking Analytics Chart</span>
              <h3 style={{ marginTop: 6 }}>Bookings by Service Category</h3>
            </div>
          </div>
          <div className="sp-bar-list">
            {serviceMix.map(([cat, count]) => (
              <div key={cat} className="sp-bar-row">
                <div className="sp-bar-meta">
                  <span>{cat}</span>
                  <strong>{count} bookings</strong>
                </div>
                <div className="sp-bar-track">
                  <div
                    className="sp-bar-fill"
                    style={{ width: `${Math.round((count / maxServiceMix) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="sp-card">
          <div className="sp-card-head">
            <div>
              <span className="sp-pill">Status Overview</span>
              <h3 style={{ marginTop: 6 }}>Booking Lifecycle Distribution</h3>
            </div>
          </div>
          <div className="sp-bar-list">
            {statusBars.map((row) => (
              <div key={row.label} className="sp-bar-row">
                <div className="sp-bar-meta">
                  <span>{row.label}</span>
                  <strong>{row.count}</strong>
                </div>
                <div className="sp-bar-track">
                  <div
                    className={`sp-bar-fill ${row.tone}`}
                    style={{ width: `${Math.round((row.count / maxStatusCount) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="sp-grid-3">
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

        <section className="sp-card">
          <div className="sp-card-head">
            <h3>Recent Activity</h3>
            <span className="sp-pill sp-pill-powder">Live Feed</span>
          </div>
          <div className="sp-list">
            {recentActivity.map((act) => (
              <div key={act.id} className="sp-list-row">
                <div className="sp-cell-stack">
                  <strong>{act.title}</strong>
                  <span>{act.message}</span>
                </div>
                <span style={{ fontSize: 11, opacity: 0.65, whiteSpace: "nowrap" }}>
                  {act.timestamp}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
