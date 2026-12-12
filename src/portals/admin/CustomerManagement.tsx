import { useState, type FormEvent } from "react";
import { Icon } from "../../components/ui/Icons";
import { Drawer, EmptyState, Modal, StatusBadge } from "../../components/ui/SharedUI";
import { useSkyPulse } from "../../context/SkyPulseContext";
import type { Customer, CustomerSegment } from "../../types/skypulse";
import { formatDateShort, formatINR, getInitials } from "../../utils/format";

const SEGMENTS: ("All" | CustomerSegment)[] = ["All", "Wedding", "Corporate", "Real Estate", "Agency"];

export function CustomerManagement() {
  const { customers, bookings, addCustomer, updateCustomer, deleteCustomer } = useSkyPulse();
  const [search, setSearch] = useState("");
  const [segment, setSegment] = useState<"All" | CustomerSegment>("All");
  const [vipOnly, setVipOnly] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [notesDraft, setNotesDraft] = useState("");
  const [editName, setEditName] = useState("");
  const [editCompany, setEditCompany] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editCity, setEditCity] = useState("");
  const [editSegment, setEditSegment] = useState<CustomerSegment>("Corporate");
  const [confirmDelete, setConfirmDelete] = useState<Customer | null>(null);
  const [addOpen, setAddOpen] = useState(false);

  // Add Customer form
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [newSegment, setNewSegment] = useState<CustomerSegment>("Corporate");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("Mumbai");
  const [vip, setVip] = useState(false);
  const [notes, setNotes] = useState("");

  const filtered = customers.filter((c) => {
    const matchesSegment = segment === "All" || c.segment === segment;
    const matchesVip = !vipOnly || c.vip;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.company.toLowerCase().includes(q) ||
      c.city.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q);
    return matchesSegment && matchesVip && matchesSearch;
  });

  const selected = customers.find((c) => c.id === selectedId) || null;
  const customerBookings = selected ? bookings.filter((b) => b.customerId === selected.id) : [];
  const completedCount = customerBookings.filter((b) => b.status === "Completed").length;
  const avgSpend = customerBookings.length
    ? Math.round(customerBookings.reduce((sum, b) => sum + b.amount, 0) / customerBookings.length)
    : 0;
  const latestShoot = customerBookings.length
    ? [...customerBookings].sort((a, b) => b.date.localeCompare(a.date))[0].date
    : "";

  function openCustomer(c: Customer) {
    setSelectedId(c.id);
    setNotesDraft(c.notes);
    setEditName(c.name);
    setEditCompany(c.company);
    setEditPhone(c.phone);
    setEditCity(c.city);
    setEditSegment(c.segment);
  }

  function handleAddSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    addCustomer({
      name: name.trim(),
      company: company.trim() || "Independent Client",
      segment: newSegment,
      email: email.trim(),
      phone: phone.trim() || "+91 98000 00000",
      city: city.trim(),
      vip,
      notes: notes.trim(),
    });
    setAddOpen(false);
    setName("");
    setCompany("");
    setEmail("");
    setPhone("");
    setNotes("");
    setVip(false);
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
                placeholder="Search client name, company, city or email…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <button
              type="button"
              className={`sp-tab ${vipOnly ? "active" : ""}`}
              onClick={() => setVipOnly((v) => !v)}
            >
              VIP Clients Only
            </button>
          </div>
          <button type="button" className="sp-button" onClick={() => setAddOpen(true)}>
            <Icon name="plus" size={16} />
            Add Customer
          </button>
        </div>

        <div className="sp-tabs">
          {SEGMENTS.map((seg) => (
            <button
              key={seg}
              type="button"
              className={`sp-tab ${segment === seg ? "active" : ""}`}
              onClick={() => setSegment(seg)}
            >
              {seg}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon="users"
            title="No customers found"
            description="Try clearing your search or segment filter."
          />
        ) : (
          <>
            <div className="sp-table-wrap">
              <table className="sp-table">
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Segment</th>
                    <th>City</th>
                    <th>Bookings</th>
                    <th>Lifetime Spend</th>
                    <th>Tier</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((c) => (
                    <tr key={c.id}>
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <span className="sp-avatar-circle">{getInitials(c.name)}</span>
                          <div className="sp-cell-stack">
                            <strong>{c.name}</strong>
                            <span>
                              {c.company} · {c.email}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td>
                        <StatusBadge status={c.segment} />
                      </td>
                      <td>{c.city}</td>
                      <td>{c.totalBookings}</td>
                      <td>
                        <strong>{formatINR(c.totalSpend)}</strong>
                      </td>
                      <td>{c.vip ? <StatusBadge status="VIP" /> : <span style={{ opacity: 0.6 }}>Standard</span>}</td>
                      <td>
                        <button
                          type="button"
                          className="sp-button sp-button-sm sp-button-ghost"
                          onClick={() => openCustomer(c)}
                        >
                          Profile
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="sp-mobile-cards">
              {filtered.map((c) => (
                <article key={c.id} className="sp-mobile-card">
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                    <div className="sp-cell-stack">
                      <strong>{c.name}</strong>
                      <span>
                        {c.company} · {c.city}
                      </span>
                    </div>
                    {c.vip ? <StatusBadge status="VIP" /> : <StatusBadge status={c.segment} />}
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: 12.5 }}>
                      {c.totalBookings} shoots · <strong>{formatINR(c.totalSpend)}</strong>
                    </span>
                    <button
                      type="button"
                      className="sp-button sp-button-sm sp-button-dark"
                      onClick={() => openCustomer(c)}
                    >
                      Open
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
        eyebrow={selected?.segment}
        title={selected?.name || "Customer Profile"}
      >
        {selected && (
          <>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
              <div>
                <strong>{selected.company}</strong>
                <div style={{ fontSize: 12.5, opacity: 0.72 }}>
                  Client since {formatDateShort(selected.joinedDate)}
                </div>
              </div>
              <button
                type="button"
                className={`sp-button sp-button-sm ${selected.vip ? "" : "sp-button-ghost"}`}
                onClick={() => updateCustomer(selected.id, { vip: !selected.vip })}
              >
                <Icon name="star" size={14} />
                {selected.vip ? "VIP Priority" : "Mark as VIP"}
              </button>
            </div>

            <div className="sp-detail-kv">
              <div>
                <span>Email</span>
                <strong>{selected.email}</strong>
              </div>
              <div>
                <span>Phone</span>
                <strong>{selected.phone}</strong>
              </div>
              <div>
                <span>Primary City</span>
                <strong>{selected.city}</strong>
              </div>
              <div>
                <span>Lifetime Value</span>
                <strong>
                  {formatINR(selected.totalSpend)} ({selected.totalBookings} shoots)
                </strong>
              </div>
              <div>
                <span>Completed Shoots</span>
                <strong>{completedCount} completed</strong>
              </div>
              <div>
                <span>Avg Order Value</span>
                <strong>{avgSpend > 0 ? formatINR(avgSpend) : "—"}</strong>
              </div>
              <div>
                <span>Last Shoot Date</span>
                <strong>{latestShoot ? formatDateShort(latestShoot) : "No shoots yet"}</strong>
              </div>
            </div>

            <form
              className="sp-card"
              style={{ padding: 15, gap: 10 }}
              onSubmit={(e) => {
                e.preventDefault();
                if (!editName.trim()) return;
                updateCustomer(selected.id, {
                  name: editName.trim(),
                  company: editCompany.trim() || "Independent Client",
                  phone: editPhone.trim(),
                  city: editCity.trim(),
                  segment: editSegment,
                  notes: notesDraft,
                });
              }}
            >
              <strong style={{ fontSize: 13 }}>Edit Customer Profile & Notes</strong>
              <div className="sp-form-grid-2">
                <label className="sp-field">
                  Full Name
                  <input value={editName} onChange={(e) => setEditName(e.target.value)} required />
                </label>
                <label className="sp-field">
                  Company / Studio
                  <input value={editCompany} onChange={(e) => setEditCompany(e.target.value)} />
                </label>
                <label className="sp-field">
                  Phone
                  <input value={editPhone} onChange={(e) => setEditPhone(e.target.value)} />
                </label>
                <label className="sp-field">
                  City
                  <input value={editCity} onChange={(e) => setEditCity(e.target.value)} required />
                </label>
              </div>
              <label className="sp-field">
                Segment
                <select
                  value={editSegment}
                  onChange={(e) => setEditSegment(e.target.value as CustomerSegment)}
                >
                  <option value="Corporate">Corporate</option>
                  <option value="Wedding">Wedding</option>
                  <option value="Real Estate">Real Estate</option>
                  <option value="Agency">Agency</option>
                </select>
              </label>
              <label className="sp-field">
                Account Preferences & Notes
                <textarea
                  value={notesDraft}
                  onChange={(e) => setNotesDraft(e.target.value)}
                  rows={2}
                />
              </label>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
                <button
                  type="button"
                  className="sp-button sp-button-sm sp-button-danger"
                  onClick={() => setConfirmDelete(selected)}
                >
                  <Icon name="trash" size={14} />
                  Delete Customer
                </button>
                <button type="submit" className="sp-button sp-button-sm sp-button-dark">
                  Save Changes
                </button>
              </div>
            </form>

            <div className="sp-list">
              <strong style={{ fontSize: 13 }}>Booking History ({customerBookings.length})</strong>
              {customerBookings.length === 0 ? (
                <div className="sp-list-row" style={{ fontSize: 12.5, opacity: 0.7 }}>
                  No shoots recorded yet.
                </div>
              ) : (
                customerBookings.map((b) => (
                  <div key={b.id} className="sp-list-row">
                    <div className="sp-cell-stack">
                      <strong>
                        {b.code} · {b.packageTitle}
                      </strong>
                      <span>
                        {b.city} · {formatDateShort(b.date)}
                      </span>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <strong>{formatINR(b.amount)}</strong>
                      <div style={{ marginTop: 4 }}>
                        <StatusBadge status={b.status} />
                      </div>
                    </div>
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
        eyebrow="Client Directory"
        title="Add New Customer"
      >
        <form className="sp-form" onSubmit={handleAddSubmit}>
          <div className="sp-form-grid-2">
            <label className="sp-field">
              Full Name
              <input value={name} onChange={(e) => setName(e.target.value)} required placeholder="Client name" />
            </label>
            <label className="sp-field">
              Company / Studio
              <input value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Organization" />
            </label>
          </div>
          <div className="sp-form-grid-2">
            <label className="sp-field">
              Email
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </label>
            <label className="sp-field">
              Phone
              <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 98..." />
            </label>
          </div>
          <div className="sp-form-grid-2">
            <label className="sp-field">
              Segment
              <select value={newSegment} onChange={(e) => setNewSegment(e.target.value as CustomerSegment)}>
                <option value="Corporate">Corporate</option>
                <option value="Wedding">Wedding</option>
                <option value="Real Estate">Real Estate</option>
                <option value="Agency">Agency</option>
              </select>
            </label>
            <label className="sp-field">
              City
              <input value={city} onChange={(e) => setCity(e.target.value)} required />
            </label>
          </div>
          <label className="sp-field">
            Client Notes
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Shoot preferences..." />
          </label>
          <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13 }}>
            <input type="checkbox" checked={vip} onChange={(e) => setVip(e.target.checked)} />
            Flag as VIP Priority Client
          </label>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
            <button type="button" className="sp-button sp-button-ghost" onClick={() => setAddOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="sp-button">
              Save Customer
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(confirmDelete)}
        onClose={() => setConfirmDelete(null)}
        eyebrow="Client Directory"
        title="Delete Demo Customer?"
        width="sm"
      >
        {confirmDelete && (
          <div style={{ display: "grid", gap: 14 }}>
            <p style={{ fontSize: 13.5 }}>
              Remove <strong>{confirmDelete.name}</strong> ({confirmDelete.company}) from the demo customer
              directory?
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
                  deleteCustomer(confirmDelete.id);
                  if (selectedId === confirmDelete.id) setSelectedId(null);
                  setConfirmDelete(null);
                }}
              >
                Delete Customer
              </button>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
