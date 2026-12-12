import { useState, type FormEvent } from "react";
import { Icon } from "../../components/ui/Icons";
import { Drawer, EmptyState, Modal, StatusBadge } from "../../components/ui/SharedUI";
import { useSkyPulse } from "../../context/SkyPulseContext";
import type { Pilot, PilotAvailability, PilotVerification } from "../../types/skypulse";
import { formatDateShort, formatINR, getInitials } from "../../utils/format";

export function PilotManagement() {
  const {
    pilots,
    bookings,
    addPilot,
    updatePilot,
    deletePilot,
    setPilotVerification,
    setPilotAvailability,
  } = useSkyPulse();
  const [search, setSearch] = useState("");
  const [verificationFilter, setVerificationFilter] = useState<"All" | PilotVerification>("All");
  const [availabilityFilter, setAvailabilityFilter] = useState<"All" | PilotAvailability>("All");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Pilot | null>(null);
  const [addOpen, setAddOpen] = useState(false);

  // Edit Pilot state
  const [editCity, setEditCity] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editDayRate, setEditDayRate] = useState(12000);
  const [editRadius, setEditRadius] = useState(100);

  // Add Pilot form
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("Pune");
  const [rpcNumber, setRpcNumber] = useState("DGCA-RPC-MH-2026-");
  const [uinPrimary, setUinPrimary] = useState("UA-IN-");
  const [dayRate, setDayRate] = useState(12000);
  const [fleetText, setFleetText] = useState("DJI Mavic 3 Pro Cine");
  const [bio, setBio] = useState("");

  const filtered = pilots.filter((p) => {
    const matchesVer = verificationFilter === "All" || p.verification === verificationFilter;
    const matchesAvail = availabilityFilter === "All" || p.availability === availabilityFilter;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.city.toLowerCase().includes(q) ||
      p.rpcNumber.toLowerCase().includes(q) ||
      p.fleet.some((f) => f.toLowerCase().includes(q));
    return matchesVer && matchesAvail && matchesSearch;
  });

  const selected = pilots.find((p) => p.id === selectedId) || null;
  const pilotMissions = selected ? bookings.filter((b) => b.pilotId === selected.id) : [];
  const activeJobs = pilotMissions.filter((m) => m.status !== "Completed" && m.status !== "Cancelled");
  const completedJobs = pilotMissions.filter((m) => m.status === "Completed");

  function openPilot(p: Pilot) {
    setSelectedId(p.id);
    setEditCity(p.city);
    setEditPhone(p.phone);
    setEditDayRate(p.dayRate);
    setEditRadius(p.serviceRadiusKm);
  }

  function handleSavePilotEdit(e: FormEvent) {
    e.preventDefault();
    if (!selected) return;
    updatePilot(selected.id, {
      city: editCity.trim(),
      phone: editPhone.trim(),
      dayRate: editDayRate,
      serviceRadiusKm: editRadius,
    });
  }

  function handleAddSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    addPilot({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim() || "+91 98000 12345",
      city: city.trim(),
      serviceRadiusKm: 100,
      rpcNumber: rpcNumber.trim(),
      rpcExpiry: "2030-12-31",
      uinPrimary: uinPrimary.trim(),
      availability: "Online",
      verification: "Pending Review",
      dayRate,
      bio: bio.trim() || "Certified commercial drone operator.",
      fleet: fleetText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      specialties: ["Standard Drone Shoot"],
      upiId: `${name.toLowerCase().replace(/\s+/g, ".")}@okicici`,
      bankAccountMasked: "HDFC •••• 0042",
      workingHours: "06:00 AM – 07:30 PM",
    });
    setAddOpen(false);
    setName("");
    setEmail("");
    setPhone("");
    setBio("");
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
                placeholder="Search pilot, city, DGCA RPC ID or drone…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <select
              className="sp-select"
              value={verificationFilter}
              onChange={(e) => setVerificationFilter(e.target.value as "All" | PilotVerification)}
              aria-label="Filter by verification"
            >
              <option value="All">All Verification</option>
              <option value="Verified">Verified</option>
              <option value="Pending Review">Pending Review</option>
              <option value="Suspended">Suspended</option>
            </select>
            <select
              className="sp-select"
              value={availabilityFilter}
              onChange={(e) => setAvailabilityFilter(e.target.value as "All" | PilotAvailability)}
              aria-label="Filter by availability"
            >
              <option value="All">All Availability</option>
              <option value="Online">Online</option>
              <option value="On Mission">On Mission</option>
              <option value="Offline">Offline</option>
            </select>
          </div>
          <button type="button" className="sp-button" onClick={() => setAddOpen(true)}>
            <Icon name="plus" size={16} />
            Onboard Pilot
          </button>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon="pilot"
            title="No pilots match those filters"
            description="Adjust verification or availability filters to view partner pilots."
          />
        ) : (
          <div className="sp-grid-3">
            {filtered.map((p) => (
              <article
                key={p.id}
                className="sp-card"
                style={{ background: "#ffffff", padding: 18, gap: 12 }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span className="sp-avatar-circle" style={{ width: 38, height: 38 }}>
                      {getInitials(p.name)}
                    </span>
                    <div className="sp-cell-stack">
                      <strong>{p.name}</strong>
                      <span>
                        {p.city} · {p.serviceRadiusKm} km radius
                      </span>
                    </div>
                  </div>
                  <StatusBadge status={p.availability} />
                </div>

                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  <StatusBadge status={p.verification} />
                  <span className="sp-badge sp-badge-neutral">★ {p.rating.toFixed(1)}</span>
                  <span className="sp-badge sp-badge-neutral">{p.flightHours} hrs</span>
                </div>

                <div style={{ fontSize: 12, opacity: 0.78 }}>
                  <div>
                    <strong>RPC:</strong> {p.rpcNumber}
                  </div>
                  <div>
                    <strong>Primary Fleet:</strong> {p.fleet[0] || "—"}
                  </div>
                </div>

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "auto", gap: 8 }}>
                  <span style={{ fontSize: 12.5 }}>
                    Day Rate: <strong>{formatINR(p.dayRate)}</strong>
                  </span>
                  <button
                    type="button"
                    className="sp-button sp-button-sm sp-button-dark"
                    onClick={() => openPilot(p)}
                  >
                    Manage Pilot
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <Drawer
        open={Boolean(selected)}
        onClose={() => setSelectedId(null)}
        eyebrow={selected?.rpcNumber}
        title={selected?.name || "Pilot Details"}
      >
        {selected && (
          <>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <StatusBadge status={selected.verification} />
                <StatusBadge status={selected.availability} />
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button
                  type="button"
                  className={`sp-button sp-button-sm ${
                    selected.verification === "Suspended" ? "" : "sp-button-ghost"
                  }`}
                  onClick={() =>
                    setPilotVerification(
                      selected.id,
                      selected.verification === "Suspended" ? "Verified" : "Suspended"
                    )
                  }
                >
                  {selected.verification === "Suspended" ? "Activate Pilot" : "Deactivate Pilot"}
                </button>
                <button
                  type="button"
                  className="sp-button sp-button-sm sp-button-danger"
                  onClick={() => setConfirmDelete(selected)}
                >
                  <Icon name="trash" size={14} />
                </button>
              </div>
            </div>

            <p style={{ fontSize: 13.5, opacity: 0.85 }}>{selected.bio}</p>

            <div className="sp-detail-kv">
              <div>
                <span>Completed Jobs</span>
                <strong>
                  {selected.completedJobs} shoots · ★ {selected.rating.toFixed(1)}
                </strong>
              </div>
              <div>
                <span>DGCA RPC Expiry</span>
                <strong>{formatDateShort(selected.rpcExpiry)}</strong>
              </div>
              <div>
                <span>Primary UIN</span>
                <strong>{selected.uinPrimary}</strong>
              </div>
              <div>
                <span>Monthly Payouts</span>
                <strong>{formatINR(selected.monthlyEarnings)}</strong>
              </div>
            </div>

            <div className="sp-card" style={{ padding: 15, gap: 8 }}>
              <strong style={{ fontSize: 13 }}>Registered Fleet & Payloads</strong>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {selected.fleet.map((drone) => (
                  <span key={drone} className="sp-badge sp-badge-powder">
                    {drone}
                  </span>
                ))}
              </div>
            </div>

            <div className="sp-form-grid-2">
              <label className="sp-field">
                Verification State
                <select
                  value={selected.verification}
                  onChange={(e) =>
                    setPilotVerification(selected.id, e.target.value as PilotVerification)
                  }
                >
                  <option value="Verified">Verified</option>
                  <option value="Pending Review">Pending Review</option>
                  <option value="Suspended">Suspended</option>
                </select>
              </label>

              <label className="sp-field">
                Live Availability
                <select
                  value={selected.availability}
                  onChange={(e) =>
                    setPilotAvailability(selected.id, e.target.value as PilotAvailability)
                  }
                >
                  <option value="Online">Online</option>
                  <option value="On Mission">On Mission</option>
                  <option value="Offline">Offline</option>
                </select>
              </label>
            </div>

            <form className="sp-card" style={{ padding: 15, gap: 10 }} onSubmit={handleSavePilotEdit}>
              <strong style={{ fontSize: 13 }}>Edit Pilot Details</strong>
              <div className="sp-form-grid-2">
                <label className="sp-field">
                  City
                  <input value={editCity} onChange={(e) => setEditCity(e.target.value)} required />
                </label>
                <label className="sp-field">
                  Phone
                  <input value={editPhone} onChange={(e) => setEditPhone(e.target.value)} required />
                </label>
                <label className="sp-field">
                  Day Rate (₹)
                  <input
                    type="number"
                    min={3000}
                    step={500}
                    value={editDayRate}
                    onChange={(e) => setEditDayRate(Number(e.target.value) || 0)}
                  />
                </label>
                <label className="sp-field">
                  Radius (km)
                  <input
                    type="number"
                    min={20}
                    max={500}
                    value={editRadius}
                    onChange={(e) => setEditRadius(Number(e.target.value) || 50)}
                  />
                </label>
              </div>
              <button type="submit" className="sp-button sp-button-sm sp-button-dark">
                Save Pilot Edits
              </button>
            </form>

            <div className="sp-list">
              <strong style={{ fontSize: 13 }}>
                Blocked Dates ({selected.blockedDates.length})
              </strong>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {selected.blockedDates.length === 0 ? (
                  <span style={{ fontSize: 12.5, opacity: 0.7 }}>No blackout dates marked.</span>
                ) : (
                  selected.blockedDates.map((d) => (
                    <span key={d} className="sp-badge sp-badge-eggshell">
                      {formatDateShort(d)}
                    </span>
                  ))
                )}
              </div>
            </div>

            <div className="sp-list">
              <strong style={{ fontSize: 13 }}>Active Assigned Jobs ({activeJobs.length})</strong>
              {activeJobs.length === 0 ? (
                <div className="sp-list-row" style={{ fontSize: 12.5, opacity: 0.7 }}>
                  No active upcoming assignments.
                </div>
              ) : (
                activeJobs.map((m) => (
                  <div key={m.id} className="sp-list-row">
                    <div className="sp-cell-stack">
                      <strong>
                        {m.code} · {m.packageTitle}
                      </strong>
                      <span>
                        {m.city} · {formatDateShort(m.date)}
                      </span>
                    </div>
                    <StatusBadge status={m.missionStep} />
                  </div>
                ))
              )}
            </div>

            <div className="sp-list">
              <strong style={{ fontSize: 13 }}>Completed Jobs ({completedJobs.length})</strong>
              {completedJobs.length === 0 ? (
                <div className="sp-list-row" style={{ fontSize: 12.5, opacity: 0.7 }}>
                  No completed jobs in current window.
                </div>
              ) : (
                completedJobs.map((m) => (
                  <div key={m.id} className="sp-list-row">
                    <div className="sp-cell-stack">
                      <strong>
                        {m.code} · {m.packageTitle}
                      </strong>
                      <span>
                        {m.city} · {formatDateShort(m.date)}
                      </span>
                    </div>
                    <StatusBadge status="Completed" />
                  </div>
                ))
              )}
            </div>
          </>
        )}
      </Drawer>

      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        eyebrow="Partner Roster"
        title="Onboard Drone Pilot"
      >
        <form className="sp-form" onSubmit={handleAddSubmit}>
          <div className="sp-form-grid-2">
            <label className="sp-field">
              Pilot Full Name
              <input value={name} onChange={(e) => setName(e.target.value)} required />
            </label>
            <label className="sp-field">
              Email
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </label>
          </div>
          <div className="sp-form-grid-2">
            <label className="sp-field">
              Phone
              <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 98..." />
            </label>
            <label className="sp-field">
              Base City
              <input value={city} onChange={(e) => setCity(e.target.value)} required />
            </label>
          </div>
          <div className="sp-form-grid-2">
            <label className="sp-field">
              DGCA RPC License No.
              <input value={rpcNumber} onChange={(e) => setRpcNumber(e.target.value)} required />
            </label>
            <label className="sp-field">
              Primary Drone UIN
              <input value={uinPrimary} onChange={(e) => setUinPrimary(e.target.value)} required />
            </label>
          </div>
          <div className="sp-form-grid-2">
            <label className="sp-field">
              Day Rate (₹)
              <input
                type="number"
                min={5000}
                step={500}
                value={dayRate}
                onChange={(e) => setDayRate(Number(e.target.value) || 0)}
              />
            </label>
            <label className="sp-field">
              Fleet (comma-separated)
              <input value={fleetText} onChange={(e) => setFleetText(e.target.value)} required />
            </label>
          </div>
          <label className="sp-field">
            Experience Bio
            <textarea value={bio} onChange={(e) => setBio(e.target.value)} />
          </label>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
            <button type="button" className="sp-button sp-button-ghost" onClick={() => setAddOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="sp-button">
              Add Pilot
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(confirmDelete)}
        onClose={() => setConfirmDelete(null)}
        eyebrow="Partner Roster"
        title="Remove Demo Pilot?"
        width="sm"
      >
        {confirmDelete && (
          <div style={{ display: "grid", gap: 14 }}>
            <p style={{ fontSize: 13.5 }}>
              Remove <strong>{confirmDelete.name}</strong> ({confirmDelete.rpcNumber}) from the pilot roster?
            </p>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
              <button
                type="button"
                className="sp-button sp-button-ghost sp-button-sm"
                onClick={() => setConfirmDelete(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="sp-button sp-button-danger sp-button-sm"
                onClick={() => {
                  deletePilot(confirmDelete.id);
                  if (selectedId === confirmDelete.id) setSelectedId(null);
                  setConfirmDelete(null);
                }}
              >
                Remove Pilot
              </button>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
