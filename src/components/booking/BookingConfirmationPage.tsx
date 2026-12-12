import { useState } from "react";
import { useCustomer } from "../../context/CustomerContext";
import {
  formatDisplayDate,
  formatEstimatedRange,
  formatINR,
} from "../../utils/pricing";
import { Pill } from "../common/Brand";
import { Icon } from "../common/Icon";

interface BookingConfirmationPageProps {
  bookingId: string;
}

export function BookingConfirmationPage({
  bookingId,
}: BookingConfirmationPageProps) {
  const { bookings, navigate, startBookingWithSelection } = useCustomer();
  const [copiedRef, setCopiedRef] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);

  const booking = bookingId
    ? bookings.find((b) => b.id === bookingId)
    : bookings[0];

  if (!booking) {
    return (
      <main className="sp-subpage sp-content">
        <div className="sp-card-surface">
          <Pill>BOOKING CONFIRMATION</Pill>
          <h1 style={{ marginTop: 12 }}>
            {bookingId ? `Booking ${bookingId} not found` : "No booking selected"}
          </h1>
          <p style={{ marginTop: 8 }}>
            Create a new booking or review your saved bookings in Booking History.
          </p>
          <div style={{ display: "flex", gap: 12, marginTop: 20 }}>
            <button
              type="button"
              className="sp-button"
              onClick={() => startBookingWithSelection()}
            >
              Start a Booking
              <Icon name="arrow" size={17} />
            </button>
            <button
              type="button"
              className="sp-btn-secondary"
              onClick={() => navigate({ page: "bookings" })}
            >
              View Booking History
            </button>
          </div>
        </div>
      </main>
    );
  }

  const confirmedBookingId = booking.id;

  const summaryText = [
    `SKY PULSE — Booking Confirmation`,
    `Reference ID: ${confirmedBookingId}`,
    `Status: ${booking.status}`,
    `Event: ${booking.eventTitle}`,
    `Service: ${booking.serviceTitle}`,
    `Package: ${booking.packageTitle}`,
    `Date: ${formatDisplayDate(booking.shootDate)}`,
    `Flight Window: ${booking.flightSlot}`,
    `Venue: ${booking.locationLabel}, ${booking.city} (${booking.address})`,
    `Customer: ${booking.customerName} · ${booking.customerEmail} · ${booking.customerPhone}`,
    `Estimated Total: ${
      booking.isCustomQuote
        ? "Custom Quote"
        : formatEstimatedRange(booking.estimatedTotalMin, booking.estimatedTotalMax)
    }`,
    `Creative Brief: ${booking.creativeBrief || "Standard coverage"}`,
    `Special Requirements: ${booking.specialRequirements || "None"}`,
  ].join("\n");

  async function handleCopyReference() {
    try {
      await navigator.clipboard.writeText(confirmedBookingId);
      setCopiedRef(true);
      setTimeout(() => setCopiedRef(false), 2400);
    } catch {
      setCopiedRef(false);
    }
  }

  async function handleCopySummary() {
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2600);
    } catch {
      setCopiedSummary(false);
    }
  }

  function handleDownloadReceipt() {
    const blob = new Blob([summaryText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${confirmedBookingId}-skypulse-confirmation.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  const nextSteps = [
    {
      step: "01",
      title: "Airspace & Weather Check",
      desc: "Our flight desk verifies DGCA zone permissions and wind forecasts for your venue.",
    },
    {
      step: "02",
      title: "Crew & Aircraft Prep",
      desc: "Certified pilot, cinema payload, and battery kit are allocated for your slot.",
    },
    {
      step: "03",
      title: "Pre-Flight Briefing",
      desc: "A quick coordination call 24 hours prior confirms takeoff point and shot list.",
    },
    {
      step: "04",
      title: "Shoot & Cloud Handover",
      desc: "Capture day execution followed by color-graded aerial deliverables within 48 hours.",
    },
  ];

  return (
    <main className="sp-subpage sp-content">
      <div className="sp-confirmation-card">
        <section className="sp-confirmation-banner">
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <span className="sp-confirmation-check">
              <Icon name="check" size={26} />
            </span>
            <div>
              <Pill>
                {booking.status === "Quote Requested"
                  ? "QUOTE REQUEST RECEIVED"
                  : "BOOKING CONFIRMED"}
              </Pill>
              <h1 style={{ fontSize: "clamp(28px, 3.4cqw, 40px)", marginTop: 10 }}>
                {booking.eventTitle}
              </h1>
              <p style={{ fontSize: 13.5, opacity: 0.85, marginTop: 6 }}>
                Saved to your Booking History on{" "}
                {new Date(booking.createdAt).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
                .
              </p>
            </div>
          </div>

          <div className="sp-ref-box">
            <span>Booking Reference</span>
            <strong>{booking.id}</strong>
          </div>
        </section>

        <section className="sp-card-surface">
          <div className="sp-detail-grid">
            <div className="sp-service-box">
              <h3>Service &amp; Package</h3>
              <p style={{ fontSize: 15, fontWeight: 600 }}>
                {booking.packageTitle}
              </p>
              <p style={{ fontSize: 13, marginTop: 4 }}>
                Category: {booking.serviceTitle} ({booking.hoursSelected} hrs planned)
              </p>
              {booking.addOnTitles.length > 0 && (
                <p style={{ fontSize: 12.5, marginTop: 6 }}>
                  Add-ons: {booking.addOnTitles.join(" · ")}
                </p>
              )}
            </div>

            <div className="sp-service-box">
              <h3>Schedule &amp; Venue</h3>
              <p style={{ fontSize: 14, fontWeight: 600 }}>
                {formatDisplayDate(booking.shootDate)}
              </p>
              <p style={{ fontSize: 13, marginTop: 4 }}>{booking.flightSlot}</p>
              <p style={{ fontSize: 13, marginTop: 4 }}>
                {booking.locationLabel}, {booking.city}
              </p>
              <p style={{ fontSize: 12, marginTop: 2, opacity: 0.8 }}>
                {booking.address}
              </p>
            </div>

            <div className="sp-service-box">
              <h3>Customer Contact</h3>
              <p style={{ fontSize: 14, fontWeight: 600 }}>{booking.customerName}</p>
              <p style={{ fontSize: 12.5, marginTop: 4 }}>{booking.customerEmail}</p>
              <p style={{ fontSize: 12.5, marginTop: 2 }}>{booking.customerPhone}</p>
              {booking.organization && (
                <p style={{ fontSize: 12.5, marginTop: 2 }}>
                  {booking.organization}
                </p>
              )}
            </div>

            <div className="sp-service-box">
              <h3>Pricing Breakdown</h3>
              <p style={{ fontSize: 13 }}>
                Base:{" "}
                <strong>
                  {booking.basePrice === null
                    ? "Custom Quote"
                    : formatINR(booking.basePrice)}
                </strong>
              </p>
              {booking.extraHoursCostMax > 0 && (
                <p style={{ fontSize: 12.5, marginTop: 4 }}>
                  Extra hours:{" "}
                  {formatEstimatedRange(
                    booking.extraHoursCostMin,
                    booking.extraHoursCostMax
                  )}
                </p>
              )}
              {booking.addOnsTotal > 0 && (
                <p style={{ fontSize: 12.5, marginTop: 4 }}>
                  Add-ons: +{formatINR(booking.addOnsTotal)}
                </p>
              )}
              <p
                style={{
                  fontSize: 16,
                  fontWeight: 700,
                  marginTop: 8,
                  color: "var(--sp-cerulean)",
                }}
              >
                Total:{" "}
                {booking.isCustomQuote
                  ? "Custom Quote"
                  : formatEstimatedRange(
                      booking.estimatedTotalMin,
                      booking.estimatedTotalMax
                    )}
              </p>
            </div>
          </div>

          {(booking.creativeBrief || booking.specialRequirements) && (
            <div className="sp-service-box" style={{ marginTop: 16 }}>
              <h3>Creative Brief &amp; Requirements</h3>
              {booking.creativeBrief && (
                <p style={{ fontSize: 13.5, lineHeight: 1.55 }}>
                  {booking.creativeBrief}
                </p>
              )}
              {booking.specialRequirements && (
                <p style={{ fontSize: 12.5, marginTop: 6, opacity: 0.85 }}>
                  Special requirements: {booking.specialRequirements}
                </p>
              )}
            </div>
          )}
        </section>

        <section className="sp-card-surface">
          <Pill>WHAT HAPPENS NEXT</Pill>
          <h2 style={{ marginTop: 12, marginBottom: 16 }}>
            Your pre-flight timeline
          </h2>
          <div className="sp-timeline-steps">
            {nextSteps.map((item) => (
              <div key={item.step} className="sp-timeline-item">
                <span>STEP {item.step}</span>
                <strong>{item.title}</strong>
                <p>{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <div className="sp-subpage-actions sp-no-print">
          <button type="button" className="sp-button" onClick={handleCopyReference}>
            <Icon name={copiedRef ? "check" : "copy"} size={17} />
            {copiedRef ? "Reference Copied" : "Copy Booking Reference"}
          </button>
          <button
            type="button"
            className="sp-btn-secondary"
            onClick={handleCopySummary}
          >
            <Icon name={copiedSummary ? "check" : "copy"} size={16} />
            {copiedSummary ? "Summary Copied" : "Copy Booking Summary"}
          </button>
          <button
            type="button"
            className="sp-btn-secondary"
            onClick={() => window.print()}
          >
            <Icon name="printer" size={16} />
            Print Receipt
          </button>
          <button
            type="button"
            className="sp-btn-secondary"
            onClick={handleDownloadReceipt}
          >
            <Icon name="download" size={16} />
            Download TXT Receipt
          </button>
          <button
            type="button"
            className="sp-btn-secondary"
            onClick={() => navigate({ page: "bookings" })}
          >
            Go to Booking History
          </button>
          <button
            type="button"
            className="sp-text-link"
            onClick={() => startBookingWithSelection()}
          >
            Book Another Shoot
            <Icon name="arrow" size={16} />
          </button>
        </div>
      </div>
    </main>
  );
}
