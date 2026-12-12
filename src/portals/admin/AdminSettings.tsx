import { useState, type FormEvent } from "react";
import { Icon } from "../../components/ui/Icons";
import { StatusBadge } from "../../components/ui/SharedUI";
import { useSkyPulse } from "../../context/SkyPulseContext";
import type { AdminProfile } from "../../types/skypulse";

export function AdminSettings({ onLogout }: { onLogout?: () => void }) {
  const {
    adminProfile,
    demoAdminPassword,
    updateAdminProfile,
    rotateAdminPassword,
    resetDemoData,
    notify,
  } = useSkyPulse();
  const [tab, setTab] = useState<"profile" | "company" | "dashboard" | "notifications" | "security">(
    "profile"
  );
  const [form, setForm] = useState(adminProfile);
  const [newPass, setNewPass] = useState("");
  const [confirmPass, setConfirmPass] = useState("");

  function handleSave(e: FormEvent) {
    e.preventDefault();
    updateAdminProfile(form);
  }

  function handlePasswordUpdate(e: FormEvent) {
    e.preventDefault();
    if (newPass.trim().length < 6) {
      notify("Password too short", "Use at least 6 characters.", "warning");
      return;
    }
    if (newPass !== confirmPass) {
      notify("Passwords do not match", "Re-enter the matching password.", "warning");
      return;
    }
    rotateAdminPassword(newPass);
    setNewPass("");
    setConfirmPass("");
  }

  return (
    <section className="sp-card">
      <div className="sp-card-head">
        <div className="sp-tabs">
          {(
            [
              ["profile", "Admin Profile"],
              ["company", "Company & GST"],
              ["dashboard", "Dashboard Settings"],
              ["notifications", "Notifications"],
              ["security", "Security & Demo"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={`sp-tab ${tab === key ? "active" : ""}`}
              onClick={() => setTab(key)}
            >
              {label}
            </button>
          ))}
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button type="button" className="sp-button sp-button-sm sp-button-ghost" onClick={resetDemoData}>
            <Icon name="refresh" size={14} />
            Reset Demo Data
          </button>
          {onLogout && (
            <button type="button" className="sp-button sp-button-sm sp-button-danger" onClick={onLogout}>
              <Icon name="logout" size={14} />
              Logout
            </button>
          )}
        </div>
      </div>

      {tab === "profile" && (
        <form className="sp-form" onSubmit={handleSave} style={{ maxWidth: 640 }}>
          <div className="sp-form-grid-2">
            <label className="sp-field">
              Operator Name
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </label>
            <label className="sp-field">
              Role Title
              <input
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                required
              />
            </label>
          </div>
          <div className="sp-form-grid-2">
            <label className="sp-field">
              Operator Email
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </label>
            <label className="sp-field">
              Direct Phone
              <input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                required
              />
            </label>
          </div>
          <div>
            <button type="submit" className="sp-button">
              Save Admin Profile
            </button>
          </div>
        </form>
      )}

      {tab === "company" && (
        <form className="sp-form" onSubmit={handleSave} style={{ maxWidth: 640 }}>
          <div className="sp-form-grid-2">
            <label className="sp-field">
              Legal Entity Name
              <input
                value={form.companyName}
                onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                required
              />
            </label>
            <label className="sp-field">
              GSTIN
              <input
                value={form.gstin}
                onChange={(e) => setForm({ ...form, gstin: e.target.value })}
                required
              />
            </label>
          </div>
          <div className="sp-form-grid-2">
            <label className="sp-field">
              Support / Dispatch Email
              <input
                type="email"
                value={form.supportEmail}
                onChange={(e) => setForm({ ...form, supportEmail: e.target.value })}
              />
            </label>
            <label className="sp-field">
              Support Phone
              <input
                value={form.supportPhone}
                onChange={(e) => setForm({ ...form, supportPhone: e.target.value })}
              />
            </label>
          </div>
          <div className="sp-form-grid-2">
            <label className="sp-field">
              Invoice Prefix
              <input
                value={form.invoicePrefix}
                onChange={(e) => setForm({ ...form, invoicePrefix: e.target.value })}
              />
            </label>
            <label className="sp-field">
              Default GST (%)
              <input
                type="number"
                min={0}
                max={28}
                value={form.gstRatePercent}
                onChange={(e) => setForm({ ...form, gstRatePercent: Number(e.target.value) || 0 })}
              />
            </label>
          </div>
          <div>
            <button type="submit" className="sp-button">
              Save Company &amp; Billing Settings
            </button>
          </div>
        </form>
      )}

      {tab === "dashboard" && (
        <form className="sp-form" onSubmit={handleSave} style={{ maxWidth: 600 }}>
          <label className="sp-field">
            Default Landing Module After Login
            <select
              value={form.defaultAdminModule}
              onChange={(e) =>
                setForm({
                  ...form,
                  defaultAdminModule: e.target.value as AdminProfile["defaultAdminModule"],
                })
              }
            >
              <option value="dashboard">Dashboard Overview</option>
              <option value="bookings">Booking Management</option>
              <option value="reports">Analytics &amp; Reports</option>
            </select>
          </label>
          <label className="sp-check-row">
            <input
              type="checkbox"
              checked={form.compactTables}
              onChange={(e) => setForm({ ...form, compactTables: e.target.checked })}
            />
            Use compact row spacing in Booking, Customer &amp; Payment tables
          </label>
          <label className="sp-check-row">
            <input
              type="checkbox"
              checked={form.showDemoBanner}
              onChange={(e) => setForm({ ...form, showDemoBanner: e.target.checked })}
            />
            Display Demo Mode badges on simulated payment records
          </label>
          <div>
            <button type="submit" className="sp-button">
              Save Dashboard Settings
            </button>
          </div>
        </form>
      )}

      {tab === "notifications" && (
        <form className="sp-form" onSubmit={handleSave} style={{ maxWidth: 560 }}>
          <label className="sp-check-row">
            <input
              type="checkbox"
              checked={form.notifyNewBookings}
              onChange={(e) => setForm({ ...form, notifyNewBookings: e.target.checked })}
            />
            Alert dispatch immediately when a new shoot booking arrives
          </label>
          <label className="sp-check-row">
            <input
              type="checkbox"
              checked={form.notifyPilotUpdates}
              onChange={(e) => setForm({ ...form, notifyPilotUpdates: e.target.checked })}
            />
            Notify when pilots accept, start pre-flight, or upload footage
          </label>
          <label className="sp-check-row">
            <input
              type="checkbox"
              checked={form.notifyPaymentAlerts}
              onChange={(e) => setForm({ ...form, notifyPaymentAlerts: e.target.checked })}
            />
            Send invoice settlement &amp; refund notifications
          </label>
          <div>
            <button type="submit" className="sp-button">
              Save Notification Preferences
            </button>
          </div>
        </form>
      )}

      {tab === "security" && (
        <div className="sp-grid-2">
          <form className="sp-form" onSubmit={handlePasswordUpdate}>
            <h4 style={{ fontSize: 16 }}>Change Demo Password</h4>
            <p style={{ fontSize: 12.5, opacity: 0.72 }}>
              Current demo password: <strong>{demoAdminPassword}</strong>
            </p>
            <label className="sp-field">
              New Demo Password
              <input
                type="password"
                placeholder="Minimum 6 characters"
                value={newPass}
                onChange={(e) => setNewPass(e.target.value)}
              />
            </label>
            <label className="sp-field">
              Confirm New Password
              <input
                type="password"
                placeholder="Re-enter password"
                value={confirmPass}
                onChange={(e) => setConfirmPass(e.target.value)}
              />
            </label>
            <label className="sp-check-row">
              <input
                type="checkbox"
                checked={form.twoFactorEnabled}
                onChange={(e) => {
                  const next = { ...form, twoFactorEnabled: e.target.checked };
                  setForm(next);
                  updateAdminProfile({ twoFactorEnabled: e.target.checked });
                }}
              />
              Require 2FA verification for payout approvals
            </label>
            <div>
              <button type="submit" className="sp-button sp-button-dark">
                Update Demo Password
              </button>
            </div>
          </form>

          <div className="sp-list">
            <h4 style={{ fontSize: 16 }}>Active Console Sessions</h4>
            <div className="sp-list-row">
              <div className="sp-cell-stack">
                <strong>Current Browser Session</strong>
                <span>Mumbai Dispatch Desk · Active now</span>
              </div>
              <StatusBadge status="Active" />
            </div>
            <div className="sp-list-row">
              <div className="sp-cell-stack">
                <strong>Local Storage Persistence</strong>
                <span>Admin updates persist locally in browser storage</span>
              </div>
              <button type="button" className="sp-button sp-button-sm sp-button-danger" onClick={resetDemoData}>
                Reset All Data
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
