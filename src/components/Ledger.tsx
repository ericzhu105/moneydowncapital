// Shared statement furniture: the tiles, pills, and money cells that make the
// fund pages read as one set of books. Client-safe — formatUsd lives in
// @/lib/format, not in the server-only data layer.

import { formatUsd } from "@/lib/format";

/**
 * Label above, figure below, and — when a number needs qualifying — the caveat
 * inside the tile it belongs to rather than as a page-wide footnote. Left-set
 * so the three parts stack as one column and match the statement tables.
 */
export function Tile({
  label,
  value,
  tone,
  note,
  dense,
}: {
  label: string;
  value: string;
  tone?: "gain" | "loss" | "pending";
  note?: string;
  /** Smaller figure + tighter padding, for rows of five or more. */
  dense?: boolean;
}) {
  const valueColor =
    tone === "gain"
      ? "text-emerald-700"
      : tone === "loss"
        ? "text-red-600"
        : tone === "pending"
          ? "text-amber-700"
          : "";
  return (
    <div
      className={`flex flex-col bg-[#f8f7f4] ${
        dense ? "px-4 py-4 sm:py-5" : "px-5 py-5 sm:py-6"
      }`}
    >
      {/* Reserved label height keeps the figures on a shared baseline even when
          one label wraps to a second line. */}
      <div className="text-[11px] uppercase tracking-[0.12em] leading-tight text-neutral-400 sm:min-h-[2.4em]">
        {label}
      </div>
      {/* A figure never breaks across lines — a lone "−" above its amount reads
          as a different number. */}
      <div
        className={`mt-2 whitespace-nowrap tabular-nums ${valueColor} ${
          dense ? "text-lg sm:text-xl" : "text-2xl sm:text-[1.7rem]"
        }`}
      >
        {value}
      </div>
      {note && (
        <div className="mt-2 text-[11px] leading-snug text-neutral-500">
          {note}
        </div>
      )}
    </div>
  );
}

export function SectionHead({ title, note }: { title: string; note: string }) {
  return (
    <div className="mb-6">
      <h3 className="text-xl">{title}</h3>
      <p className="text-sm text-neutral-500">{note}</p>
    </div>
  );
}

const PILL_TONES = {
  good: "border-emerald-200 bg-emerald-50 text-emerald-800",
  info: "border-blue-200 bg-blue-50 text-blue-800",
  warn: "border-amber-200 bg-amber-50 text-amber-800",
  bad: "border-red-200 bg-red-50 text-red-800",
  neutral: "border-neutral-200 bg-neutral-50 text-neutral-700",
} as const;

export function Pill({
  tone,
  children,
}: {
  tone: keyof typeof PILL_TONES;
  children: React.ReactNode;
}) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full border px-2 py-0.5 text-[11px] ${PILL_TONES[tone]}`}
    >
      {children}
    </span>
  );
}

/** Deployment status from the Fund Register. */
export function StatusPill({ status }: { status: string }) {
  const tone =
    status === "Available for Redeployment"
      ? "good"
      : status === "Not Deployed"
        ? "warn"
        : status === "Actively Deployed"
          ? "info"
          : status === "Closed — No Capital"
            ? "bad"
            : "neutral";
  return <Pill tone={tone}>{status || "Not set"}</Pill>;
}

export function MoneyCell({
  value,
  signed = false,
  tone = false,
  muted = false,
  dashZero = false,
}: {
  value: number | null;
  signed?: boolean;
  tone?: boolean;
  /** For columns that report history rather than standing, e.g. Paid Out. */
  muted?: boolean;
  /**
   * Render zero as an em dash. For a column recording events — distributions
   * paid — "nothing has happened yet" is clearer than a wall of $0.00. Never
   * for a valuation, where zero is the finding.
   */
  dashZero?: boolean;
}) {
  if (value === null || (dashZero && value === 0)) {
    return (
      <td className="px-3 py-2.5 text-right tabular-nums whitespace-nowrap text-neutral-400">
        —
      </td>
    );
  }
  const color = tone
    ? value > 0
      ? "text-emerald-700"
      : value < 0
        ? "text-red-600"
        : "text-neutral-500"
    : muted
      ? "text-neutral-600"
      : "";
  return (
    <td className={`px-3 py-2.5 text-right tabular-nums whitespace-nowrap ${color}`}>
      {signed && value !== 0 ? (value > 0 ? "+" : "−") : ""}
      {formatUsd(Math.abs(value))}
    </td>
  );
}
