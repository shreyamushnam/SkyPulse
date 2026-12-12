import { useCustomer } from "../../context/CustomerContext";
import type { IconName } from "../../types/customer";
import { Brand } from "../common/Brand";
import { Icon } from "../common/Icon";

export function Footer() {
  const {
    navigate,
    openDialog,
    setGalleryIndex,
    startBookingWithSelection,
  } = useCustomer();

  const socialItems: Array<{ icon: IconName; label: string }> = [
    { icon: "instagram", label: "Instagram" },
    { icon: "youtube", label: "YouTube" },
    { icon: "linkedin", label: "LinkedIn" },
    { icon: "x", label: "X" },
  ];

  const experienceLinks = [
    { label: "Drone Shoot", onClick: () => navigate({ page: "services" }) },
    { label: "Drone Light Shows", onClick: () => navigate({ page: "services" }) },
    { label: "LED Advertising", onClick: () => navigate({ page: "services" }) },
    { label: "Packages & Pricing", onClick: () => navigate({ page: "packages" }) },
    {
      label: "Our Work",
      onClick: () => {
        setGalleryIndex(0);
        openDialog("gallery");
      },
    },
  ];

  const customerLinks = [
    { label: "Book Your Shoot", onClick: () => startBookingWithSelection() },
    { label: "My Bookings", onClick: () => navigate({ page: "bookings" }) },
    { label: "Customer Profile", onClick: () => navigate({ page: "profile" }) },
    { label: "Instant Price Estimate", onClick: () => navigate({ page: "packages" }) },
    { label: "FAQ & Flight Rules", onClick: () => openDialog("faq") },
  ];

  return (
    <footer id="sp-contact" className="sp-footer">
      <div className="sp-flight-lines" aria-hidden="true">
        <svg viewBox="0 0 1440 340" preserveAspectRatio="none">
          <path d="M-100 320Q390-30 1560 215M-140 350Q510-120 1500 290M-100 380Q580-60 1540 360M-40 400Q720-120 1540 190M200 370Q750 20 1530 120" />
        </svg>
      </div>

      <div className="sp-footer-grid sp-content">
        <div className="sp-footer-brand">
          <Brand light onClick={() => navigate({ page: "home" })} />
          <p className="sp-footer-about">
            Aerial cinematography, synchronized LED drone shows, and skyline campaigns led by
            DGCA-certified pilots across India.
          </p>
          <div className="sp-socials" aria-label="Social media">
            {socialItems.map(({ icon, label }) => (
              <button
                key={label}
                type="button"
                aria-label={`${label} — contact Sky Pulse`}
                onClick={() => openDialog("social")}
              >
                <Icon name={icon} size={17} />
              </button>
            ))}
          </div>
        </div>

        <nav className="sp-footer-col" aria-label="Services & showcase navigation">
          <h3 className="sp-footer-heading">Experiences</h3>
          <ul className="sp-footer-list">
            {experienceLinks.map((link) => (
              <li key={link.label}>
                <button type="button" onClick={link.onClick}>
                  {link.label}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <nav className="sp-footer-col" aria-label="Customer account navigation">
          <h3 className="sp-footer-heading">Client Access</h3>
          <ul className="sp-footer-list">
            {customerLinks.map((link) => (
              <li key={link.label}>
                <button type="button" onClick={link.onClick}>
                  {link.label}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div className="sp-footer-col">
          <h3 className="sp-footer-heading">Dispatch &amp; Portals</h3>
          <div className="sp-footer-contact-list">
            <button type="button" onClick={() => openDialog("booking")}>
              <span className="sp-footer-icon-wrap">
                <Icon name="mail" size={14} />
              </span>
              bookings@skypulse.in
            </button>
            <button type="button" onClick={() => startBookingWithSelection()}>
              <span className="sp-footer-icon-wrap">
                <Icon name="phone" size={14} />
              </span>
              +91 22 4890 7120
            </button>
            <div className="sp-footer-location">
              <span className="sp-footer-icon-wrap">
                <Icon name="mapPin" size={14} />
              </span>
              <span>Mumbai · Bengaluru · Delhi NCR · Goa</span>
            </div>
          </div>

          <div className="sp-footer-portals">
            <button
              type="button"
              className="sp-footer-portal-btn"
              onClick={() => {
                window.location.hash = "#/admin/login";
              }}
            >
              <span>Admin Dashboard</span>
              <Icon name="diagonal" size={13} />
            </button>
            <button
              type="button"
              className="sp-footer-portal-btn"
              onClick={() => {
                window.location.hash = "#/pilot/login";
              }}
            >
              <span>Pilot Portal</span>
              <Icon name="diagonal" size={13} />
            </button>
          </div>
        </div>
      </div>

      <div className="sp-footer-bottom sp-content">
        <div className="sp-footer-copy">
          <span>© {new Date().getFullYear()} SkyPulse Aerial Experiences. All rights reserved.</span>
          <span className="sp-footer-tagline">Capturing stories beyond sight.</span>
        </div>
        <div className="sp-footer-legal">
          <button type="button" onClick={() => openDialog("privacy")}>
            Privacy Policy
          </button>
          <button type="button" onClick={() => openDialog("terms")}>
            Terms &amp; Conditions
          </button>
        </div>
      </div>
    </footer>
  );
}
