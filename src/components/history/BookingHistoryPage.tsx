import { useEffect, useMemo, useRef, useState } from "react";
import { useCustomer } from "../../context/CustomerContext";
import { flightSlots } from "../../data/sampleData";
import type {
  BookingRecord,
  BookingStatus,
  FlightSlot,
} from "../../types/customer";
import {
  formatDisplayDate,
  formatEstimatedRange,
  formatINR,
} from "../../utils/pricing";
import { Pill } from "../common/Brand";
import { Icon } from "../common/Icon";

type FilterTab = "all" | "upcoming" | "pending" | "completed" | "cancelled";
type SortKey = "date-asc" | "booked-desc" | "price-desc";

const statusTabs: Array<{
  id: FilterTab;
  label: string;
  match: (status: BookingStatus) => boolean;
}> = [
  { id: "all", label: "All Bookings", match: () => true },
  { id: "upcoming", label: "Upcoming", match: (s) => s === "Confirmed" },
  { id: "pending", label: "Pending Quote", match: (s) => s === "Quote Requested" },
  { id: "completed", label: "Completed", match: (s) => s === "Completed" },
  { id: "cancelled", label: "Cancelled", match: (s) => s === "Cancelled" },
];

function statusClass(status: BookingStatus): string {
  return `sp-status-pill sp-status-${status.replace(/\s+/g, "")}`;
}

export function BookingHistoryPage() {
  const {
    bookings,
    navigate,
    startBookingWithSelection,
    rescheduleBooking,
    cancelBooking,
    startRebook,
  } = useCustomer();

  const [statusFilter, setStatusFilter] = useState<FilterTab>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortKey>("booked-desc");
  const [activeBookingId, setActiveBookingId] = useState<string | null>(null);

  const [rescheduleMode, setRescheduleMode] = useState(false);
  const [nextDate, setNextDate] = useState("");
  const [nextSlot, setNextSlot] = useState<FlightSlot>(flightSlots[0]);
  const [cancelMode, setCancelMode] = useState(false);
  const [cancelReason, setCancelReason] = useState("");

  const detailDialogRef = useRef<HTMLDialogElement>(null);

  const activeBooking: BookingRecord | null = useMemo(
    () => bookings.find((b) => b.id === activeBookingId) || null,
    [bookings, activeBookingId]
  );

  useEffect(() => {
    const dlg = detailDialogRef.current;
    if (!dlg) return;
    if (activeBooking && !dlg.open) dlg.showModal();
    if (!activeBooking && dlg.open) dlg.close();
  }, [activeBooking]);

  function openDetail(booking: BookingRecord) {
    setActiveBookingId(booking.id);
    setRescheduleMode(false);
    setCancelMode(false);
    setNextDate(booking.shootDate);
    setNextSlot(booking.flightSlot);
    setCancelReason("");
  }

  function closeDetail() {
    setActiveBookingId(null);
    setRescheduleMode(false);
    setCancelMode(false);
  }

  const filteredBookings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const activeTab = statusTabs.find((t) => t.id === statusFilter) || statusTabs[0];
    const list = bookings.filter((b) => {
      if (!activeTab.match(b.status)) return false;
      if (!q) return true;
      return (
        b.id.toLowerCase().includes(q) ||
        b.eventTitle.toLowerCase().includes(q) ||
        b.serviceTitle.toLowerCase().includes(q) ||
        b.packageTitle.toLowerCase().includes(q) ||
        b.city.toLowerCase().includes(q) ||
        b.locationLabel.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === "date-asc") return a.shootDate.localeCompare(b.shootDate);
      if (sortBy === "price-desc") {
        return (b.estimatedTotalMax ?? 0) - (a.estimatedTotalMax ?? 0);
      }
      return b.createdAt.localeCompare(a.createdAt);
    });
  }, [bookings, statusFilter, searchQuery, sortBy]);

  const todayIso = new Date().toISOString().slice(0, 10);

  return (
    <main className="sp-subpage sp-content">
      <div className="sp-subpage-hero">
        <div className="sp-subpage-hero-copy">
          <Pill>BOOKING HISTORY</Pill>
          <h1>
            Your flights &amp; <em>deliverables.</em>
          </h1>
          <p>
            Track upcoming confirmed shoots, review custom quote requests, access
            completed aerial deliverables, or reschedule and rebook any session.
          </p>
        </div>

        <div className="sp-subpage-actions">
          <button
            type="button"
            className="sp-btn-secondary"
            onClick={() => navigate({ page: "profile" })}
          >
            Manage Saved Venues
          </button>
          <button
            type="button"
            className="sp-button"
            onClick={() => startBookingWithSelection()}
          >
            Book New Shoot
            <Icon name="arrow" size={17} />
          </button>
        </div>
      </div>

      <div className="sp-filter-row" role="tablist" aria-label="Filter bookings by status">
        {statusTabs.map((tab) => {
          const count = bookings.filter((b) => tab.match(b.status)).length;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={statusFilter === tab.id}
              className={`sp-chip-tab ${statusFilter === tab.id ? "is-active" : ""}`}
              onClick={() => setStatusFilter(tab.id)}
            >
              <span>{tab.label}</span>
              <span className="sp-chip-count">{count}</span>
            </button>
          );
        })}
      </div>

      <div className="sp-history-toolbar">
        <div className="sp-search-box">
          <Icon name="search" size={17} />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by Reference ID, shoot title, city, or service..."
            aria-label="Search bookings"
          />
        </div>

        <label
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            fontSize: 13,
            fontWeight: 500,
          }}
        >
          <Icon name="filter" size={15} />
          <span>Sort:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortKey)}
            style={{
              minHeight: 40,
              padding: "8px 14px",
              borderRadius: 999,
              border: "1px solid rgba(20, 34, 61, 0.2)",
              background: "#ffffff",
              color: "var(--sp-denim)",
            }}
          >
            <option value="booked-desc">Newest Booked</option>
            <option value="date-asc">Shoot Date (Earliest)</option>
            <option value="price-desc">Highest Estimate</option>
          </select>
        </label>
      </div>

      {filteredBookings.length === 0 ? (
        <div className="sp-card-surface" style={{ textAlign: "center", padding: 40 }}>
          <h2 style={{ fontSize: 26 }}>No matching bookings found</h2>
          <p style={{ marginTop: 8, opacity: 0.78 }}>
            Try clearing your search query or switching status tabs.
          </p>
          <div style={{ marginTop: 18 }}>
            <button
              type="button"
              className="sp-button"
              onClick={() => {
                setStatusFilter("all");
                setSearchQuery("");
              }}
            >
              Show All Bookings
            </button>
          </div>
        </div>
      ) : (
        <div className="sp-history-list">
          {filteredBookings.map((booking) => (
            <article key={booking.id} className="sp-history-card">
              <div>
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    gap: 10,
                  }}
                >
                  <span className={statusClass(booking.status)}>{booking.status}</span>
                  <span
                    style={{
                      fontFamily: "var(--sp-heading)",
                      fontWeight: 700,
                      fontSize: 13,
                      color: "var(--sp-cerulean)",
                    }}
                  >
                    {booking.id}
                  </span>
                  <span style={{ fontSize: 12, opacity: 0.72 }}>
                    · {booking.serviceTitle} ({booking.packageTitle})
                  </span>
                </div>

                <h2 style={{ fontSize: 22, marginTop: 8 }}>{booking.eventTitle}</h2>

                <div className="sp-history-meta">
                  <span>
                    <Icon name="calendar" size={14} />
                    {formatDisplayDate(booking.shootDate)}
                  </span>
                  <span>
                    <Icon name="clock" size={14} />
                    {booking.flightSlot}
                  </span>
                  <span>
                    <Icon name="mapPin" size={14} />
                    {booking.locationLabel}, {booking.city}
                  </span>
                  <span style={{ fontWeight: 700, color: "var(--sp-denim)" }}>
                    {booking.isCustomQuote
                      ? "Custom Quote"
                      : formatEstimatedRange(
                          booking.estimatedTotalMin,
                          booking.estimatedTotalMax
                        )}
                  </span>
                </div>
              </div>

              <div className="sp-history-actions">
                <button
                  type="button"
                  className="sp-btn-secondary"
                  onClick={() => openDetail(booking)}
                >
                  View Details
                </button>
                <button
                  type="button"
                  className="sp-btn-secondary"
                  onClick={() =>
                    navigate({ page: "confirmation", bookingId: booking.id })
                  }
                >
                  Receipt
                </button>
                <button
                  type="button"
                  className="sp-button"
                  onClick={() => startRebook(booking)}
                >
                  Rebook
                  <Icon name="arrow" size={15} />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <dialog
        ref={detailDialogRef}
        className="sp-dialog"
        onCancel={(e) => {
          e.preventDefault();
          closeDetail();
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) closeDetail();
        }}
        aria-labelledby="sp-history-dialog-title"
      >
        {activeBooking && (
          <div className="sp-dialog-panel">
            <button
              type="button"
              className="sp-dialog-close"
              onClick={closeDetail}
              aria-label="Close booking detail"
            >
              <Icon name="close" size={22} />
            </button>

            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <Pill>{activeBooking.id}</Pill>
              <span className={statusClass(activeBooking.status)}>
                {activeBooking.status}
              </span>
            </div>

            <h2 id="sp-history-dialog-title" style={{ fontSize: 30 }}>
              {activeBooking.eventTitle}
            </h2>

            <div className="sp-detail-grid" style={{ marginTop: 14 }}>
              <div className="sp-service-box">
                <h3>Flight Schedule</h3>
                <p style={{ fontSize: 13.5, fontWeight: 600 }}>
                  {formatDisplayDate(activeBooking.shootDate)}
                </p>
                <p style={{ fontSize: 12.5, marginTop: 4 }}>{activeBooking.flightSlot}</p>
                <p style={{ fontSize: 12.5, marginTop: 6 }}>
                  {activeBooking.locationLabel}, {activeBooking.city}
                </p>
                <p style={{ fontSize: 12, opacity: 0.78 }}>{activeBooking.address}</p>
              </div>

              <div className="sp-service-box">
                <h3>Package &amp; Estimate</h3>
                <p style={{ fontSize: 13.5, fontWeight: 600 }}>
                  {activeBooking.packageTitle}
                </p>
                <p style={{ fontSize: 12.5, marginTop: 4 }}>
                  Service: {activeBooking.serviceTitle} ({activeBooking.hoursSelected} hrs)
                </p>
                {activeBooking.addOnTitles.length > 0 && (
                  <p style={{ fontSize: 12, marginTop: 4 }}>
                    Add-ons: {activeBooking.addOnTitles.join(", ")}
                  </p>
                )}
                <p
                  style={{
                    fontSize: 15,
                    fontWeight: 700,
                    marginTop: 8,
                    color: "var(--sp-cerulean)",
                  }}
                >
                  {activeBooking.isCustomQuote
                    ? "Custom Quote"
                    : formatEstimatedRange(
                        activeBooking.estimatedTotalMin,
                        activeBooking.estimatedTotalMax
                      )}
                  {activeBooking.basePrice !== null &&
                    activeBooking.extraHoursCostMax > 0 &&
                    ` (Base ${formatINR(activeBooking.basePrice)})`}
                </p>
              </div>
            </div>

            {(activeBooking.creativeBrief || activeBooking.specialRequirements) && (
              <div className="sp-service-box" style={{ marginTop: 14 }}>
                <h3>Creative Brief &amp; Requirements</h3>
                {activeBooking.creativeBrief && (
                  <p style={{ fontSize: 13, lineHeight: 1.5 }}>
                    {activeBooking.creativeBrief}
                  </p>
                )}
                {activeBooking.specialRequirements && (
                  <p style={{ fontSize: 12.5, marginTop: 6, opacity: 0.85 }}>
                    Special requirements: {activeBooking.specialRequirements}
                  </p>
                )}
              </div>
            )}

            {activeBooking.deliverablesReady &&
              activeBooking.deliverablesReady.length > 0 && (
                <div className="sp-service-box" style={{ marginTop: 14 }}>
                  <h3>Delivered Aerial Assets</h3>
                  <ul>
                    {activeBooking.deliverablesReady.map((asset) => (
                      <li key={asset}>
                        <span className="sp-check">
                          <Icon name="check" size={11} />
                        </span>
                        <span>{asset}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

            {activeBooking.cancellationReason && (
              <div className="sp-error-banner" style={{ marginTop: 14 }}>
                Cancellation note: {activeBooking.cancellationReason}
              </div>
            )}

            {rescheduleMode && (
              <form
                className="sp-service-box"
                style={{ marginTop: 16, display: "grid", gap: 12 }}
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!nextDate) return;
                  rescheduleBooking(activeBooking.id, nextDate, nextSlot);
                  setRescheduleMode(false);
                }}
              >
                <h3>Select New Date &amp; Flight Window</h3>
                <div className="sp-field-grid">
                  <label className="sp-field">
                    New Date
                    <input
                      type="date"
                      min={todayIso}
                      value={nextDate}
                      onChange={(e) => setNextDate(e.target.value)}
                      required
                    />
                  </label>
                  <label className="sp-field">
                    Flight Slot
                    <select
                      value={nextSlot}
                      onChange={(e) => setNextSlot(e.target.value as FlightSlot)}
                    >
                      {flightSlots.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                <div style={{ display: "flex", gap: 10 }}>
                  <button type="submit" className="sp-button">
                    Save New Slot
                    <Icon name="check" size={16} />
                  </button>
                  <button
                    type="button"
                    className="sp-btn-secondary"
                    onClick={() => setRescheduleMode(false)}
                  >
                    Keep Current
                  </button>
                </div>
              </form>
            )}

            {cancelMode && (
              <form
                className="sp-service-box"
                style={{ marginTop: 16, display: "grid", gap: 12 }}
                onSubmit={(e) => {
                  e.preventDefault();
                  cancelBooking(activeBooking.id, cancelReason);
                  setCancelMode(false);
                }}
              >
                <h3>Cancel This Booking?</h3>
                <label className="sp-field">
                  Reason (optional)
                  <input
                    value={cancelReason}
                    onChange={(e) => setCancelReason(e.target.value)}
                    placeholder="e.g., Venue date shifted"
                  />
                </label>
                <div style={{ display: "flex", gap: 10 }}>
                  <button type="submit" className="sp-btn-danger">
                    Confirm Cancellation
                  </button>
                  <button
                    type="button"
                    className="sp-btn-secondary"
                    onClick={() => setCancelMode(false)}
                  >
                    Back
                  </button>
                </div>
              </form>
            )}

            <div className="sp-wizard-footer">
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {(activeBooking.status === "Confirmed" ||
                  activeBooking.status === "Quote Requested") && (
                  <>
                    <button
                      type="button"
                      className="sp-btn-secondary"
                      onClick={() => {
                        setCancelMode(false);
                        setRescheduleMode((prev) => !prev);
                      }}
                    >
                      Reschedule
                    </button>
                    <button
                      type="button"
                      className="sp-btn-danger"
                      onClick={() => {
                        setRescheduleMode(false);
                        setCancelMode((prev) => !prev);
                      }}
                    >
                      Cancel Booking
                    </button>
                  </>
                )}
              </div>

              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                <button
                  type="button"
                  className="sp-btn-secondary"
                  onClick={() => {
                    const id = activeBooking.id;
                    closeDetail();
                    navigate({ page: "confirmation", bookingId: id });
                  }}
                >
                  Open Receipt
                </button>
                <button
                  type="button"
                  className="sp-button"
                  onClick={() => {
                    const b = activeBooking;
                    closeDetail();
                    startRebook(b);
                  }}
                >
                  Rebook Similar
                  <Icon name="arrow" size={16} />
                </button>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </main>
  );
}
