import "server-only";

import { LIVE_DATA_REVALIDATE_SECONDS } from "@/lib/live-data";

const SHEET_ID =
  process.env.FUND_SHEET_ID ?? "1rnh-KuYJvnVcRQYQ9sgKwHJ9M8zLK2C-QwxABRy7mn8";

// Fund reporting reads the normalized, aggregate tabs. The Balance Sheet tab
// (gid 0) is the per-investor ledger; it feeds the published LP roster only
// (see getLpRoster) and is deliberately kept out of every aggregate figure.
const GID_BALANCE_SHEET = 0;
const GID_METRICS = 1001;
const GID_FUND_REGISTER = 2127894963;
const GID_FUND_SESSIONS = 635670035;
const MAX_CSV_LENGTH = 1_000_000;
const UPSTREAM_TIMEOUT_MS = 10_000;
// Bump when the published aggregate schema changes so a deployment does not
// reuse a still-valid cache entry that predates a newly added column or metric.
const EXPORT_SCHEMA_VERSION = "peak-nav-v1";

export type FundSummary = {
  id: string;
  name: string;
  approvedCapital: number;
  pendingCapital: number;
  sessionCount: number;
  deployedToDate: number;
  activeDeployment: number;
  dividendsPaid: number;
  currentNav: number;
  availableToDeploy: number;
  realizedPnl: number;
  deploymentStatus: string;
  latestSession: string;
  latestMemo: string;
};

export type FundSession = {
  id: string;
  fundId: string;
  session: string;
  label: string;
  date: string;
  sortKey: number;
  opening: number;
  closing: number;
  peakNav: number | null;
  pnl: number;
  returnPct: number;
  status: string;
  memoLabel: string;
};

export type FundData = {
  ok: boolean;
  approvedCapital: number;
  pendingCapital: number;
  deployedToDate: number;
  activeDeployment: number;
  availableToDeploy: number;
  currentNav: number;
  combinedSessionPeakNav: number;
  realizedPnl: number;
  dividendsPaid: number;
  sessionCount: number;
  funds: FundSummary[];
  sessions: FundSession[];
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
function parseNumber(raw: string | undefined): number {
  if (!raw) return 0;
  const s = raw.trim();
  if (!s) return 0;
  const negative = /^\(.*\)$/.test(s) || /[−-]/.test(s);
  const n = Number.parseFloat(s.replace(/[^0-9.]/g, ""));
  if (Number.isNaN(n)) return 0;
  return negative ? -n : n;
}

function normalizeHeader(value: string | undefined): string {
  return (value ?? "").trim().toLowerCase();
}

function tableReader(rows: string[][]) {
  const headers = new Map<string, number>();
  for (const [index, header] of (rows[0] ?? []).entries()) {
    headers.set(normalizeHeader(header), index);
  }
  return {
    rows: rows.slice(1),
    value(row: string[], header: string): string {
      const index = headers.get(normalizeHeader(header));
      return index === undefined ? "" : (row[index] ?? "").trim();
    },
  };
}

async function fetchCsv(url: string): Promise<string[][] | null> {
  try {
    const res = await fetch(url, {
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
      next: {
        revalidate: LIVE_DATA_REVALIDATE_SECONDS,
        tags: ["fund-ledger"],
      },
    });
    if (!res.ok) return null;
    const contentLength = Number(res.headers.get("content-length") ?? 0);
    if (Number.isFinite(contentLength) && contentLength > MAX_CSV_LENGTH) {
      return null;
    }
    const text = await res.text();
    if (text.length > MAX_CSV_LENGTH) return null;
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
    `https://docs.google.com/spreadsheets/d/${SHEET_ID}/export?format=csv&gid=${gid}&schema=${EXPORT_SCHEMA_VERSION}`,
  );
}

function parseMetrics(rows: string[][]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const row of rows) {
    const key = normalizeHeader(row[0]);
    if (!key || key === "metric") continue;
    out[key] = parseNumber(row[1]);
  }
  return out;
}

function parseFunds(rows: string[][]): FundSummary[] {
  const table = tableReader(rows);
  return table.rows
    .filter((row) => table.value(row, "Fund ID"))
    .map((row) => ({
      id: table.value(row, "Fund ID"),
      name: table.value(row, "Fund Name"),
      approvedCapital: parseNumber(table.value(row, "Approved Capital")),
      pendingCapital: parseNumber(table.value(row, "Pending Capital")),
      sessionCount: parseNumber(table.value(row, "Session Count")),
      deployedToDate: parseNumber(table.value(row, "Deployed to Date")),
      activeDeployment: parseNumber(table.value(row, "Active Deployment")),
      dividendsPaid: parseNumber(table.value(row, "Dividends Paid")),
      currentNav: parseNumber(table.value(row, "Current NAV")),
      availableToDeploy: parseNumber(table.value(row, "Available to Deploy")),
      realizedPnl: parseNumber(table.value(row, "Realized P&L")),
      deploymentStatus: table.value(row, "Deployment Status"),
      latestSession: table.value(row, "Latest Session"),
      latestMemo: table.value(row, "Latest Memo"),
    }));
}

function parseDate(raw: string): { label: string; sortKey: number } {
  const match = raw.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!match) return { label: raw, sortKey: 0 };
  const month = Number(match[1]);
  const day = Number(match[2]);
  const year = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  return {
    label: new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      timeZone: "UTC",
    }).format(date),
    sortKey: year * 10000 + month * 100 + day,
  };
}

function parseSessions(rows: string[][]): FundSession[] {
  const table = tableReader(rows);
  // The Fund Sessions tab has been published under two header spellings. Accept
  // either, so a rename in the sheet doesn't silently empty the session
  // timeline — an unmatched header reads as "no sessions", not as an error.
  const first = (row: string[], headers: string[]): string => {
    for (const header of headers) {
      const value = table.value(row, header);
      if (value) return value;
    }
    return "";
  };
  return table.rows
    .filter(
      (row) =>
        first(row, ["Fund ID", "Fund"]) && first(row, ["Session", "Session ID"]),
    )
    .map((row) => {
      const fundId = first(row, ["Fund ID", "Fund"]);
      const session = first(row, ["Session", "Session ID"]);
      const date = parseDate(first(row, ["Date", "Session Date"]));
      return {
        id: `${fundId}-${session}`.replace(/\s+/g, "-").toLowerCase(),
        fundId,
        session,
        label:
          first(row, ["Session Label", "Internal Label"]) ||
          `${fundId} ${session}`,
        date: date.label,
        sortKey: date.sortKey,
        opening: parseNumber(first(row, ["Starting Bankroll", "Starting Balance"])),
        closing: parseNumber(first(row, ["Ending Bankroll", "Ending Balance"])),
        peakNav: first(row, ["Peak NAV", "Peak Balance"])
          ? parseNumber(first(row, ["Peak NAV", "Peak Balance"]))
          : null,
        pnl: parseNumber(first(row, ["P&L", "Profit / Loss"])),
        returnPct: parseNumber(first(row, ["Return"])),
        status: first(row, ["Session Status", "Status"]),
        memoLabel: first(row, ["Memo / Report", "Memo"]),
      };
    })
    .sort((a, b) => a.sortKey - b.sortKey);
}

function sum(funds: FundSummary[], key: keyof FundSummary): number {
  return funds.reduce((total, fund) => {
    const value = fund[key];
    return total + (typeof value === "number" ? value : 0);
  }, 0);
}

export async function getFundData(): Promise<FundData> {
  const [metricsRows, fundRows, sessionRows] = await Promise.all([
    csvByGid(GID_METRICS),
    csvByGid(GID_FUND_REGISTER),
    csvByGid(GID_FUND_SESSIONS),
  ]);

  const metrics = metricsRows ? parseMetrics(metricsRows) : {};
  const funds = fundRows ? parseFunds(fundRows) : [];
  const sessions = sessionRows ? parseSessions(sessionRows) : [];

  return {
    ok: Boolean(metricsRows || fundRows || sessionRows),
    approvedCapital:
      metrics["approved investor capital"] ?? sum(funds, "approvedCapital"),
    pendingCapital:
      metrics["pending contributions"] ?? sum(funds, "pendingCapital"),
    deployedToDate:
      metrics["total session allocations"] ?? sum(funds, "deployedToDate"),
    activeDeployment:
      metrics["active deployment"] ?? sum(funds, "activeDeployment"),
    availableToDeploy:
      metrics["available to deploy"] ?? sum(funds, "availableToDeploy"),
    currentNav: metrics["current nav"] ?? sum(funds, "currentNav"),
    combinedSessionPeakNav:
      metrics["combined session peak nav"] ??
      sessions.reduce((total, session) => total + (session.peakNav ?? 0), 0),
    realizedPnl:
      metrics["realized session p&l"] ?? sum(funds, "realizedPnl"),
    dividendsPaid:
      metrics["total dividends paid"] ?? sum(funds, "dividendsPaid"),
    sessionCount: metrics["session count"] ?? sessions.length,
    funds,
    sessions,
  };
}

// Re-exported so existing `import { formatUsd } from "@/lib/fund"` keeps working
// while the implementation lives in one client-safe place.
export { formatUsd } from "@/lib/format";

/* ------------------------------------------------------------------------- *
 * LP roster
 *
 * The Balance Sheet tab lists one row per investor per fund. The published
 * roster aggregates those rows by person so a name appears once, and keeps
 * pending contributions separate — pending capital is excluded from approved
 * capital, NAV, and available capital everywhere else on the site, so it must
 * not be summed into an LP's committed total either.
 * ------------------------------------------------------------------------- */

export type Lp = {
  name: string;
  /** Contributions marked Approved on the balance sheet. */
  approved: number;
  /** Contributions still pending — excluded from approved capital. */
  pending: number;
  paidOut: number;
  /** Funds this LP holds a position in, in sheet order. */
  funds: string[];
};

export type LpRoster = {
  ok: boolean;
  lps: Lp[];
  totalApproved: number;
  totalPending: number;
  totalPaidOut: number;
};

const EMPTY_ROSTER: LpRoster = {
  ok: false,
  lps: [],
  totalApproved: 0,
  totalPending: 0,
  totalPaidOut: 0,
};

/** One row per investor per fund, collapsed to one entry per person. */
export async function getLpRoster(): Promise<LpRoster> {
  const rows = await csvByGid(GID_BALANCE_SHEET);
  if (!rows) return EMPTY_ROSTER;

  // The tab opens with a title row, so find the header row by its columns.
  const headerIndex = rows.findIndex((row) =>
    row.some((cell) => normalizeHeader(cell) === "investor"),
  );
  if (headerIndex === -1) return EMPTY_ROSTER;

  const table = tableReader(rows.slice(headerIndex));
  const byName = new Map<string, Lp>();

  for (const row of table.rows) {
    const name = table.value(row, "Investor");
    if (!name) continue;

    const contribution = parseNumber(table.value(row, "Contribution"));
    const isPending = /pending/i.test(table.value(row, "Status"));
    const fund = table.value(row, "Fund");

    const lp =
      byName.get(name) ??
      { name, approved: 0, pending: 0, paidOut: 0, funds: [] };
    if (isPending) lp.pending += contribution;
    else lp.approved += contribution;
    lp.paidOut += parseNumber(table.value(row, "Paid Out"));
    if (fund && !lp.funds.includes(fund)) lp.funds.push(fund);
    byName.set(name, lp);
  }

  const lps = [...byName.values()].sort(
    (a, b) => b.approved - a.approved || a.name.localeCompare(b.name),
  );
  const total = (key: "approved" | "pending" | "paidOut") =>
    lps.reduce((sum, lp) => sum + lp[key], 0);

  return {
    ok: lps.length > 0,
    lps,
    totalApproved: total("approved"),
    totalPending: total("pending"),
    totalPaidOut: total("paidOut"),
  };
}
