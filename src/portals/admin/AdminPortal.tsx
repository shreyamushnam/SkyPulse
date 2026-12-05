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
import { PaymentRecords } from "./PaymentRecords";
import { PilotManagement } from "./PilotManagement";
import { ServicesManagement } from "./ServicesManagement";

interface AdminPortalProps {
  activeModule: AdminModule;
  onNavigateModule: (mod: AdminModule) => void;
  onBackToLauncher: () => void;
  onSwitchToPilot: () => void;
}

const MODULE_META: Record<AdminModule, { title: string; subtitle: string; icon: IconName }> = {
  overview: {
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
    subtitle: "DGCA-certified partner roster, verification & equipment",
    icon: "pilot",
  },
  services: {
    title: "Services & Packages",
    subtitle: "Pricing tiers, hourly overages & aerial add-ons",
    icon: "package",
  },
  payments: {
    title: "Payment Records",
    subtitle: "GST invoices, advance collections & refund tracking",
    icon: "wallet",
  },
  analytics: {
    title: "Analytics & Reports",
    subtitle: "Service revenue mix, pilot performance, customer activity & CSV exports",
    icon: "chart",
  },
  settings: {
    title: "Profile & Settings",
    subtitle: "Operator preferences, GSTIN & notification controls",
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

  if (!adminAuthenticated) {
    return <AdminLogin onBackToLauncher={onBackToLauncher} onSwitchToPilot={onSwitchToPilot} />;
  }

  const pendingDispatchCount = bookings.filter(
    (b) => !b.pilotId && b.status !== "Cancelled" && b.status !== "Completed"
  ).length;
  const pendingPilotCount = pilots.filter((p) => p.verification === "Pending Review").length;
  const unreadNotifs = notifications.filter((n) => !n.read).length;

  const navItems: { id: AdminModule; label: string; count?: number }[] = [
    { id: "overview", label: "Dashboard" },
    { id: "bookings", label: "Bookings", count: pendingDispatchCount || undefined },
    { id: "customers", label: "Customers" },
    { id: "pilots", label: "Pilots", count: pendingPilotCount || undefined },
    { id: "services", label: "Services & Packages" },
    { id: "payments", label: "Payments" },
    { id: "analytics", label: "Analytics" },
    { id: "settings", label: "Settings" },
  ];

  const meta = MODULE_META[activeModule];

  function selectModule(mod: AdminModule) {
    onNavigateModule(mod);
    setSidebarOpen(false);
  }

  return (
    <div className="sp-shell">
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
            Local Demo
          </span>
        </div>

        <nav className="sp-nav-list">
          {navItems.map((item) => {
            const itemMeta = MODULE_META[item.id];
            return (
              <button
                key={item.id}
                type="button"
                className={`sp-nav-item ${activeModule === item.id ? "active" : ""}`}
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
          <button type="button" className="sp-nav-item" onClick={onSwitchToPilot}>
            <span className="sp-nav-item-main">
              <Icon name="drone" size={17} />
              Open Pilot App
            </span>
            <Icon name="diagonal" size={14} />
          </button>
          <button type="button" className="sp-nav-item" onClick={logoutAdmin}>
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
          {activeModule === "overview" && <AdminOverview onNavigate={selectModule} />}
          {activeModule === "bookings" && <BookingManagement />}
          {activeModule === "customers" && <CustomerManagement />}
          {activeModule === "pilots" && <PilotManagement />}
          {activeModule === "services" && <ServicesManagement />}
          {activeModule === "payments" && <PaymentRecords />}
          {activeModule === "analytics" && <AnalyticsReports />}
          {activeModule === "settings" && <AdminSettings />}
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
            {unreadNotifs} unread · Booking, assignment, cancellation & completion updates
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
