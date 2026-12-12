export type IconName =
  | "arrow"
  | "diagonal"
  | "play"
  | "pause"
  | "camera"
  | "sparkles"
  | "screen"
  | "shield"
  | "sliders"
  | "bolt"
  | "check"
  | "close"
  | "menu"
  | "mail"
  | "phone"
  | "instagram"
  | "youtube"
  | "linkedin"
  | "x"
  | "copy"
  | "user"
  | "calendar"
  | "mapPin"
  | "clock"
  | "printer"
  | "download"
  | "plus"
  | "trash"
  | "search"
  | "filter"
  | "refresh";

export type PageRoute =
  | { page: "home" }
  | { page: "services" }
  | { page: "packages" }
  | { page: "book" }
  | { page: "confirmation"; bookingId: string }
  | { page: "profile" }
  | { page: "bookings" };

export type DialogKind =
  | ""
  | "booking"
  | "faq"
  | "services"
  | "gallery"
  | "social"
  | "privacy"
  | "terms";

export interface PhotoAsset {
  src: string;
  alt: string;
}

export type ServiceCategory = "all" | "shoot" | "show" | "ads";

export interface ServiceOffering {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  fullDescription: string;
  category: Exclude<ServiceCategory, "all">;
  icon: IconName;
  image: PhotoAsset;
  startingPrice: string;
  idealFor: string[];
  deliverables: string[];
  equipmentSpecs: { label: string; value: string }[];
  recommendedPackageId: string;
}

export interface PackagePlan {
  id: string;
  title: string;
  priceLabel: string;
  numericPrice: number | null;
  caption: string;
  featured?: boolean;
  isCustomQuote?: boolean;
  includedHours: number | null;
  extraHourMin?: number;
  extraHourMax?: number;
  serviceCategory: Exclude<ServiceCategory, "all">;
  features: string[];
  buttonLabel: string;
  pricingNote: string;
}

export interface BookingAddOn {
  id: string;
  name: string;
  description: string;
  price: number;
  applicableCategories: Array<Exclude<ServiceCategory, "all">>;
}

export interface WorkShowcaseItem {
  id: string;
  title: string;
  category: string;
  location: string;
  image: PhotoAsset;
}

export interface TestimonialItem {
  id: string;
  quote: string;
  name: string;
  role: string;
  avatar: PhotoAsset;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  topic: "general" | "pricing" | "operations";
}

export type FlightSlot =
  | "Sunrise Golden Hour (05:45 – 08:30)"
  | "Morning Session (08:30 – 12:00)"
  | "Afternoon Session (12:30 – 16:00)"
  | "Sunset Golden Hour (16:30 – 19:00)"
  | "Night Display (19:30 – 22:30)";

export type DeliverableFormat =
  | "4K MP4 + Color Graded Stills"
  | "Apple ProRes 422 + RAW DNG"
  | "Social Vertical Reels + 4K Master";

export interface SavedLocation {
  id: string;
  label: string;
  city: string;
  address: string;
  environment: "Outdoor" | "Indoor / Courtyard" | "Coastal / Waterfront";
  airspaceNotes: string;
}

export interface CustomerProfile {
  fullName: string;
  email: string;
  phone: string;
  organization: string;
  city: string;
  preferredSlot: FlightSlot;
  deliverableFormat: DeliverableFormat;
  gstInvoiceRequired: boolean;
  gstNumber: string;
  emailUpdates: boolean;
  whatsappUpdates: boolean;
  bio: string;
  savedLocations: SavedLocation[];
}

export type BookingStatus =
  | "Confirmed"
  | "Quote Requested"
  | "Completed"
  | "Cancelled";

export interface BookingRecord {
  id: string;
  createdAt: string;
  status: BookingStatus;
  eventTitle: string;
  serviceId: string;
  serviceTitle: string;
  packageId: string;
  packageTitle: string;
  isCustomQuote: boolean;
  hoursSelected: number;
  basePrice: number | null;
  extraHoursCostMin: number;
  extraHoursCostMax: number;
  addOnIds: string[];
  addOnTitles: string[];
  addOnsTotal: number;
  estimatedTotalMin: number | null;
  estimatedTotalMax: number | null;
  shootDate: string;
  flightSlot: FlightSlot;
  locationLabel: string;
  city: string;
  address: string;
  environment: "Outdoor" | "Indoor / Courtyard" | "Coastal / Waterfront";
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  organization: string;
  creativeBrief: string;
  specialRequirements: string;
  paymentPreference: "Pay on Confirmation" | "Request Corporate Invoice" | "Custom Quote Proposal";
  deliverablesReady?: string[];
  cancellationReason?: string;
}

export interface BookingDraft {
  serviceId: string;
  packageId: string;
  hoursSelected: number;
  addOnIds: string[];
  eventTitle: string;
  shootDate: string;
  flightSlot: FlightSlot;
  locationLabel: string;
  city: string;
  address: string;
  environment: "Outdoor" | "Indoor / Courtyard" | "Coastal / Waterfront";
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  organization: string;
  creativeBrief: string;
  specialRequirements: string;
  paymentPreference: "Pay on Confirmation" | "Request Corporate Invoice" | "Custom Quote Proposal";
  agreedToTerms: boolean;
}
