import { useEffect, useState } from "react";
import { BookingConfirmationPage } from "./components/booking/BookingConfirmationPage";
import { BookingFlowPage } from "./components/booking/BookingFlowPage";
import { DialogHost } from "./components/common/DialogHost";
import { NetworkBanner } from "./components/common/NetworkBanner";
import { BookingHistoryPage } from "./components/history/BookingHistoryPage";
import { HomePage } from "./components/home/HomePage";
import { Footer } from "./components/layout/Footer";
import { Navbar } from "./components/layout/Navbar";
import { PackagesPage } from "./components/packages/PackagesPage";
import { ProfilePage } from "./components/profile/ProfilePage";
import { ServicesPage } from "./components/services/ServicesPage";
import { ToastStack } from "./components/ui/SharedUI";
import { CustomerProvider, useCustomer } from "./context/CustomerContext";
import { SkyPulseProvider } from "./context/SkyPulseContext";
import { AdminPortal } from "./portals/admin/AdminPortal";
import { PilotPortal } from "./portals/pilot/PilotPortal";
import customerCss from "./styles/app.css?inline";
import portalCss from "./styles/portals.css?inline";
import type { AdminModule, PilotModule } from "./types/skypulse";
import { useCapacitorNativeShell } from "./utils/nativeBridge";

const ADMIN_MODULES: AdminModule[] = [
  "login",
  "dashboard",
  "overview",
  "bookings",
  "customers",
  "pilots",
  "services",
  "packages",
  "payments",
  "reports",
  "analytics",
  "settings",
];

const PILOT_MODULES: PilotModule[] = [
  "login",
  "dashboard",
  "jobs",
  "job-details",
  "schedule",
  "earnings",
  "profile",
];

interface PortalRouteState {
  portal: "customer" | "admin" | "pilot";
  adminModule: AdminModule;
  pilotModule: PilotModule;
}

function parsePortalRoute(): PortalRouteState {
  const rawHash = window.location.hash.replace(/^#\/?/, "").trim();
  const rawPath = window.location.pathname.replace(/^\/+/, "").trim();
  const source = rawHash || rawPath;
  const [segment, sub] = source.split("/").filter(Boolean);

  if (segment === "admin") {
    const mod = ADMIN_MODULES.includes(sub as AdminModule) ? (sub as AdminModule) : "dashboard";
    return { portal: "admin", adminModule: mod, pilotModule: "dashboard" };
  }

  if (segment === "pilot") {
    const mod = PILOT_MODULES.includes(sub as PilotModule) ? (sub as PilotModule) : "dashboard";
    return { portal: "pilot", adminModule: "dashboard", pilotModule: mod };
  }

  return { portal: "customer", adminModule: "dashboard", pilotModule: "dashboard" };
}

function CustomerAppShell() {
  const { route } = useCustomer();

  return (
    <div className="sp-root">
      <a className="sp-skip" href="#sp-main-view">
        Skip to content
      </a>

      <Navbar />

      <div id="sp-main-view" className="sp-page-shell">
        {route.page === "home" && <HomePage />}
        {route.page === "services" && <ServicesPage />}
        {route.page === "packages" && <PackagesPage />}
        {route.page === "book" && <BookingFlowPage />}
        {route.page === "confirmation" && (
          <BookingConfirmationPage bookingId={route.bookingId} />
        )}
        {route.page === "profile" && <ProfilePage />}
        {route.page === "bookings" && <BookingHistoryPage />}
      </div>

      <Footer />
      <DialogHost />
    </div>
  );
}

export default function App() {
  useCapacitorNativeShell();
  const [portalRoute, setPortalRoute] = useState<PortalRouteState>(parsePortalRoute);

  useEffect(() => {
    const syncRoute = () => setPortalRoute(parsePortalRoute());
    window.addEventListener("hashchange", syncRoute);
    window.addEventListener("popstate", syncRoute);
    return () => {
      window.removeEventListener("hashchange", syncRoute);
      window.removeEventListener("popstate", syncRoute);
    };
  }, []);

  function backToCustomerSite() {
    if (
      window.location.pathname.startsWith("/admin") ||
      window.location.pathname.startsWith("/pilot")
    ) {
      window.history.replaceState(null, "", "/");
    }
    window.location.hash = "#/";
  }

  if (portalRoute.portal === "admin") {
    return (
      <>
        <style data-skypulse-theme="admin">{portalCss}</style>
        <NetworkBanner />
        <SkyPulseProvider>
          <AdminPortal
            activeModule={portalRoute.adminModule}
            onNavigateModule={(mod) => {
              window.location.hash = `#/admin/${mod}`;
            }}
            onBackToLauncher={backToCustomerSite}
            onSwitchToPilot={() => {
              window.location.hash = "#/pilot/login";
            }}
          />
          <ToastStack />
        </SkyPulseProvider>
      </>
    );
  }

  if (portalRoute.portal === "pilot") {
    return (
      <>
        <style data-skypulse-theme="pilot">{portalCss}</style>
        <NetworkBanner />
        <SkyPulseProvider>
          <PilotPortal
            activeModule={portalRoute.pilotModule}
            onNavigateModule={(mod) => {
              window.location.hash = `#/pilot/${mod}`;
            }}
            onBackToLauncher={backToCustomerSite}
            onSwitchToAdmin={() => {
              window.location.hash = "#/admin/login";
            }}
          />
          <ToastStack />
        </SkyPulseProvider>
      </>
    );
  }

  return (
    <>
      <style data-skypulse-theme="customer">{customerCss}</style>
      <NetworkBanner />
      <CustomerProvider>
        <CustomerAppShell />
      </CustomerProvider>
    </>
  );
}
