import { useMemo, useState } from "react";
import { useCustomer } from "../../context/CustomerContext";
import {
  bookingAddOns,
  faqsList,
  packagesList,
  servicesCatalog,
} from "../../data/sampleData";
import {
  calculatePricingBreakdown,
  formatEstimatedRange,
  formatINR,
} from "../../utils/pricing";
import { Pill } from "../common/Brand";
import { Icon } from "../common/Icon";

export function PackagesPage() {
  const { startBookingWithSelection, openDialog } = useCustomer();

  const [selectedPlanId, setSelectedPlanId] = useState<string>("pkg-standard-shoot");
  const [hours, setHours] = useState<number>(3);
  const [selectedAddOnIds, setSelectedAddOnIds] = useState<string[]>([]);

  const selectedPlan = useMemo(
    () => packagesList.find((p) => p.id === selectedPlanId) || packagesList[0],
    [selectedPlanId]
  );

  const availableAddOns = useMemo(
    () =>
      bookingAddOns.filter((addon) =>
        addon.applicableCategories.includes(selectedPlan.serviceCategory)
      ),
    [selectedPlan]
  );

  const selectedAddOns = useMemo(
    () => availableAddOns.filter((a) => selectedAddOnIds.includes(a.id)),
    [availableAddOns, selectedAddOnIds]
  );

  const pricing = useMemo(
    () => calculatePricingBreakdown(selectedPlan, hours, selectedAddOns),
    [selectedPlan, hours, selectedAddOns]
  );

  function handleSelectPlan(planId: string) {
    setSelectedPlanId(planId);
    const plan = packagesList.find((p) => p.id === planId);
    if (plan?.id === "pkg-standard-shoot") setHours(3);
    if (plan?.id === "pkg-full-day") setHours(8);
    setSelectedAddOnIds((prev) =>
      prev.filter((id) => {
        const addon = bookingAddOns.find((a) => a.id === id);
        return addon && plan ? addon.applicableCategories.includes(plan.serviceCategory) : false;
      })
    );
  }

  function toggleAddOn(id: string) {
    setSelectedAddOnIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  const matchedServiceId =
    servicesCatalog.find((s) => s.category === selectedPlan.serviceCategory)?.id ||
    "svc-drone-shoot";

  return (
    <main className="sp-subpage sp-content">
      <div className="sp-subpage-hero">
        <div className="sp-subpage-hero-copy">
          <Pill>PACKAGES &amp; PRICING</Pill>
          <h1>
            Pick your <em>perfect flight.</em>
          </h1>
          <p>
            Transparent aerial packages designed for clear planning. Standard Drone
            Shoots start at ₹10,000 for up to 3 hours, with optional full-day coverage
            and bespoke Drone Show or LED Ad quotes.
          </p>
        </div>

        <div className="sp-subpage-actions">
          <button
            type="button"
            className="sp-btn-secondary"
            onClick={() => openDialog("booking", selectedPlan.title)}
          >
            Quick Enquiry Draft
          </button>
          <button
            type="button"
            className="sp-button"
            onClick={() =>
              startBookingWithSelection({
                serviceId: matchedServiceId,
                packageId: selectedPlan.id,
                hoursSelected: hours,
                addOnIds: selectedAddOns.map((a) => a.id),
              })
            }
          >
            Book Selected Package
            <Icon name="arrow" size={17} />
          </button>
        </div>
      </div>

      <section className="sp-packages" style={{ width: "100%", marginInline: 0 }}>
        <div className="sp-plan-cards">
          {packagesList.map((plan) => {
            const isSelected = plan.id === selectedPlanId;
            return (
              <article
                key={plan.id}
                className={`sp-plan ${plan.featured ? "sp-plan-featured" : ""}`}
                onClick={() => handleSelectPlan(plan.id)}
                style={{
                  cursor: "pointer",
                  outline: isSelected ? "2px solid var(--sp-cerulean)" : undefined,
                  outlineOffset: isSelected ? "3px" : undefined,
                }}
              >
                {plan.featured && <span className="sp-popular">Featured Package</span>}
                <h3>{plan.title}</h3>
                <p className={`sp-price ${plan.featured ? "sp-price-range" : ""}`}>
                  {plan.priceLabel}
                </p>
                <p className="sp-plan-caption">{plan.caption}</p>
                <ul>
                  {plan.features.map((feature) => (
                    <li key={feature}>
                      <span className="sp-check">
                        <Icon name="check" size={11} />
                      </span>
                      {feature}
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  className={`sp-button ${!plan.featured ? "sp-button-dark" : ""}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    startBookingWithSelection({
                      serviceId:
                        servicesCatalog.find((s) => s.category === plan.serviceCategory)
                          ?.id || "svc-drone-shoot",
                      packageId: plan.id,
                      hoursSelected: isSelected ? hours : (plan.includedHours ?? 3),
                      addOnIds: isSelected ? selectedAddOns.map((a) => a.id) : [],
                    });
                  }}
                >
                  {plan.buttonLabel}
                  <Icon name="arrow" size={17} />
                </button>
              </article>
            );
          })}
        </div>
      </section>

      <section className="sp-packages-estimator" aria-labelledby="sp-estimator-heading">
        <div className="sp-card-surface sp-estimator-controls">
          <div>
            <Pill>FLIGHT ESTIMATE CALCULATOR</Pill>
            <h2 id="sp-estimator-heading" style={{ marginTop: 12 }}>
              Customize hours &amp; add-ons
            </h2>
          </div>

          <div className="sp-estimator-group">
            <h3>1. Choose Package Tier</h3>
            <div className="sp-radio-cards">
              {packagesList.map((plan) => (
                <button
                  key={plan.id}
                  type="button"
                  className={`sp-radio-card ${
                    selectedPlanId === plan.id ? "is-selected" : ""
                  }`}
                  onClick={() => handleSelectPlan(plan.id)}
                >
                  <strong>{plan.title}</strong>
                  <span>{plan.priceLabel}</span>
                </button>
              ))}
            </div>
          </div>

          {selectedPlan.id === "pkg-standard-shoot" && (
            <div className="sp-estimator-group">
              <h3>2. Shoot Duration (3-hour minimum included)</h3>
              <div className="sp-hours-slider">
                <input
                  type="range"
                  min={3}
                  max={8}
                  step={1}
                  value={hours}
                  aria-label="Shoot hours"
                  onChange={(e) => setHours(Number(e.target.value))}
                />
                <span className="sp-hours-badge">{hours} hrs</span>
              </div>
              <p style={{ fontSize: 12.5, marginTop: 8, opacity: 0.85 }}>
                {hours === 3
                  ? "Base ₹10,000 covers up to 3 hours on location."
                  : `Includes 3 base hours + ${hours - 3} additional hour${
                      hours - 3 > 1 ? "s" : ""
                    } at ₹2,500–₹3,000/hr.`}
              </p>
            </div>
          )}

          {selectedPlan.id === "pkg-full-day" && (
            <div className="sp-package-pricing-info" style={{ margin: 0 }}>
              <div className="sp-package-pricing-badge">
                <Icon name="sparkles" size={15} />
                <span>Full Day Coverage Included</span>
              </div>
              <p className="sp-package-pricing-note">{selectedPlan.pricingNote}</p>
            </div>
          )}

          {selectedPlan.isCustomQuote && (
            <div className="sp-package-pricing-info" style={{ margin: 0 }}>
              <div className="sp-package-pricing-badge">
                <Icon name="sparkles" size={15} />
                <span>Tailored Quotation</span>
              </div>
              <p className="sp-package-pricing-note">{selectedPlan.pricingNote}</p>
            </div>
          )}

          <div className="sp-estimator-group">
            <h3>
              {selectedPlan.id === "pkg-standard-shoot" ? "3." : "2."} Optional Creative
              Add-Ons
            </h3>
            <div className="sp-addon-grid">
              {availableAddOns.map((addon) => {
                const active = selectedAddOnIds.includes(addon.id);
                return (
                  <button
                    key={addon.id}
                    type="button"
                    className={`sp-addon-tile ${active ? "is-selected" : ""}`}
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

        <aside className="sp-summary-panel" aria-label="Estimated flight summary">
          <div>
            <Pill>ESTIMATE SUMMARY</Pill>
            <h3 style={{ marginTop: 12 }}>{selectedPlan.title}</h3>
          </div>

          <div className="sp-summary-lines">
            <div className="sp-summary-line">
              <span>Base Package</span>
              <strong>{selectedPlan.priceLabel}</strong>
            </div>
            {pricing.extraHours > 0 && (
              <div className="sp-summary-line">
                <span>Extra {pricing.extraHours} hr(s) (₹2,500–₹3,000/hr)</span>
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

          <p style={{ fontSize: 12, opacity: 0.78, lineHeight: 1.5 }}>
            No online payment is charged upfront. Confirm your date and creative brief
            in the next step.
          </p>

          <button
            type="button"
            className="sp-button"
            style={{ width: "100%" }}
            onClick={() =>
              startBookingWithSelection({
                serviceId: matchedServiceId,
                packageId: selectedPlan.id,
                hoursSelected: hours,
                addOnIds: selectedAddOns.map((a) => a.id),
              })
            }
          >
            Proceed to Booking
            <Icon name="arrow" size={17} />
          </button>
        </aside>
      </section>

      <section className="sp-card-surface sp-comparison-wrap">
        <Pill>SIDE-BY-SIDE COMPARISON</Pill>
        <h2 style={{ marginTop: 12, marginBottom: 14 }}>Compare package inclusions</h2>
        <table className="sp-comparison-table">
          <thead>
            <tr>
              <th>Inclusion</th>
              <th>Standard Drone Shoot</th>
              <th>Full Day Drone Rental</th>
              <th>Drone Show &amp; LED Ads</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Starting Price</td>
              <td>₹10,000</td>
              <td>₹30,000</td>
              <td>Custom Quote</td>
            </tr>
            <tr>
              <td>Coverage Window</td>
              <td>Up to 3 hours</td>
              <td>Full day (up to 8 hours)</td>
              <td>Event-specific schedule</td>
            </tr>
            <tr>
              <td>Extra Hour Rate</td>
              <td>₹2,500 – ₹3,000 / hr</td>
              <td>Full day covered</td>
              <td>Quoted per show/rotation</td>
            </tr>
            <tr>
              <td>Certified Pilot &amp; Gear</td>
              <td>Included</td>
              <td>Dedicated pilot + multi-battery kit</td>
              <td>Swarm flight crew &amp; safety lead</td>
            </tr>
            <tr>
              <td>Turnaround Time</td>
              <td>48 hours cloud delivery</td>
              <td>48 hours priority delivery</td>
              <td>Pre-viz + live event execution</td>
            </tr>
          </tbody>
        </table>
      </section>

      <section className="sp-card-surface" style={{ marginTop: 28 }}>
        <Pill>PRICING FAQ</Pill>
        <h2 style={{ marginTop: 12, marginBottom: 8 }}>Transparent billing answers</h2>
        <div className="sp-faq-list" style={{ margin: "12px 0 0" }}>
          {faqsList.map((faq) => (
            <details key={faq.id}>
              <summary>
                {faq.question}
                <span>+</span>
              </summary>
              <p>{faq.answer}</p>
            </details>
          ))}
        </div>
      </section>
    </main>
  );
}
