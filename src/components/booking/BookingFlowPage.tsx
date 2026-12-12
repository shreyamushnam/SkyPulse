import { useMemo, useState } from "react";
import { useCustomer } from "../../context/CustomerContext";
import {
  bookingAddOns,
  flightSlots,
  packagesList,
  servicesCatalog,
} from "../../data/sampleData";
import type { FlightSlot, SavedLocation } from "../../types/customer";
import {
  calculatePricingBreakdown,
  formatDisplayDate,
  formatEstimatedRange,
  formatINR,
} from "../../utils/pricing";
import { Pill } from "../common/Brand";
import { Icon } from "../common/Icon";

const stepsMeta = [
  { num: 1, label: "Service & Package" },
  { num: 2, label: "Schedule & Venue" },
  { num: 3, label: "Contact & Brief" },
  { num: 4, label: "Review & Confirm" },
];

export function BookingFlowPage() {
  const {
    profile,
    bookingDraft,
    updateBookingDraft,
    createBooking,
    navigate,
    openDialog,
  } = useCustomer();

  const [step, setStep] = useState<number>(1);
  const [error, setError] = useState<string>("");

  const activeService = useMemo(
    () =>
      servicesCatalog.find((s) => s.id === bookingDraft.serviceId) ||
      servicesCatalog[0],
    [bookingDraft.serviceId]
  );

  const activePackage = useMemo(
    () =>
      packagesList.find((p) => p.id === bookingDraft.packageId) || packagesList[0],
    [bookingDraft.packageId]
  );

  const compatibleAddOns = useMemo(
    () =>
      bookingAddOns.filter((addon) =>
        addon.applicableCategories.includes(activeService.category)
      ),
    [activeService.category]
  );

  const selectedAddOns = useMemo(
    () =>
      compatibleAddOns.filter((addon) => bookingDraft.addOnIds.includes(addon.id)),
    [compatibleAddOns, bookingDraft.addOnIds]
  );

  const pricing = useMemo(
    () =>
      calculatePricingBreakdown(
        activePackage,
        bookingDraft.hoursSelected,
        selectedAddOns
      ),
    [activePackage, bookingDraft.hoursSelected, selectedAddOns]
  );

  const todayIso = new Date().toISOString().slice(0, 10);

  function selectService(serviceId: string) {
    const svc = servicesCatalog.find((s) => s.id === serviceId) || servicesCatalog[0];
    const defaultPkg =
      packagesList.find((p) => p.id === svc.recommendedPackageId) || packagesList[0];
    updateBookingDraft({
      serviceId: svc.id,
      packageId: defaultPkg.id,
      hoursSelected: defaultPkg.includedHours ?? 3,
      addOnIds: [],
      paymentPreference: defaultPkg.isCustomQuote
        ? "Custom Quote Proposal"
        : bookingDraft.paymentPreference === "Custom Quote Proposal"
          ? "Pay on Confirmation"
          : bookingDraft.paymentPreference,
    });
    setError("");
  }

  function selectPackage(packageId: string) {
    const pkg = packagesList.find((p) => p.id === packageId) || packagesList[0];
    const matchingService =
      servicesCatalog.find((s) => s.category === pkg.serviceCategory) ||
      activeService;
    const keepsCurrentService =
      activeService.category === pkg.serviceCategory ||
      (pkg.serviceCategory === "show" && activeService.category === "ads");
    updateBookingDraft({
      packageId: pkg.id,
      serviceId: keepsCurrentService ? activeService.id : matchingService.id,
      hoursSelected: pkg.includedHours ?? 3,
      addOnIds: bookingDraft.addOnIds.filter((id) => {
        const addon = bookingAddOns.find((a) => a.id === id);
        return addon?.applicableCategories.includes(pkg.serviceCategory);
      }),
      paymentPreference: pkg.isCustomQuote
        ? "Custom Quote Proposal"
        : bookingDraft.paymentPreference === "Custom Quote Proposal"
          ? "Pay on Confirmation"
          : bookingDraft.paymentPreference,
    });
    setError("");
  }

  function toggleAddOn(addonId: string) {
    const exists = bookingDraft.addOnIds.includes(addonId);
    updateBookingDraft({
      addOnIds: exists
        ? bookingDraft.addOnIds.filter((id) => id !== addonId)
        : [...bookingDraft.addOnIds, addonId],
    });
  }

  function applySavedLocation(loc: SavedLocation) {
    updateBookingDraft({
      locationLabel: loc.label,
      city: loc.city,
      address: loc.address,
      environment: loc.environment,
    });
    setError("");
  }

  function validateStep(targetStep: number): string {
    if (targetStep === 2) {
      if (!bookingDraft.shootDate) return "Please choose a preferred shoot date.";
      if (bookingDraft.shootDate < todayIso) {
        return "Shoot date cannot be in the past.";
      }
      if (!bookingDraft.city.trim() || !bookingDraft.address.trim()) {
        return "Please enter both the city and shoot venue address.";
      }
    }
    if (targetStep === 3) {
      if (!bookingDraft.customerName.trim()) {
        return "Please provide a contact name.";
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(bookingDraft.customerEmail.trim())) {
        return "Please enter a valid email address.";
      }
      if (bookingDraft.customerPhone.trim().length < 7) {
        return "Please enter a valid phone number.";
      }
      if (!bookingDraft.agreedToTerms) {
        return "Please acknowledge the booking & weather rescheduling terms.";
      }
    }
    return "";
  }

  function handleNext() {
    const issue = validateStep(step);
    if (issue) {
      setError(issue);
      return;
    }
    setError("");
    setStep((prev) => Math.min(4, prev + 1));
  }

  function handleStepJump(target: number) {
    if (target < step) {
      setError("");
      setStep(target);
      return;
    }
    for (let s = step; s < target; s += 1) {
      const issue = validateStep(s);
      if (issue) {
        setError(issue);
        setStep(s);
        return;
      }
    }
    setError("");
    setStep(target);
  }

  function handleConfirmBooking() {
    const step2Issue = validateStep(2);
    if (step2Issue) {
      setStep(2);
      setError(step2Issue);
      return;
    }
    const step3Issue = validateStep(3);
    if (step3Issue) {
      setStep(3);
      setError(step3Issue);
      return;
    }
    const created = createBooking(bookingDraft);
    navigate({ page: "confirmation", bookingId: created.id });
  }

  return (
    <main className="sp-subpage sp-content">
      <div className="sp-subpage-hero">
        <div className="sp-subpage-hero-copy">
          <Pill>BOOKING FLOW</Pill>
          <h1>
            Plan your <em>aerial flight.</em>
          </h1>
          <p>
            Configure your service, package, flight window, and creative brief in four
            quick steps. Instant booking confirmation or tailored quote request — zero
            upfront payment required.
          </p>
        </div>

        <div className="sp-subpage-actions">
          <button
            type="button"
            className="sp-btn-secondary"
            onClick={() => openDialog("booking", activePackage.title)}
          >
            Prefer Text Enquiry Draft?
          </button>
        </div>
      </div>

      <div className="sp-stepper" role="navigation" aria-label="Booking progress">
        {stepsMeta.map((item) => {
          const isCurrent = step === item.num;
          const isDone = step > item.num;
          return (
            <button
              key={item.num}
              type="button"
              className={`sp-step-pill ${isCurrent ? "is-current" : ""} ${
                isDone ? "is-done" : ""
              }`}
              onClick={() => handleStepJump(item.num)}
            >
              <span className="sp-step-num">
                {isDone ? <Icon name="check" size={14} /> : item.num}
              </span>
              <span className="sp-step-label">
                <small>Step {item.num}</small>
                <strong>{item.label}</strong>
              </span>
            </button>
          );
        })}
      </div>

      <div className="sp-booking-layout">
        <section className="sp-card-surface" aria-live="polite">
          {error && (
            <div className="sp-error-banner" role="alert" style={{ marginBottom: 16 }}>
              {error}
            </div>
          )}

          {step === 1 && (
            <div className="sp-estimator-controls">
              <div className="sp-estimator-group">
                <h3>1. Select Service</h3>
                <div className="sp-radio-cards">
                  {servicesCatalog.map((svc) => (
                    <button
                      key={svc.id}
                      type="button"
                      className={`sp-radio-card ${
                        bookingDraft.serviceId === svc.id ? "is-selected" : ""
                      }`}
                      onClick={() => selectService(svc.id)}
                    >
                      <strong>{svc.title}</strong>
                      <span>{svc.shortDescription}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="sp-estimator-group">
                <h3>2. Select Package</h3>
                <div className="sp-radio-cards">
                  {packagesList.map((pkg) => (
                    <button
                      key={pkg.id}
                      type="button"
                      className={`sp-radio-card ${
                        bookingDraft.packageId === pkg.id ? "is-selected" : ""
                      }`}
                      onClick={() => selectPackage(pkg.id)}
                    >
                      <strong>{pkg.title}</strong>
                      <span>
                        {pkg.priceLabel} · {pkg.caption}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {activePackage.id === "pkg-standard-shoot" && (
                <div className="sp-estimator-group">
                  <h3>3. Expected On-Site Duration</h3>
                  <div className="sp-hours-slider">
                    <input
                      type="range"
                      min={3}
                      max={8}
                      step={1}
                      value={bookingDraft.hoursSelected}
                      aria-label="Expected shoot duration in hours"
                      onChange={(e) =>
                        updateBookingDraft({ hoursSelected: Number(e.target.value) })
                      }
                    />
                    <span className="sp-hours-badge">{bookingDraft.hoursSelected} hrs</span>
                  </div>
                  <p style={{ fontSize: 12.5, marginTop: 8, opacity: 0.85 }}>
                    Base ₹10,000 includes 3 hours. Additional hours are billed at
                    ₹2,500–₹3,000/hr.
                  </p>
                </div>
              )}

              <div className="sp-estimator-group">
                <h3>Optional Add-Ons</h3>
                <div className="sp-addon-grid">
                  {compatibleAddOns.map((addon) => {
                    const selected = bookingDraft.addOnIds.includes(addon.id);
                    return (
                      <button
                        key={addon.id}
                        type="button"
                        className={`sp-addon-tile ${selected ? "is-selected" : ""}`}
                        onClick={() => toggleAddOn(addon.id)}
                      >
                        <div className="sp-addon-tile-top">
                          <strong>{addon.name}</strong>
                          <span className="sp-addon-price">+{formatINR(addon.price)}</span>
                        </div>
                        <p>{addon.description}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div style={{ display: "grid", gap: 18 }}>
              <div>
                <h2 style={{ fontSize: 26 }}>Schedule &amp; Venue</h2>
                <p style={{ fontSize: 13.5, opacity: 0.8, marginTop: 4 }}>
                  Pick a date and lighting window, or tap one of your saved profile
                  venues.
                </p>
              </div>

              {profile.savedLocations.length > 0 && (
                <div>
                  <div
                    style={{
                      fontSize: 12,
                      fontWeight: 600,
                      marginBottom: 8,
                      color: "var(--sp-cerulean)",
                    }}
                  >
                    Quick-fill from Saved Venues:
                  </div>
                  <div className="sp-saved-locations-bar">
                    {profile.savedLocations.map((loc) => (
                      <button
                        key={loc.id}
                        type="button"
                        className={`sp-chip-tab ${
                          bookingDraft.locationLabel === loc.label ? "is-active" : ""
                        }`}
                        onClick={() => applySavedLocation(loc)}
                      >
                        <Icon name="mapPin" size={14} />
                        <span>
                          {loc.label} ({loc.city})
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="sp-field-grid">
                <label className="sp-field is-full">
                  Project / Event Title
                  <input
                    value={bookingDraft.eventTitle}
                    onChange={(e) =>
                      updateBookingDraft({ eventTitle: e.target.value })
                    }
                    placeholder="e.g., Sangeet Golden Hour Highlights or Villa Walkthrough"
                  />
                </label>

                <label className="sp-field">
                  Preferred Shoot Date *
                  <input
                    type="date"
                    min={todayIso}
                    value={bookingDraft.shootDate}
                    onChange={(e) =>
                      updateBookingDraft({ shootDate: e.target.value })
                    }
                  />
                </label>

                <label className="sp-field">
                  Preferred Flight Window *
                  <select
                    value={bookingDraft.flightSlot}
                    onChange={(e) =>
                      updateBookingDraft({
                        flightSlot: e.target.value as FlightSlot,
                      })
                    }
                  >
                    {flightSlots.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="sp-field">
                  Venue Name / Label
                  <input
                    value={bookingDraft.locationLabel}
                    onChange={(e) =>
                      updateBookingDraft({ locationLabel: e.target.value })
                    }
                    placeholder="e.g., SeaBreeze Cliffside Lawn"
                  />
                </label>

                <label className="sp-field">
                  City *
                  <input
                    value={bookingDraft.city}
                    onChange={(e) => updateBookingDraft({ city: e.target.value })}
                    placeholder="e.g., Mumbai, Goa, Udaipur"
                  />
                </label>

                <label className="sp-field is-full">
                  Full Shoot Address *
                  <input
                    value={bookingDraft.address}
                    onChange={(e) =>
                      updateBookingDraft({ address: e.target.value })
                    }
                    placeholder="Street, landmark, pin code"
                  />
                </label>

                <label className="sp-field is-full">
                  Flight Environment
                  <select
                    value={bookingDraft.environment}
                    onChange={(e) =>
                      updateBookingDraft({
                        environment: e.target.value as
                          | "Outdoor"
                          | "Indoor / Courtyard"
                          | "Coastal / Waterfront",
                      })
                    }
                  >
                    <option value="Outdoor">Outdoor</option>
                    <option value="Coastal / Waterfront">Coastal / Waterfront</option>
                    <option value="Indoor / Courtyard">Indoor / Courtyard</option>
                  </select>
                </label>
              </div>
            </div>
          )}

          {step === 3 && (
            <div style={{ display: "grid", gap: 18 }}>
              <div>
                <h2 style={{ fontSize: 26 }}>Contact &amp; Creative Brief</h2>
                <p style={{ fontSize: 13.5, opacity: 0.8, marginTop: 4 }}>
                  Pre-filled from your customer profile. Adjust for this booking if
                  needed.
                </p>
              </div>

              <div className="sp-field-grid">
                <label className="sp-field">
                  Full Name *
                  <input
                    value={bookingDraft.customerName}
                    onChange={(e) =>
                      updateBookingDraft({ customerName: e.target.value })
                    }
                  />
                </label>

                <label className="sp-field">
                  Email Address *
                  <input
                    type="email"
                    value={bookingDraft.customerEmail}
                    onChange={(e) =>
                      updateBookingDraft({ customerEmail: e.target.value })
                    }
                  />
                </label>

                <label className="sp-field">
                  Phone / WhatsApp *
                  <input
                    value={bookingDraft.customerPhone}
                    onChange={(e) =>
                      updateBookingDraft({ customerPhone: e.target.value })
                    }
                  />
                </label>

                <label className="sp-field">
                  Organization / Brand (optional)
                  <input
                    value={bookingDraft.organization}
                    onChange={(e) =>
                      updateBookingDraft({ organization: e.target.value })
                    }
                  />
                </label>

                {!pricing.isCustomQuote && (
                  <label className="sp-field is-full">
                    Billing Preference
                    <select
                      value={bookingDraft.paymentPreference}
                      onChange={(e) =>
                        updateBookingDraft({
                          paymentPreference: e.target.value as
                            | "Pay on Confirmation"
                            | "Request Corporate Invoice"
                            | "Custom Quote Proposal",
                        })
                      }
                    >
                      <option value="Pay on Confirmation">Pay on Confirmation</option>
                      <option value="Request Corporate Invoice">
                        Request Corporate Invoice (GST)
                      </option>
                    </select>
                  </label>
                )}

                <label className="sp-field is-full">
                  Creative Brief &amp; Shot Notes
                  <textarea
                    value={bookingDraft.creativeBrief}
                    onChange={(e) =>
                      updateBookingDraft({ creativeBrief: e.target.value })
                    }
                    placeholder="Share key moments, angles, brand logos, or visual references..."
                  />
                </label>

                <label className="sp-field is-full">
                  Special Requirements (optional)
                  <input
                    value={bookingDraft.specialRequirements}
                    onChange={(e) =>
                      updateBookingDraft({ specialRequirements: e.target.value })
                    }
                    placeholder="e.g., Low-noise props, venue gate pass, rooftop safety access, DJ sync"
                  />
                </label>

                <label
                  className="sp-field is-full"
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 10,
                    fontWeight: 400,
                  }}
                >
                  <input
                    type="checkbox"
                    style={{ width: 18, minHeight: 18 }}
                    checked={bookingDraft.agreedToTerms}
                    onChange={(e) =>
                      updateBookingDraft({ agreedToTerms: e.target.checked })
                    }
                  />
                  <span>
                    I understand final airspace clearances and weather-related backup
                    windows are coordinated prior to flight.
                  </span>
                </label>
              </div>
            </div>
          )}

          {step === 4 && (
            <div style={{ display: "grid", gap: 18 }}>
              <div>
                <Pill>FINAL REVIEW</Pill>
                <h2 style={{ fontSize: 28, marginTop: 10 }}>
                  Confirm your booking details
                </h2>
                <p style={{ fontSize: 13.5, opacity: 0.8, marginTop: 4 }}>
                  Review everything below before generating your Sky Pulse confirmation
                  receipt.
                </p>
              </div>

              <div className="sp-detail-grid">
                <div className="sp-service-box">
                  <h3>Flight &amp; Package</h3>
                  <p style={{ fontWeight: 600, fontSize: 15 }}>
                    {bookingDraft.eventTitle.trim() ||
                      `${activeService.title} — ${bookingDraft.city}`}
                  </p>
                  <p style={{ fontSize: 13, marginTop: 6 }}>
                    Service: <strong>{activeService.title}</strong>
                  </p>
                  <p style={{ fontSize: 13, marginTop: 4 }}>
                    Package: <strong>{activePackage.title}</strong>
                  </p>
                  {selectedAddOns.length > 0 && (
                    <p style={{ fontSize: 12.5, marginTop: 6 }}>
                      Add-ons: {selectedAddOns.map((a) => a.name).join(", ")}
                    </p>
                  )}
                </div>

                <div className="sp-service-box">
                  <h3>Date &amp; Location</h3>
                  <p style={{ fontSize: 13 }}>
                    Date: <strong>{formatDisplayDate(bookingDraft.shootDate)}</strong>
                  </p>
                  <p style={{ fontSize: 13, marginTop: 4 }}>
                    Slot: <strong>{bookingDraft.flightSlot}</strong>
                  </p>
                  <p style={{ fontSize: 13, marginTop: 4 }}>
                    Venue:{" "}
                    <strong>
                      {bookingDraft.locationLabel || bookingDraft.city},{" "}
                      {bookingDraft.city}
                    </strong>
                  </p>
                  <p style={{ fontSize: 12, marginTop: 4, opacity: 0.8 }}>
                    {bookingDraft.address} ({bookingDraft.environment})
                  </p>
                </div>

                <div className="sp-service-box">
                  <h3>Customer Contact</h3>
                  <p style={{ fontSize: 13, fontWeight: 600 }}>
                    {bookingDraft.customerName}
                  </p>
                  <p style={{ fontSize: 12.5, marginTop: 4 }}>
                    {bookingDraft.customerEmail}
                  </p>
                  <p style={{ fontSize: 12.5, marginTop: 2 }}>
                    {bookingDraft.customerPhone}
                  </p>
                  {bookingDraft.organization && (
                    <p style={{ fontSize: 12.5, marginTop: 2 }}>
                      {bookingDraft.organization}
                    </p>
                  )}
                </div>

                <div className="sp-service-box">
                  <h3>Creative Brief &amp; Billing</h3>
                  <p style={{ fontSize: 12.5, lineHeight: 1.5 }}>
                    {bookingDraft.creativeBrief.trim() ||
                      "Standard aerial coverage aligned with selected package."}
                  </p>
                  {bookingDraft.specialRequirements.trim() && (
                    <p style={{ fontSize: 12, marginTop: 6 }}>
                      Special requirements: {bookingDraft.specialRequirements}
                    </p>
                  )}
                  <p style={{ fontSize: 12, marginTop: 8, fontWeight: 600 }}>
                    Mode: {bookingDraft.paymentPreference}
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="sp-wizard-footer">
            {step > 1 ? (
              <button
                type="button"
                className="sp-btn-secondary"
                onClick={() => {
                  setError("");
                  setStep((prev) => prev - 1);
                }}
              >
                Back
              </button>
            ) : (
              <button
                type="button"
                className="sp-btn-secondary"
                onClick={() => navigate({ page: "packages" })}
              >
                Compare Packages
              </button>
            )}

            {step < 4 ? (
              <button type="button" className="sp-button" onClick={handleNext}>
                Continue to Step {step + 1}
                <Icon name="arrow" size={17} />
              </button>
            ) : (
              <button
                type="button"
                className="sp-button"
                onClick={handleConfirmBooking}
              >
                {pricing.isCustomQuote
                  ? "Submit Quote Request"
                  : "Confirm Booking"}
                <Icon name="check" size={17} />
              </button>
            )}
          </div>
        </section>

        <aside className="sp-summary-panel" aria-label="Live booking summary">
          <div>
            <Pill>LIVE ESTIMATE</Pill>
            <h3 style={{ marginTop: 12 }}>{activePackage.title}</h3>
            <p style={{ fontSize: 12.5, opacity: 0.78, marginTop: 4 }}>
              {activeService.title} · {activePackage.caption}
            </p>
          </div>

          <div className="sp-summary-lines">
            <div className="sp-summary-line">
              <span>Base Package</span>
              <strong>{activePackage.priceLabel}</strong>
            </div>
            {pricing.extraHours > 0 && (
              <div className="sp-summary-line">
                <span>Extra {pricing.extraHours} hr(s)</span>
                <strong>
                  {formatEstimatedRange(pricing.extraHoursMin, pricing.extraHoursMax)}
                </strong>
              </div>
            )}
            {selectedAddOns.map((addon) => (
              <div key={addon.id} className="sp-summary-line">
                <span>{addon.name}</span>
                <strong>+{formatINR(addon.price)}</strong>
              </div>
            ))}
            {bookingDraft.shootDate && (
              <div className="sp-summary-line">
                <span>Date</span>
                <strong>{formatDisplayDate(bookingDraft.shootDate)}</strong>
              </div>
            )}
            {bookingDraft.city && (
              <div className="sp-summary-line">
                <span>City</span>
                <strong>{bookingDraft.city}</strong>
              </div>
            )}
          </div>

          <div className="sp-summary-total">
            <span>Estimated Total</span>
            <strong>
              {pricing.isCustomQuote
                ? "Custom Quote"
                : formatEstimatedRange(
                    pricing.estimatedTotalMin,
                    pricing.estimatedTotalMax
                  )}
            </strong>
          </div>

          <p style={{ fontSize: 11.5, opacity: 0.75, lineHeight: 1.5 }}>
            Standard Drone Shoot overtime beyond 3 hours is ₹2,500–₹3,000/hr. Booking
            is stored locally in your browser session.
          </p>
        </aside>
      </div>
    </main>
  );
}
