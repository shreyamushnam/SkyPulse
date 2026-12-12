import type { BookingAddOn, PackagePlan } from "../types/customer";

export interface PricingBreakdown {
  isCustomQuote: boolean;
  basePrice: number | null;
  includedHours: number | null;
  extraHours: number;
  extraHoursMin: number;
  extraHoursMax: number;
  addOnsTotal: number;
  estimatedTotalMin: number | null;
  estimatedTotalMax: number | null;
}

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}

export function calculatePricingBreakdown(
  pkg: PackagePlan | undefined,
  hoursSelected: number,
  selectedAddOns: BookingAddOn[]
): PricingBreakdown {
  const addOnsTotal = selectedAddOns.reduce((sum, item) => sum + item.price, 0);

  if (!pkg || pkg.isCustomQuote || pkg.numericPrice === null) {
    return {
      isCustomQuote: true,
      basePrice: null,
      includedHours: null,
      extraHours: 0,
      extraHoursMin: 0,
      extraHoursMax: 0,
      addOnsTotal,
      estimatedTotalMin: null,
      estimatedTotalMax: null,
    };
  }

  const includedHours = pkg.includedHours ?? hoursSelected;
  const extraHours =
    pkg.extraHourMin && pkg.extraHourMax ? Math.max(0, hoursSelected - includedHours) : 0;
  const extraHoursMin = extraHours * (pkg.extraHourMin ?? 0);
  const extraHoursMax = extraHours * (pkg.extraHourMax ?? 0);

  return {
    isCustomQuote: false,
    basePrice: pkg.numericPrice,
    includedHours,
    extraHours,
    extraHoursMin,
    extraHoursMax,
    addOnsTotal,
    estimatedTotalMin: pkg.numericPrice + extraHoursMin + addOnsTotal,
    estimatedTotalMax: pkg.numericPrice + extraHoursMax + addOnsTotal,
  };
}

export function formatEstimatedRange(min: number | null, max: number | null): string {
  if (min === null || max === null) return "Custom Quote";
  if (min === max) return formatINR(min);
  return `${formatINR(min)} – ${formatINR(max)}`;
}

export function formatDisplayDate(isoDate: string): string {
  if (!isoDate) return "Flexible";
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
