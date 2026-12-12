import { useState, type FormEvent } from "react";
import { Icon } from "../../components/ui/Icons";
import { EmptyState, Modal, StatusBadge } from "../../components/ui/SharedUI";
import { useSkyPulse } from "../../context/SkyPulseContext";
import type { ServiceItem } from "../../types/skypulse";

export function ServicesManagement() {
  const { services, saveService, toggleServiceActive, deleteService } = useSkyPulse();
  const [categoryFilter, setCategoryFilter] = useState<string>("All");
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [confirmDelete, setConfirmDelete] = useState<ServiceItem | null>(null);

  const [name, setName] = useState("");
  const [category, setCategory] = useState<ServiceItem["category"]>("Drone Shoot");
  const [tagline, setTagline] = useState("");
  const [description, setDescription] = useState("");
  const [equipment, setEquipment] = useState("");
  const [baseRateLabel, setBaseRateLabel] = useState("₹10,000");
  const [deliverablesText, setDeliverablesText] = useState("");
  const [active, setActive] = useState(true);

  const categories = ["All", "Drone Shoot", "Full Day Rental", "Drone Show", "LED Advertising"];

  const filtered = services.filter((s) => {
    const matchesCat = categoryFilter === "All" || s.category === categoryFilter;
    const q = search.trim().toLowerCase();
    const matchesQuery =
      !q ||
      s.name.toLowerCase().includes(q) ||
      s.tagline.toLowerCase().includes(q) ||
      s.equipment.toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });

  function openNew() {
    setEditingId(undefined);
    setName("");
    setCategory("Drone Shoot");
    setTagline("");
    setDescription("");
    setEquipment("DJI Mavic 3 Pro Cine");
    setBaseRateLabel("₹10,000");
    setDeliverablesText("4K 60fps stabilized cinema footage\nHigh-resolution aerial stills");
    setActive(true);
    setModalOpen(true);
  }

  function openEdit(service: ServiceItem) {
    setEditingId(service.id);
    setName(service.name);
    setCategory(service.category);
    setTagline(service.tagline);
    setDescription(service.description);
    setEquipment(service.equipment);
    setBaseRateLabel(service.baseRateLabel);
    setDeliverablesText(service.deliverables.join("\n"));
    setActive(service.active);
    setModalOpen(true);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    saveService(
      {
        name: name.trim(),
        category,
        tagline: tagline.trim() || "SkyPulse aerial service",
        description: description.trim() || "Professional aerial operations & deliverables.",
        equipment: equipment.trim() || "DJI Enterprise / Cinema Fleet",
        baseRateLabel: baseRateLabel.trim() || "Custom Quote",
        deliverables: deliverablesText
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean),
        active,
      },
      editingId
    );
    setModalOpen(false);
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
                placeholder="Search service name, tagline or aircraft..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
          <button type="button" className="sp-button" onClick={openNew}>
            <Icon name="plus" size={16} />
            Add Service
          </button>
        </div>

        <div className="sp-tabs">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`sp-tab ${categoryFilter === cat ? "active" : ""}`}
              onClick={() => setCategoryFilter(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon="drone"
            title="No services match your filter"
            description="Adjust the category tab or search keyword."
          />
        ) : (
          <div className="sp-grid-2">
            {filtered.map((srv) => (
              <article
                key={srv.id}
                className="sp-card"
                style={{
                  background: "#fafaf6",
                  opacity: srv.active ? 1 : 0.65,
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                  <span className="sp-pill sp-pill-powder">{srv.category}</span>
                  <StatusBadge status={srv.active ? "Active" : "Offline"} />
                </div>

                <div>
                  <h3 style={{ fontSize: 20 }}>{srv.name}</h3>
                  <p style={{ fontSize: 13.5, fontWeight: 500, color: "var(--sp-cerulean)", marginTop: 4 }}>
                    {srv.tagline}
                  </p>
                  <p style={{ fontSize: 13, opacity: 0.8, marginTop: 8 }}>{srv.description}</p>
                </div>

                <div className="sp-detail-kv">
                  <div>
                    <span>Rate Reference</span>
                    <strong>{srv.baseRateLabel}</strong>
                  </div>
                  <div>
                    <span>Primary Fleet</span>
                    <strong>{srv.equipment}</strong>
                  </div>
                </div>

                <ul className="sp-portal-features" style={{ margin: 0 }}>
                  {srv.deliverables.map((del) => (
                    <li key={del} style={{ fontSize: 12.5 }}>
                      <span className="sp-check-circle">
                        <Icon name="check" size={11} />
                      </span>
                      {del}
                    </li>
                  ))}
                </ul>

                <div
                  style={{
                    marginTop: "auto",
                    paddingTop: 10,
                    borderTop: "1px solid var(--sp-border)",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 8,
                    flexWrap: "wrap",
                  }}
                >
                  <span style={{ fontSize: 12, opacity: 0.7 }}>
                    {srv.bookingsCount} completed / booked shoots
                  </span>
                  <div style={{ display: "flex", gap: 6 }}>
                    <button
                      type="button"
                      className="sp-button sp-button-sm sp-button-ghost"
                      onClick={() => toggleServiceActive(srv.id)}
                    >
                      {srv.active ? "Deactivate" : "Activate"}
                    </button>
                    <button
                      type="button"
                      className="sp-button sp-button-sm sp-button-dark"
                      onClick={() => openEdit(srv)}
                    >
                      <Icon name="edit" size={13} />
                      Edit
                    </button>
                    <button
                      type="button"
                      className="sp-button sp-button-sm sp-button-danger"
                      onClick={() => setConfirmDelete(srv)}
                      aria-label={`Delete ${srv.name}`}
                    >
                      <Icon name="trash" size={13} />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        eyebrow="Service Catalog"
        title={editingId ? "Edit Service Information" : "Add Aerial Service"}
      >
        <form className="sp-form" onSubmit={handleSubmit}>
          <div className="sp-form-grid-2">
            <label className="sp-field">
              Service Name
              <input value={name} onChange={(e) => setName(e.target.value)} required />
            </label>
            <label className="sp-field">
              Category
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ServiceItem["category"])}
              >
                <option value="Drone Shoot">Drone Shoot</option>
                <option value="Full Day Rental">Full Day Rental</option>
                <option value="Drone Show">Drone Show</option>
                <option value="LED Advertising">LED Advertising</option>
              </select>
            </label>
          </div>

          <label className="sp-field">
            Tagline
            <input value={tagline} onChange={(e) => setTagline(e.target.value)} required />
          </label>

          <label className="sp-field">
            Description
            <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
          </label>

          <div className="sp-form-grid-2">
            <label className="sp-field">
              Equipment / Fleet
              <input value={equipment} onChange={(e) => setEquipment(e.target.value)} required />
            </label>
            <label className="sp-field">
              Rate Reference Label
              <input
                value={baseRateLabel}
                onChange={(e) => setBaseRateLabel(e.target.value)}
                required
              />
            </label>
          </div>

          <label className="sp-field">
            Key Deliverables (one per line)
            <textarea
              rows={3}
              value={deliverablesText}
              onChange={(e) => setDeliverablesText(e.target.value)}
            />
          </label>

          <label className="sp-check-row">
            <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} />
            Active service in demo operations catalog
          </label>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
            <button type="button" className="sp-button sp-button-ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="sp-button">
              Save Service
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(confirmDelete)}
        onClose={() => setConfirmDelete(null)}
        eyebrow="Confirm Deletion"
        title="Remove Service?"
        width="sm"
      >
        {confirmDelete && (
          <div style={{ display: "grid", gap: 14 }}>
            <p style={{ fontSize: 14 }}>
              Delete <strong>{confirmDelete.name}</strong> from the demo services catalog?
            </p>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
              <button
                type="button"
                className="sp-button sp-button-ghost"
                onClick={() => setConfirmDelete(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="sp-button sp-button-danger"
                onClick={() => {
                  deleteService(confirmDelete.id);
                  setConfirmDelete(null);
                }}
              >
                Delete Service
              </button>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
