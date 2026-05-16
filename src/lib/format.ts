// src/lib/format.ts — formatting helpers

/** Format NGN amount with ₦ symbol. */
export function formatNgn(amount: number): string {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 0,
  }).format(amount);
}

/** Format USDC amount with 2 decimal places. */
export function formatUsdc(amount: number): string {
  return `${amount.toFixed(2)} USDC`;
}

/** Format a date as a human-readable string. */
export function formatDate(date: Date | string): string {
  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Africa/Lagos",
  }).format(new Date(date));
}

/** Truncate a Stellar address for display. */
export function truncateAddress(address: string, chars = 6): string {
  if (address.length <= chars * 2) return address;
  return `${address.slice(0, chars)}…${address.slice(-chars)}`;
}

/** Convert NGN to kobo (Paystack uses kobo). */
export function ngnToKobo(ngn: number): number {
  return Math.round(ngn * 100);
}
