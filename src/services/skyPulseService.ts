import type {
  AdminProfile,
  Booking,
  Customer,
  NotificationItem,
  PaymentRecord,
  Pilot,
  ServicePackage,
} from "../types/skypulse";

/**
 * Frontend persistence adapter contract.
 *
 * NOTE: As verified across origin/main and origin/backend-development, no backend
 * HTTP API endpoints or database schemas exist in this repository yet. This module
 * isolates storage behind a clean interface so real API calls can replace
 * localStorage persistence without rewriting UI components.
 */
export interface SkyPulsePersistedSnapshot {
  bookings: Booking[];
  customers: Customer[];
  pilots: Pilot[];
  packages: ServicePackage[];
  payments: PaymentRecord[];
  notifications: NotificationItem[];
  adminProfile: AdminProfile;
  adminAuthenticated: boolean;
  activePilotId: string | null;
}

export const BACKEND_INTEGRATION_STATUS = {
  connected: false,
  mode: "localStorage-adapter" as const,
  missingCapabilities: [
    "Authentication & RBAC endpoints",
    "Bookings & Pilot Dispatch CRUD endpoints",
    "Customers & Pilots profile endpoints",
    "Services, Packages & Payments endpoints",
    "Notifications feed & Deliverable file upload storage endpoints",
  ],
};

export function loadSnapshot(storageKey: string): Partial<SkyPulsePersistedSnapshot> | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(storageKey);
    return raw ? (JSON.parse(raw) as Partial<SkyPulsePersistedSnapshot>) : null;
  } catch {
    return null;
  }
}

export function saveSnapshot(storageKey: string, snapshot: SkyPulsePersistedSnapshot): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(snapshot));
  } catch {
    // Ignore quota errors
  }
}
