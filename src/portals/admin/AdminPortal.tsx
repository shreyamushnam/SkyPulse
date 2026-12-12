import { useState } from "react";
import { BrandLogo } from "../../components/ui/BrandLogo";
import { Icon, type IconName } from "../../components/ui/Icons";
import { Drawer, StatusBadge } from "../../components/ui/SharedUI";
import { useSkyPulse } from "../../context/SkyPulseContext";
import type { AdminModule } from "../../types/skypulse";
import { getInitials } from "../../utils/format";
import { AdminLogin } from "./AdminLogin";
import { AdminOverview } from "./AdminOverview";
import { AdminSettings } from "./AdminSettings";
import { AnalyticsReports } from "./AnalyticsReports";
import { BookingManagement } from "./BookingManagement";
import { CustomerManagement } from "./CustomerManagement";
import { PackagesManagement } from "./PackagesManagement";
import { PaymentRecords } from "./PaymentRecords";
import { PilotManagement } from "./PilotManagement";
import { ServicesManagement } from "./ServicesManagement";

interface AdminPortalProps {
  activeModule: AdminModule;
  onNavigateModule: (mod: AdminModule) => void;
  onBackToLauncher: () => void;
  onSwitchToPilot?: () => void;
}

type CanonicalAdminModule =
  | "dashboard"
  | "bookings"
  | "customers"
  | "pilots"
  | "services"
  | "packages"
  | "payments"
  | "reports"
  | "settings";

function normalizeAdminModule(mod: AdminModule): CanonicalAdminModule {
  if (mod === "overview" || mod === "login") return "dashboard";
  if (mod === "analytics") return "reports";
  return mod;
}

const MODULE_META: Record<CanonicalAdminModule, { title: string; subtitle: string; icon: IconName }> = {
  dashboard: {
    title: "Dashboard Overview",
    subtitle: "Real-time fleet dispatch, revenue & operations pulse",
    icon: "dashboard",
  },
  bookings: {
    title: "Booking Management",
    subtitle: "Approve, reschedule, cancel, assign pilots & track payments",
    icon: "calendar",
  },
  customers: {
    title: "Customer Management",
    subtitle: "Enterprise, wedding, agency & real-estate client accounts",
    icon: "users",
  },
  pilots: {
    title: "Pilot Management",
    subtitle: "DGCA-certified partner roster, availability & mission history",
    icon: "pilot",
  },
  services: {
    title: "Services Management",
    subtitle: "Standard Shoot, Full Day Rental, Drone Show & LED Advertising",
    icon: "drone",
  },
  packages: {
    title: "Packages & Pricing",
    subtitle: "Approved SkyPulse rate card, inclusions & catalog tiers",
    icon: "package",
  },
  payments: {
    title: "Payment Records",
    subtitle: "Simulated demo GST invoices, settlements & refund tracking",
    icon: "wallet",
  },
  reports: {
    title: "Analytics & Reports",
    subtitle: "Monthly statistics, date filters, performance & CSV exports",
    icon: "chart",
  },
  settings: {
    title: "Profile & Settings",
    subtitle: "Operator preferences, password rotation & dashboard settings",
    icon: "settings",
  },
};

export function AdminPortal({
  activeModule,
  onNavigateModule,
  onBackToLauncher,
  onSwitchToPilot,
}: AdminPortalProps) {
  const {
    adminAuthenticated,
    adminProfile,
    bookings,
    pilots,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    logoutAdmin,
  } = useSkyPulse();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  if (!adminAuthenticated || activeModule === "login") {
    if (!adminAuthenticated) {
      return (
        <AdminLogin
          onBackToLauncher={onBackToLauncher}
          onSwitchToPilot={onSwitchToPilot}
          onLoginSuccess={() => onNavigateModule(adminProfile.defaultAdminModule || "dashboard")}
        />
      );
    }
  }

  const canonical = normalizeAdminModule(activeModule);
  const pendingDispatchCount = bookings.filter(
    (b) => !b.pilotId && b.status !== "Cancelled" && b.status !== "Completed"
  ).length;
  const pendingPilotCount = pilots.filter((p) => p.verification === "Pending Review").length;
  const unreadNotifs = notifications.filter((n) => !n.read).length;

  const navItems: { id: CanonicalAdminModule; label: string; count?: number }[] = [
    { id: "dashboard", label: "Dashboard" },
    { id: "bookings", label: "Bookings", count: pendingDispatchCount || undefined },
    { id: "customers", label: "Customers" },
    { id: "pilots", label: "Pilots", count: pendingPilotCount || undefined },
    { id: "services", label: "Services" },
    { id: "packages", label: "Packages" },
    { id: "payments", label: "Payments" },
    { id: "reports", label: "Reports" },
    { id: "settings", label: "Settings" },
  ];

  const meta = MODULE_META[canonical];

  function selectModule(mod: AdminModule) {
    onNavigateModule(mod === "overview" ? "dashboard" : mod === "analytics" ? "reports" : mod);
    setSidebarOpen(false);
  }

  function handleLogout() {
    logoutAdmin();
    onNavigateModule("login");
  }

  return (
    <div className={`sp-shell ${adminProfile.compactTables ? "sp-compact-tables" : ""}`}>
      <div
        className={`sp-sidebar-backdrop ${sidebarOpen ? "open" : ""}`}
        onClick={() => setSidebarOpen(false)}
      />

      <aside className={`sp-sidebar ${sidebarOpen ? "open" : ""}`} aria-label="Admin navigation">
        <div className="sp-sidebar-head">
          <BrandLogo light onClick={onBackToLauncher} />
          <button
            type="button"
            className="sp-sidebar-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <Icon name="close" size={16} />
          </button>
        </div>

        <div className="sp-role-tag">
          <span>Admin Command</span>
          <span className="sp-pill" style={{ minHeight: 20, padding: "2px 8px", fontSize: 9.5 }}>
            Demo Mode
          </span>
        </div>

        <nav className="sp-nav-list">
          {navItems.map((item) => {
            const itemMeta = MODULE_META[item.id];
            return (
              <button
                key={item.id}
                type="button"
                className={`sp-nav-item ${canonical === item.id ? "active" : ""}`}
                onClick={() => selectModule(item.id)}
              >
                <span className="sp-nav-item-main">
                  <Icon name={itemMeta.icon} size={17} />
                  {item.label}
                </span>
                {item.count !== undefined && <span className="sp-nav-count">{item.count}</span>}
              </button>
            );
          })}
        </nav>

        <div className="sp-sidebar-foot">
          <button type="button" className="sp-nav-item" onClick={onBackToLauncher}>
            <span className="sp-nav-item-main">
              <Icon name="diagonal" size={17} />
              Customer Website
            </span>
          </button>
          {onSwitchToPilot && (
            <button type="button" className="sp-nav-item" onClick={onSwitchToPilot}>
              <span className="sp-nav-item-main">
                <Icon name="drone" size={17} />
                Open Pilot App
              </span>
              <Icon name="diagonal" size={14} />
            </button>
          )}
          <button type="button" className="sp-nav-item" onClick={handleLogout}>
            <span className="sp-nav-item-main">
              <Icon name="logout" size={17} />
              Sign Out
            </span>
          </button>
        </div>
      </aside>

      <div className="sp-main">
        <header className="sp-topbar">
          <div className="sp-topbar-left">
            <button
              type="button"
              className="sp-mobile-menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
            >
              <Icon name="menu" size={18} />
            </button>
            <div className="sp-topbar-title">
              <h1>{meta.title}</h1>
              <p>{meta.subtitle}</p>
            </div>
          </div>

          <div className="sp-topbar-actions">
            <button
              type="button"
              className="sp-button sp-button-sm sp-button-ghost"
              onClick={() => setNotifOpen(true)}
              aria-label="Open notifications"
            >
              <Icon name="bell" size={15} />
              Alerts{unreadNotifs > 0 ? ` (${unreadNotifs})` : ""}
            </button>
            <button
              type="button"
              className="sp-button sp-button-sm sp-button-ghost"
              onClick={onSwitchToPilot}
            >
              <Icon name="drone" size={15} />
              Pilot App
            </button>
            <button
              type="button"
              className="sp-avatar-chip"
              onClick={() => selectModule("settings")}
              title="Admin Profile & Settings"
            >
              <span className="sp-avatar-circle">{getInitials(adminProfile.name)}</span>
              <span className="sp-avatar-name">{adminProfile.name}</span>
            </button>
          </div>
        </header>

        <main className="sp-workspace">
          {canonical === "dashboard" && <AdminOverview onNavigate={selectModule} />}
          {canonical === "bookings" && <BookingManagement />}
          {canonical === "customers" && <CustomerManagement />}
          {canonical === "pilots" && <PilotManagement />}
          {canonical === "services" && <ServicesManagement />}
          {canonical === "packages" && <PackagesManagement />}
          {canonical === "payments" && <PaymentRecords />}
          {canonical === "reports" && <AnalyticsReports />}
          {canonical === "settings" && <AdminSettings onLogout={handleLogout} />}
        </main>
      </div>

      <Drawer
        open={notifOpen}
        onClose={() => setNotifOpen(false)}
        eyebrow="Operations Feed"
        title="Notifications Center"
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: 12.5, opacity: 0.75 }}>
            {unreadNotifs} unread · Booking, assignment, cancellation &amp; completion updates
          </span>
          {unreadNotifs > 0 && (
            <button
              type="button"
              className="sp-button sp-button-sm sp-button-ghost"
              onClick={markAllNotificationsRead}
            >
              Mark All Read
            </button>
          )}
        </div>

        <div className="sp-list">
          {notifications.map((n) => (
            <div
              key={n.id}
              className="sp-list-row"
              style={{
                flexDirection: "column",
                alignItems: "stretch",
                borderLeft: n.read ? undefined : "4px solid var(--sp-cerulean)",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                <strong>{n.title}</strong>
                <StatusBadge status={n.category} />
              </div>
              <p style={{ fontSize: 13, opacity: 0.84 }}>{n.message}</p>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 11.5, opacity: 0.65 }}>{n.timestamp}</span>
                {!n.read && (
                  <button
                    type="button"
                    className="sp-button sp-button-sm sp-button-ghost"
                    onClick={() => markNotificationRead(n.id)}
                  >
                    Mark Read
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </Drawer>
    </div>
  );
}
