import type {
  AdminProfile,
  Booking,
  Customer,
  NotificationItem,
  PaymentRecord,
  Pilot,
  ServiceItem,
  ServicePackage,
} from "../types/skypulse";

export interface SkyPulsePersistedSnapshot {
  bookings: Booking[];
  customers: Customer[];
  pilots: Pilot[];
  services: ServiceItem[];
  packages: ServicePackage[];
  payments: PaymentRecord[];
  notifications: NotificationItem[];
  adminProfile: AdminProfile;
  demoAdminPassword: string;
  adminAuthenticated: boolean;
  activePilotId: string | null;
}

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
    // Ignore storage quota errors in restricted browsers
  }
}
