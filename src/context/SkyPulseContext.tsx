import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import {
  DEFAULT_CHECKLIST,
  INITIAL_ADMIN_PROFILE,
  INITIAL_BOOKINGS,
  INITIAL_CUSTOMERS,
  INITIAL_PACKAGES,
  INITIAL_PAYMENTS,
  INITIAL_PILOTS,
} from "../data/mockData";
import type {
  AdminProfile,
  Booking,
  BookingStatus,
  Customer,
  PaymentMethod,
  PaymentRecord,
  PaymentStatus,
  Pilot,
  PilotAvailability,
  PilotMissionStep,
  PilotVerification,
  ServicePackage,
} from "../types/skypulse";

const STORAGE_KEY = "skypulse_portal_state_v1";

export interface ToastMessage {
  id: string;
  title: string;
  detail?: string;
  tone?: "success" | "info" | "warning";
}

interface PersistedState {
  bookings: Booking[];
  customers: Customer[];
  pilots: Pilot[];
  packages: ServicePackage[];
  payments: PaymentRecord[];
  adminProfile: AdminProfile;
  adminAuthenticated: boolean;
  activePilotId: string | null;
}

const DEFAULT_STATE: PersistedState = {
  bookings: INITIAL_BOOKINGS,
  customers: INITIAL_CUSTOMERS,
  pilots: INITIAL_PILOTS,
  packages: INITIAL_PACKAGES,
  payments: INITIAL_PAYMENTS,
  adminProfile: INITIAL_ADMIN_PROFILE,
  adminAuthenticated: false,
  activePilotId: null,
};

function loadInitialState(): PersistedState {
  if (typeof window === "undefined") return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      bookings: parsed.bookings ?? INITIAL_BOOKINGS,
      customers: parsed.customers ?? INITIAL_CUSTOMERS,
      pilots: parsed.pilots ?? INITIAL_PILOTS,
      packages: parsed.packages ?? INITIAL_PACKAGES,
      payments: parsed.payments ?? INITIAL_PAYMENTS,
      adminProfile: parsed.adminProfile ?? INITIAL_ADMIN_PROFILE,
      adminAuthenticated: Boolean(parsed.adminAuthenticated),
      activePilotId: parsed.activePilotId ?? null,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export interface NewBookingInput {
  customerId: string;
  packageId: string;
  city: string;
  venue: string;
  date: string;
  timeSlot: string;
  durationHours: number;
  amount: number;
  pilotId: string | null;
  shotBrief: string;
  airspaceZone: Booking["airspaceZone"];
}

interface SkyPulseContextValue {
  bookings: Booking[];
  customers: Customer[];
  pilots: Pilot[];
  packages: ServicePackage[];
  payments: PaymentRecord[];
  adminProfile: AdminProfile;
  adminAuthenticated: boolean;
  activePilot: Pilot | null;
  toasts: ToastMessage[];
  notify: (title: string, detail?: string, tone?: ToastMessage["tone"]) => void;
  dismissToast: (id: string) => void;

  // Auth
  loginAdmin: (email: string, password: string) => { ok: boolean; error?: string };
  logoutAdmin: () => void;
  loginPilot: (email: string, password: string, preferredPilotId?: string) => { ok: boolean; error?: string };
  logoutPilot: () => void;

  // Bookings
  createBooking: (input: NewBookingInput) => void;
  updateBookingStatus: (bookingId: string, status: BookingStatus) => void;
  assignPilotToBooking: (bookingId: string, pilotId: string | null) => void;
  updateBookingNotes: (bookingId: string, adminNotes: string) => void;

  // Pilot Job Actions
  respondToJob: (bookingId: string, accept: boolean) => void;
  advanceMissionStep: (bookingId: string, step: PilotMissionStep) => void;
  toggleChecklistItem: (bookingId: string, itemId: string) => void;
  submitDeliverable: (bookingId: string, deliverableUrl: string) => void;

  // Customers
  addCustomer: (customer: Omit<Customer, "id" | "totalBookings" | "totalSpend" | "joinedDate">) => void;
  updateCustomer: (customerId: string, patch: Partial<Customer>) => void;

  // Pilots
  addPilot: (pilot: Omit<Pilot, "id" | "rating" | "completedJobs" | "flightHours" | "monthlyEarnings" | "reviews" | "blockedDates">) => void;
  updatePilot: (pilotId: string, patch: Partial<Pilot>) => void;
  setPilotVerification: (pilotId: string, verification: PilotVerification) => void;
  setPilotAvailability: (pilotId: string, availability: PilotAvailability) => void;
  togglePilotBlockedDate: (pilotId: string, isoDate: string) => void;

  // Packages
  savePackage: (pkg: Omit<ServicePackage, "id" | "bookingsCount">, existingId?: string) => void;
  togglePackageActive: (packageId: string) => void;
  setFeaturedPackage: (packageId: string) => void;

  // Payments
  updatePaymentStatus: (paymentId: string, status: PaymentStatus, method?: PaymentMethod) => void;

  // Admin Settings & Reset
  updateAdminProfile: (patch: Partial<AdminProfile>) => void;
  resetDemoData: () => void;
}

const SkyPulseContext = createContext<SkyPulseContextValue | null>(null);

export function SkyPulseProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in restricted environments
    }
  }, [state]);

  function notify(title: string, detail?: string, tone: ToastMessage["tone"] = "success") {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, title, detail, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }

  function dismissToast(id: string) {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }

  function loginAdmin(email: string, password: string) {
    if (!email.trim() || !password.trim()) {
      return { ok: false, error: "Enter both email address and password." };
    }
    if (!email.includes("@")) {
      return { ok: false, error: "Enter a valid SkyPulse operator email." };
    }
    if (password.length < 4) {
      return { ok: false, error: "Password must be at least 4 characters." };
    }
    setState((prev) => ({ ...prev, adminAuthenticated: true }));
    notify("Welcome back to SkyPulse Ops", `Signed in as ${state.adminProfile.name}`);
    return { ok: true };
  }

  function logoutAdmin() {
    setState((prev) => ({ ...prev, adminAuthenticated: false }));
    notify("Signed out", "Admin session closed.", "info");
  }

  function loginPilot(email: string, password: string, preferredPilotId?: string) {
    if (!email.trim() || !password.trim()) {
      return { ok: false, error: "Enter both pilot email and access code." };
    }
    if (password.length < 4) {
      return { ok: false, error: "Access code must be at least 4 characters." };
    }
    const matched =
      (preferredPilotId && state.pilots.find((p) => p.id === preferredPilotId)) ||
      state.pilots.find((p) => p.email.toLowerCase() === email.trim().toLowerCase()) ||
      state.pilots[0];

    setState((prev) => ({ ...prev, activePilotId: matched.id }));
    notify("Pilot Cockpit Ready", `Signed in as ${matched.name} (${matched.city})`);
    return { ok: true };
  }

  function logoutPilot() {
    setState((prev) => ({ ...prev, activePilotId: null }));
    notify("Signed out", "Pilot session closed.", "info");
  }

  function createBooking(input: NewBookingInput) {
    const customer = state.customers.find((c) => c.id === input.customerId);
    const pkg = state.packages.find((p) => p.id === input.packageId);
    const pilot = input.pilotId ? state.pilots.find((p) => p.id === input.pilotId) : null;
    if (!customer || !pkg) return;

    const nextNum = 1049 + state.bookings.length;
    const code = `SP-2026-${nextNum}`;
    const bookingId = `bkg-${Date.now()}`;
    const gstAmount = Math.round((input.amount * state.adminProfile.gstRatePercent) / 100);
    const totalAmount = input.amount + gstAmount;

    const newBooking: Booking = {
      id: bookingId,
      code,
      customerId: customer.id,
      customerName: customer.name,
      customerPhone: customer.phone,
      customerEmail: customer.email,
      packageId: pkg.id,
      packageTitle: pkg.title,
      serviceCategory: pkg.category,
      city: input.city,
      venue: input.venue,
      coordinates: "GPS Pending Site Pin",
      date: input.date,
      timeSlot: input.timeSlot,
      durationHours: input.durationHours,
      amount: input.amount,
      pilotPayout: Math.round(input.amount * 0.48),
      status: pilot ? "Assigned" : "Confirmed",
      missionStep: "Requested",
      pilotId: pilot ? pilot.id : null,
      pilotName: pilot ? pilot.name : null,
      equipmentRequired: pkg.title.includes("Show")
        ? "SkyPulse Swarm Array + Ground Telemetry"
        : "DJI Mavic 3 Pro Cine / Inspire 3",
      shotBrief: input.shotBrief || "Standard aerial coverage per package brief.",
      airspaceZone: input.airspaceZone,
      weatherNote: "Pending pre-flight check",
      adminNotes: "Created via SkyPulse Admin Dispatch.",
      deliverableUrl: "",
      checklist: DEFAULT_CHECKLIST(),
      createdAt: new Date().toISOString().slice(0, 10),
    };

    const newPayment: PaymentRecord = {
      id: `pay-${Date.now()}`,
      invoiceNumber: `${state.adminProfile.invoicePrefix}${2608 + state.payments.length}`,
      bookingId,
      bookingCode: code,
      customerName: customer.name,
      packageTitle: pkg.title,
      subtotal: input.amount,
      gstAmount,
      totalAmount,
      paidAmount: 0,
      method: "UPI",
      referenceId: `INV-${nextNum}`,
      status: "Pending",
      paidDate: "—",
    };

    setState((prev) => ({
      ...prev,
      bookings: [newBooking, ...prev.bookings],
      payments: [newPayment, ...prev.payments],
      customers: prev.customers.map((c) =>
        c.id === customer.id
          ? { ...c, totalBookings: c.totalBookings + 1, totalSpend: c.totalSpend + input.amount }
          : c
      ),
      packages: prev.packages.map((p) =>
        p.id === pkg.id ? { ...p, bookingsCount: p.bookingsCount + 1 } : p
      ),
    }));

    notify("Booking Created", `${code} scheduled for ${customer.name}`);
  }

  function updateBookingStatus(bookingId: string, status: BookingStatus) {
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) => {
        if (b.id !== bookingId) return b;
        let missionStep = b.missionStep;
        if (status === "Completed") missionStep = "Completed";
        if (status === "Cancelled") missionStep = "Declined";
        if (status === "In Flight" && (b.missionStep === "Requested" || b.missionStep === "Accepted")) {
          missionStep = "In Flight";
        }
        return { ...b, status, missionStep };
      }),
    }));
    notify("Booking Status Updated", `Status set to ${status}`);
  }

  function assignPilotToBooking(bookingId: string, pilotId: string | null) {
    const pilot = pilotId ? state.pilots.find((p) => p.id === pilotId) : null;
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              pilotId: pilot ? pilot.id : null,
              pilotName: pilot ? pilot.name : null,
              status: pilot ? (b.status === "Pending" || b.status === "Confirmed" ? "Assigned" : b.status) : "Confirmed",
              missionStep: pilot ? "Requested" : b.missionStep,
            }
          : b
      ),
    }));
    notify(
      pilot ? "Pilot Assigned" : "Pilot Unassigned",
      pilot ? `${pilot.name} dispatched to booking.` : "Booking returned to unassigned queue.",
      pilot ? "success" : "info"
    );
  }

  function updateBookingNotes(bookingId: string, adminNotes: string) {
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) => (b.id === bookingId ? { ...b, adminNotes } : b)),
    }));
    notify("Notes Saved", "Booking dispatch notes updated.");
  }

  function respondToJob(bookingId: string, accept: boolean) {
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              missionStep: accept ? "Accepted" : "Declined",
              status: accept ? "Assigned" : "Confirmed",
              pilotId: accept ? b.pilotId : null,
              pilotName: accept ? b.pilotName : null,
            }
          : b
      ),
    }));
    notify(
      accept ? "Mission Accepted" : "Mission Declined",
      accept ? "Added to your active flight schedule." : "Returned to dispatch pool.",
      accept ? "success" : "warning"
    );
  }

  function advanceMissionStep(bookingId: string, step: PilotMissionStep) {
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) => {
        if (b.id !== bookingId) return b;
        let status: BookingStatus = b.status;
        if (step === "Pre-Flight" || step === "In Flight" || step === "Footage Uploaded") {
          status = "In Flight";
        } else if (step === "Completed") {
          status = "Completed";
        } else if (step === "Accepted" || step === "En Route") {
          status = "Assigned";
        }
        return { ...b, missionStep: step, status };
      }),
    }));
    notify("Mission Progress Updated", `Current phase: ${step}`);
  }

  function toggleChecklistItem(bookingId: string, itemId: string) {
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              checklist: b.checklist.map((c) => (c.id === itemId ? { ...c, checked: !c.checked } : c)),
            }
          : b
      ),
    }));
  }

  function submitDeliverable(bookingId: string, deliverableUrl: string) {
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              deliverableUrl,
              missionStep: "Footage Uploaded",
              status: "In Flight",
            }
          : b
      ),
    }));
    notify("Deliverable Linked", "Footage link logged for client & admin review.");
  }

  function addCustomer(customer: Omit<Customer, "id" | "totalBookings" | "totalSpend" | "joinedDate">) {
    const newCustomer: Customer = {
      ...customer,
      id: `cus-${Date.now()}`,
      totalBookings: 0,
      totalSpend: 0,
      joinedDate: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({ ...prev, customers: [newCustomer, ...prev.customers] }));
    notify("Customer Added", `${customer.name} added to directory.`);
  }

  function updateCustomer(customerId: string, patch: Partial<Customer>) {
    setState((prev) => ({
      ...prev,
      customers: prev.customers.map((c) => (c.id === customerId ? { ...c, ...patch } : c)),
    }));
    notify("Customer Updated");
  }

  function addPilot(
    pilot: Omit<Pilot, "id" | "rating" | "completedJobs" | "flightHours" | "monthlyEarnings" | "reviews" | "blockedDates">
  ) {
    const newPilot: Pilot = {
      ...pilot,
      id: `pil-${Date.now()}`,
      rating: 4.8,
      completedJobs: 0,
      flightHours: 0,
      monthlyEarnings: 0,
      blockedDates: [],
      reviews: [],
    };
    setState((prev) => ({ ...prev, pilots: [newPilot, ...prev.pilots] }));
    notify("Pilot Onboarded", `${pilot.name} added to partner roster.`);
  }

  function updatePilot(pilotId: string, patch: Partial<Pilot>) {
    setState((prev) => ({
      ...prev,
      pilots: prev.pilots.map((p) => (p.id === pilotId ? { ...p, ...patch } : p)),
    }));
    notify("Pilot Profile Saved");
  }

  function setPilotVerification(pilotId: string, verification: PilotVerification) {
    setState((prev) => ({
      ...prev,
      pilots: prev.pilots.map((p) => (p.id === pilotId ? { ...p, verification } : p)),
    }));
    notify("Verification Updated", `Pilot status changed to ${verification}.`);
  }

  function setPilotAvailability(pilotId: string, availability: PilotAvailability) {
    setState((prev) => ({
      ...prev,
      pilots: prev.pilots.map((p) => (p.id === pilotId ? { ...p, availability } : p)),
    }));
    notify("Availability Updated", `Status is now ${availability}.`, "info");
  }

  function togglePilotBlockedDate(pilotId: string, isoDate: string) {
    setState((prev) => ({
      ...prev,
      pilots: prev.pilots.map((p) => {
        if (p.id !== pilotId) return p;
        const exists = p.blockedDates.includes(isoDate);
        return {
          ...p,
          blockedDates: exists
            ? p.blockedDates.filter((d) => d !== isoDate)
            : [...p.blockedDates, isoDate],
        };
      }),
    }));
  }

  function savePackage(pkg: Omit<ServicePackage, "id" | "bookingsCount">, existingId?: string) {
    if (existingId) {
      setState((prev) => ({
        ...prev,
        packages: prev.packages.map((p) => (p.id === existingId ? { ...p, ...pkg } : p)),
      }));
      notify("Package Updated", pkg.title);
    } else {
      const created: ServicePackage = {
        ...pkg,
        id: `pkg-${Date.now()}`,
        bookingsCount: 0,
      };
      setState((prev) => ({ ...prev, packages: [...prev.packages, created] }));
      notify("Package Created", pkg.title);
    }
  }

  function togglePackageActive(packageId: string) {
    setState((prev) => ({
      ...prev,
      packages: prev.packages.map((p) => (p.id === packageId ? { ...p, active: !p.active } : p)),
    }));
    notify("Package Visibility Updated", undefined, "info");
  }

  function setFeaturedPackage(packageId: string) {
    setState((prev) => ({
      ...prev,
      packages: prev.packages.map((p) => ({ ...p, featured: p.id === packageId })),
    }));
    notify("Featured Package Updated");
  }

  function updatePaymentStatus(paymentId: string, status: PaymentStatus, method?: PaymentMethod) {
    const today = new Date().toISOString().slice(0, 10);
    setState((prev) => ({
      ...prev,
      payments: prev.payments.map((pay) => {
        if (pay.id !== paymentId) return pay;
        const paidAmount =
          status === "Paid"
            ? pay.totalAmount
            : status === "Partial"
              ? Math.round(pay.totalAmount * 0.5)
              : 0;
        return {
          ...pay,
          status,
          paidAmount,
          method: method ?? pay.method,
          paidDate: status === "Pending" ? "—" : today,
        };
      }),
    }));
    notify("Payment Record Updated", `Marked as ${status}`);
  }

  function updateAdminProfile(patch: Partial<AdminProfile>) {
    setState((prev) => ({
      ...prev,
      adminProfile: { ...prev.adminProfile, ...patch },
    }));
    notify("Settings Saved", "Admin preferences updated.");
  }

  function resetDemoData() {
    setState((prev) => ({
      ...DEFAULT_STATE,
      adminAuthenticated: prev.adminAuthenticated,
      activePilotId: prev.activePilotId,
    }));
    notify("Demo Data Reset", "Restored default SkyPulse sample records.", "info");
  }

  const activePilot = state.activePilotId
    ? state.pilots.find((p) => p.id === state.activePilotId) ?? null
    : null;

  return (
    <SkyPulseContext.Provider
      value={{
        bookings: state.bookings,
        customers: state.customers,
        pilots: state.pilots,
        packages: state.packages,
        payments: state.payments,
        adminProfile: state.adminProfile,
        adminAuthenticated: state.adminAuthenticated,
        activePilot,
        toasts,
        notify,
        dismissToast,
        loginAdmin,
        logoutAdmin,
        loginPilot,
        logoutPilot,
        createBooking,
        updateBookingStatus,
        assignPilotToBooking,
        updateBookingNotes,
        respondToJob,
        advanceMissionStep,
        toggleChecklistItem,
        submitDeliverable,
        addCustomer,
        updateCustomer,
        addPilot,
        updatePilot,
        setPilotVerification,
        setPilotAvailability,
        togglePilotBlockedDate,
        savePackage,
        togglePackageActive,
        setFeaturedPackage,
        updatePaymentStatus,
        updateAdminProfile,
        resetDemoData,
      }}
    >
      {children}
    </SkyPulseContext.Provider>
  );
}

export function useSkyPulse() {
  const ctx = useContext(SkyPulseContext);
  if (!ctx) throw new Error("useSkyPulse must be used inside SkyPulseProvider");
  return ctx;
}
