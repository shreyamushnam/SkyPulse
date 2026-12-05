import { useEffect, useState } from "react";
import { BrandLogo } from "./components/ui/BrandLogo";
import { Icon } from "./components/ui/Icons";
import { ToastStack } from "./components/ui/SharedUI";
import { SkyPulseProvider } from "./context/SkyPulseContext";
import { AdminPortal } from "./portals/admin/AdminPortal";
import { PilotPortal } from "./portals/pilot/PilotPortal";
import type { AdminModule, PilotModule, PortalRole } from "./types/skypulse";

interface RouteState {
  portal: PortalRole;
  adminModule: AdminModule;
  pilotModule: PilotModule;
}

const ADMIN_MODULES: AdminModule[] = [
  "overview",
  "bookings",
  "customers",
  "pilots",
  "services",
  "payments",
  "analytics",
  "settings",
];

const PILOT_MODULES: PilotModule[] = [
  "dashboard",
  "jobs",
  "job-details",
  "schedule",
  "earnings",
  "profile",
];

function parseHash(): RouteState {
  const hash = window.location.hash.replace(/^#\/?/, "");
  const [segment, sub] = hash.split("/");
  if (segment === "admin") {
    const mod = ADMIN_MODULES.includes(sub as AdminModule) ? (sub as AdminModule) : "overview";
    return { portal: "admin", adminModule: mod, pilotModule: "dashboard" };
  }
  if (segment === "pilot") {
    const mod = PILOT_MODULES.includes(sub as PilotModule) ? (sub as PilotModule) : "dashboard";
    return { portal: "pilot", adminModule: "overview", pilotModule: mod };
  }
  return { portal: "launcher", adminModule: "overview", pilotModule: "dashboard" };
}

function PortalRouter() {
  const [route, setRoute] = useState<RouteState>(parseHash);

  useEffect(() => {
    const onHashChange = () => setRoute(parseHash());
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  function navigate(nextHash: string) {
    window.location.hash = nextHash;
    setRoute(parseHash());
  }

  if (route.portal === "admin") {
    return (
      <AdminPortal
        activeModule={route.adminModule}
        onNavigateModule={(mod) => navigate(`#/admin/${mod}`)}
        onBackToLauncher={() => navigate("#/")}
        onSwitchToPilot={() => navigate("#/pilot/dashboard")}
      />
    );
  }

  if (route.portal === "pilot") {
    return (
      <PilotPortal
        activeModule={route.pilotModule}
        onNavigateModule={(mod) => navigate(`#/pilot/${mod}`)}
        onBackToLauncher={() => navigate("#/")}
        onSwitchToAdmin={() => navigate("#/admin/overview")}
      />
    );
  }

  return (
    <div className="sp-launcher-page">
      <header className="sp-launcher-header">
        <BrandLogo onClick={() => navigate("#/")} />
        <span className="sp-pill sp-pill-powder">Operations & Partner Suite</span>
      </header>

      <main className="sp-launcher-main">
        <div className="sp-launcher-hero">
          <span className="sp-pill">Sky Pulse Internal Portals</span>
          <h1>
            Aerial operations, <em>precision-coordinated.</em>
          </h1>
          <p>
            Select a SkyPulse portal below to manage bookings, pilots, packages, and payments in
            real time—or step into the Drone Pilot Cockpit for mission execution.
          </p>
        </div>

        <div className="sp-launcher-grid">
          <article className="sp-portal-card">
            <span className="sp-pill sp-pill-powder">Module A · Operations</span>
            <h2>
              Admin <em>Dashboard</em>
            </h2>
            <p>
              Full command center for dispatchers and operations leads across bookings, clients,
              pilots, pricing, and revenue.
            </p>
            <ul className="sp-portal-features">
              {[
                "Overview KPIs, live dispatch queue & unassigned alerts",
                "Booking, Customer & DGCA Pilot lifecycle management",
                "Services & Packages editor + GST Payment Records",
                "Analytics, CSV reports & operator settings",
              ].map((item) => (
                <li key={item}>
                  <span className="sp-check-circle">
                    <Icon name="check" size={11} />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
            <button
              type="button"
              className="sp-button sp-button-dark"
              onClick={() => navigate("#/admin/overview")}
            >
              Open Admin Dashboard
              <Icon name="arrow" size={16} />
            </button>
          </article>

          <article className="sp-portal-card sp-portal-card-dark">
            <span className="sp-pill">Module B · Field Crew</span>
            <h2>
              Drone Pilot <em>Partner App</em>
            </h2>
            <p>
              Mobile-first cockpit for certified SkyPulse pilots to accept shoots, run safety
              checklists, and manage schedules.
            </p>
            <ul className="sp-portal-features">
              {[
                "Live Online / On Mission / Offline availability toggle",
                "Assigned jobs queue with one-tap Accept or Decline",
                "Interactive DGCA pre-flight checklist & mission stepper",
                "Monthly flight calendar, fleet gear & UPI payouts",
              ].map((item) => (
                <li key={item}>
                  <span className="sp-check-circle">
                    <Icon name="check" size={11} />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
            <button
              type="button"
              className="sp-button"
              onClick={() => navigate("#/pilot/dashboard")}
            >
              Open Pilot Partner App
              <Icon name="arrow" size={16} />
            </button>
          </article>
        </div>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <SkyPulseProvider>
      <PortalRouter />
      <ToastStack />
    </SkyPulseProvider>
  );
}
