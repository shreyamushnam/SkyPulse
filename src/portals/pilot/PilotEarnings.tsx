import { StatCard, StatusBadge } from "../../components/ui/SharedUI";
import { useSkyPulse } from "../../context/SkyPulseContext";
import type { Pilot } from "../../types/skypulse";
import { formatDateShort, formatINR } from "../../utils/format";

export function PilotEarnings({
  pilot,
  onOpenJob,
}: {
  pilot: Pilot;
  onOpenJob: (bookingId: string) => void;
}) {
  const { bookings } = useSkyPulse();

  const myJobs = bookings.filter((b) => b.pilotId === pilot.id && b.status !== "Cancelled");
  const completedJobs = myJobs.filter((b) => b.status === "Completed");
  const pendingJobs = myJobs.filter((b) => b.status !== "Completed");

  const completedEarnings = completedJobs.reduce((sum, j) => sum + j.pilotPayout, 0);
  const pendingPayout = pendingJobs.reduce((sum, j) => sum + j.pilotPayout, 0);

  return (
    <>
      <div className="sp-stats-grid">
        <StatCard
          label="Monthly Earnings"
          value={formatINR(pilot.monthlyEarnings)}
          hint={`Standard day rate ${formatINR(pilot.dayRate)}`}
          icon="wallet"
          accent="cerulean"
        />
        <StatCard
          label="Completed Job Earnings"
          value={formatINR(completedEarnings)}
          hint={`${completedJobs.length} completed missions in active ledger`}
          icon="check"
          accent="powder"
        />
        <StatCard
          label="Pending Job Payouts"
          value={formatINR(pendingPayout)}
          hint={`${pendingJobs.length} upcoming or in-progress shoots`}
          icon="clock"
        />
        <StatCard
          label="Settlement Account"
          value={pilot.bankAccountMasked}
          hint={`UPI: ${pilot.upiId}`}
          icon="shield"
        />
      </div>

      <section className="sp-card">
        <div className="sp-card-head">
          <div>
            <h3>Job-Wise Earning History</h3>
            <p style={{ fontSize: 12.5, opacity: 0.72 }}>
              Payout records synced from SkyPulse local booking state.
            </p>
          </div>
          <span className="sp-pill sp-pill-powder">{myJobs.length} Missions</span>
        </div>

        <div className="sp-table-wrap">
          <table className="sp-table">
            <thead>
              <tr>
                <th>Booking ID</th>
                <th>Service & Client</th>
                <th>Shoot Date</th>
                <th>Job Status</th>
                <th>Client Payment</th>
                <th>Pilot Payout</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {myJobs.map((job) => (
                <tr key={job.id}>
                  <td>
                    <strong>{job.code}</strong>
                  </td>
                  <td>
                    <div className="sp-cell-stack">
                      <strong>{job.packageTitle}</strong>
                      <span>
                        {job.customerName} · {job.city}
                      </span>
                    </div>
                  </td>
                  <td>{formatDateShort(job.date)}</td>
                  <td>
                    <StatusBadge status={job.missionStep} />
                  </td>
                  <td>
                    <StatusBadge status={job.paymentStatus} />
                  </td>
                  <td>
                    <strong>{formatINR(job.pilotPayout)}</strong>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="sp-button sp-button-sm sp-button-ghost"
                      onClick={() => onOpenJob(job.id)}
                    >
                      View Job
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="sp-mobile-cards">
          {myJobs.map((job) => (
            <article key={job.id} className="sp-mobile-card">
              <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                <div className="sp-cell-stack">
                  <strong>
                    {job.code} · {job.packageTitle}
                  </strong>
                  <span>
                    {formatDateShort(job.date)} · {job.city}
                  </span>
                </div>
                <StatusBadge status={job.missionStep} />
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <strong>Payout: {formatINR(job.pilotPayout)}</strong>
                <button
                  type="button"
                  className="sp-button sp-button-sm sp-button-dark"
                  onClick={() => onOpenJob(job.id)}
                >
                  Open
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
