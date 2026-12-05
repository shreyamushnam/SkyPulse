import { useState } from "react";
import { Icon } from "../../components/ui/Icons";
import { StatCard, StatusBadge, SvgTrendChart } from "../../components/ui/SharedUI";
import { useSkyPulse } from "../../context/SkyPulseContext";
import { downloadCsv, formatINR } from "../../utils/format";

export function AnalyticsReports() {
  const { bookings, customers, pilots, payments, notify } = useSkyPulse();
  const [period, setPeriod] = useState<"Q4 2026" | "Last 30 Days" | "Year to Date">("Q4 2026");

  const activeBookings = bookings.filter((b) => b.status !== "Cancelled");
  const totalBookValue = activeBookings.reduce((sum, b) => sum + b.amount, 0);
  const avgOrderVal = activeBookings.length ? Math.round(totalBookValue / activeBookings.length) : 0;
  const completedCount = bookings.filter((b) => b.status === "Completed").length;
  const completionRate = Math.round((completedCount / Math.max(bookings.length, 1)) * 100);

  // Revenue by Service Category
  const categoryMap = new Map<string, number>();
  activeBookings.forEach((b) => {
    categoryMap.set(b.serviceCategory, (categoryMap.get(b.serviceCategory) || 0) + b.amount);
  });
  const categoryStats = Array.from(categoryMap.entries()).sort((a, b) => b[1] - a[1]);
  const maxCategoryVal = Math.max(...categoryStats.map(([, v]) => v), 1);

  // City Demand
  const cityMap = new Map<string, number>();
  activeBookings.forEach((b) => {
    cityMap.set(b.city, (cityMap.get(b.city) || 0) + 1);
  });
  const cityStats = Array.from(cityMap.entries()).sort((a, b) => b[1] - a[1]);
  const maxCityCount = Math.max(...cityStats.map(([, c]) => c), 1);

  const topPilots = [...pilots].sort((a, b) => b.monthlyEarnings - a.monthlyEarnings).slice(0, 4);
  const topCustomers = [...customers].sort((a, b) => b.totalSpend - a.totalSpend).slice(0, 4);

  const chartData =
    period === "Last 30 Days"
      ? [
          { label: "Wk 1", value: 92000 },
          { label: "Wk 2", value: 138000 },
          { label: "Wk 3", value: 184000 },
          { label: "Wk 4", value: 229000 },
        ]
      : period === "Year to Date"
        ? [
            { label: "Q1", value: 420000 },
            { label: "Q2", value: 585000 },
            { label: "Q3", value: 740000 },
            { label: "Q4", value: 912000 },
          ]
        : [
            { label: "Oct", value: 265000 },
            { label: "Nov", value: 342000 },
            { label: "Dec (MTD)", value: 305000 },
          ];

  function handleExportCsv() {
    downloadCsv(
      `skypulse-bookings-report-${new Date().toISOString().slice(0, 10)}.csv`,
      ["Code", "Customer", "Package", "City", "Date", "Status", "Payment", "Pilot", "Amount (INR)"],
      bookings.map((b) => [
        b.code,
        b.customerName,
        b.packageTitle,
        b.city,
        b.date,
        b.status,
        b.paymentStatus,
        b.pilotName || "Unassigned",
        b.amount,
      ])
    );
    notify("Report Exported", "Downloaded SkyPulse bookings CSV report.");
  }

  return (
    <>
      <div className="sp-toolbar">
        <div className="sp-tabs">
          {(["Last 30 Days", "Q4 2026", "Year to Date"] as const).map((p) => (
            <button
              key={p}
              type="button"
              className={`sp-tab ${period === p ? "active" : ""}`}
              onClick={() => setPeriod(p)}
            >
              {p}
            </button>
          ))}
        </div>
        <button type="button" className="sp-button" onClick={handleExportCsv}>
          <Icon name="download" size={16} />
          Export CSV Report
        </button>
      </div>

      <div className="sp-stats-grid">
        <StatCard
          label="Gross Booking Value"
          value={formatINR(totalBookValue)}
          hint={`${activeBookings.length} active/completed shoots`}
          icon="chart"
          accent="cerulean"
        />
        <StatCard
          label="Average Booking Value"
          value={formatINR(avgOrderVal)}
          hint="Weighted across shoots & shows"
          icon="wallet"
          accent="powder"
        />
        <StatCard
          label="Completion Rate"
          value={`${completionRate}%`}
          hint={`${completedCount} missions delivered`}
          icon="check"
        />
        <StatCard
          label="Invoices Settled"
          value={`${payments.filter((p) => p.status === "Paid").length} / ${payments.length}`}
          hint="Includes GST compliant billing"
          icon="shield"
        />
      </div>

      <div className="sp-grid-2">
        <section className="sp-card">
          <div className="sp-card-head">
            <h3>Revenue Trajectory ({period})</h3>
            <span className="sp-pill sp-pill-powder">INR</span>
          </div>
          <SvgTrendChart data={chartData} height={210} />
        </section>

        <section className="sp-card">
          <div className="sp-card-head">
            <h3>Service-Wise Revenue</h3>
            <span className="sp-pill">Mix</span>
          </div>
          <div className="sp-bar-list">
            {categoryStats.map(([cat, val]) => (
              <div key={cat} className="sp-bar-row">
                <div className="sp-bar-meta">
                  <span>{cat}</span>
                  <strong>{formatINR(val)}</strong>
                </div>
                <div className="sp-bar-track">
                  <div
                    className="sp-bar-fill"
                    style={{ width: `${Math.round((val / maxCategoryVal) * 100)}%` }}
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
            <h3>Regional Demand</h3>
          </div>
          <div className="sp-bar-list">
            {cityStats.map(([cityName, count]) => (
              <div key={cityName} className="sp-bar-row">
                <div className="sp-bar-meta">
                  <span>{cityName}</span>
                  <strong>{count} shoots</strong>
                </div>
                <div className="sp-bar-track">
                  <div
                    className="sp-bar-fill sp-bar-fill-lime"
                    style={{ width: `${Math.round((count / maxCityCount) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="sp-card">
          <div className="sp-card-head">
            <h3>Pilot Performance</h3>
          </div>
          <div className="sp-list">
            {topPilots.map((p) => (
              <div key={p.id} className="sp-list-row">
                <div className="sp-cell-stack">
                  <strong>{p.name}</strong>
                  <span>
                    {p.city} · {p.completedJobs} jobs · {p.flightHours} hrs
                  </span>
                </div>
                <div style={{ textAlign: "right" }}>
                  <strong>{formatINR(p.monthlyEarnings)}</strong>
                  <div style={{ marginTop: 4 }}>
                    <StatusBadge status={`★ ${p.rating.toFixed(1)}`} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="sp-card">
          <div className="sp-card-head">
            <h3>Customer Activity</h3>
          </div>
          <div className="sp-list">
            {topCustomers.map((c) => (
              <div key={c.id} className="sp-list-row">
                <div className="sp-cell-stack">
                  <strong>{c.name}</strong>
                  <span>
                    {c.company} · {c.totalBookings} bookings
                  </span>
                </div>
                <div style={{ textAlign: "right" }}>
                  <strong>{formatINR(c.totalSpend)}</strong>
                  <div style={{ marginTop: 4 }}>
                    <StatusBadge status={c.segment} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
