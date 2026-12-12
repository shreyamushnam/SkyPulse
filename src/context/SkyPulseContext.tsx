import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import {
  DEFAULT_CHECKLIST,
  INITIAL_ADMIN_PROFILE,
  INITIAL_BOOKINGS,
  INITIAL_CUSTOMERS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PACKAGES,
  INITIAL_PAYMENTS,
  INITIAL_PILOTS,
  INITIAL_SERVICES,
} from "../data/mockData";
import {
  loadSnapshot,
  saveSnapshot,
  type SkyPulsePersistedSnapshot,
} from "../utils/storage";
import type {
  AdminProfile,
  Booking,
  BookingStatus,
  Customer,
  DeliverableFile,
  NotificationItem,
  PaymentMethod,
  PaymentRecord,
  PaymentStatus,
  Pilot,
  PilotAvailability,
  PilotMissionStep,
  PilotVerification,
  ServiceItem,
  ServicePackage,
} from "../types/skypulse";

const STORAGE_KEY = "skypulse_portal_state_v2";

export interface ToastMessage {
  id: string;
  title: string;
  detail?: string;
  tone?: "success" | "info" | "warning";
}

const DEFAULT_STATE: SkyPulsePersistedSnapshot = {
  bookings: INITIAL_BOOKINGS,
  customers: INITIAL_CUSTOMERS,
  pilots: INITIAL_PILOTS,
  services: INITIAL_SERVICES,
  packages: INITIAL_PACKAGES,
  payments: INITIAL_PAYMENTS,
  notifications: INITIAL_NOTIFICATIONS,
  adminProfile: INITIAL_ADMIN_PROFILE,
  demoAdminPassword: "skypulse2026",
  adminAuthenticated: false,
  activePilotId: null,
};

function loadInitialState(): SkyPulsePersistedSnapshot {
  const parsed = loadSnapshot(STORAGE_KEY);
  if (!parsed) return DEFAULT_STATE;
  return {
    bookings: parsed.bookings ?? INITIAL_BOOKINGS,
    customers: parsed.customers ?? INITIAL_CUSTOMERS,
    pilots: parsed.pilots ?? INITIAL_PILOTS,
    services: parsed.services ?? INITIAL_SERVICES,
    packages: parsed.packages ?? INITIAL_PACKAGES,
    payments: parsed.payments ?? INITIAL_PAYMENTS,
    notifications: parsed.notifications ?? INITIAL_NOTIFICATIONS,
    adminProfile: { ...INITIAL_ADMIN_PROFILE, ...(parsed.adminProfile ?? {}) },
    demoAdminPassword: parsed.demoAdminPassword ?? "skypulse2026",
    adminAuthenticated: Boolean(parsed.adminAuthenticated),
    activePilotId: parsed.activePilotId ?? null,
  };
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
  services: ServiceItem[];
  packages: ServicePackage[];
  payments: PaymentRecord[];
  notifications: NotificationItem[];
  adminProfile: AdminProfile;
  demoAdminPassword: string;
  adminAuthenticated: boolean;
  activePilot: Pilot | null;
  toasts: ToastMessage[];
  notify: (title: string, detail?: string, tone?: ToastMessage["tone"]) => void;
  dismissToast: (id: string) => void;

  // Auth
  loginAdmin: (email: string, password: string) => { ok: boolean; error?: string };
  logoutAdmin: () => void;
  rotateAdminPassword: (nextPassword: string) => void;
  loginPilot: (email: string, password: string, preferredPilotId?: string) => { ok: boolean; error?: string };
  logoutPilot: () => void;

  // Notifications
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;

  // Bookings
  createBooking: (input: NewBookingInput) => void;
  approveBooking: (bookingId: string) => void;
  rejectBooking: (bookingId: string, reason?: string) => void;
  rescheduleBooking: (bookingId: string, date: string, timeSlot: string) => void;
  cancelBooking: (bookingId: string, reason?: string) => void;
  updateBookingStatus: (bookingId: string, status: BookingStatus) => void;
  assignPilotToBooking: (bookingId: string, pilotId: string | null) => void;
  updateBookingNotes: (bookingId: string, adminNotes: string) => void;

  // Pilot Job Actions
  respondToJob: (bookingId: string, accept: boolean, rejectionReason?: string) => void;
  advanceMissionStep: (bookingId: string, step: PilotMissionStep) => void;
  toggleChecklistItem: (bookingId: string, itemId: string) => void;
  submitDeliverable: (bookingId: string, deliverableUrl: string) => void;
  addDeliverableFile: (bookingId: string, file: Omit<DeliverableFile, "id" | "bookingId" | "uploadedAt">) => void;
  removeDeliverableFile: (bookingId: string, fileId: string) => void;

  // Customers
  addCustomer: (customer: Omit<Customer, "id" | "totalBookings" | "totalSpend" | "joinedDate">) => void;
  updateCustomer: (customerId: string, patch: Partial<Customer>) => void;
  deleteCustomer: (customerId: string) => void;

  // Pilots
  addPilot: (pilot: Omit<Pilot, "id" | "rating" | "completedJobs" | "flightHours" | "monthlyEarnings" | "reviews" | "blockedDates">) => void;
  updatePilot: (pilotId: string, patch: Partial<Pilot>) => void;
  deletePilot: (pilotId: string) => void;
  setPilotVerification: (pilotId: string, verification: PilotVerification) => void;
  setPilotAvailability: (pilotId: string, availability: PilotAvailability) => void;
  togglePilotBlockedDate: (pilotId: string, isoDate: string) => void;

  // Services
  saveService: (service: Omit<ServiceItem, "id" | "bookingsCount">, existingId?: string) => void;
  toggleServiceActive: (serviceId: string) => void;
  deleteService: (serviceId: string) => void;

  // Packages
  savePackage: (pkg: Omit<ServicePackage, "id" | "bookingsCount">, existingId?: string) => void;
  togglePackageActive: (packageId: string) => void;
  setFeaturedPackage: (packageId: string) => void;
  deletePackage: (packageId: string) => void;

  // Payments
  updatePaymentStatus: (paymentId: string, status: PaymentStatus, method?: PaymentMethod) => void;
  createDemoPayment: (input: {
    bookingId: string;
    method: PaymentMethod;
    referenceId: string;
    status: PaymentStatus;
  }) => void;

  // Admin Settings & Reset
  updateAdminProfile: (patch: Partial<AdminProfile>) => void;
  resetDemoData: () => void;
}

const SkyPulseContext = createContext<SkyPulseContextValue | null>(null);

function makeNotification(
  category: NotificationItem["category"],
  title: string,
  message: string,
  bookingCode?: string
): NotificationItem {
  return {
    id: `not-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    category,
    title,
    message,
    bookingCode,
    timestamp: "Just now",
    read: false,
  };
}

export function SkyPulseProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<SkyPulsePersistedSnapshot>(loadInitialState);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    saveSnapshot(STORAGE_KEY, state);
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
    const cleanEmail = email.trim();
    if (!cleanEmail || !password.trim()) {
      return { ok: false, error: "Enter both email address and password." };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return { ok: false, error: "Enter a valid SkyPulse operator email." };
    }
    if (password.length < 6) {
      return { ok: false, error: "Password must be at least 6 characters." };
    }
    if (
      cleanEmail.toLowerCase() === state.adminProfile.email.toLowerCase() &&
      password !== state.demoAdminPassword &&
      password !== "skypulse2026"
    ) {
      return {
        ok: false,
        error: `Incorrect demo password. Use "${state.demoAdminPassword}" or click Fill Demo Credentials.`,
      };
    }
    setState((prev) => ({ ...prev, adminAuthenticated: true }));
    notify("Welcome back to SkyPulse Ops", `Signed in as ${state.adminProfile.name}`);
    return { ok: true };
  }

  function logoutAdmin() {
    setState((prev) => ({ ...prev, adminAuthenticated: false }));
    notify("Signed out", "Admin session closed.", "info");
  }

  function rotateAdminPassword(nextPassword: string) {
    setState((prev) => ({ ...prev, demoAdminPassword: nextPassword.trim() }));
    notify("Security Updated", "Demo operator password updated in localStorage.");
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

  function markNotificationRead(id: string) {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  }

  function markAllNotificationsRead() {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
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
      coordinates: "19.0760,72.8777",
      date: input.date,
      timeSlot: input.timeSlot,
      durationHours: input.durationHours,
      amount: input.amount,
      pilotPayout: Math.round(input.amount * 0.48),
      status: pilot ? "Assigned" : "Confirmed",
      missionStep: "Assigned",
      pilotId: pilot ? pilot.id : null,
      pilotName: pilot ? pilot.name : null,
      equipmentRequired: pkg.title.includes("Show")
        ? "SkyPulse Swarm Array + Ground Telemetry"
        : "DJI Mavic 3 Pro Cine / Inspire 3",
      shotBrief: input.shotBrief || "Standard aerial coverage per package brief.",
      airspaceZone: input.airspaceZone,
      weatherNote: "Pending pre-flight check",
      adminNotes: "Created via SkyPulse Admin Dispatch.",
      paymentStatus: "Pending",
      deliverableUrl: "",
      deliverables: [],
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

    const notif = makeNotification(
      "booking",
      "Booking Created",
      `${code} (${pkg.title}) scheduled for ${customer.name} in ${input.city}.`,
      code
    );

    setState((prev) => ({
      ...prev,
      bookings: [newBooking, ...prev.bookings],
      payments: [newPayment, ...prev.payments],
      notifications: [notif, ...prev.notifications],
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

  function approveBooking(bookingId: string) {
    const target = state.bookings.find((b) => b.id === bookingId);
    if (!target) return;
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) =>
        b.id === bookingId
          ? { ...b, status: b.pilotId ? "Assigned" : "Confirmed" }
          : b
      ),
      notifications: [
        makeNotification(
          "booking",
          "Booking Approved",
          `${target.code} approved for ${target.customerName}.`,
          target.code
        ),
        ...prev.notifications,
      ],
    }));
    notify("Booking Approved", `${target.code} moved to Confirmed.`);
  }

  function rejectBooking(bookingId: string, reason?: string) {
    const target = state.bookings.find((b) => b.id === bookingId);
    if (!target) return;
    const note = reason?.trim() || "Rejected by operations desk.";
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              status: "Cancelled",
              missionStep: "Cancelled",
              pilotId: null,
              pilotName: null,
              rejectionReason: note,
            }
          : b
      ),
      notifications: [
        makeNotification(
          "cancellation",
          "Booking Rejected",
          `${target.code} rejected: ${note}`,
          target.code
        ),
        ...prev.notifications,
      ],
    }));
    notify("Booking Rejected", `${target.code} marked Cancelled.`, "warning");
  }

  function rescheduleBooking(bookingId: string, date: string, timeSlot: string) {
    const target = state.bookings.find((b) => b.id === bookingId);
    if (!target) return;
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) =>
        b.id === bookingId ? { ...b, date, timeSlot } : b
      ),
      notifications: [
        makeNotification(
          "booking",
          "Booking Rescheduled",
          `${target.code} moved to ${date} (${timeSlot}).`,
          target.code
        ),
        ...prev.notifications,
      ],
    }));
    notify("Booking Rescheduled", `${target.code} updated to ${date}.`);
  }

  function cancelBooking(bookingId: string, reason?: string) {
    const target = state.bookings.find((b) => b.id === bookingId);
    if (!target) return;
    const note = reason?.trim() || "Cancelled via Admin Dispatch.";
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              status: "Cancelled",
              missionStep: "Cancelled",
              rejectionReason: note,
            }
          : b
      ),
      notifications: [
        makeNotification(
          "cancellation",
          "Booking Cancelled",
          `${target.code} cancelled: ${note}`,
          target.code
        ),
        ...prev.notifications,
      ],
    }));
    notify("Booking Cancelled", `${target.code} cancelled.`, "warning");
  }

  function updateBookingStatus(bookingId: string, status: BookingStatus) {
    const target = state.bookings.find((b) => b.id === bookingId);
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) => {
        if (b.id !== bookingId) return b;
        let missionStep = b.missionStep;
        if (status === "Completed") missionStep = "Completed";
        if (status === "Cancelled") missionStep = "Cancelled";
        if (status === "In Progress") missionStep = "In Progress";
        if (status === "Assigned" && b.missionStep === "Cancelled") missionStep = "Assigned";
        return { ...b, status, missionStep };
      }),
      notifications:
        target && (status === "Completed" || status === "Cancelled")
          ? [
              makeNotification(
                status === "Completed" ? "completion" : "cancellation",
                `Booking ${status}`,
                `${target.code} marked ${status}.`,
                target.code
              ),
              ...prev.notifications,
            ]
          : prev.notifications,
    }));
    notify("Booking Status Updated", `Status set to ${status}`);
  }

  function assignPilotToBooking(bookingId: string, pilotId: string | null) {
    const pilot = pilotId ? state.pilots.find((p) => p.id === pilotId) : null;
    const target = state.bookings.find((b) => b.id === bookingId);
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              pilotId: pilot ? pilot.id : null,
              pilotName: pilot ? pilot.name : null,
              status: pilot
                ? b.status === "Pending" || b.status === "Confirmed"
                  ? "Assigned"
                  : b.status
                : "Confirmed",
              missionStep: "Assigned",
              rejectionReason: undefined,
            }
          : b
      ),
      notifications: target
        ? [
            makeNotification(
              "assignment",
              pilot ? "Pilot Assigned" : "Pilot Unassigned",
              pilot
                ? `${pilot.name} assigned to ${target.code} (${target.city}).`
                : `${target.code} returned to unassigned queue.`,
              target.code
            ),
            ...prev.notifications,
          ]
        : prev.notifications,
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

  function respondToJob(bookingId: string, accept: boolean, rejectionReason?: string) {
    const target = state.bookings.find((b) => b.id === bookingId);
    const reasonText = rejectionReason?.trim() || "Pilot unavailable for requested slot.";
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              missionStep: accept ? "Accepted" : "Assigned",
              status: accept ? "Assigned" : "Confirmed",
              pilotId: accept ? b.pilotId : null,
              pilotName: accept ? b.pilotName : null,
              rejectionReason: accept ? undefined : reasonText,
            }
          : b
      ),
      notifications: target
        ? [
            makeNotification(
              accept ? "assignment" : "cancellation",
              accept ? "Job Accepted by Pilot" : "Pilot Declined Assignment",
              accept
                ? `${target.pilotName || "Pilot"} accepted ${target.code}.`
                : `${target.pilotName || "Pilot"} declined ${target.code}: ${reasonText}`,
              target.code
            ),
            ...prev.notifications,
          ]
        : prev.notifications,
    }));
    notify(
      accept ? "Mission Accepted" : "Assignment Declined",
      accept ? "Added to your active flight schedule." : "Reason logged & returned to dispatch.",
      accept ? "success" : "warning"
    );
  }

  function advanceMissionStep(bookingId: string, step: PilotMissionStep) {
    const target = state.bookings.find((b) => b.id === bookingId);
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) => {
        if (b.id !== bookingId) return b;
        let status: BookingStatus = b.status;
        if (step === "In Progress") status = "In Progress";
        else if (step === "Completed") status = "Completed";
        else if (step === "Cancelled") status = "Cancelled";
        else if (step === "Accepted" || step === "Assigned") status = "Assigned";
        return { ...b, missionStep: step, status };
      }),
      notifications:
        target && (step === "Completed" || step === "Cancelled")
          ? [
              makeNotification(
                step === "Completed" ? "completion" : "cancellation",
                `Mission ${step}`,
                `${target.pilotName || "Pilot"} marked ${target.code} as ${step}.`,
                target.code
              ),
              ...prev.notifications,
            ]
          : prev.notifications,
    }));
    notify("Mission Status Updated", `Current status: ${step}`);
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
    const target = state.bookings.find((b) => b.id === bookingId);
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              deliverableUrl,
              missionStep: b.missionStep === "Completed" ? "Completed" : "In Progress",
            }
          : b
      ),
      notifications: target
        ? [
            makeNotification(
              "completion",
              "Deliverable Link Updated",
              `${target.pilotName || "Pilot"} attached delivery link for ${target.code}.`,
              target.code
            ),
            ...prev.notifications,
          ]
        : prev.notifications,
    }));
    notify("Deliverable Linked", "Footage link logged for client & admin review.");
  }

  function addDeliverableFile(
    bookingId: string,
    file: Omit<DeliverableFile, "id" | "bookingId" | "uploadedAt">
  ) {
    const target = state.bookings.find((b) => b.id === bookingId);
    const created: DeliverableFile = {
      ...file,
      id: `del-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      bookingId,
      uploadedAt: new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }),
    };
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) =>
        b.id === bookingId
          ? { ...b, deliverables: [created, ...b.deliverables] }
          : b
      ),
      notifications: target
        ? [
            makeNotification(
              "completion",
              "Deliverable File Added",
              `${file.name} (${file.kind}) attached to ${target.code} in local preview.`,
              target.code
            ),
            ...prev.notifications,
          ]
        : prev.notifications,
    }));
    notify("File Attached", `${file.name} queued with booking ${target?.code || ""}`);
  }

  function removeDeliverableFile(bookingId: string, fileId: string) {
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) =>
        b.id === bookingId
          ? { ...b, deliverables: b.deliverables.filter((d) => d.id !== fileId) }
          : b
      ),
    }));
    notify("File Removed", undefined, "info");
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

  function deleteCustomer(customerId: string) {
    const target = state.customers.find((c) => c.id === customerId);
    setState((prev) => ({
      ...prev,
      customers: prev.customers.filter((c) => c.id !== customerId),
    }));
    notify("Customer Removed", target ? `${target.name} removed from demo directory.` : undefined, "info");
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

  function deletePilot(pilotId: string) {
    const target = state.pilots.find((p) => p.id === pilotId);
    setState((prev) => ({
      ...prev,
      pilots: prev.pilots.filter((p) => p.id !== pilotId),
      bookings: prev.bookings.map((b) =>
        b.pilotId === pilotId ? { ...b, pilotId: null, pilotName: null } : b
      ),
    }));
    notify("Pilot Removed", target ? `${target.name} removed from demo roster.` : undefined, "info");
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

  function saveService(service: Omit<ServiceItem, "id" | "bookingsCount">, existingId?: string) {
    if (existingId) {
      setState((prev) => ({
        ...prev,
        services: prev.services.map((s) => (s.id === existingId ? { ...s, ...service } : s)),
      }));
      notify("Service Updated", service.name);
    } else {
      const created: ServiceItem = {
        ...service,
        id: `srv-${Date.now()}`,
        bookingsCount: 0,
      };
      setState((prev) => ({ ...prev, services: [created, ...prev.services] }));
      notify("Service Added", service.name);
    }
  }

  function toggleServiceActive(serviceId: string) {
    setState((prev) => ({
      ...prev,
      services: prev.services.map((s) => (s.id === serviceId ? { ...s, active: !s.active } : s)),
    }));
    notify("Service Status Updated", undefined, "info");
  }

  function deleteService(serviceId: string) {
    const target = state.services.find((s) => s.id === serviceId);
    setState((prev) => ({
      ...prev,
      services: prev.services.filter((s) => s.id !== serviceId),
    }));
    notify("Service Deleted", target ? `${target.name} removed from demo catalog.` : undefined, "info");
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

  function deletePackage(packageId: string) {
    const target = state.packages.find((p) => p.id === packageId);
    setState((prev) => ({
      ...prev,
      packages: prev.packages.filter((p) => p.id !== packageId),
    }));
    notify("Package Deleted", target?.title, "info");
  }

  function createDemoPayment(input: {
    bookingId: string;
    method: PaymentMethod;
    referenceId: string;
    status: PaymentStatus;
  }) {
    const booking = state.bookings.find((b) => b.id === input.bookingId);
    if (!booking) return;
    const gstAmount = Math.round((booking.amount * state.adminProfile.gstRatePercent) / 100);
    const totalAmount = booking.amount + gstAmount;
    const paidAmount =
      input.status === "Paid"
        ? totalAmount
        : input.status === "Partial"
          ? Math.round(totalAmount * 0.5)
          : 0;
    const created: PaymentRecord = {
      id: `pay-${Date.now()}`,
      invoiceNumber: `${state.adminProfile.invoicePrefix}${2609 + state.payments.length}`,
      bookingId: booking.id,
      bookingCode: booking.code,
      customerName: booking.customerName,
      packageTitle: booking.packageTitle,
      subtotal: booking.amount,
      gstAmount,
      totalAmount,
      paidAmount,
      method: input.method,
      referenceId: input.referenceId.trim() || `DEMO-${Date.now().toString().slice(-6)}`,
      status: input.status,
      paidDate: input.status === "Pending" ? "—" : new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({
      ...prev,
      payments: [created, ...prev.payments],
      bookings: prev.bookings.map((b) =>
        b.id === booking.id ? { ...b, paymentStatus: input.status } : b
      ),
    }));
    notify("Demo Payment Recorded", `${created.invoiceNumber} (${input.status})`);
  }

  function updatePaymentStatus(paymentId: string, status: PaymentStatus, method?: PaymentMethod) {
    const today = new Date().toISOString().slice(0, 10);
    const targetPay = state.payments.find((p) => p.id === paymentId);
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
      bookings: targetPay
        ? prev.bookings.map((b) =>
            b.id === targetPay.bookingId ? { ...b, paymentStatus: status } : b
          )
        : prev.bookings,
    }));
    notify("Payment Record Updated", `Status recorded as ${status}`);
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
        services: state.services,
        packages: state.packages,
        payments: state.payments,
        notifications: state.notifications,
        adminProfile: state.adminProfile,
        demoAdminPassword: state.demoAdminPassword,
        adminAuthenticated: state.adminAuthenticated,
        activePilot,
        toasts,
        notify,
        dismissToast,
        loginAdmin,
        logoutAdmin,
        rotateAdminPassword,
        loginPilot,
        logoutPilot,
        markNotificationRead,
        markAllNotificationsRead,
        createBooking,
        approveBooking,
        rejectBooking,
        rescheduleBooking,
        cancelBooking,
        updateBookingStatus,
        assignPilotToBooking,
        updateBookingNotes,
        respondToJob,
        advanceMissionStep,
        toggleChecklistItem,
        submitDeliverable,
        addDeliverableFile,
        removeDeliverableFile,
        addCustomer,
        updateCustomer,
        deleteCustomer,
        addPilot,
        updatePilot,
        deletePilot,
        setPilotVerification,
        setPilotAvailability,
        togglePilotBlockedDate,
        saveService,
        toggleServiceActive,
        deleteService,
        savePackage,
        togglePackageActive,
        setFeaturedPackage,
        deletePackage,
        updatePaymentStatus,
        createDemoPayment,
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
