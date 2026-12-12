import { useState } from "react";
import { BrandLogo } from "../../components/ui/BrandLogo";
import { Icon, type IconName } from "../../components/ui/Icons";
import { StatusBadge } from "../../components/ui/SharedUI";
import { useSkyPulse } from "../../context/SkyPulseContext";
import type { PilotModule } from "../../types/skypulse";
import { getInitials } from "../../utils/format";
import { PilotDashboard } from "./PilotDashboard";
import { PilotEarnings } from "./PilotEarnings";
import { PilotJobDetails } from "./PilotJobDetails";
import { PilotJobs } from "./PilotJobs";
import { PilotLogin } from "./PilotLogin";
import { PilotProfile } from "./PilotProfile";
import { PilotSchedule } from "./PilotSchedule";

interface PilotPortalProps {
  activeModule: PilotModule;
  onNavigateModule: (mod: PilotModule) => void;
  onBackToLauncher: () => void;
  onSwitchToAdmin: () => void;
}

type CanonicalPilotModule = Exclude<PilotModule, "login">;

const MODULE_META: Record<CanonicalPilotModule, { title: string; subtitle: string; icon: IconName }> = {
  dashboard: {
    title: "Pilot Cockpit",
    subtitle: "Live dispatch status, today's shoots & airspace weather",
    icon: "dashboard",
  },
  jobs: {
    title: "Assigned Jobs",
    subtitle: "Accept/reject assignments, inspect briefs & track status",
    icon: "briefcase",
  },
  "job-details": {
    title: "Mission Details",
    subtitle: "Navigation, pre-flight checklist & deliverable uploads",
    icon: "clipboard",
  },
  schedule: {
    title: "Schedule & Availability",
    subtitle: "Daily, weekly & monthly schedule plus shift availability",
    icon: "calendar",
  },
  earnings: {
    title: "Earnings & Payouts",
    subtitle: "Completed job payouts, pending amounts & monthly summary",
    icon: "wallet",
  },
  profile: {
    title: "Pilot Profile",
    subtitle: "DGCA certifications, registered fleet & payout details",
    icon: "pilot",
  },
};

export function PilotPortal({
  activeModule,
  onNavigateModule,
  onBackToLauncher,
  onSwitchToAdmin,
}: PilotPortalProps) {
  const { activePilot, bookings, logoutPilot } = useSkyPulse();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);

  if (!activePilot) {
    return (
      <PilotLogin
        onBackToLauncher={onBackToLauncher}
        onSwitchToAdmin={onSwitchToAdmin}
        onLoginSuccess={() => onNavigateModule("dashboard")}
      />
    );
  }

  const canonicalModule: CanonicalPilotModule =
    activeModule === "login" ? "dashboard" : activeModule;
  const pilotJobs = bookings.filter((b) => b.pilotId === activePilot.id);
  const requestCount = pilotJobs.filter((b) => b.missionStep === "Assigned").length;
  const meta = MODULE_META[canonicalModule];

  const navItems: { id: CanonicalPilotModule; label: string; count?: number }[] = [
    { id: "dashboard", label: "Dashboard" },
    { id: "jobs", label: "Assigned Jobs", count: requestCount || undefined },
    { id: "job-details", label: "Job Details" },
    { id: "schedule", label: "Schedule" },
    { id: "earnings", label: "Earnings" },
    { id: "profile", label: "Pilot Profile" },
  ];

  function selectModule(mod: PilotModule) {
    onNavigateModule(mod === "login" ? "dashboard" : mod);
    setSidebarOpen(false);
  }

  function handleLogout() {
    logoutPilot();
    onNavigateModule("login");
  }

  function openJob(bookingId: string) {
    setSelectedJobId(bookingId);
    selectModule("job-details");
  }

  return (
    <div className="sp-shell">
      <div
        className={`sp-sidebar-backdrop ${sidebarOpen ? "open" : ""}`}
        onClick={() => setSidebarOpen(false)}
      />

      <aside
        className={`sp-sidebar sp-sidebar-pilot ${sidebarOpen ? "open" : ""}`}
        aria-label="Pilot navigation"
      >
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
          <span>Partner Cockpit</span>
          <StatusBadge status={activePilot.availability} />
        </div>

        <nav className="sp-nav-list">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`sp-nav-item ${canonicalModule === item.id ? "active" : ""}`}
              onClick={() => selectModule(item.id)}
            >
              <span className="sp-nav-item-main">
                <Icon name={MODULE_META[item.id].icon} size={17} />
                {item.label}
              </span>
              {item.count !== undefined && <span className="sp-nav-count">{item.count}</span>}
            </button>
          ))}
        </nav>

        <div className="sp-sidebar-foot">
          <button type="button" className="sp-nav-item" onClick={onBackToLauncher}>
            <span className="sp-nav-item-main">
              <Icon name="diagonal" size={17} />
              Customer Website
            </span>
          </button>
          <button type="button" className="sp-nav-item" onClick={onSwitchToAdmin}>
            <span className="sp-nav-item-main">
              <Icon name="sliders" size={17} />
              Admin Console
            </span>
            <Icon name="diagonal" size={14} />
          </button>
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
            <StatusBadge status={activePilot.availability} />
            <button
              type="button"
              className="sp-avatar-chip"
              onClick={() => selectModule("profile")}
              title="Pilot Profile"
            >
              <span className="sp-avatar-circle">{getInitials(activePilot.name)}</span>
              <span className="sp-avatar-name">{activePilot.name}</span>
            </button>
          </div>
        </header>

        <main className="sp-workspace">
          {canonicalModule === "dashboard" && (
            <PilotDashboard pilot={activePilot} onNavigate={selectModule} onOpenJob={openJob} />
          )}
          {canonicalModule === "jobs" && <PilotJobs pilot={activePilot} onOpenJob={openJob} />}
          {canonicalModule === "job-details" && (
            <PilotJobDetails
              pilot={activePilot}
              bookingId={selectedJobId}
              onSelectJob={setSelectedJobId}
              onBackToJobs={() => selectModule("jobs")}
            />
          )}
          {canonicalModule === "schedule" && (
            <PilotSchedule pilot={activePilot} onOpenJob={openJob} />
          )}
          {canonicalModule === "earnings" && (
            <PilotEarnings pilot={activePilot} onOpenJob={openJob} />
          )}
          {canonicalModule === "profile" && <PilotProfile pilot={activePilot} />}
        </main>

        <nav className="sp-pilot-bottom-nav" aria-label="Mobile quick navigation">
          {(["dashboard", "jobs", "schedule", "earnings"] as CanonicalPilotModule[]).map((mod) => (
            <button
              key={mod}
              type="button"
              className={canonicalModule === mod ? "active" : ""}
              onClick={() => selectModule(mod)}
            >
              <Icon name={MODULE_META[mod].icon} size={18} />
              <span>
                {mod === "dashboard"
                  ? "Home"
                  : mod === "jobs"
                    ? "Jobs"
                    : mod === "schedule"
                      ? "Schedule"
                      : "Earnings"}
              </span>
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
}
