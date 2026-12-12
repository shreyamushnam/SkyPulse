import React, {
  createContext,
  startTransition,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  bookingAddOns,
  initialBookings,
  initialCustomerProfile,
  packagesList,
  servicesCatalog,
} from "../data/sampleData";
import type {
  BookingDraft,
  BookingRecord,
  CustomerProfile,
  DialogKind,
  FlightSlot,
  PageRoute,
  SavedLocation,
} from "../types/customer";
import { calculatePricingBreakdown } from "../utils/pricing";

const STORAGE_KEY = "skypulse_customer_state_v1";

interface PersistedState {
  profile: CustomerProfile;
  bookings: BookingRecord[];
}

function getDefaultFutureDate(daysFromNow = 10): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  return d.toISOString().slice(0, 10);
}

function createInitialDraft(profile: CustomerProfile): BookingDraft {
  const defaultLoc = profile.savedLocations[0];
  return {
    serviceId: "svc-drone-shoot",
    packageId: "pkg-standard-shoot",
    hoursSelected: 3,
    addOnIds: [],
    eventTitle: "",
    shootDate: getDefaultFutureDate(12),
    flightSlot: profile.preferredSlot,
    locationLabel: defaultLoc?.label || "",
    city: defaultLoc?.city || profile.city,
    address: defaultLoc?.address || "",
    environment: defaultLoc?.environment || "Outdoor",
    customerName: profile.fullName,
    customerEmail: profile.email,
    customerPhone: profile.phone,
    organization: profile.organization,
    creativeBrief: "",
    specialRequirements: "",
    paymentPreference: "Pay on Confirmation",
    agreedToTerms: true,
  };
}

function parseHashRoute(hash: string): PageRoute {
  const cleaned = hash.replace(/^#\/?/, "").trim();
  if (!cleaned || cleaned === "/") return { page: "home" };
  const parts = cleaned.split("/").filter(Boolean);
  switch (parts[0]) {
    case "services":
      return { page: "services" };
    case "packages":
      return { page: "packages" };
    case "book":
    case "booking":
      return { page: "book" };
    case "confirmation":
      return {
        page: "confirmation",
        bookingId: decodeURIComponent(parts[1] || ""),
      };
    case "profile":
      return { page: "profile" };
    case "bookings":
      return { page: "bookings" };
    default:
      return { page: "home" };
  }
}

function routeToHash(route: PageRoute): string {
  switch (route.page) {
    case "home":
      return "#/";
    case "services":
      return "#/services";
    case "packages":
      return "#/packages";
    case "book":
      return "#/book";
    case "confirmation":
      return `#/confirmation/${encodeURIComponent(route.bookingId)}`;
    case "profile":
      return "#/profile";
    case "bookings":
      return "#/bookings";
  }
}

function loadPersistedState(): PersistedState {
  if (typeof window === "undefined") {
    return { profile: initialCustomerProfile, bookings: initialBookings };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { profile: initialCustomerProfile, bookings: initialBookings };
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    if (!parsed.profile || !Array.isArray(parsed.bookings)) {
      return { profile: initialCustomerProfile, bookings: initialBookings };
    }
    return {
      profile: parsed.profile,
      bookings: parsed.bookings.map((b) => ({
        ...b,
        specialRequirements: b.specialRequirements ?? "",
      })),
    };
  } catch {
    return { profile: initialCustomerProfile, bookings: initialBookings };
  }
}

interface StartBookingOptions {
  serviceId?: string;
  packageId?: string;
  hoursSelected?: number;
  addOnIds?: string[];
  location?: SavedLocation;
}

interface CustomerContextValue {
  route: PageRoute;
  navigate: (next: PageRoute) => void;
  scrollToHomeSection: (sectionId: string) => void;
  profile: CustomerProfile;
  updateProfile: (next: CustomerProfile) => void;
  addSavedLocation: (loc: Omit<SavedLocation, "id">) => SavedLocation;
  updateSavedLocation: (loc: SavedLocation) => void;
  removeSavedLocation: (locationId: string) => void;
  bookings: BookingRecord[];
  bookingDraft: BookingDraft;
  updateBookingDraft: (patch: Partial<BookingDraft>) => void;
  startBookingWithSelection: (options?: StartBookingOptions) => void;
  createBooking: (draftOverride?: BookingDraft) => BookingRecord;
  rescheduleBooking: (bookingId: string, shootDate: string, flightSlot: FlightSlot) => void;
  cancelBooking: (bookingId: string, reason?: string) => void;
  startRebook: (booking: BookingRecord) => void;
  resetDemoData: () => void;
  dialogKind: DialogKind;
  dialogService: string;
  galleryIndex: number;
  setGalleryIndex: React.Dispatch<React.SetStateAction<number>>;
  openDialog: (kind: DialogKind, service?: string) => void;
  closeDialog: () => void;
  reducedMotion: boolean;
  setReducedMotion: React.Dispatch<React.SetStateAction<boolean>>;
  videoPaused: boolean;
  setVideoPaused: React.Dispatch<React.SetStateAction<boolean>>;
}

const CustomerContext = createContext<CustomerContextValue | null>(null);

export function CustomerProvider({ children }: { children: React.ReactNode }) {
  const [persisted, setPersisted] = useState<PersistedState>(() => loadPersistedState());
  const [route, setRoute] = useState<PageRoute>(() =>
    typeof window !== "undefined" ? parseHashRoute(window.location.hash) : { page: "home" }
  );
  const [bookingDraft, setBookingDraft] = useState<BookingDraft>(() =>
    createInitialDraft(persisted.profile)
  );
  const [dialogKind, setDialogKind] = useState<DialogKind>("");
  const [dialogService, setDialogService] = useState("Drone Shoot");
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [videoPaused, setVideoPaused] = useState(false);

  const pendingSectionRef = useRef<string | null>(null);
  const skipNextHashScrollRef = useRef<boolean>(false);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(persisted));
    } catch {
      // Ignore storage quota errors in restricted browsers.
    }
  }, [persisted]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => startTransition(() => setReducedMotion(mq.matches));
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const onHashChange = () => {
      const next = parseHashRoute(window.location.hash);
      startTransition(() => setRoute(next));
      if (skipNextHashScrollRef.current) {
        skipNextHashScrollRef.current = false;
        return;
      }
      if (!pendingSectionRef.current) {
        window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
      }
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, [reducedMotion]);

  useEffect(() => {
    if (route.page === "home" && pendingSectionRef.current) {
      const targetId = pendingSectionRef.current;
      pendingSectionRef.current = null;
      const scrollToTarget = () => {
        const el = document.getElementById(`sp-${targetId}`);
        if (el) {
          el.scrollIntoView({
            behavior: reducedMotion ? "auto" : "smooth",
            block: "start",
          });
        }
      };
      requestAnimationFrame(() => requestAnimationFrame(scrollToTarget));
    }
  }, [route, reducedMotion]);

  const navigate = useCallback(
    (next: PageRoute) => {
      const targetHash = routeToHash(next);
      startTransition(() => setRoute(next));
      if (typeof window !== "undefined") {
        if (window.location.hash !== targetHash) {
          skipNextHashScrollRef.current = true;
          window.location.hash = targetHash;
          if (!pendingSectionRef.current) {
            window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
          }
        } else if (!pendingSectionRef.current) {
          window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
        }
      }
    },
    [reducedMotion]
  );

  const scrollToHomeSection = useCallback(
    (sectionId: string) => {
      if (route.page === "home") {
        const el = document.getElementById(`sp-${sectionId}`);
        el?.scrollIntoView({
          behavior: reducedMotion ? "auto" : "smooth",
          block: "start",
        });
        return;
      }
      pendingSectionRef.current = sectionId;
      navigate({ page: "home" });
    },
    [route.page, navigate, reducedMotion]
  );

  const openDialog = useCallback((kind: DialogKind, service = "Drone Shoot") => {
    if (typeof document !== "undefined") {
      returnFocusRef.current = document.activeElement as HTMLElement;
    }
    startTransition(() => {
      setDialogKind(kind);
      setDialogService(service);
    });
  }, []);

  const closeDialog = useCallback(() => {
    startTransition(() => setDialogKind(""));
    returnFocusRef.current?.focus();
  }, []);

  const updateProfile = useCallback((next: CustomerProfile) => {
    setPersisted((prev) => ({ ...prev, profile: next }));
    setBookingDraft((prev) => ({
      ...prev,
      customerName: next.fullName,
      customerEmail: next.email,
      customerPhone: next.phone,
      organization: next.organization,
      flightSlot: next.preferredSlot,
    }));
  }, []);

  const addSavedLocation = useCallback((loc: Omit<SavedLocation, "id">) => {
    const created: SavedLocation = {
      ...loc,
      id: `loc-${Date.now().toString(36)}`,
    };
    setPersisted((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        savedLocations: [created, ...prev.profile.savedLocations],
      },
    }));
    return created;
  }, []);

  const updateSavedLocation = useCallback((updated: SavedLocation) => {
    setPersisted((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        savedLocations: prev.profile.savedLocations.map((loc) =>
          loc.id === updated.id ? updated : loc
        ),
      },
    }));
  }, []);

  const removeSavedLocation = useCallback((locationId: string) => {
    setPersisted((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        savedLocations: prev.profile.savedLocations.filter((l) => l.id !== locationId),
      },
    }));
  }, []);

  const updateBookingDraft = useCallback((patch: Partial<BookingDraft>) => {
    setBookingDraft((prev) => ({ ...prev, ...patch }));
  }, []);

  const startBookingWithSelection = useCallback(
    (options?: StartBookingOptions) => {
      const explicitPkg = options?.packageId
        ? packagesList.find((p) => p.id === options.packageId)
        : undefined;
      const svc =
        (options?.serviceId
          ? servicesCatalog.find((s) => s.id === options.serviceId)
          : explicitPkg
            ? servicesCatalog.find((s) => s.category === explicitPkg.serviceCategory)
            : undefined) || servicesCatalog[0];
      const pkg =
        explicitPkg ||
        packagesList.find((p) => p.id === svc.recommendedPackageId) ||
        packagesList[0];

      const defaultHours = pkg.includedHours ?? 3;
      const hours = options?.hoursSelected ?? defaultHours;
      const loc = options?.location || persisted.profile.savedLocations[0];

      setBookingDraft((prev) => ({
        ...prev,
        serviceId: svc.id,
        packageId: pkg.id,
        hoursSelected: hours,
        addOnIds: options?.addOnIds ?? [],
        locationLabel: loc?.label || prev.locationLabel,
        city: loc?.city || prev.city,
        address: loc?.address || prev.address,
        environment: loc?.environment || prev.environment,
        customerName: persisted.profile.fullName,
        customerEmail: persisted.profile.email,
        customerPhone: persisted.profile.phone,
        organization: persisted.profile.organization,
        flightSlot: persisted.profile.preferredSlot,
        paymentPreference: pkg.isCustomQuote
          ? "Custom Quote Proposal"
          : persisted.profile.gstInvoiceRequired
            ? "Request Corporate Invoice"
            : "Pay on Confirmation",
      }));
      navigate({ page: "book" });
    },
    [navigate, persisted.profile]
  );

  const createBooking = useCallback(
    (draftOverride?: BookingDraft): BookingRecord => {
      const activeDraft = draftOverride || bookingDraft;
      const svc =
        servicesCatalog.find((s) => s.id === activeDraft.serviceId) || servicesCatalog[0];
      const pkg =
        packagesList.find((p) => p.id === activeDraft.packageId) || packagesList[0];
      const selectedAddOns = bookingAddOns.filter((a) =>
        activeDraft.addOnIds.includes(a.id)
      );

      const pricing = calculatePricingBreakdown(
        pkg,
        activeDraft.hoursSelected,
        selectedAddOns
      );

      const suffix = String(Math.floor(420 + Math.random() * 570)).padStart(4, "0");
      const newRecord: BookingRecord = {
        id: `SP-2026-${suffix}`,
        createdAt: new Date().toISOString(),
        status: pricing.isCustomQuote ? "Quote Requested" : "Confirmed",
        eventTitle:
          activeDraft.eventTitle.trim() || `${svc.title} — ${activeDraft.city || "Site"}`,
        serviceId: svc.id,
        serviceTitle: svc.title,
        packageId: pkg.id,
        packageTitle: pkg.title,
        isCustomQuote: pricing.isCustomQuote,
        hoursSelected: activeDraft.hoursSelected,
        basePrice: pricing.basePrice,
        extraHoursCostMin: pricing.extraHoursMin,
        extraHoursCostMax: pricing.extraHoursMax,
        addOnIds: selectedAddOns.map((a) => a.id),
        addOnTitles: selectedAddOns.map((a) => a.name),
        addOnsTotal: pricing.addOnsTotal,
        estimatedTotalMin: pricing.estimatedTotalMin,
        estimatedTotalMax: pricing.estimatedTotalMax,
        shootDate: activeDraft.shootDate,
        flightSlot: activeDraft.flightSlot,
        locationLabel: activeDraft.locationLabel.trim() || activeDraft.city,
        city: activeDraft.city.trim(),
        address: activeDraft.address.trim(),
        environment: activeDraft.environment,
        customerName: activeDraft.customerName.trim(),
        customerEmail: activeDraft.customerEmail.trim(),
        customerPhone: activeDraft.customerPhone.trim(),
        organization: activeDraft.organization.trim(),
        creativeBrief: activeDraft.creativeBrief.trim(),
        specialRequirements: activeDraft.specialRequirements.trim(),
        paymentPreference: pricing.isCustomQuote
          ? "Custom Quote Proposal"
          : activeDraft.paymentPreference,
      };

      setPersisted((prev) => ({
        ...prev,
        bookings: [newRecord, ...prev.bookings],
      }));

      setBookingDraft(createInitialDraft(persisted.profile));
      return newRecord;
    },
    [bookingDraft, persisted.profile]
  );

  const rescheduleBooking = useCallback(
    (bookingId: string, shootDate: string, flightSlot: FlightSlot) => {
      setPersisted((prev) => ({
        ...prev,
        bookings: prev.bookings.map((b) =>
          b.id === bookingId ? { ...b, shootDate, flightSlot } : b
        ),
      }));
    },
    []
  );

  const cancelBooking = useCallback((bookingId: string, reason?: string) => {
    setPersisted((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              status: "Cancelled",
              cancellationReason: reason?.trim() || "Cancelled by customer",
            }
          : b
      ),
    }));
  }, []);

  const startRebook = useCallback(
    (booking: BookingRecord) => {
      setBookingDraft((prev) => ({
        ...prev,
        serviceId: booking.serviceId,
        packageId: booking.packageId,
        hoursSelected: booking.hoursSelected,
        addOnIds: booking.addOnIds,
        eventTitle: `${booking.eventTitle} (Encore)`,
        shootDate: getDefaultFutureDate(14),
        flightSlot: booking.flightSlot,
        locationLabel: booking.locationLabel,
        city: booking.city,
        address: booking.address,
        environment: booking.environment,
        customerName: persisted.profile.fullName,
        customerEmail: persisted.profile.email,
        customerPhone: persisted.profile.phone,
        organization: persisted.profile.organization,
        creativeBrief: booking.creativeBrief,
        specialRequirements: booking.specialRequirements || "",
        paymentPreference: booking.paymentPreference,
        agreedToTerms: true,
      }));
      navigate({ page: "book" });
    },
    [navigate, persisted.profile]
  );

  const resetDemoData = useCallback(() => {
    const fresh: PersistedState = {
      profile: initialCustomerProfile,
      bookings: initialBookings,
    };
    setPersisted(fresh);
    setBookingDraft(createInitialDraft(initialCustomerProfile));
  }, []);

  return (
    <CustomerContext.Provider
      value={{
        route,
        navigate,
        scrollToHomeSection,
        profile: persisted.profile,
        updateProfile,
        addSavedLocation,
        updateSavedLocation,
        removeSavedLocation,
        bookings: persisted.bookings,
        bookingDraft,
        updateBookingDraft,
        startBookingWithSelection,
        createBooking,
        rescheduleBooking,
        cancelBooking,
        startRebook,
        resetDemoData,
        dialogKind,
        dialogService,
        galleryIndex,
        setGalleryIndex,
        openDialog,
        closeDialog,
        reducedMotion,
        setReducedMotion,
        videoPaused,
        setVideoPaused,
      }}
    >
      {children}
    </CustomerContext.Provider>
  );
}

export function useCustomer() {
  const ctx = useContext(CustomerContext);
  if (!ctx) {
    throw new Error("useCustomer must be used inside CustomerProvider");
  }
  return ctx;
}
