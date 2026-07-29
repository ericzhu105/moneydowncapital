// Server-only data layer for the fund dashboard.
//
// Security / privacy notes:
//  - The Google Sheet is shared read-only ("anyone with the link"), so no
//    credentials or service-account keys are involved. Nothing secret lives in
//    this repo.
//  - We never persist the data: each fetch is cached in Next's data cache for
//    15 minutes. There is no database and no committed snapshot of the numbers.
//  - This module is only ever imported by server components. It performs read-only
//    GETs against Google's export endpoints — it can never write to the sheet.

import { LIVE_DATA_REVALIDATE_SECONDS } from "@/lib/live-data";

const SHEET_ID =
  process.env.FUND_SHEET_ID ?? "1rnh-KuYJvnVcRQYQ9sgKwHJ9M8zLK2C-QwxABRy7mn8";

// Known tab gids in the current sheet.
const GID_OVERVIEW = 0;
const GID_METRICS = 1001;

export type Investor = { name: string; amount: number; dividends: number };

export type FundData = {
  ok: boolean;
  fundSize: number;
  capitalRaised: number;
  dividendsPaid: number;
  /** Lifetime / overtime P&L from the balance-sheet ledger only. */
  totalPnl: number;
  totalLedger: number;
  investors: Investor[];
};

/** Minimal RFC-4180-ish CSV parser (handles quoted fields and embedded commas). */
function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += c;
      }
    } else if (c === '"') {
      inQuotes = true;
    } else if (c === ",") {
      row.push(field);
      field = "";
    } else if (c === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else if (c !== "\r") {
      field += c;
    }
  }
  if (field.length || row.length) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

/** "$1,234.56" -> 1234.56 ; "($50.00)" / "-$50" -> -50 ; "" -> 0 */
function parseMoney(raw: string | undefined): number {
  if (!raw) return 0;
  const s = raw.trim();
  if (!s) return 0;
  const negative = /^\(.*\)$/.test(s) || s.includes("-");
  const n = parseFloat(s.replace(/[^0-9.]/g, ""));
  if (Number.isNaN(n)) return 0;
  return negative ? -n : n;
}

async function fetchCsv(url: string): Promise<string[][] | null> {
  try {
    const res = await fetch(url, {
      next: {
        revalidate: LIVE_DATA_REVALIDATE_SECONDS,
        tags: ["fund-ledger"],
      },
    });
    if (!res.ok) return null;
    const text = await res.text();
    // gviz returns a JSON error envelope (not CSV) when a tab name doesn't exist.
    if (text.startsWith("/*O_o*/") || text.includes("google.visualization.Query")) {
      return null;
    }
    return parseCsv(text);
  } catch {
    return null;
  }
}

function csvByGid(gid: number): Promise<string[][] | null> {
  return fetchCsv(
    `https://docs.google.com/spreadsheets/d/${SHEET_ID}/export?format=csv&gid=${gid}`,
  );
}

/** Metrics tab is a clean "Metric,Value" key/value list. */
function parseMetrics(rows: string[][]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const r of rows) {
    const key = (r[0] ?? "").trim().toLowerCase();
    if (!key || key === "metric") continue;
    out[key] = parseMoney(r[1]);
  }
  return out;
}

/** Overview tab: investor rows have a name in col B and a $ amount in col C. */
function parseInvestors(rows: string[][]): Investor[] {
  const investors: Investor[] = [];
  for (const r of rows) {
    const name = (r[1] ?? "").trim();
    const amountCell = (r[2] ?? "").trim();
    const status = (r[6] ?? "").trim().toLowerCase();
    if (!name || name.toLowerCase() === "investors") continue;
    if (!amountCell.includes("$")) continue; // skip group labels like "BJ"
    if (status && status !== "approved") continue;
    investors.push({
      name,
      amount: parseMoney(amountCell),
      dividends: parseMoney(r[4]),
    });
  }
  return investors;
}

function findFundSizeInOverview(rows: string[][]): number | null {
  for (const r of rows) {
    for (let c = 0; c < r.length; c++) {
      if ((r[c] ?? "").trim().toLowerCase().startsWith("current fund size")) {
        // value is typically the next non-empty cell on the same row
        for (let k = c + 1; k < r.length; k++) {
          if ((r[k] ?? "").includes("$")) return parseMoney(r[k]);
        }
      }
    }
  }
  return null;
}

export async function getFundData(): Promise<FundData> {
  const [metricsRows, overviewRows] = await Promise.all([
    csvByGid(GID_METRICS),
    csvByGid(GID_OVERVIEW),
  ]);

  const metrics = metricsRows ? parseMetrics(metricsRows) : {};
  const investors = overviewRows ? parseInvestors(overviewRows) : [];

  const fundSize =
    metrics["current fund size"] ??
    (overviewRows ? findFundSizeInOverview(overviewRows) ?? 0 : 0);
  const capitalRaised =
    metrics["total capital raised"] ??
    investors.reduce((s, i) => s + i.amount, 0);
  const dividendsPaid =
    metrics["total dividends paid"] ??
    investors.reduce((s, i) => s + i.dividends, 0);
  // Lifetime P&L is deliberately independent from any single investing-session
  // report. Prefer the ledger's explicit aggregation; use the standard economic
  // bridge only if that metric is unavailable.
  const totalPnl =
    metrics["total p&l"] ?? fundSize + dividendsPaid - capitalRaised;
  const totalLedger = metrics["total ledger"] ?? capitalRaised + totalPnl;

  return {
    ok: Boolean(metricsRows || overviewRows),
    fundSize,
    capitalRaised,
    dividendsPaid,
    totalPnl,
    totalLedger,
    investors,
  };
}

export function formatUsd(n: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n);
}
