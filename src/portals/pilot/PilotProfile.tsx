import { useState, type FormEvent } from "react";
import { Icon } from "../../components/ui/Icons";
import { StatusBadge } from "../../components/ui/SharedUI";
import { useSkyPulse } from "../../context/SkyPulseContext";
import type { Pilot } from "../../types/skypulse";
import { formatDateShort, formatINR, getInitials } from "../../utils/format";

export function PilotProfile({ pilot }: { pilot: Pilot }) {
  const { updatePilot } = useSkyPulse();
  const [name, setName] = useState(pilot.name);
  const [phone, setPhone] = useState(pilot.phone);
  const [city, setCity] = useState(pilot.city);
  const [bio, setBio] = useState(pilot.bio);
  const [upiId, setUpiId] = useState(pilot.upiId);
  const [newGear, setNewGear] = useState("");

  function handleProfileSave(e: FormEvent) {
    e.preventDefault();
    updatePilot(pilot.id, {
      name: name.trim(),
      phone: phone.trim(),
      city: city.trim(),
      bio: bio.trim(),
      upiId: upiId.trim(),
    });
  }

  function handleAddGear(e: FormEvent) {
    e.preventDefault();
    if (!newGear.trim()) return;
    updatePilot(pilot.id, { fleet: [...pilot.fleet, newGear.trim()] });
    setNewGear("");
  }

  function handleRemoveGear(gear: string) {
    updatePilot(pilot.id, { fleet: pilot.fleet.filter((g) => g !== gear) });
  }

  return (
    <>
      <section className="sp-card sp-card-powder">
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <span className="sp-avatar-circle" style={{ width: 56, height: 56, fontSize: 18 }}>
              {getInitials(pilot.name)}
            </span>
            <div>
              <h2 style={{ fontSize: 24 }}>{pilot.name}</h2>
              <p style={{ fontSize: 13, opacity: 0.78 }}>
                {pilot.city} · {pilot.rpcNumber} · {pilot.flightHours} flight hrs
              </p>
            </div>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <StatusBadge status={pilot.verification} />
            <StatusBadge status={pilot.availability} />
            <span className="sp-pill">★ {pilot.rating.toFixed(1)} Rating</span>
          </div>
        </div>
      </section>

      <div className="sp-grid-2">
        <section className="sp-card">
          <div className="sp-card-head">
            <h3>Partner Profile & Payouts</h3>
          </div>
          <form className="sp-form" onSubmit={handleProfileSave}>
            <div className="sp-form-grid-2">
              <label className="sp-field">
                Full Name
                <input value={name} onChange={(e) => setName(e.target.value)} required />
              </label>
              <label className="sp-field">
                Phone
                <input value={phone} onChange={(e) => setPhone(e.target.value)} required />
              </label>
            </div>
            <div className="sp-form-grid-2">
              <label className="sp-field">
                Base City
                <input value={city} onChange={(e) => setCity(e.target.value)} required />
              </label>
              <label className="sp-field">
                Payout UPI ID
                <input value={upiId} onChange={(e) => setUpiId(e.target.value)} required />
              </label>
            </div>
            <label className="sp-field">
              Pilot Bio & Specialties
              <textarea value={bio} onChange={(e) => setBio(e.target.value)} rows={3} />
            </label>
            <div className="sp-detail-kv">
              <div>
                <span>DGCA RPC Expiry</span>
                <strong>{formatDateShort(pilot.rpcExpiry)}</strong>
              </div>
              <div>
                <span>Primary Drone UIN</span>
                <strong>{pilot.uinPrimary}</strong>
              </div>
              <div>
                <span>Bank Settlement</span>
                <strong>{pilot.bankAccountMasked}</strong>
              </div>
              <div>
                <span>Standard Day Rate</span>
                <strong>{formatINR(pilot.dayRate)}</strong>
              </div>
            </div>
            <div>
              <button type="submit" className="sp-button">
                Save Partner Profile
              </button>
            </div>
          </form>
        </section>

        <section className="sp-card">
          <div className="sp-card-head">
            <h3>Drone Fleet & Payloads</h3>
          </div>

          <div className="sp-list">
            {pilot.fleet.map((item) => (
              <div key={item} className="sp-list-row">
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <Icon name="drone" size={16} />
                  <strong>{item}</strong>
                </div>
                <button
                  type="button"
                  className="sp-icon-btn"
                  aria-label={`Remove ${item}`}
                  onClick={() => handleRemoveGear(item)}
                >
                  <Icon name="trash" size={14} />
                </button>
              </div>
            ))}
          </div>

          <form onSubmit={handleAddGear} style={{ display: "flex", gap: 8 }}>
            <input
              style={{
                flex: 1,
                minHeight: 40,
                padding: "8px 14px",
                borderRadius: 999,
                border: "1px solid rgba(20, 34, 61, 0.18)",
                background: "#fff",
              }}
              placeholder="Add drone or payload (e.g., DJI Air 3S)..."
              value={newGear}
              onChange={(e) => setNewGear(e.target.value)}
            />
            <button type="submit" className="sp-button sp-button-sm sp-button-dark">
              <Icon name="plus" size={14} />
              Add Gear
            </button>
          </form>

          <div className="sp-list" style={{ marginTop: 8 }}>
            <strong style={{ fontSize: 13 }}>Recent Client Reviews ({pilot.reviews.length})</strong>
            {pilot.reviews.length === 0 ? (
              <div className="sp-list-row" style={{ fontSize: 12.5, opacity: 0.7 }}>
                Reviews from completed shoots will appear here.
              </div>
            ) : (
              pilot.reviews.map((rev) => (
                <div key={rev.id} className="sp-list-row" style={{ flexDirection: "column", alignItems: "flex-start" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", width: "100%" }}>
                    <strong>
                      {rev.clientName} · {rev.projectTitle}
                    </strong>
                    <span className="sp-badge sp-badge-lime">★ {rev.rating.toFixed(1)}</span>
                  </div>
                  <span style={{ fontSize: 12.5, opacity: 0.8 }}>{rev.comment}</span>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </>
  );
}
