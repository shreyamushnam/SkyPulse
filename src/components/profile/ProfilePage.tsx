import React, { useEffect, useState } from "react";
import { useCustomer } from "../../context/CustomerContext";
import { flightSlots } from "../../data/sampleData";
import type {
  CustomerProfile,
  DeliverableFormat,
  FlightSlot,
  SavedLocation,
} from "../../types/customer";
import { Pill } from "../common/Brand";
import { Icon } from "../common/Icon";

const deliverableFormats: DeliverableFormat[] = [
  "4K MP4 + Color Graded Stills",
  "Apple ProRes 422 + RAW DNG",
  "Social Vertical Reels + 4K Master",
];

export function ProfilePage() {
  const {
    profile,
    updateProfile,
    addSavedLocation,
    updateSavedLocation,
    removeSavedLocation,
    bookings,
    navigate,
    startBookingWithSelection,
    resetDemoData,
  } = useCustomer();

  const [formState, setFormState] = useState<CustomerProfile>(profile);
  const [savedNotice, setSavedNotice] = useState<string>("");
  const [formError, setFormError] = useState<string>("");
  const [showLocationForm, setShowLocationForm] = useState(false);
  const [editingLocationId, setEditingLocationId] = useState<string | null>(null);

  const [newLoc, setNewLoc] = useState<{
    label: string;
    city: string;
    address: string;
    environment: "Outdoor" | "Indoor / Courtyard" | "Coastal / Waterfront";
    airspaceNotes: string;
  }>({
    label: "",
    city: "",
    address: "",
    environment: "Outdoor",
    airspaceNotes: "",
  });

  useEffect(() => {
    setFormState(profile);
  }, [profile]);

  function notify(message: string) {
    setSavedNotice(message);
    setTimeout(() => setSavedNotice(""), 3000);
  }

  function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    if (!formState.fullName.trim()) {
      setFormError("Full name cannot be empty.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formState.email.trim())) {
      setFormError("Please enter a valid email address.");
      return;
    }
    if (formState.phone.trim().length < 7) {
      setFormError("Please enter a valid phone number.");
      return;
    }
    setFormError("");
    updateProfile({
      ...formState,
      savedLocations: profile.savedLocations,
    });
    notify("Profile & preferences saved.");
  }

  function resetLocationForm() {
    setNewLoc({
      label: "",
      city: "",
      address: "",
      environment: "Outdoor",
      airspaceNotes: "",
    });
    setEditingLocationId(null);
    setShowLocationForm(false);
  }

  function startEditLocation(loc: SavedLocation) {
    setNewLoc({
      label: loc.label,
      city: loc.city,
      address: loc.address,
      environment: loc.environment,
      airspaceNotes: loc.airspaceNotes,
    });
    setEditingLocationId(loc.id);
    setShowLocationForm(true);
  }

  function handleSaveLocation(e: React.FormEvent) {
    e.preventDefault();
    if (!newLoc.label.trim() || !newLoc.city.trim() || !newLoc.address.trim()) {
      return;
    }
    const payload = {
      label: newLoc.label.trim(),
      city: newLoc.city.trim(),
      address: newLoc.address.trim(),
      environment: newLoc.environment,
      airspaceNotes: newLoc.airspaceNotes.trim() || "Standard pre-flight site check.",
    };
    if (editingLocationId) {
      updateSavedLocation({ id: editingLocationId, ...payload });
      notify("Saved venue updated.");
    } else {
      addSavedLocation(payload);
      notify("Saved venue added.");
    }
    resetLocationForm();
  }

  const upcomingCount = bookings.filter(
    (b) => b.status === "Confirmed" || b.status === "Quote Requested"
  ).length;
  const completedCount = bookings.filter((b) => b.status === "Completed").length;

  return (
    <main className="sp-subpage sp-content">
      <div className="sp-subpage-hero">
        <div className="sp-subpage-hero-copy">
          <Pill>CUSTOMER PROFILE</Pill>
          <h1>
            Welcome back, <em>{profile.fullName.split(" ")[0]}.</em>
          </h1>
          <p>
            Manage your contact information, saved shoot venues, and aerial deliverable
            preferences so future bookings pre-fill in seconds.
          </p>
        </div>

        <div className="sp-subpage-actions">
          {savedNotice && (
            <span className="sp-toast" role="status">
              <Icon name="check" size={16} />
              {savedNotice}
            </span>
          )}
          <button
            type="button"
            className="sp-btn-secondary"
            onClick={() => navigate({ page: "bookings" })}
          >
            View Booking History
          </button>
          <button
            type="button"
            className="sp-button"
            onClick={() => startBookingWithSelection()}
          >
            New Shoot Booking
            <Icon name="arrow" size={17} />
          </button>
        </div>
      </div>

      <div className="sp-stat-row" style={{ marginBottom: 24 }}>
        <div className="sp-stat-box">
          <span>Total Bookings</span>
          <strong>{bookings.length}</strong>
        </div>
        <div className="sp-stat-box">
          <span>Upcoming / Active</span>
          <strong>{upcomingCount}</strong>
        </div>
        <div className="sp-stat-box">
          <span>Completed Shoots</span>
          <strong>{completedCount}</strong>
        </div>
      </div>

      <div className="sp-profile-grid">
        <form className="sp-card-surface" onSubmit={handleSaveProfile}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 12,
              marginBottom: 18,
            }}
          >
            <div>
              <Pill>ACCOUNT DETAILS</Pill>
              <h2 style={{ fontSize: 26, marginTop: 10 }}>
                Personal &amp; Flight Preferences
              </h2>
            </div>
          </div>

          {formError && (
            <div className="sp-error-banner" role="alert" style={{ marginBottom: 16 }}>
              {formError}
            </div>
          )}

          <div className="sp-field-grid">
            <label className="sp-field">
              Full Name *
              <input
                value={formState.fullName}
                onChange={(e) =>
                  setFormState((prev) => ({ ...prev, fullName: e.target.value }))
                }
              />
            </label>

            <label className="sp-field">
              Email Address *
              <input
                type="email"
                value={formState.email}
                onChange={(e) =>
                  setFormState((prev) => ({ ...prev, email: e.target.value }))
                }
              />
            </label>

            <label className="sp-field">
              Phone / WhatsApp *
              <input
                value={formState.phone}
                onChange={(e) =>
                  setFormState((prev) => ({ ...prev, phone: e.target.value }))
                }
              />
            </label>

            <label className="sp-field">
              Organization / Brand
              <input
                value={formState.organization}
                onChange={(e) =>
                  setFormState((prev) => ({ ...prev, organization: e.target.value }))
                }
              />
            </label>

            <label className="sp-field">
              Home City
              <input
                value={formState.city}
                onChange={(e) =>
                  setFormState((prev) => ({ ...prev, city: e.target.value }))
                }
              />
            </label>

            <label className="sp-field">
              Preferred Flight Window
              <select
                value={formState.preferredSlot}
                onChange={(e) =>
                  setFormState((prev) => ({
                    ...prev,
                    preferredSlot: e.target.value as FlightSlot,
                  }))
                }
              >
                {flightSlots.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </label>

            <label className="sp-field is-full">
              Preferred Deliverable Format
              <select
                value={formState.deliverableFormat}
                onChange={(e) =>
                  setFormState((prev) => ({
                    ...prev,
                    deliverableFormat: e.target.value as DeliverableFormat,
                  }))
                }
              >
                {deliverableFormats.map((fmt) => (
                  <option key={fmt} value={fmt}>
                    {fmt}
                  </option>
                ))}
              </select>
            </label>

            <label className="sp-field is-full">
              About Your Shoots / Notes
              <textarea
                value={formState.bio}
                onChange={(e) =>
                  setFormState((prev) => ({ ...prev, bio: e.target.value }))
                }
              />
            </label>

            <label
              className="sp-field is-full"
              style={{ flexDirection: "row", alignItems: "center", gap: 10 }}
            >
              <input
                type="checkbox"
                style={{ width: 18, minHeight: 18 }}
                checked={formState.gstInvoiceRequired}
                onChange={(e) =>
                  setFormState((prev) => ({
                    ...prev,
                    gstInvoiceRequired: e.target.checked,
                  }))
                }
              />
              <span>Require GST Corporate Invoice for bookings</span>
            </label>

            {formState.gstInvoiceRequired && (
              <label className="sp-field is-full">
                GSTIN
                <input
                  value={formState.gstNumber}
                  onChange={(e) =>
                    setFormState((prev) => ({ ...prev, gstNumber: e.target.value }))
                  }
                  placeholder="15-character GSTIN"
                />
              </label>
            )}

            <label
              className="sp-field"
              style={{ flexDirection: "row", alignItems: "center", gap: 10 }}
            >
              <input
                type="checkbox"
                style={{ width: 18, minHeight: 18 }}
                checked={formState.emailUpdates}
                onChange={(e) =>
                  setFormState((prev) => ({ ...prev, emailUpdates: e.target.checked }))
                }
              />
              <span>Email flight updates</span>
            </label>

            <label
              className="sp-field"
              style={{ flexDirection: "row", alignItems: "center", gap: 10 }}
            >
              <input
                type="checkbox"
                style={{ width: 18, minHeight: 18 }}
                checked={formState.whatsappUpdates}
                onChange={(e) =>
                  setFormState((prev) => ({
                    ...prev,
                    whatsappUpdates: e.target.checked,
                  }))
                }
              />
              <span>WhatsApp pilot coordination</span>
            </label>
          </div>

          <div className="sp-wizard-footer">
            <button
              type="button"
              className="sp-btn-secondary"
              onClick={() => {
                resetDemoData();
                notify("Sample profile & bookings restored.");
              }}
            >
              <Icon name="refresh" size={15} />
              Reset Sample Data
            </button>
            <button type="submit" className="sp-button">
              Save Profile
              <Icon name="check" size={17} />
            </button>
          </div>
        </form>

        <aside className="sp-card-surface" style={{ display: "grid", gap: 16 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 12,
            }}
          >
            <div>
              <Pill>SAVED VENUES</Pill>
              <h2 style={{ fontSize: 24, marginTop: 10 }}>Shoot Locations</h2>
            </div>
            <button
              type="button"
              className="sp-btn-secondary"
              onClick={() => {
                if (showLocationForm) {
                  resetLocationForm();
                } else {
                  setEditingLocationId(null);
                  setShowLocationForm(true);
                }
              }}
            >
              <Icon name={showLocationForm ? "close" : "plus"} size={15} />
              {showLocationForm ? "Cancel" : "Add Venue"}
            </button>
          </div>

          {showLocationForm && (
            <form
              onSubmit={handleSaveLocation}
              className="sp-service-box"
              style={{ display: "grid", gap: 10 }}
            >
              <h3>{editingLocationId ? "Edit Saved Venue" : "Add New Venue"}</h3>
              <label className="sp-field">
                Venue Label *
                <input
                  required
                  value={newLoc.label}
                  onChange={(e) => setNewLoc((p) => ({ ...p, label: e.target.value }))}
                  placeholder="e.g., Sunset Pavilion Lawn"
                />
              </label>
              <label className="sp-field">
                City *
                <input
                  required
                  value={newLoc.city}
                  onChange={(e) => setNewLoc((p) => ({ ...p, city: e.target.value }))}
                  placeholder="City"
                />
              </label>
              <label className="sp-field">
                Address *
                <input
                  required
                  value={newLoc.address}
                  onChange={(e) => setNewLoc((p) => ({ ...p, address: e.target.value }))}
                  placeholder="Street / Landmark"
                />
              </label>
              <label className="sp-field">
                Environment
                <select
                  value={newLoc.environment}
                  onChange={(e) =>
                    setNewLoc((p) => ({
                      ...p,
                      environment: e.target.value as
                        | "Outdoor"
                        | "Indoor / Courtyard"
                        | "Coastal / Waterfront",
                    }))
                  }
                >
                  <option value="Outdoor">Outdoor</option>
                  <option value="Coastal / Waterfront">Coastal / Waterfront</option>
                  <option value="Indoor / Courtyard">Indoor / Courtyard</option>
                </select>
              </label>
              <label className="sp-field">
                Airspace / Site Note
                <input
                  value={newLoc.airspaceNotes}
                  onChange={(e) =>
                    setNewLoc((p) => ({ ...p, airspaceNotes: e.target.value }))
                  }
                  placeholder="Optional clearance or wind notes"
                />
              </label>
              <button type="submit" className="sp-button" style={{ width: "100%" }}>
                {editingLocationId ? "Update Venue" : "Save Venue"}
                <Icon name="check" size={16} />
              </button>
            </form>
          )}

          <div className="sp-location-list">
            {profile.savedLocations.length === 0 ? (
              <p style={{ fontSize: 13, opacity: 0.75 }}>
                No saved locations yet. Add a venue for 1-click booking selection.
              </p>
            ) : (
              profile.savedLocations.map((loc) => (
                <div key={loc.id} className="sp-location-item">
                  <div style={{ display: "grid", gap: 4 }}>
                    <strong style={{ fontSize: 14 }}>{loc.label}</strong>
                    <span style={{ fontSize: 12, color: "var(--sp-cerulean)" }}>
                      {loc.city} · {loc.environment}
                    </span>
                    <span style={{ fontSize: 12, opacity: 0.85 }}>{loc.address}</span>
                    {loc.airspaceNotes && (
                      <span style={{ fontSize: 11.5, opacity: 0.7 }}>
                        {loc.airspaceNotes}
                      </span>
                    )}
                    <div style={{ marginTop: 6, display: "flex", gap: 14, flexWrap: "wrap" }}>
                      <button
                        type="button"
                        className="sp-text-link"
                        onClick={() => startBookingWithSelection({ location: loc })}
                      >
                        Book at this venue
                        <Icon name="arrow" size={14} />
                      </button>
                      <button
                        type="button"
                        className="sp-text-link"
                        onClick={() => startEditLocation(loc)}
                      >
                        Edit venue
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    aria-label={`Remove ${loc.label}`}
                    onClick={() => {
                      if (editingLocationId === loc.id) resetLocationForm();
                      removeSavedLocation(loc.id);
                      notify("Venue removed.");
                    }}
                    style={{
                      padding: 6,
                      borderRadius: 8,
                      color: "#9e221b",
                    }}
                  >
                    <Icon name="trash" size={17} />
                  </button>
                </div>
              ))
            )}
          </div>
        </aside>
      </div>
    </main>
  );
}
