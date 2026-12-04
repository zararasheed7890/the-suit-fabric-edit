// Rentals are charged per day: the client picks the number of days and pays for each.
export const MIN_RENTAL_DAYS = 1;
export const MAX_RENTAL_DAYS = 30;

export function clampRentalDays(days: number): number {
  if (!Number.isFinite(days)) return MIN_RENTAL_DAYS;
  return Math.min(MAX_RENTAL_DAYS, Math.max(MIN_RENTAL_DAYS, Math.round(days)));
}

export function rentalTotal(pricePerDay: number, days: number): number {
  return pricePerDay * clampRentalDays(days);
}

export function formatMoney(amount: number | string, currencyCode: string): string {
  const value = Math.round(typeof amount === "string" ? parseFloat(amount) : amount);
  const withCommas = String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `${currencyCode === "PKR" ? "Rs." : currencyCode} ${withCommas}`;
}

// What a client keeps by renting (one day per function) instead of buying a new suit each time.
export function savingsFromRenting(
  buyPrice: number,
  rentPerDay: number,
  functions: number,
): number {
  return (buyPrice - rentPerDay) * functions;
}

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

// "2026-12-12" -> "Sat, 12 Dec 2026"; timezone-independent.
export function formatRentalDate(isoDate: string): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  if (!y || !m || !d) return isoDate;
  const date = new Date(Date.UTC(y, m - 1, d));
  return `${DAYS[date.getUTCDay()]}, ${d} ${MONTHS[m - 1]} ${y}`;
}
