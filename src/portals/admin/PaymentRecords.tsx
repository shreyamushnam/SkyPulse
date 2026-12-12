import { useState, type FormEvent } from "react";
import { Icon } from "../../components/ui/Icons";
import { EmptyState, Modal, StatCard, StatusBadge } from "../../components/ui/SharedUI";
import { useSkyPulse } from "../../context/SkyPulseContext";
import type { PaymentMethod, PaymentRecord, PaymentStatus } from "../../types/skypulse";
import { formatDateShort, formatINR } from "../../utils/format";

export function PaymentRecords() {
  const { payments, bookings, adminProfile, updatePaymentStatus, createDemoPayment } = useSkyPulse();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | PaymentStatus>("All");
  const [methodFilter, setMethodFilter] = useState<"All" | PaymentMethod>("All");
  const [sortBy, setSortBy] = useState<"recent" | "amount_desc" | "status_asc">("recent");
  const [invoiceModal, setInvoiceModal] = useState<PaymentRecord | null>(null);
  const [recordOpen, setRecordOpen] = useState(false);

  const [payBookingId, setPayBookingId] = useState(bookings[0]?.id || "");
  const [payMethod, setPayMethod] = useState<PaymentMethod>("UPI");
  const [payStatus, setPayStatus] = useState<PaymentStatus>("Paid");
  const [payRef, setPayRef] = useState(`UTR-DEMO-${Math.floor(100000 + Math.random() * 899999)}`);

  const collected = payments
    .filter((p) => p.status !== "Refunded")
    .reduce((sum, p) => sum + p.paidAmount, 0);
  const pendingBalance = payments
    .filter((p) => p.status === "Pending" || p.status === "Partial")
    .reduce((sum, p) => sum + (p.totalAmount - p.paidAmount), 0);
  const gstCollected = payments
    .filter((p) => p.status === "Paid")
    .reduce((sum, p) => sum + p.gstAmount, 0);
  const refundedTotal = payments
    .filter((p) => p.status === "Refunded")
    .reduce((sum, p) => sum + p.totalAmount, 0);

  const filtered = payments
    .filter((p) => {
      const matchesStatus = statusFilter === "All" || p.status === statusFilter;
      const matchesMethod = methodFilter === "All" || p.method === methodFilter;
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        p.invoiceNumber.toLowerCase().includes(q) ||
        p.bookingCode.toLowerCase().includes(q) ||
        p.customerName.toLowerCase().includes(q) ||
        p.referenceId.toLowerCase().includes(q);
      return matchesStatus && matchesMethod && matchesSearch;
    })
    .sort((a, b) => {
      if (sortBy === "amount_desc") return b.totalAmount - a.totalAmount;
      if (sortBy === "status_asc") return a.status.localeCompare(b.status);
      return b.invoiceNumber.localeCompare(a.invoiceNumber);
    });

  function handleCreateDemoPayment(e: FormEvent) {
    e.preventDefault();
    if (!payBookingId) return;
    createDemoPayment({
      bookingId: payBookingId,
      method: payMethod,
      referenceId: payRef.trim() || `UTR-DEMO-${Date.now().toString().slice(-6)}`,
      status: payStatus,
    });
    setRecordOpen(false);
    setPayRef(`UTR-DEMO-${Math.floor(100000 + Math.random() * 899999)}`);
  }

  return (
    <>
      {adminProfile.showDemoBanner && (
        <div className="sp-demo-banner">
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <Icon name="shield" size={16} />
            <span>
              <strong>Demo Data Ledger:</strong> All transaction references, UTRs, and GST invoices below
              are simulated frontend demonstration records stored in LocalStorage.
            </span>
          </div>
          <span className="sp-pill sp-pill-lime">DEMO RECORDS</span>
        </div>
      )}

      <div className="sp-stats-grid">
        <StatCard label="Collected Amount" value={formatINR(collected)} icon="wallet" accent="cerulean" />
        <StatCard label="Pending Receivable" value={formatINR(pendingBalance)} icon="clock" accent="powder" />
        <StatCard label="Settled GST (18%)" value={formatINR(gstCollected)} icon="shield" />
        <StatCard label="Refunded Volume" value={formatINR(refundedTotal)} icon="refresh" />
      </div>

      <section className="sp-card">
        <div className="sp-toolbar">
          <div className="sp-toolbar-group">
            <div className="sp-search-box">
              <Icon name="search" size={16} />
              <input
                type="search"
                placeholder="Search invoice, booking code, customer or UTR…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <select
              className="sp-select"
              value={methodFilter}
              onChange={(e) => setMethodFilter(e.target.value as "All" | PaymentMethod)}
              aria-label="Filter by payment method"
            >
              <option value="All">All Methods</option>
              <option value="UPI">UPI</option>
              <option value="Bank Transfer">Bank Transfer</option>
              <option value="Razorpay Link">Razorpay Link</option>
              <option value="Card">Card</option>
            </select>
            <select
              className="sp-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              aria-label="Sort payments"
            >
              <option value="recent">Sort: Latest Invoice</option>
              <option value="amount_desc">Sort: Highest Amount</option>
              <option value="status_asc">Sort: Status</option>
            </select>
          </div>
          <button
            type="button"
            className="sp-button"
            onClick={() => {
              if (!payBookingId && bookings[0]) setPayBookingId(bookings[0].id);
              setRecordOpen(true);
            }}
          >
            <Icon name="plus" size={16} />
            Record Demo Payment
          </button>
        </div>

        <div className="sp-tabs">
          {(["All", "Paid", "Partial", "Pending", "Refunded"] as const).map((st) => (
            <button
              key={st}
              type="button"
              className={`sp-tab ${statusFilter === st ? "active" : ""}`}
              onClick={() => setStatusFilter(st)}
            >
              {st} ({st === "All" ? payments.length : payments.filter((p) => p.status === st).length})
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon="wallet"
            title="No payment records match"
            description="Try a different status tab, method, or invoice search."
          />
        ) : (
          <>
            <div className="sp-table-wrap">
              <table className="sp-table">
                <thead>
                  <tr>
                    <th>Invoice & Booking</th>
                    <th>Client</th>
                    <th>Method & Ref</th>
                    <th>Total (incl. GST)</th>
                    <th>Paid</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((p) => (
                    <tr key={p.id}>
                      <td>
                        <div className="sp-cell-stack">
                          <strong>{p.invoiceNumber}</strong>
                          <span>
                            {p.bookingCode} · {p.packageTitle}
                          </span>
                        </div>
                      </td>
                      <td>{p.customerName}</td>
                      <td>
                        <div className="sp-cell-stack">
                          <strong>{p.method}</strong>
                          <span>{p.referenceId}</span>
                        </div>
                      </td>
                      <td>
                        <div className="sp-cell-stack">
                          <strong>{formatINR(p.totalAmount)}</strong>
                          <span>GST {formatINR(p.gstAmount)}</span>
                        </div>
                      </td>
                      <td>
                        <div className="sp-cell-stack">
                          <strong>{formatINR(p.paidAmount)}</strong>
                          <span>{p.paidDate === "—" ? "Unpaid" : formatDateShort(p.paidDate)}</span>
                        </div>
                      </td>
                      <td>
                        <StatusBadge status={p.status} />
                      </td>
                      <td>
                        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                          {p.status !== "Paid" && (
                            <button
                              type="button"
                              className="sp-button sp-button-sm"
                              onClick={() => updatePaymentStatus(p.id, "Paid")}
                            >
                              Mark Paid
                            </button>
                          )}
                          <button
                            type="button"
                            className="sp-button sp-button-sm sp-button-ghost"
                            onClick={() => setInvoiceModal(p)}
                          >
                            Invoice
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="sp-mobile-cards">
              {filtered.map((p) => (
                <article key={p.id} className="sp-mobile-card">
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                    <div className="sp-cell-stack">
                      <strong>
                        {p.invoiceNumber} · {p.customerName}
                      </strong>
                      <span>
                        {p.bookingCode} · {p.method}
                      </span>
                    </div>
                    <StatusBadge status={p.status} />
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span>
                      Paid <strong>{formatINR(p.paidAmount)}</strong> / {formatINR(p.totalAmount)}
                    </span>
                    <div style={{ display: "flex", gap: 6 }}>
                      {p.status !== "Paid" && (
                        <button
                          type="button"
                          className="sp-button sp-button-sm"
                          onClick={() => updatePaymentStatus(p.id, "Paid")}
                        >
                          Mark Paid
                        </button>
                      )}
                      <button
                        type="button"
                        className="sp-button sp-button-sm sp-button-dark"
                        onClick={() => setInvoiceModal(p)}
                      >
                        Invoice
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </section>

      <Modal
        open={Boolean(invoiceModal)}
        onClose={() => setInvoiceModal(null)}
        eyebrow="Tax Invoice Preview"
        title={invoiceModal?.invoiceNumber || "Invoice"}
      >
        {invoiceModal && (
          <div style={{ display: "grid", gap: 14 }}>
            <div className="sp-detail-kv">
              <div>
                <span>Billed By</span>
                <strong>{adminProfile.companyName}</strong>
              </div>
              <div>
                <span>GSTIN</span>
                <strong>{adminProfile.gstin}</strong>
              </div>
              <div>
                <span>Billed To</span>
                <strong>{invoiceModal.customerName}</strong>
              </div>
              <div>
                <span>Booking Reference</span>
                <strong>{invoiceModal.bookingCode}</strong>
              </div>
            </div>

            <div className="sp-card" style={{ padding: 16, gap: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span>{invoiceModal.packageTitle}</span>
                <strong>{formatINR(invoiceModal.subtotal)}</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, opacity: 0.78 }}>
                <span>GST ({adminProfile.gstRatePercent}%)</span>
                <span>{formatINR(invoiceModal.gstAmount)}</span>
              </div>
              <div
                style={{
                  borderTop: "1px solid var(--sp-border)",
                  paddingTop: 10,
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: 16,
                }}
              >
                <strong>Total Invoice</strong>
                <strong>{formatINR(invoiceModal.totalAmount)}</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13 }}>
                <span>Amount Settled ({invoiceModal.method})</span>
                <strong>{formatINR(invoiceModal.paidAmount)}</strong>
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
              <div style={{ display: "flex", gap: 8 }}>
                {invoiceModal.status !== "Paid" && (
                  <button
                    type="button"
                    className="sp-button sp-button-sm"
                    onClick={() => {
                      updatePaymentStatus(invoiceModal.id, "Paid");
                      setInvoiceModal({ ...invoiceModal, status: "Paid", paidAmount: invoiceModal.totalAmount });
                    }}
                  >
                    Record Full Payment
                  </button>
                )}
                {invoiceModal.status === "Paid" && (
                  <button
                    type="button"
                    className="sp-button sp-button-sm sp-button-danger"
                    onClick={() => {
                      updatePaymentStatus(invoiceModal.id, "Refunded");
                      setInvoiceModal({ ...invoiceModal, status: "Refunded", paidAmount: 0 });
                    }}
                  >
                    Issue Refund
                  </button>
                )}
              </div>
              <button
                type="button"
                className="sp-button sp-button-sm sp-button-dark"
                onClick={() => window.print()}
              >
                Print Invoice
              </button>
            </div>
          </div>
        )}
      </Modal>
      <Modal
        open={recordOpen}
        onClose={() => setRecordOpen(false)}
        eyebrow="Demo Payment Ledger"
        title="Record Simulated Payment"
      >
        <form className="sp-form" onSubmit={handleCreateDemoPayment}>
          <label className="sp-field">
            Booking Reference
            <select value={payBookingId} onChange={(e) => setPayBookingId(e.target.value)} required>
              {bookings.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.code} — {b.customerName} ({formatINR(b.amount)})
                </option>
              ))}
            </select>
          </label>
          <div className="sp-form-grid-2">
            <label className="sp-field">
              Method
              <select value={payMethod} onChange={(e) => setPayMethod(e.target.value as PaymentMethod)}>
                <option value="UPI">UPI</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="Razorpay Link">Razorpay Link</option>
                <option value="Card">Card</option>
              </select>
            </label>
            <label className="sp-field">
              Status
              <select value={payStatus} onChange={(e) => setPayStatus(e.target.value as PaymentStatus)}>
                <option value="Paid">Paid</option>
                <option value="Partial">Partial (50%)</option>
                <option value="Pending">Pending</option>
              </select>
            </label>
          </div>
          <label className="sp-field">
            Demo Transaction Reference
            <input value={payRef} onChange={(e) => setPayRef(e.target.value)} required />
          </label>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
            <button type="button" className="sp-button sp-button-ghost" onClick={() => setRecordOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="sp-button">
              Add Demo Record
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}
