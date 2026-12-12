import { useOnlineStatus } from "../../utils/nativeBridge";

/**
 * Non-blocking offline indicator banner across Customer, Admin, and Pilot views.
 */
export function NetworkBanner() {
  const online = useOnlineStatus();
  if (online) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        position: "sticky",
        top: 0,
        zIndex: 90,
        background: "#14223D",
        color: "#EDEEE8",
        borderBottom: "2px solid #D0D774",
        padding: "calc(8px + env(safe-area-inset-top, 0px)) 16px 8px",
        fontSize: "12.5px",
        fontWeight: 500,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "8px",
        textAlign: "center",
      }}
    >
      <span
        aria-hidden="true"
        style={{
          width: 8,
          height: 8,
          borderRadius: "50%",
          background: "#D0D774",
          flexShrink: 0,
        }}
      />
      <span>
        Offline mode — local bookings and saved changes stay stored on this device.
      </span>
    </div>
  );
}
