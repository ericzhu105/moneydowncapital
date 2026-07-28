// Server-only data layer for the fund dashboard.
//
// Security / privacy notes:
//  - The Google Sheet is shared read-only ("anyone with the link"), so no
//    credentials or service-account keys are involved. Nothing secret lives in
//    this repo.
//  - We never persist the data: each fetch is cached in Next's ISR layer for 8h
//    (~3x/day) and re-pulled after that. There is no database and no committed
//    snapshot of the numbers.
//  - This module is only ever imported by server components. It performs read-only
//    GETs against Google's export endpoints — it can never write to the sheet.

const SHEET_ID =
  process.env.FUND_SHEET_ID ?? "1rnh-KuYJvnVcRQYQ9sgKwHJ9M8zLK2C-QwxABRy7mn8";

// 8 hours ≈ three refreshes a day.
const REVALIDATE_SECONDS = 60 * 60 * 8;

// Known tab gids in the current sheet.
const GID_OVERVIEW = 0;
const GID_METRICS = 1001;
// The dated history tab is referenced by name so you only have to create a tab
// literally named "Sessions" (columns: Date, P&L, Fund Size, Dividends).
const SESSIONS_TAB_NAME = "Sessions";

export type Investor = { name: string; amount: number; dividends: number };
export type Session = {
  date: string;
  pnl: number;
  fundSize: number | null;
  dividends: number | null;
};

export type FundData = {
  ok: boolean;
  fundSize: number;
  capitalRaised: number;
  dividendsPaid: number;
  totalPnl: number;
  investors: Investor[];
  sessions: Session[];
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
    const res = await fetch(url, { next: { revalidate: REVALIDATE_SECONDS } });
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

function csvByName(name: string): Promise<string[][] | null> {
  return fetchCsv(
    `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(
      name,
    )}`,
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
    if (!name || name.toLowerCase() === "investors") continue;
    if (!amountCell.includes("$")) continue; // skip group labels like "BJ"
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

/** Sessions tab: map columns by fuzzy header match, one row per session. */
function parseSessions(rows: string[][]): Session[] {
  if (rows.length < 2) return [];
  const header = rows[0].map((h) => (h ?? "").trim().toLowerCase());
  const find = (...needles: string[]) =>
    header.findIndex((h) => needles.some((n) => h.includes(n)));

  const iDate = find("date");
  const iPnl = find("p&l", "pnl", "p & l", "profit");
  const iFund = find("fund size", "fund", "balance");
  const iDiv = find("dividend");
  if (iDate === -1) return [];

  const sessions: Session[] = [];
  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    const date = (r[iDate] ?? "").trim();
    if (!date) continue;
    sessions.push({
      date,
      pnl: iPnl === -1 ? 0 : parseMoney(r[iPnl]),
      fundSize: iFund === -1 ? null : parseMoney(r[iFund]),
      dividends: iDiv === -1 ? null : parseMoney(r[iDiv]),
    });
  }
  return sessions;
}

export async function getFundData(): Promise<FundData> {
  const [metricsRows, overviewRows, sessionRows] = await Promise.all([
    csvByGid(GID_METRICS),
    csvByGid(GID_OVERVIEW),
    csvByName(SESSIONS_TAB_NAME),
  ]);

  const metrics = metricsRows ? parseMetrics(metricsRows) : {};
  const investors = overviewRows ? parseInvestors(overviewRows) : [];
  const sessions = sessionRows ? parseSessions(sessionRows) : [];

  const fundSize =
    metrics["current fund size"] ??
    (overviewRows ? findFundSizeInOverview(overviewRows) ?? 0 : 0);
  const capitalRaised =
    metrics["total capital raised"] ??
    investors.reduce((s, i) => s + i.amount, 0);
  const dividendsPaid =
    metrics["total dividends paid"] ??
    investors.reduce((s, i) => s + i.dividends, 0);
  const totalPnl = metrics["total p&l"] ?? fundSize - capitalRaised;

  return {
    ok: Boolean(metricsRows || overviewRows),
    fundSize,
    capitalRaised,
    dividendsPaid,
    totalPnl,
    investors,
    sessions,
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
