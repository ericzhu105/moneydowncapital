// Server-only: pulls real S&P 500 daily closes from FRED's public CSV endpoint
// (no key, no credentials) so the benchmark comparison is authentic. Same ISR
// model as the rest of the fund data — cached ~3x/day, nothing persisted.

import "server-only";

const REVALIDATE_SECONDS = 60 * 60 * 8;
const MAX_CSV_LENGTH = 2_000_000;
const UPSTREAM_TIMEOUT_MS = 10_000;

export type BenchPoint = { t: number; ret: number }; // t in [0,1], ret in %
export type Benchmark = {
  ok: boolean;
  returnPct: number;
  series: BenchPoint[];
  from: string;
  to: string;
};

// Fallback used only if FRED is unreachable — a modest, realistic monthly move.
const FALLBACK: Benchmark = {
  ok: false,
  returnPct: 1.4,
  series: [
    { t: 0, ret: 0 },
    { t: 0.5, ret: 0.6 },
    { t: 1, ret: 1.4 },
  ],
  from: "",
  to: "",
};

/**
 * S&P 500 return indexed to the start of a recent window, as a normalized
 * [{t, ret%}] series. `tradingDays` controls the window length (default ~20).
 */
export async function getSp500Benchmark(
  tradingDays = 20,
): Promise<Benchmark> {
  try {
    const res = await fetch(
      "https://fred.stlouisfed.org/graph/fredgraph.csv?id=SP500",
      {
        signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
        next: { revalidate: REVALIDATE_SECONDS },
      },
    );
    if (!res.ok) return FALLBACK;
    const contentLength = Number(res.headers.get("content-length") ?? 0);
    if (Number.isFinite(contentLength) && contentLength > MAX_CSV_LENGTH) {
      return FALLBACK;
    }
    const text = await res.text();
    if (text.length > MAX_CSV_LENGTH) return FALLBACK;

    // CSV: "observation_date,SP500\n2026-07-27,7413.18" (missing days marked ".")
    const rows: { date: string; close: number }[] = [];
    for (const line of text.split(/\r?\n/).slice(1)) {
      const [date, val] = line.split(",");
      if (!date || !val || val.trim() === "." || val.trim() === "") continue;
      const close = parseFloat(val);
      if (Number.isNaN(close)) continue;
      rows.push({ date: date.trim(), close });
    }
    if (rows.length < 2) return FALLBACK;

    const window = rows.slice(-Math.max(2, tradingDays));
    const first = window[0].close;
    const last = window[window.length - 1].close;
    const n = window.length - 1;
    const series = window.map((r, i) => ({
      t: i / n,
      ret: (r.close / first - 1) * 100,
    }));

    return {
      ok: true,
      returnPct: (last / first - 1) * 100,
      series,
      from: window[0].date,
      to: window[window.length - 1].date,
    };
  } catch {
    return FALLBACK;
  }
}
