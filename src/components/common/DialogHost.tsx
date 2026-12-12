import React, { startTransition, useEffect, useRef, useState } from "react";
import { useCustomer } from "../../context/CustomerContext";
import {
  faqsList,
  packagesList,
  servicesCatalog,
  workShowcase,
} from "../../data/sampleData";
import { Pill } from "./Brand";
import { Icon } from "./Icon";

export function DialogHost() {
  const {
    dialogKind,
    dialogService,
    galleryIndex,
    setGalleryIndex,
    openDialog,
    closeDialog,
    navigate,
    startBookingWithSelection,
  } = useCustomer();

  const dialogRef = useRef<HTMLDialogElement>(null);
  const [selectedService, setSelectedService] = useState(dialogService);
  const [draft, setDraft] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setSelectedService(dialogService);
    setDraft("");
    setCopied(false);
  }, [dialogService, dialogKind]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (dialogKind && !dialog.open) dialog.showModal();
    if (!dialogKind && dialog.open) dialog.close();
  }, [dialogKind]);

  function prepareEnquiry(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const svc = String(form.get("service") || selectedService);
    const pricingDetail =
      svc === "Standard Drone Shoot"
        ? "Standard Drone Shoot (₹10,000 up to 3 hrs; extra hours charged at ₹2,500–₹3,000/hr)"
        : svc === "Full Day Drone Rental"
          ? "Full Day Drone Rental (₹30,000 full-day service)"
          : svc;
    const text = `SKY PULSE — Shoot enquiry\n\nName: ${form.get("name")}\nEmail: ${form.get("email")}\nPackage / Service: ${pricingDetail}\nPreferred date: ${form.get("date") || "Flexible"}\nLocation: ${form.get("location")}\n\nProject: ${form.get("message") || "I would like to discuss my shoot."}`;
    startTransition(() => {
      setDraft(text);
      setCopied(false);
    });
  }

  async function copyDraft() {
    if (typeof navigator === "undefined") return;
    try {
      await navigator.clipboard.writeText(draft);
      startTransition(() => setCopied(true));
    } catch {
      startTransition(() => setCopied(false));
    }
  }

  const serviceOptions = Array.from(
    new Set([
      ...servicesCatalog.map((s) => s.title),
      ...packagesList.map((p) => p.title),
      selectedService,
    ])
  );

  const activeWork = workShowcase[galleryIndex % workShowcase.length];

  return (
    <dialog
      ref={dialogRef}
      className={`sp-dialog ${dialogKind === "gallery" ? "sp-gallery-dialog" : ""}`}
      onCancel={(event) => {
        event.preventDefault();
        closeDialog();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) closeDialog();
      }}
      aria-labelledby="sp-dialog-title"
    >
      <div className="sp-dialog-panel">
        <button
          type="button"
          className="sp-dialog-close"
          onClick={closeDialog}
          aria-label="Close dialog"
        >
          <Icon name="close" size={22} />
        </button>

        {dialogKind === "booking" && (
          <>
            <Pill>LET'S TAKE FLIGHT</Pill>
            <h2 id="sp-dialog-title">
              Your vision.
              <br />
              <em>A new perspective.</em>
            </h2>
            <p className="sp-dialog-lead">
              Prepare a quick enquiry draft below, or launch our full 4-step booking flow
              to confirm your date and package.
            </p>

            <div className="sp-dialog-quick-switch">
              <button
                type="button"
                className="sp-button"
                onClick={() => {
                  closeDialog();
                  const matchedService = servicesCatalog.find(
                    (s) => s.title === selectedService
                  );
                  const matchedPlan = packagesList.find(
                    (p) => p.title === selectedService
                  );
                  startBookingWithSelection({
                    serviceId: matchedService?.id,
                    packageId: matchedPlan?.id,
                  });
                }}
              >
                Open Full Booking Flow
                <Icon name="arrow" size={17} />
              </button>
            </div>

            {selectedService === "Standard Drone Shoot" && (
              <div className="sp-package-pricing-info">
                <div className="sp-package-pricing-badge">
                  <Icon name="sparkles" size={15} />
                  <span>Package Details · Standard Drone Shoot</span>
                </div>
                <div className="sp-package-pricing-rate">
                  Base Price: <strong>₹10,000</strong> (Includes up to 3 hours of coverage)
                </div>
                <div className="sp-package-pricing-extra">
                  <strong>Additional Hour Charges: ₹2,500 – ₹3,000 per hour</strong>
                </div>
                <p className="sp-package-pricing-note">
                  The ₹10,000 package includes up to 3 hours of professional shoot
                  coverage. Any additional hours will be charged separately at
                  ₹2,500–₹3,000 per hour.
                </p>
              </div>
            )}

            {selectedService === "Full Day Drone Rental" && (
              <div className="sp-package-pricing-info">
                <div className="sp-package-pricing-badge">
                  <Icon name="sparkles" size={15} />
                  <span>Package Details · Full Day Drone Rental</span>
                </div>
                <div className="sp-package-pricing-rate">
                  Package Rate: <strong>₹30,000</strong>
                </div>
                <p className="sp-package-pricing-note">
                  Includes complete full-day drone rental, dedicated professional pilot
                  coverage, pro-grade equipment, and high-quality footage & deliverables.
                </p>
              </div>
            )}

            {!draft ? (
              <form className="sp-enquiry-form" onSubmit={prepareEnquiry}>
                <div className="sp-form-row">
                  <label>
                    Your name
                    <input name="name" autoComplete="name" required placeholder="Full name" />
                  </label>
                  <label>
                    Email address
                    <input
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                      placeholder="you@example.com"
                    />
                  </label>
                </div>
                <div className="sp-form-row">
                  <label>
                    I'm interested in
                    <select
                      name="service"
                      value={selectedService}
                      onChange={(e) => setSelectedService(e.target.value)}
                    >
                      {serviceOptions.map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Preferred date
                    <input name="date" type="date" />
                  </label>
                </div>
                <label>
                  Shoot location
                  <input name="location" required placeholder="City or venue" />
                </label>
                <label>
                  Tell us about your project
                  <textarea
                    name="message"
                    rows={3}
                    placeholder="The occasion, the idea, the view you have in mind…"
                  />
                </label>
                <button className="sp-button sp-form-submit" type="submit">
                  Prepare My Enquiry
                  <Icon name="arrow" size={18} />
                </button>
                <p className="sp-form-note">
                  Prepare your enquiry first. No payment is collected here.
                </p>
              </form>
            ) : (
              <div className="sp-enquiry-ready">
                <h3>Your enquiry is ready.</h3>
                <p>
                  Review your details, then share them with the Sky Pulse team to discuss
                  your shoot.
                </p>
                <pre>{draft}</pre>
                <div className="sp-draft-actions">
                  <button type="button" className="sp-button" onClick={copyDraft}>
                    <Icon name={copied ? "check" : "copy"} size={17} />
                    {copied ? "Enquiry Copied" : "Copy Enquiry"}
                  </button>
                  <a
                    className="sp-button sp-button-dark"
                    href={`mailto:bookings@skypulse.in?subject=${encodeURIComponent(
                      "Sky Pulse — Shoot enquiry"
                    )}&body=${encodeURIComponent(draft)}`}
                  >
                    Open Email
                    <Icon name="arrow" size={17} />
                  </a>
                  <button
                    type="button"
                    className="sp-text-link"
                    onClick={() => startTransition(() => setDraft(""))}
                  >
                    Edit details
                  </button>
                </div>
              </div>
            )}
          </>
        )}

        {dialogKind === "faq" && (
          <>
            <Pill>A LITTLE FLIGHT GUIDANCE</Pill>
            <h2 id="sp-dialog-title">
              Good questions.
              <br />
              <em>Clear answers.</em>
            </h2>
            <div className="sp-faq-list">
              {faqsList.map((item) => (
                <details key={item.id}>
                  <summary>
                    {item.question}
                    <span>+</span>
                  </summary>
                  <p>{item.answer}</p>
                </details>
              ))}
            </div>
            <button
              type="button"
              className="sp-button"
              onClick={() => {
                closeDialog();
                startBookingWithSelection();
              }}
            >
              Plan Your Shoot
              <Icon name="arrow" size={17} />
            </button>
          </>
        )}

        {dialogKind === "services" && (
          <>
            <Pill>OUR SERVICES</Pill>
            <h2 id="sp-dialog-title">
              Every moment.
              <br />
              <em>Every angle.</em>
            </h2>
            <div className="sp-service-list">
              {servicesCatalog.map((service) => (
                <button
                  key={service.id}
                  type="button"
                  onClick={() => {
                    closeDialog();
                    startBookingWithSelection({
                      serviceId: service.id,
                      packageId: service.recommendedPackageId,
                    });
                  }}
                >
                  <Icon name={service.icon} size={28} />
                  <span>
                    <strong>{service.title}</strong>
                    <span>{service.shortDescription}</span>
                  </span>
                  <Icon name="arrow" size={20} />
                </button>
              ))}
            </div>
            <div style={{ marginTop: 18 }}>
              <button
                type="button"
                className="sp-text-link"
                onClick={() => {
                  closeDialog();
                  navigate({ page: "services" });
                }}
              >
                Open Full Services Catalog
                <Icon name="arrow" size={17} />
              </button>
            </div>
          </>
        )}

        {dialogKind === "gallery" && activeWork && (
          <>
            <div className="sp-gallery-image">
              <img src={activeWork.image.src} alt={activeWork.image.alt} />
            </div>
            <div className="sp-gallery-caption">
              <div>
                <Pill>OUR WORK</Pill>
                <h2 id="sp-dialog-title">{activeWork.title}</h2>
                <p>
                  {activeWork.category} · {activeWork.location}
                </p>
              </div>
              <div className="sp-gallery-controls">
                <button
                  type="button"
                  aria-label="Previous project"
                  onClick={() =>
                    startTransition(() =>
                      setGalleryIndex(
                        (galleryIndex - 1 + workShowcase.length) % workShowcase.length
                      )
                    )
                  }
                >
                  <Icon name="arrow" style={{ transform: "rotate(180deg)" }} />
                </button>
                <span>
                  {(galleryIndex % workShowcase.length) + 1} / {workShowcase.length}
                </span>
                <button
                  type="button"
                  aria-label="Next project"
                  onClick={() =>
                    startTransition(() =>
                      setGalleryIndex((galleryIndex + 1) % workShowcase.length)
                    )
                  }
                >
                  <Icon name="arrow" />
                </button>
              </div>
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
                gap: 10,
                padding: "16px 16px 0",
              }}
            >
              {workShowcase.map((item, idx) => {
                const isSelected = idx === galleryIndex % workShowcase.length;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setGalleryIndex(idx)}
                    style={{
                      borderRadius: 10,
                      overflow: "hidden",
                      height: 64,
                      border: isSelected
                        ? "2px solid var(--sp-cerulean)"
                        : "1px solid rgba(20, 34, 61, 0.16)",
                      opacity: isSelected ? 1 : 0.7,
                    }}
                    aria-label={`Select ${item.title}`}
                  >
                    <img
                      src={item.image.src}
                      alt={item.title}
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                  </button>
                );
              })}
            </div>
            <div style={{ padding: "16px 16px 0", display: "flex", gap: 12 }}>
              <button
                type="button"
                className="sp-button"
                onClick={() => {
                  closeDialog();
                  startBookingWithSelection();
                }}
              >
                Book Similar Shoot
                <Icon name="arrow" size={17} />
              </button>
            </div>
          </>
        )}

        {dialogKind === "social" && (
          <>
            <Pill>FOLLOW THE FLIGHT</Pill>
            <h2 id="sp-dialog-title">
              Stay close to
              <br />
              <em>what's next.</em>
            </h2>
            <p className="sp-dialog-lead">
              Our social channels are taking flight. In the meantime, let's talk about
              your next aerial experience.
            </p>
            <button
              type="button"
              className="sp-button"
              onClick={() => openDialog("booking")}
            >
              Talk to Our Team
              <Icon name="arrow" size={17} />
            </button>
          </>
        )}

        {dialogKind === "privacy" && (
          <>
            <Pill>PRIVACY</Pill>
            <h2 id="sp-dialog-title">
              Your enquiry.
              <br />
              <em>Your choice.</em>
            </h2>
            <div className="sp-policy">
              <p>
                Customer profile details, saved locations, and bookings in this preview
                remain locally inside your browser using localStorage. No external server
                receives your data.
              </p>
              <p>
                Copying an enquiry places it on your device's clipboard. If an email option
                is available, it opens your email application; you decide whether to send
                it.
              </p>
              <p>
                This website displays externally hosted photography and Google Fonts.
                Their providers may receive normal connection information when assets load.
              </p>
            </div>
          </>
        )}

        {dialogKind === "terms" && (
          <>
            <Pill>BOOKING INFORMATION</Pill>
            <h2 id="sp-dialog-title">
              A clear plan.
              <br />
              <em>A better flight.</em>
            </h2>
            <div className="sp-policy">
              <p>
                Standard Drone Shoots start at ₹10,000 for up to 3 hours, with additional
                hours billed at ₹2,500–₹3,000/hr. Full Day Drone Rentals are ₹30,000.
              </p>
              <p>
                Confirm final airspace permissions, weather backups, deliverables, and
                cancellation timelines with the Sky Pulse team prior to flight day.
              </p>
              <p>
                Drone shows and LED advertising require a tailored quotation and venue
                safety sign-off.
              </p>
            </div>
            <button
              type="button"
              className="sp-button"
              onClick={() => {
                closeDialog();
                startBookingWithSelection();
              }}
            >
              Discuss Your Shoot
              <Icon name="arrow" size={17} />
            </button>
          </>
        )}
      </div>
    </dialog>
  );
}
