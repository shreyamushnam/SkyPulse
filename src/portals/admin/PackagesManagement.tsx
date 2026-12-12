import { useState, type FormEvent } from "react";
import { Icon } from "../../components/ui/Icons";
import { Modal, StatusBadge } from "../../components/ui/SharedUI";
import { useSkyPulse } from "../../context/SkyPulseContext";
import type { ServicePackage } from "../../types/skypulse";
import { formatINR } from "../../utils/format";

const PROTECTED_PACKAGE_IDS = new Set(["pkg-standard", "pkg-fullday", "pkg-show"]);

export function PackagesManagement() {
  const {
    packages,
    savePackage,
    togglePackageActive,
    setFeaturedPackage,
    deletePackage,
  } = useSkyPulse();
  const [categoryFilter, setCategoryFilter] = useState<string>("All");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [confirmDelete, setConfirmDelete] = useState<ServicePackage | null>(null);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<ServicePackage["category"]>("Aerial Shoot");
  const [priceLabel, setPriceLabel] = useState("₹15,000");
  const [basePrice, setBasePrice] = useState(15000);
  const [minHours, setMinHours] = useState(3);
  const [extraHourRate, setExtraHourRate] = useState("₹2,500–₹3,000/hr");
  const [caption, setCaption] = useState("");
  const [featuresText, setFeaturesText] = useState("");
  const [featured, setFeatured] = useState(false);
  const [active, setActive] = useState(true);

  const categories = ["All", "Aerial Shoot", "Light Show", "LED Advertising", "Add-on"];
  const filtered = packages.filter(
    (p) => categoryFilter === "All" || p.category === categoryFilter
  );

  const isLockedApprovedPricing = editingId ? PROTECTED_PACKAGE_IDS.has(editingId) : false;

  function openNew() {
    setEditingId(undefined);
    setTitle("");
    setCategory("Aerial Shoot");
    setPriceLabel("₹15,000");
    setBasePrice(15000);
    setMinHours(4);
    setExtraHourRate("₹2,500–₹3,000/hr");
    setCaption("");
    setFeaturesText("DGCA-certified pilot\n4K 60fps stabilized footage");
    setFeatured(false);
    setActive(true);
    setModalOpen(true);
  }

  function openEdit(pkg: ServicePackage) {
    setEditingId(pkg.id);
    setTitle(pkg.title);
    setCategory(pkg.category);
    setPriceLabel(pkg.priceLabel);
    setBasePrice(pkg.basePrice);
    setMinHours(pkg.minHours);
    setExtraHourRate(pkg.extraHourRate);
    setCaption(pkg.caption);
    setFeaturesText(pkg.features.join("\n"));
    setFeatured(pkg.featured);
    setActive(pkg.active);
    setModalOpen(true);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    savePackage(
      {
        title: title.trim(),
        category,
        priceLabel: priceLabel.trim(),
        basePrice,
        minHours,
        extraHourRate: extraHourRate.trim(),
        caption: caption.trim(),
        features: featuresText
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean),
        featured,
        active,
      },
      editingId
    );
    setModalOpen(false);
  }

  return (
    <>
      <section className="sp-card" style={{ padding: "14px 20px" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 12,
            flexWrap: "wrap",
          }}
        >
          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            <span className="sp-pill">Approved Rate Card</span>
            <span style={{ fontSize: 13 }}>
              Standard Drone Shoot: <strong>₹10,000</strong> (Extra: ₹2,500–₹3,000/hr) · Full Day
              Rental: <strong>₹30,000</strong> · Drone Show &amp; LED Ads: <strong>Custom Quote</strong>
            </span>
          </div>
          <span className="sp-badge sp-badge-powder">Pricing Protected</span>
        </div>
      </section>

      <section className="sp-card sp-card-powder">
        <div className="sp-toolbar">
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
          <button type="button" className="sp-button" onClick={openNew}>
            <Icon name="plus" size={16} />
            New Custom Package
          </button>
        </div>

        <div className="sp-grid-3">
          {filtered.map((pkg) => {
            const isCore = PROTECTED_PACKAGE_IDS.has(pkg.id);
            return (
              <article
                key={pkg.id}
                className="sp-card"
                style={{
                  background: pkg.featured ? "#ffffff" : "#fafaf6",
                  border: pkg.featured ? "2px solid var(--sp-lime)" : "1px solid var(--sp-border)",
                  opacity: pkg.active ? 1 : 0.65,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 8,
                  }}
                >
                  <span className="sp-pill sp-pill-powder">{pkg.category}</span>
                  {pkg.featured ? (
                    <span className="sp-pill">Featured Package</span>
                  ) : (
                    <StatusBadge status={pkg.active ? "Active" : "Offline"} />
                  )}
                </div>

                <div>
                  <h3 style={{ fontSize: 18 }}>{pkg.title}</h3>
                  <div
                    style={{
                      fontFamily: "var(--sp-heading)",
                      fontSize: 30,
                      fontWeight: 700,
                      letterSpacing: "-0.04em",
                      marginTop: 6,
                    }}
                  >
                    {pkg.priceLabel}
                  </div>
                  <p style={{ fontSize: 13, opacity: 0.75, marginTop: 4 }}>{pkg.caption}</p>
                </div>

                <div style={{ fontSize: 12, opacity: 0.8 }}>
                  Min Duration: <strong>{pkg.minHours} hrs</strong> · Extra:{" "}
                  <strong>{pkg.extraHourRate}</strong>
                </div>

                <ul className="sp-portal-features" style={{ margin: 0 }}>
                  {pkg.features.map((feat) => (
                    <li key={feat} style={{ fontSize: 12.5 }}>
                      <span className="sp-check-circle">
                        <Icon name="check" size={11} />
                      </span>
                      {feat}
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
                    {pkg.bookingsCount} bookings ({formatINR(pkg.basePrice)} base)
                  </span>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    {!pkg.featured && (
                      <button
                        type="button"
                        className="sp-button sp-button-sm sp-button-ghost"
                        onClick={() => setFeaturedPackage(pkg.id)}
                      >
                        Feature
                      </button>
                    )}
                    <button
                      type="button"
                      className="sp-button sp-button-sm sp-button-ghost"
                      onClick={() => togglePackageActive(pkg.id)}
                    >
                      {pkg.active ? "Pause" : "Activate"}
                    </button>
                    <button
                      type="button"
                      className="sp-button sp-button-sm sp-button-dark"
                      onClick={() => openEdit(pkg)}
                    >
                      <Icon name="edit" size={13} />
                      Edit
                    </button>
                    {!isCore && (
                      <button
                        type="button"
                        className="sp-button sp-button-sm sp-button-danger"
                        onClick={() => setConfirmDelete(pkg)}
                        aria-label={`Delete ${pkg.title}`}
                      >
                        <Icon name="trash" size={13} />
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        eyebrow="Packages Editor"
        title={editingId ? "Edit Package" : "Create Package"}
      >
        <form className="sp-form" onSubmit={handleSubmit}>
          {isLockedApprovedPricing && (
            <div className="sp-demo-box">
              <strong>Core SkyPulse Approved Pricing</strong>
              <span>
                Approved base rates (₹10,000, ₹30,000, Custom Quote) and extra-hour rates are
                locked to preserve commercial rate integrity.
              </span>
            </div>
          )}

          <div className="sp-form-grid-2">
            <label className="sp-field">
              Package Title
              <input value={title} onChange={(e) => setTitle(e.target.value)} required />
            </label>
            <label className="sp-field">
              Category
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ServicePackage["category"])}
              >
                <option value="Aerial Shoot">Aerial Shoot</option>
                <option value="Light Show">Light Show</option>
                <option value="LED Advertising">LED Advertising</option>
                <option value="Add-on">Add-on</option>
              </select>
            </label>
          </div>

          <div className="sp-form-grid-2">
            <label className="sp-field">
              Display Price Label
              <input
                value={priceLabel}
                onChange={(e) => setPriceLabel(e.target.value)}
                disabled={isLockedApprovedPricing}
                required
              />
            </label>
            <label className="sp-field">
              Base Estimate (₹)
              <input
                type="number"
                min={1000}
                step={500}
                value={basePrice}
                onChange={(e) => setBasePrice(Number(e.target.value) || 0)}
                disabled={isLockedApprovedPricing}
                required
              />
            </label>
          </div>

          <div className="sp-form-grid-2">
            <label className="sp-field">
              Minimum Hours
              <input
                type="number"
                min={1}
                value={minHours}
                onChange={(e) => setMinHours(Number(e.target.value) || 1)}
              />
            </label>
            <label className="sp-field">
              Extra Hour Rate
              <input
                value={extraHourRate}
                onChange={(e) => setExtraHourRate(e.target.value)}
                disabled={isLockedApprovedPricing}
              />
            </label>
          </div>

          <label className="sp-field">
            Short Caption
            <input value={caption} onChange={(e) => setCaption(e.target.value)} required />
          </label>

          <label className="sp-field">
            Package Features (one per line)
            <textarea
              rows={4}
              value={featuresText}
              onChange={(e) => setFeaturesText(e.target.value)}
            />
          </label>

          <div style={{ display: "flex", gap: 18, flexWrap: "wrap" }}>
            <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13 }}>
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
              />
              Mark as Featured Package
            </label>
            <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13 }}>
              <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} />
              Active in Booking Catalog
            </label>
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
            <button type="button" className="sp-button sp-button-ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="sp-button">
              Save Package
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(confirmDelete)}
        onClose={() => setConfirmDelete(null)}
        eyebrow="Confirm Action"
        title="Delete Custom Package?"
        width="sm"
      >
        {confirmDelete && (
          <div style={{ display: "grid", gap: 14 }}>
            <p style={{ fontSize: 14 }}>
              Remove <strong>{confirmDelete.title}</strong> from the demo package catalog?
            </p>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
              <button
                type="button"
                className="sp-button sp-button-ghost"
                onClick={() => setConfirmDelete(null)}
              >
                Keep Package
              </button>
              <button
                type="button"
                className="sp-button sp-button-danger"
                onClick={() => {
                  deletePackage(confirmDelete.id);
                  setConfirmDelete(null);
                }}
              >
                Delete Package
              </button>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
