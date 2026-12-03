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
