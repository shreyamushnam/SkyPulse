export type PortalRole = "launcher" | "admin" | "pilot";

export type AdminModule =
  | "login"
  | "dashboard"
  | "overview"
  | "bookings"
  | "customers"
  | "pilots"
  | "services"
  | "packages"
  | "payments"
  | "reports"
  | "analytics"
  | "settings";

export type PilotModule =
  | "login"
  | "dashboard"
  | "jobs"
  | "job-details"
  | "schedule"
  | "earnings"
  | "profile";

export type BookingStatus =
  | "Pending"
  | "Confirmed"
  | "Assigned"
  | "In Progress"
  | "Completed"
  | "Cancelled";

export type PilotMissionStep =
  | "Assigned"
  | "Accepted"
  | "In Progress"
  | "Completed"
  | "Cancelled";

export type PilotAvailability = "Online" | "On Mission" | "Offline";
export type PilotVerification = "Verified" | "Pending Review" | "Suspended";
export type CustomerSegment = "Wedding" | "Corporate" | "Real Estate" | "Agency";
export type PaymentStatus = "Paid" | "Partial" | "Pending" | "Refunded";
export type PaymentMethod = "UPI" | "Bank Transfer" | "Card" | "Razorpay Link";

export interface PreFlightCheckItem {
  id: string;
  label: string;
  checked: boolean;
}

export interface DeliverableFile {
  id: string;
  bookingId: string;
  name: string;
  kind: "Photo" | "Video" | "Project File";
  sizeLabel: string;
  uploadedAt: string;
  url?: string;
}

export interface NotificationItem {
  id: string;
  category: "booking" | "assignment" | "cancellation" | "completion";
  title: string;
  message: string;
  bookingCode?: string;
  timestamp: string;
  read: boolean;
}

export interface Booking {
  id: string;
  code: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  packageId: string;
  packageTitle: string;
  serviceCategory: string;
  city: string;
  venue: string;
  coordinates: string;
  date: string; // YYYY-MM-DD
  timeSlot: string;
  durationHours: number;
  amount: number; // INR
  pilotPayout: number; // INR
  status: BookingStatus;
  missionStep: PilotMissionStep;
  pilotId: string | null;
  pilotName: string | null;
  equipmentRequired: string;
  shotBrief: string;
  airspaceZone: "Green Zone" | "Yellow Zone (ATC Cleared)" | "Event Temporary Permit";
  weatherNote: string;
  adminNotes: string;
  rejectionReason?: string;
  paymentStatus: PaymentStatus;
  deliverableUrl: string;
  deliverables: DeliverableFile[];
  checklist: PreFlightCheckItem[];
  createdAt: string;
}

export interface Customer {
  id: string;
  name: string;
  company: string;
  segment: CustomerSegment;
  email: string;
  phone: string;
  city: string;
  totalBookings: number;
  totalSpend: number;
  vip: boolean;
  joinedDate: string;
  notes: string;
}

export interface PilotReview {
  id: string;
  clientName: string;
  projectTitle: string;
  rating: number;
  comment: string;
  date: string;
}

export interface Pilot {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  serviceRadiusKm: number;
  rpcNumber: string; // DGCA Remote Pilot Certificate
  rpcExpiry: string;
  uinPrimary: string;
  availability: PilotAvailability;
  verification: PilotVerification;
  rating: number;
  completedJobs: number;
  flightHours: number;
  monthlyEarnings: number;
  dayRate: number;
  bio: string;
  fleet: string[];
  specialties: string[];
  upiId: string;
  bankAccountMasked: string;
  workingHours: string;
  blockedDates: string[]; // YYYY-MM-DD
  reviews: PilotReview[];
}

export interface ServiceItem {
  id: string;
  name: string;
  category: "Drone Shoot" | "Full Day Rental" | "Drone Show" | "LED Advertising";
  tagline: string;
  description: string;
  deliverables: string[];
  equipment: string;
  baseRateLabel: string;
  active: boolean;
  bookingsCount: number;
}

export interface ServicePackage {
  id: string;
  title: string;
  category: "Aerial Shoot" | "Light Show" | "LED Advertising" | "Add-on";
  priceLabel: string;
  basePrice: number;
  minHours: number;
  extraHourRate: string;
  caption: string;
  features: string[];
  featured: boolean;
  active: boolean;
  bookingsCount: number;
}

export interface PaymentRecord {
  id: string;
  invoiceNumber: string;
  bookingId: string;
  bookingCode: string;
  customerName: string;
  packageTitle: string;
  subtotal: number;
  gstAmount: number;
  totalAmount: number;
  paidAmount: number;
  method: PaymentMethod;
  referenceId: string;
  status: PaymentStatus;
  paidDate: string;
}

export interface AdminProfile {
  name: string;
  email: string;
  phone: string;
  role: string;
  companyName: string;
  gstin: string;
  supportEmail: string;
  supportPhone: string;
  invoicePrefix: string;
  gstRatePercent: number;
  notifyNewBookings: boolean;
  notifyPilotUpdates: boolean;
  notifyPaymentAlerts: boolean;
  twoFactorEnabled: boolean;
  compactTables: boolean;
  defaultAdminModule: "dashboard" | "bookings" | "reports";
  showDemoBanner: boolean;
}
