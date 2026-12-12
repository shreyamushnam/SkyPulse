import { useState } from "react";
import { useCustomer } from "../../context/CustomerContext";
import { faqsList, servicesCatalog } from "../../data/sampleData";
import type { ServiceCategory } from "../../types/customer";
import { Pill } from "../common/Brand";
import { Icon } from "../common/Icon";

const categoryTabs: Array<{ id: ServiceCategory; label: string }> = [
  { id: "all", label: "All Services" },
  { id: "shoot", label: "Drone Shoot" },
  { id: "show", label: "Drone Shows" },
  { id: "ads", label: "LED Advertising" },
];

export function ServicesPage() {
  const { navigate, startBookingWithSelection, openDialog } = useCustomer();
  const [selectedCategory, setSelectedCategory] = useState<ServiceCategory>("all");

  const filteredServices =
    selectedCategory === "all"
      ? servicesCatalog
      : servicesCatalog.filter((svc) => svc.category === selectedCategory);

  return (
    <main className="sp-subpage sp-content">
      <div className="sp-subpage-hero">
        <div className="sp-subpage-hero-copy">
          <Pill>OUR SERVICES</Pill>
          <h1>
            Every moment. <em>Every angle.</em>
          </h1>
          <p>
            From intimate architectural walkthroughs and luxury destination weddings to
            hundreds of synchronized sky drones and airborne LED displays, every flight is
            flown by DGCA-certified pilots with cinema-grade precision.
          </p>
        </div>

        <div className="sp-subpage-actions">
          <button
            type="button"
            className="sp-btn-secondary"
            onClick={() => navigate({ page: "packages" })}
          >
            Compare Packages
          </button>
          <button
            type="button"
            className="sp-button"
            onClick={() => startBookingWithSelection()}
          >
            Book Your Shoot
            <Icon name="arrow" size={17} />
          </button>
        </div>
      </div>

      <div className="sp-filter-row" role="tablist" aria-label="Filter SkyPulse services">
        {categoryTabs.map((tab) => {
          const count =
            tab.id === "all"
              ? servicesCatalog.length
              : servicesCatalog.filter((s) => s.category === tab.id).length;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={selectedCategory === tab.id}
              className={`sp-chip-tab ${selectedCategory === tab.id ? "is-active" : ""}`}
              onClick={() => setSelectedCategory(tab.id)}
            >
              <span>{tab.label}</span>
              <span className="sp-chip-count">{count}</span>
            </button>
          );
        })}
      </div>

      <div className="sp-services-catalog">
        {filteredServices.map((service, index) => (
          <article key={service.id} className="sp-service-detail-card">
            <div className="sp-service-detail-media">
              <img src={service.image.src} alt={service.image.alt} loading="lazy" />
              <span className="sp-service-detail-badge">
                {String(index + 1).padStart(2, "0")} · {service.shortDescription}
              </span>
              <span className="sp-service-detail-price-tag">
                From {service.startingPrice}
              </span>
            </div>

            <div className="sp-service-detail-body">
              <div className="sp-service-detail-head">
                <div className="sp-service-detail-title">
                  <span className="sp-service-icon-box">
                    <Icon name={service.icon} size={22} />
                  </span>
                  <h2>{service.title}</h2>
                </div>
              </div>

              <p className="sp-service-detail-desc">{service.fullDescription}</p>

              <div className="sp-service-columns">
                <div className="sp-service-box">
                  <h3>Ideal For</h3>
                  <ul>
                    {service.idealFor.map((item) => (
                      <li key={item}>
                        <span className="sp-check">
                          <Icon name="check" size={11} />
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="sp-service-box">
                  <h3>What You Receive</h3>
                  <ul>
                    {service.deliverables.map((item) => (
                      <li key={item}>
                        <span className="sp-check">
                          <Icon name="check" size={11} />
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="sp-spec-grid">
                {service.equipmentSpecs.map((spec) => (
                  <div key={spec.label} className="sp-spec-item">
                    <span>{spec.label}</span>
                    <strong>{spec.value}</strong>
                  </div>
                ))}
              </div>

              <div className="sp-service-detail-foot">
                <button
                  type="button"
                  className="sp-button"
                  onClick={() =>
                    startBookingWithSelection({
                      serviceId: service.id,
                      packageId: service.recommendedPackageId,
                    })
                  }
                >
                  Book This Service
                  <Icon name="arrow" size={17} />
                </button>
                <button
                  type="button"
                  className="sp-btn-secondary"
                  onClick={() => openDialog("booking", service.title)}
                >
                  Quick Enquiry Draft
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      <section className="sp-card-surface" style={{ marginTop: 32 }}>
        <Pill>OPERATIONAL GUIDANCE</Pill>
        <h2 style={{ marginTop: 12, marginBottom: 8 }}>Common service questions</h2>
        <div className="sp-faq-list" style={{ margin: "12px 0 0" }}>
          {faqsList
            .filter((item) => item.topic !== "pricing")
            .map((faq) => (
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
