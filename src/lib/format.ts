// Pure, client-safe formatters. Kept dependency-free so both server modules
// (e.g. the server-only fund data layer) and client components can share them.

export function formatUsd(n: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n);
}

/** Signed, one-decimal percent: +56.3%, −100.0%. */
export const signedPct = (n: number): string =>
  `${n >= 0 ? "+" : "−"}${Math.abs(n).toFixed(1)}%`;
