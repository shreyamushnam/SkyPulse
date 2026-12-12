import React, { startTransition, useEffect, useRef, useState } from "react";
import { useCustomer } from "../../context/CustomerContext";
import {
  brandAssets,
  packagesList,
  photos,
  servicesCatalog,
  testimonialsList,
  workShowcase,
} from "../../data/sampleData";
import { formatDisplayDate } from "../../utils/pricing";
import { Pill } from "../common/Brand";
import { Icon } from "../common/Icon";

export function HomePage() {
  const {
    navigate,
    scrollToHomeSection,
    openDialog,
    setGalleryIndex,
    startBookingWithSelection,
    profile,
    bookings,
    reducedMotion,
    setReducedMotion,
    videoPaused,
    setVideoPaused,
  } = useCustomer();

  const videoRef = useRef<HTMLVideoElement>(null);
  const [quoteIndex, setQuoteIndex] = useState(0);

  const activeBookings = bookings.filter(
    (b) => b.status === "Confirmed" || b.status === "Quote Requested"
  );
  const nextBooking = activeBookings[0];

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    if (videoPaused || reducedMotion) {
      el.pause();
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          void el.play().catch(() => {});
        } else {
          el.pause();
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [videoPaused, reducedMotion]);

  const visibleQuotes = [
    testimonialsList[quoteIndex % testimonialsList.length],
    testimonialsList[(quoteIndex + 1) % testimonialsList.length],
  ];

  const benefits: Array<[
    "shield" | "camera" | "sliders" | "bolt",
    string,
  ]> = [
    ["shield", "Certified\nDrone Pilots"],
    ["camera", "Pro-Grade\nEquipment"],
    ["shield", "Safety\nFirst"],
    ["sliders", "Customised\nSolutions"],
    ["bolt", "Fast & Reliable\nDelivery"],
  ];

  return (
    <main>
      <section id="sp-home" className="sp-hero" aria-label="Sky Pulse aerial experiences">
        <div className="sp-hero-media" aria-hidden="true">
          <img
            className="sp-hero-poster"
            src={brandAssets.heroPoster}
            alt=""
            fetchPriority="high"
          />
          <video
            ref={videoRef}
            src={brandAssets.heroVideo}
            poster={brandAssets.heroPoster}
            autoPlay={!reducedMotion && !videoPaused}
            loop
            muted
            playsInline
            preload="auto"
            disablePictureInPicture
            tabIndex={-1}
          />
          <div className="sp-hero-shade" />
        </div>

        <div className="sp-hero-content sp-content">
          <div className="sp-hero-copy">
            <h1>
              See the world from a<em>different angle.</em>
            </h1>
            <p>
              Premium drone photography, cinematic videography and aerial experiences.
            </p>
            <div className="sp-hero-buttons">
              <button
                type="button"
                className="sp-button"
                onClick={() => startBookingWithSelection()}
              >
                Book Your Shoot
                <Icon name="arrow" size={17} />
              </button>
              <button
                type="button"
                className="sp-button sp-button-hero-work"
                onClick={() => {
                  setGalleryIndex(0);
                  openDialog("gallery");
                }}
              >
                <Icon name="play" size={15} />
                Explore Our Work
              </button>
            </div>
          </div>
        </div>

        <button
          type="button"
          className="sp-scroll"
          onClick={() => scrollToHomeSection("services")}
        >
          <span className="sp-mouse">
            <i />
          </span>
          Scroll Down
        </button>

        <button
          type="button"
          className="sp-video-toggle"
          aria-label={
            videoPaused || reducedMotion
              ? "Play background video"
              : "Pause background video"
          }
          onClick={() => {
            if (reducedMotion) startTransition(() => setReducedMotion(false));
            startTransition(() => setVideoPaused(reducedMotion ? false : !videoPaused));
          }}
        >
          <Icon name={videoPaused || reducedMotion ? "play" : "pause"} size={15} />
        </button>
      </section>

      <section
        id="sp-customer-hub"
        className="sp-customer-bar"
        aria-label="Customer portal quick access"
      >
        <div className="sp-customer-bar-inner sp-content">
          <div className="sp-customer-bar-meta">
            <Pill>CUSTOMER PORTAL</Pill>
            <div>
              <strong>
                Welcome back, {profile.fullName.split(" ")[0]} · {activeBookings.length}{" "}
                upcoming booking{activeBookings.length === 1 ? "" : "s"}
              </strong>
              <span>
                {nextBooking
                  ? `Next shoot: ${nextBooking.eventTitle} (${formatDisplayDate(
                      nextBooking.shootDate
                    )})`
                  : "Plan a shoot, manage saved venues, or review booking history"}
              </span>
            </div>
          </div>

          <div className="sp-customer-bar-links">
            <button
              type="button"
              className="sp-customer-link-pill"
              onClick={() => navigate({ page: "services" })}
            >
              <Icon name="camera" size={14} />
              Services
            </button>
            <button
              type="button"
              className="sp-customer-link-pill"
              onClick={() => navigate({ page: "packages" })}
            >
              <Icon name="sliders" size={14} />
              Packages &amp; Pricing
            </button>
            <button
              type="button"
              className="sp-customer-link-pill is-highlight"
              onClick={() => startBookingWithSelection()}
            >
              <Icon name="calendar" size={14} />
              Book Shoot
            </button>
            <button
              type="button"
              className="sp-customer-link-pill"
              onClick={() => navigate({ page: "bookings" })}
            >
              <Icon name="clock" size={14} />
              My Bookings ({bookings.length})
            </button>
            <button
              type="button"
              className="sp-customer-link-pill"
              onClick={() => navigate({ page: "profile" })}
            >
              <Icon name="user" size={14} />
              Profile
            </button>
          </div>
        </div>
      </section>

      <section
        id="sp-services"
        className="sp-services sp-content sp-section-grid"
        aria-labelledby="sp-services-heading"
      >
        <div className="sp-intro">
          <Pill>OUR SERVICES</Pill>
          <h2 id="sp-services-heading">
            Every moment. <em>Every angle.</em>
          </h2>
          <p>
            From weddings to wide-scale events, explore our range of drone services.
          </p>
          <button
            type="button"
            className="sp-text-link"
            onClick={() => navigate({ page: "services" })}
          >
            View All Services
            <Icon name="arrow" size={17} />
          </button>
        </div>

        <div className="sp-service-cards">
          {servicesCatalog.map((service, i) => (
            <button
              key={service.id}
              type="button"
              className="sp-service-card"
              onClick={() =>
                startBookingWithSelection({
                  serviceId: service.id,
                  packageId: service.recommendedPackageId,
                })
              }
              aria-label={`Book ${service.title}`}
            >
              <img src={service.image.src} alt={service.image.alt} loading="lazy" />
              <span className="sp-card-shade" />
              <span className="sp-service-copy">
                <Icon name={service.icon} size={30} />
                <strong>
                  {String(i + 1).padStart(2, "0")}. {service.title}
                </strong>
                <span>{service.shortDescription}</span>
              </span>
              <span className="sp-circle-arrow">
                <Icon name="arrow" size={18} />
              </span>
            </button>
          ))}
        </div>
      </section>

      <section
        id="sp-packages"
        className="sp-packages"
        aria-labelledby="sp-packages-heading"
      >
        <div className="sp-package-inner sp-section-grid">
          <div className="sp-intro">
            <Pill>PACKAGES</Pill>
            <h2 id="sp-packages-heading">
              Pick your <br />
              perfect flight.
            </h2>
            <p>Flexible packages for every vision.</p>
            <button
              type="button"
              className="sp-text-link"
              onClick={() => navigate({ page: "packages" })}
            >
              View Packages &amp; Estimator
              <Icon name="arrow" size={17} />
            </button>
          </div>

          <div className="sp-plan-cards">
            {packagesList.map((plan) => (
              <article
                key={plan.id}
                className={`sp-plan ${plan.featured ? "sp-plan-featured" : ""}`}
                onClick={(e) => {
                  if ((e.target as HTMLElement).closest("button")) return;
                  startBookingWithSelection({ packageId: plan.id });
                }}
                style={{ cursor: "pointer" }}
              >
                {plan.featured && <span className="sp-popular">Featured Package</span>}
                <h3>{plan.title}</h3>
                <p className="sp-price">{plan.priceLabel}</p>
                <p className="sp-plan-caption">{plan.caption}</p>
                <ul>
                  {plan.features.slice(0, 3).map((feature) => (
                    <li key={feature}>
                      <span className="sp-check">
                        <Icon name="check" size={11} />
                      </span>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  className={`sp-button ${!plan.featured ? "sp-button-dark" : ""}`}
                  onClick={() => startBookingWithSelection({ packageId: plan.id })}
                >
                  {plan.buttonLabel}
                  <Icon name="arrow" size={17} />
                </button>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section
        id="sp-about"
        className="sp-about sp-content"
        aria-labelledby="sp-about-heading"
      >
        <div className="sp-intro">
          <Pill>WHY SKY PULSE</Pill>
          <h2 id="sp-about-heading">
            More than just
            <br />
            <em>aerial footage.</em>
          </h2>
          <p>
            With cutting-edge technology and experienced pilots, we bring your vision to
            life — safely and beautifully.
          </p>
        </div>

        <div className="sp-benefits">
          {benefits.map(([icon, label]) => (
            <div className="sp-benefit" key={label}>
              <Icon name={icon} size={32} />
              <span>
                {label.split("\n").map((line, idx) => (
                  <React.Fragment key={line}>
                    {idx > 0 && <br />}
                    {line}
                  </React.Fragment>
                ))}
              </span>
            </div>
          ))}
        </div>

        <div className="sp-pilot-frame">
          <img src={photos.pilot.src} alt={photos.pilot.alt} loading="lazy" />
          <span className="sp-pilot-label">
            <span className="sp-status-dot" />A different perspective.
          </span>
        </div>
      </section>

      <section
        id="sp-work"
        className="sp-work sp-content sp-section-grid"
        aria-labelledby="sp-work-heading"
      >
        <div className="sp-intro">
          <Pill>OUR WORK</Pill>
          <h2 id="sp-work-heading">
            The view <br />
            speaks for itself.
          </h2>
          <button
            type="button"
            className="sp-text-link"
            onClick={() => {
              startTransition(() => setGalleryIndex(0));
              openDialog("gallery");
            }}
          >
            Explore More
            <Icon name="arrow" size={17} />
          </button>
        </div>

        <div className="sp-work-grid">
          {workShowcase.map((item, i) => (
            <button
              key={item.id}
              type="button"
              className="sp-work-card"
              onClick={() => {
                startTransition(() => setGalleryIndex(i));
                openDialog("gallery");
              }}
              aria-label={`View ${item.title}`}
            >
              <img src={item.image.src} alt={item.image.alt} loading="lazy" />
              <span className="sp-work-hover">
                <span>{item.title}</span>
                <Icon name="diagonal" size={18} />
              </span>
            </button>
          ))}
        </div>
      </section>

      <section
        className="sp-testimonials sp-content sp-section-grid"
        aria-labelledby="sp-testimonials-heading"
      >
        <div className="sp-intro">
          <Pill>TESTIMONIALS</Pill>
          <h2 id="sp-testimonials-heading">
            Experiences <br />
            worth sharing.
          </h2>
        </div>

        <div className="sp-quote-area" aria-live="polite">
          <div className="sp-quote-grid">
            {visibleQuotes.map((q, i) => (
              <figure className="sp-quote-card" key={`${q.id}-${i}`}>
                <img src={q.avatar.src} alt={q.avatar.alt} loading="lazy" />
                <div>
                  <blockquote>“{q.quote}”</blockquote>
                  <figcaption>
                    <strong>{q.name}</strong>
                    <span>{q.role}</span>
                  </figcaption>
                </div>
              </figure>
            ))}
          </div>
          <div className="sp-quote-controls">
            <button
              type="button"
              aria-label="Next testimonial"
              onClick={() =>
                startTransition(() =>
                  setQuoteIndex((prev) => (prev + 1) % testimonialsList.length)
                )
              }
            >
              <Icon name="arrow" size={17} />
            </button>
            <button
              type="button"
              aria-label="Previous testimonial"
              onClick={() =>
                startTransition(() =>
                  setQuoteIndex(
                    (prev) =>
                      (prev - 1 + testimonialsList.length) % testimonialsList.length
                  )
                )
              }
            >
              <Icon name="arrow" size={17} style={{ transform: "rotate(180deg)" }} />
            </button>
          </div>
        </div>
      </section>

      <section className="sp-final-cta" aria-labelledby="sp-cta-heading">
        <img src={photos.mountains.src} alt={photos.mountains.alt} loading="lazy" />
        <div className="sp-final-shade" />
        <div className="sp-final-content">
          <div>
            <h2 id="sp-cta-heading">Ready to see things differently?</h2>
            <p>Let's capture something extraordinary from above.</p>
          </div>
          <div className="sp-final-buttons">
            <button
              type="button"
              className="sp-button"
              onClick={() => startBookingWithSelection()}
            >
              Book Your Drone Shoot
              <Icon name="arrow" size={17} />
            </button>
            <button
              type="button"
              className="sp-button-outline"
              onClick={() => openDialog("booking")}
            >
              Talk to Our Team
              <Icon name="arrow" size={17} />
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
