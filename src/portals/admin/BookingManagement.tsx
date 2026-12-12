import { useState, type FormEvent } from "react";
import { Icon } from "../../components/ui/Icons";
import { Drawer, EmptyState, Modal, StatusBadge } from "../../components/ui/SharedUI";
import { useSkyPulse } from "../../context/SkyPulseContext";
import type { Booking, BookingStatus } from "../../types/skypulse";
import { formatDateShort, formatINR } from "../../utils/format";

const STATUS_TABS: ("All" | BookingStatus)[] = [
  "All",
  "Pending",
  "Confirmed",
  "Assigned",
  "In Progress",
  "Completed",
  "Cancelled",
];

export function BookingManagement() {
  const {
    bookings,
    customers,
    pilots,
    packages,
    createBooking,
    approveBooking,
    rejectBooking,
    rescheduleBooking,
    cancelBooking,
    updateBookingStatus,
    assignPilotToBooking,
    updateBookingNotes,
  } = useSkyPulse();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | BookingStatus>("All");
  const [cityFilter, setCityFilter] = useState("All");
  const [serviceFilter, setServiceFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState("");
  const [sortBy, setSortBy] = useState<"date_desc" | "date_asc" | "amount_desc" | "code_asc">("date_desc");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] = useState<{ type: "reject" | "cancel"; booking: Booking } | null>(null);
  const [notesDraft, setNotesDraft] = useState("");
  const [rescheduleDate, setRescheduleDate] = useState("");
  const [rescheduleSlot, setRescheduleSlot] = useState("");
  const [actionReason, setActionReason] = useState("");
  const [createOpen, setCreateOpen] = useState(false);

  // Create Booking form state
  const [customerId, setCustomerId] = useState(customers[0]?.id || "");
  const [packageId, setPackageId] = useState(packages[0]?.id || "");
  const [city, setCity] = useState("Mumbai");
  const [venue, setVenue] = useState("");
  const [date, setDate] = useState("2026-12-12");
  const [timeSlot, setTimeSlot] = useState("06:30 AM – 09:30 AM");
  const [durationHours, setDurationHours] = useState(3);
  const [amount, setAmount] = useState(10000);
  const [pilotId, setPilotId] = useState("");
  const [airspaceZone, setAirspaceZone] = useState<Booking["airspaceZone"]>("Green Zone");
  const [shotBrief, setShotBrief] = useState("");

  const cities = ["All", ...Array.from(new Set(bookings.map((b) => b.city)))];
  const serviceCategories = ["All", ...Array.from(new Set(bookings.map((b) => b.serviceCategory)))];
  const verifiedPilots = pilots.filter((p) => p.verification === "Verified");

  const filtered = bookings
    .filter((b) => {
      const matchesStatus = statusFilter === "All" || b.status === statusFilter;
      const matchesCity = cityFilter === "All" || b.city === cityFilter;
      const matchesService = serviceFilter === "All" || b.serviceCategory === serviceFilter;
      const matchesDate = !dateFilter || b.date === dateFilter;
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        b.code.toLowerCase().includes(q) ||
        b.customerName.toLowerCase().includes(q) ||
        b.venue.toLowerCase().includes(q) ||
        (b.pilotName || "").toLowerCase().includes(q);
      return matchesStatus && matchesCity && matchesService && matchesDate && matchesSearch;
    })
    .sort((a, b) => {
      if (sortBy === "date_asc") return a.date.localeCompare(b.date);
      if (sortBy === "amount_desc") return b.amount - a.amount;
      if (sortBy === "code_asc") return a.code.localeCompare(b.code);
      return b.date.localeCompare(a.date);
    });

  const selected = bookings.find((b) => b.id === selectedId) || null;

  function openBooking(b: Booking) {
    setSelectedId(b.id);
    setNotesDraft(b.adminNotes);
    setRescheduleDate(b.date);
    setRescheduleSlot(b.timeSlot);
    setActionReason("");
  }

  function handlePackageChange(nextPkgId: string) {
    setPackageId(nextPkgId);
    const pkg = packages.find((p) => p.id === nextPkgId);
    if (pkg) {
      setDurationHours(pkg.minHours);
      setAmount(pkg.basePrice);
    }
  }

  function handleCreateSubmit(e: FormEvent) {
    e.preventDefault();
    if (!venue.trim()) return;
    createBooking({
      customerId,
      packageId,
      city,
      venue: venue.trim(),
      date,
      timeSlot,
      durationHours,
      amount,
      pilotId: pilotId || null,
      shotBrief,
      airspaceZone,
    });
    setCreateOpen(false);
    setVenue("");
    setShotBrief("");
  }

  return (
    <>
      <section className="sp-card">
        <div className="sp-toolbar">
          <div className="sp-toolbar-group">
            <div className="sp-search-box">
              <Icon name="search" size={16} />
              <input
                type="search"
                placeholder="Search booking code, client, venue or pilot…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <select
              className="sp-select"
              value={cityFilter}
              onChange={(e) => setCityFilter(e.target.value)}
              aria-label="Filter by city"
            >
              {cities.map((c) => (
                <option key={c} value={c}>
                  {c === "All" ? "All Cities" : c}
                </option>
              ))}
            </select>
            <select
              className="sp-select"
              value={serviceFilter}
              onChange={(e) => setServiceFilter(e.target.value)}
              aria-label="Filter by service"
            >
              {serviceCategories.map((s) => (
                <option key={s} value={s}>
                  {s === "All" ? "All Services" : s}
                </option>
              ))}
            </select>
            <input
              type="date"
              className="sp-select"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              aria-label="Filter by shoot date"
            />
            {dateFilter && (
              <button
                type="button"
                className="sp-button sp-button-sm sp-button-ghost"
                onClick={() => setDateFilter("")}
              >
                Clear Date
              </button>
            )}
            <select
              className="sp-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              aria-label="Sort bookings"
            >
              <option value="date_desc">Sort: Newest Date</option>
              <option value="date_asc">Sort: Earliest Date</option>
              <option value="amount_desc">Sort: Highest Amount</option>
              <option value="code_asc">Sort: Code A–Z</option>
            </select>
          </div>
          <button type="button" className="sp-button" onClick={() => setCreateOpen(true)}>
            <Icon name="plus" size={16} />
            New Booking
          </button>
        </div>

        <div className="sp-tabs">
          {STATUS_TABS.map((tab) => {
            const count =
              tab === "All" ? bookings.length : bookings.filter((b) => b.status === tab).length;
            return (
              <button
                key={tab}
                type="button"
                className={`sp-tab ${statusFilter === tab ? "active" : ""}`}
                onClick={() => setStatusFilter(tab)}
              >
                {tab} ({count})
              </button>
            );
          })}
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            title="No bookings match those filters"
            description="Adjust the status tab, city filter, or search phrase to view shoots."
          />
        ) : (
          <>
            <div className="sp-table-wrap">
              <table className="sp-table">
                <thead>
                  <tr>
                    <th>Booking</th>
                    <th>Client</th>
                    <th>Package & Location</th>
                    <th>Date & Slot</th>
                    <th>Pilot</th>
                    <th>Payment</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((b) => (
                    <tr key={b.id}>
                      <td>
                        <div className="sp-cell-stack">
                          <strong>{b.code}</strong>
                          <span>{b.airspaceZone}</span>
                        </div>
                      </td>
                      <td>
                        <div className="sp-cell-stack">
                          <strong>{b.customerName}</strong>
                          <span>{b.customerPhone}</span>
                        </div>
                      </td>
                      <td>
                        <div className="sp-cell-stack">
                          <strong>{b.packageTitle}</strong>
                          <span>
                            {b.city} · {b.venue}
                          </span>
                        </div>
                      </td>
                      <td>
                        <div className="sp-cell-stack">
                          <strong>{formatDateShort(b.date)}</strong>
                          <span>{b.timeSlot}</span>
                        </div>
                      </td>
                      <td>{b.pilotName || <span style={{ opacity: 0.55 }}>Unassigned</span>}</td>
                      <td>
                        <div className="sp-cell-stack">
                          <strong>{formatINR(b.amount)}</strong>
                          <span>{b.paymentStatus}</span>
                        </div>
                      </td>
                      <td>
                        <StatusBadge status={b.status} />
                      </td>
                      <td>
                        <button
                          type="button"
                          className="sp-button sp-button-sm sp-button-ghost"
                          onClick={() => openBooking(b)}
                        >
                          Manage
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="sp-mobile-cards">
              {filtered.map((b) => (
                <article key={b.id} className="sp-mobile-card">
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                    <div className="sp-cell-stack">
                      <strong>
                        {b.code} · {b.customerName}
                      </strong>
                      <span>{b.packageTitle}</span>
                    </div>
                    <StatusBadge status={b.status} />
                  </div>
                  <div style={{ fontSize: 12.5, opacity: 0.78 }}>
                    {b.city} · {formatDateShort(b.date)} ({b.timeSlot})
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <strong>
                      {formatINR(b.amount)} ({b.paymentStatus}) · {b.pilotName || "Unassigned"}
                    </strong>
                    <button
                      type="button"
                      className="sp-button sp-button-sm sp-button-dark"
                      onClick={() => openBooking(b)}
                    >
                      Inspect
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </section>

      <Drawer
        open={Boolean(selected)}
        onClose={() => setSelectedId(null)}
        eyebrow={selected?.code}
        title={selected?.packageTitle || "Booking Details"}
      >
        {selected && (
          <>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <StatusBadge status={selected.status} />
              <StatusBadge status={`Payment: ${selected.paymentStatus}`} />
              <StatusBadge status={`Pilot: ${selected.missionStep}`} />
            </div>

            <div className="sp-detail-kv">
              <div>
                <span>Client</span>
                <strong>{selected.customerName}</strong>
              </div>
              <div>
                <span>Contact</span>
                <strong>{selected.customerPhone}</strong>
              </div>
              <div>
                <span>Date & Window</span>
                <strong>
                  {formatDateShort(selected.date)} · {selected.timeSlot}
                </strong>
              </div>
              <div>
                <span>Contract Amount</span>
                <strong>
                  {formatINR(selected.amount)} (Pilot: {formatINR(selected.pilotPayout)})
                </strong>
              </div>
              <div>
                <span>Venue</span>
                <strong>
                  {selected.venue}, {selected.city}
                </strong>
              </div>
              <div>
                <span>Required Rig</span>
                <strong>{selected.equipmentRequired}</strong>
              </div>
            </div>

            {selected.rejectionReason && (
              <div className="sp-error-banner">
                <strong>Rejection / Cancellation Note:</strong> {selected.rejectionReason}
              </div>
            )}

            <div className="sp-card" style={{ padding: 15, gap: 10 }}>
              <strong style={{ fontSize: 13 }}>Shot Brief</strong>
              <p style={{ fontSize: 13, opacity: 0.85 }}>{selected.shotBrief}</p>
            </div>

            {selected.status === "Pending" && (
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <button
                  type="button"
                  className="sp-button sp-button-sm"
                  onClick={() => approveBooking(selected.id)}
                >
                  Approve Booking
                </button>
                <button
                  type="button"
                  className="sp-button sp-button-sm sp-button-danger"
                  onClick={() => setConfirmAction({ type: "reject", booking: selected })}
                >
                  Reject Booking
                </button>
              </div>
            )}

            <label className="sp-field">
              Assign Certified Pilot
              <select
                value={selected.pilotId || ""}
                onChange={(e) => assignPilotToBooking(selected.id, e.target.value || null)}
              >
                <option value="">Unassigned (Dispatch Queue)</option>
                {verifiedPilots.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} — {p.city} ({p.availability})
                  </option>
                ))}
              </select>
            </label>

            <label className="sp-field">
              Booking Status
              <select
                value={selected.status}
                onChange={(e) => updateBookingStatus(selected.id, e.target.value as BookingStatus)}
              >
                {(
                  [
                    "Pending",
                    "Confirmed",
                    "Assigned",
                    "In Progress",
                    "Completed",
                    "Cancelled",
                  ] as BookingStatus[]
                ).map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </label>

            <div className="sp-card" style={{ padding: 14, gap: 10 }}>
              <strong style={{ fontSize: 13 }}>Reschedule Shoot Window</strong>
              <div className="sp-form-grid-2">
                <label className="sp-field">
                  New Date
                  <input
                    type="date"
                    value={rescheduleDate}
                    onChange={(e) => setRescheduleDate(e.target.value)}
                  />
                </label>
                <label className="sp-field">
                  Time Window
                  <input
                    value={rescheduleSlot}
                    onChange={(e) => setRescheduleSlot(e.target.value)}
                  />
                </label>
              </div>
              <button
                type="button"
                className="sp-button sp-button-sm sp-button-ghost"
                onClick={() => rescheduleBooking(selected.id, rescheduleDate, rescheduleSlot)}
              >
                Save Rescheduled Slot
              </button>
            </div>

            <label className="sp-field">
              Internal Dispatch Notes
              <textarea
                value={notesDraft}
                onChange={(e) => setNotesDraft(e.target.value)}
                rows={2}
              />
            </label>
            <button
              type="button"
              className="sp-button sp-button-dark"
              onClick={() => updateBookingNotes(selected.id, notesDraft)}
            >
              Save Dispatch Notes
            </button>

            {selected.status !== "Cancelled" && selected.status !== "Completed" && (
              <div className="sp-card" style={{ padding: 14, gap: 8 }}>
                <label className="sp-field">
                  Cancellation / Rejection Reason (Optional)
                  <input
                    placeholder="Reason for rejecting or cancelling..."
                    value={actionReason}
                    onChange={(e) => setActionReason(e.target.value)}
                  />
                </label>
                <button
                  type="button"
                  className="sp-button sp-button-sm sp-button-danger"
                  onClick={() => setConfirmAction({ type: "cancel", booking: selected })}
                >
                  Cancel Booking
                </button>
              </div>
            )}
          </>
        )}
      </Drawer>

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        eyebrow="New Dispatch"
        title="Create Shoot Booking"
      >
        <form className="sp-form" onSubmit={handleCreateSubmit}>
          <div className="sp-form-grid-2">
            <label className="sp-field">
              Customer
              <select value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.company})
                  </option>
                ))}
              </select>
            </label>
            <label className="sp-field">
              Service Package
              <select value={packageId} onChange={(e) => handlePackageChange(e.target.value)}>
                {packages
                  .filter((p) => p.active)
                  .map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title} ({p.priceLabel})
                    </option>
                  ))}
              </select>
            </label>
          </div>

          <div className="sp-form-grid-2">
            <label className="sp-field">
              City
              <input value={city} onChange={(e) => setCity(e.target.value)} required />
            </label>
            <label className="sp-field">
              Shoot Date
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
            </label>
          </div>

          <label className="sp-field">
            Venue / Site Address
            <input
              placeholder="e.g., Marine Drive Promenade or Palace Lawns"
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              required
            />
          </label>

          <div className="sp-form-grid-2">
            <label className="sp-field">
              Time Window
              <input value={timeSlot} onChange={(e) => setTimeSlot(e.target.value)} required />
            </label>
            <label className="sp-field">
              Package Amount (₹)
              <input
                type="number"
                min={1000}
                step={500}
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value) || 0)}
                required
              />
            </label>
          </div>

          <div className="sp-form-grid-2">
            <label className="sp-field">
              Airspace Clearance
              <select
                value={airspaceZone}
                onChange={(e) => setAirspaceZone(e.target.value as Booking["airspaceZone"])}
              >
                <option value="Green Zone">Green Zone</option>
                <option value="Yellow Zone (ATC Cleared)">Yellow Zone (ATC Cleared)</option>
                <option value="Event Temporary Permit">Event Temporary Permit</option>
              </select>
            </label>
            <label className="sp-field">
              Assign Pilot (Optional)
              <select value={pilotId} onChange={(e) => setPilotId(e.target.value)}>
                <option value="">Leave in Unassigned Queue</option>
                {verifiedPilots.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.city})
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="sp-field">
            Shot Brief
            <textarea
              placeholder="Camera movement, deliverable format, key angles…"
              value={shotBrief}
              onChange={(e) => setShotBrief(e.target.value)}
            />
          </label>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
            <button type="button" className="sp-button sp-button-ghost" onClick={() => setCreateOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="sp-button">
              Create Booking
              <Icon name="arrow" size={16} />
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(confirmAction)}
        onClose={() => setConfirmAction(null)}
        eyebrow="Confirm Dispatch Action"
        title={confirmAction?.type === "reject" ? "Reject Booking Request?" : "Cancel Scheduled Booking?"}
        width="sm"
      >
        {confirmAction && (
          <div style={{ display: "grid", gap: 14 }}>
            <p style={{ fontSize: 13.5 }}>
              Confirm {confirmAction.type === "reject" ? "rejection" : "cancellation"} for booking{" "}
              <strong>{confirmAction.booking.code}</strong> ({confirmAction.booking.customerName} —{" "}
              {confirmAction.booking.venue}).
            </p>
            {actionReason.trim() && (
              <p style={{ fontSize: 12.5, opacity: 0.78 }}>
                Logged reason: <em>{actionReason.trim()}</em>
              </p>
            )}
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
              <button
                type="button"
                className="sp-button sp-button-ghost sp-button-sm"
                onClick={() => setConfirmAction(null)}
              >
                Keep Booking
              </button>
              <button
                type="button"
                className="sp-button sp-button-danger sp-button-sm"
                onClick={() => {
                  if (confirmAction.type === "reject") {
                    rejectBooking(confirmAction.booking.id, actionReason);
                  } else {
                    cancelBooking(confirmAction.booking.id, actionReason);
                  }
                  setConfirmAction(null);
                }}
              >
                Confirm {confirmAction.type === "reject" ? "Reject" : "Cancel"}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
