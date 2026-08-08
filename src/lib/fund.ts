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
const EXPORT_SCHEMA_VERSION = "fund5-s1-v5";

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

function fundSequenceNumber(value: string): number {
  const match = value.match(/\bfund\s*(\d+)\b/i);
  return match ? Number.parseInt(match[1], 10) : Number.MAX_SAFE_INTEGER;
}

/** "S1" / "Session 2" -> 1 / 2. Unnumbered sessions sort last within a fund. */
function sessionSequenceNumber(value: string): number {
  const match = value.match(/(\d+)/);
  return match ? Number.parseInt(match[1], 10) : Number.MAX_SAFE_INTEGER;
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
    }))
    .sort(
      (a, b) =>
        fundSequenceNumber(a.id) - fundSequenceNumber(b.id) ||
        a.id.localeCompare(b.id),
    );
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
    // Fund numbering is the chronology, not the Date column: a session whose
    // date is still blank parses to sortKey 0 and would sort ahead of every
    // dated session, which is how Fund 4 and Fund 5 ended up in front of
    // Fund 1. Order by fund, then session, and use the date only to break ties.
    .sort(
      (a, b) =>
        fundSequenceNumber(a.fundId) - fundSequenceNumber(b.fundId) ||
        sessionSequenceNumber(a.session) - sessionSequenceNumber(b.session) ||
        a.sortKey - b.sortKey,
    );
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

/** One LP's stake in one fund. */
export type LpPosition = {
  fundId: string;
  /** Contributions marked Approved on the balance sheet. */
  approved: number;
  /** Contributions still pending — excluded from approved capital. */
  pending: number;
  paidOut: number;
  /** Fraction (0–1) of the fund's approved capital. */
  share: number;
  /**
   * Pro-rata slice of the fund's current NAV. Null when the fund publishes no
   * NAV to apportion — an unvalued position, not a worthless one.
   */
  currentValue: number | null;
};

export type Lp = {
  /**
   * The investor's public label, not the raw sheet value — see
   * `investorLabels`. The balance sheet's full name is never published.
   */
  name: string;
  approved: number;
  pending: number;
  paidOut: number;
  /** Funds this LP holds a position in, in fund-register order. */
  funds: string[];
  /** Summed position values; null when no position could be valued. */
  currentValue: number | null;
  /** currentValue + paidOut − approved. Null while unvalued. */
  net: number | null;
};

/** One fund's cap table, in fund-register order. */
export type LpFundGroup = {
  id: string;
  name: string;
  deploymentStatus: string;
  /** Approved capital as summed from the balance-sheet rows below. */
  approvedCapital: number;
  pendingCapital: number;
  paidOut: number;
  /** Null when the fund register publishes no NAV for this fund. */
  currentNav: number | null;
  holders: (LpPosition & { name: string })[];
};

export type LpRoster = {
  ok: boolean;
  lps: Lp[];
  funds: LpFundGroup[];
  totalApproved: number;
  totalPending: number;
  totalPaidOut: number;
  /** Sum of valued positions; null when nothing could be valued. */
  totalCurrentValue: number | null;
};

const EMPTY_ROSTER: LpRoster = {
  ok: false,
  lps: [],
  funds: [],
  totalApproved: 0,
  totalPending: 0,
  totalPaidOut: 0,
  totalCurrentValue: null,
};

/**
 * Split `total` across `weights` in whole cents, largest remainder first, so
 * the parts add back to `total` exactly. Apportioning a NAV by naive
 * multiplication leaves a stray cent between the column and its subtotal, and
 * a cap table that does not tie out reads as a bug in the ledger.
 */
function apportion(total: number, weights: number[]): number[] {
  const weightSum = weights.reduce((sum, w) => sum + w, 0);
  if (weightSum <= 0) return weights.map(() => 0);

  const totalCents = Math.round(total * 100);
  const exact = weights.map((w) => (totalCents * w) / weightSum);
  const cents = exact.map(Math.floor);
  let remainder = totalCents - cents.reduce((sum, c) => sum + c, 0);

  const byRemainder = exact
    .map((value, index) => ({ index, frac: value - Math.floor(value) }))
    .sort((a, b) => b.frac - a.frac);
  for (const { index } of byRemainder) {
    if (remainder <= 0) break;
    cents[index] += 1;
    remainder -= 1;
  }
  return cents.map((c) => c / 100);
}

type BalanceSheetEntry = {
  fundId: string;
  name: string;
  approved: number;
  pending: number;
  paidOut: number;
};

/**
 * Canonicalize only identities that management has explicitly confirmed are
 * the same person. Keeping this at the ledger ingestion boundary makes the
 * roster reconcile even while Google's public CSV export is serving a stale
 * spelling, and still preserves each fund-level contribution as its own row.
 */
function canonicalInvestorName(name: string): string {
  const compact = name.trim().replace(/\s+/g, " ");
  if (/^avi(?:\s+patel|\s+p\.?)?$/i.test(compact)) return "Avi";
  return compact;
}

/**
 * An investor's public label. A single token — a first name or a handle, which
 * is what most of the sheet holds — passes through untouched. Anything longer is
 * reduced to the given name plus a surname initial, so the roster reads
 * naturally without publishing a full legal name.
 *
 * Derived from the sheet value rather than mapped from a hard-coded list: a new
 * investor is labelled correctly with no code change, and the raw name stays in
 * the spreadsheet where it belongs.
 */
function shortenInvestorName(name: string, surnameChars: number): string {
  const parts = name.split(/\s+/).filter(Boolean);
  if (parts.length < 2) return name;
  return `${parts[0]} ${parts[1].slice(0, surnameChars)}.`;
}

/**
 * Raw sheet name → public label for the whole roster at once, because labels
 * have to be unique: two investors who shorten to the same string would read as
 * one person on a financial statement. Widen the surname until every label is
 * distinct (Daniel Kw. / Daniel Ki.) rather than merging them.
 */
function investorLabels(names: string[]): Map<string, string> {
  const unique = [...new Set(names)];
  const labels = new Map<string, string>();

  for (let surnameChars = 1; surnameChars <= 16; surnameChars++) {
    labels.clear();
    const seen = new Map<string, number>();
    for (const raw of unique) {
      const label = shortenInvestorName(raw, surnameChars);
      labels.set(raw, label);
      seen.set(label, (seen.get(label) ?? 0) + 1);
    }
    if ([...seen.values()].every((count) => count === 1)) break;
  }
  return labels;
}

/** Per-investor ledger rows, one per investor per fund. */
function parseBalanceSheet(rows: string[][]): BalanceSheetEntry[] {
  // The tab opens with a title row, so find the header row by its columns.
  const headerIndex = rows.findIndex((row) =>
    row.some((cell) => normalizeHeader(cell) === "investor"),
  );
  if (headerIndex === -1) return [];

  const table = tableReader(rows.slice(headerIndex));
  const entries: BalanceSheetEntry[] = [];

  for (const row of table.rows) {
    const rawName = table.value(row, "Investor");
    if (!rawName) continue;
    const name = canonicalInvestorName(rawName);
    const contribution = parseNumber(table.value(row, "Contribution"));
    const isPending = /pending/i.test(table.value(row, "Status"));
    entries.push({
      fundId: table.value(row, "Fund"),
      name,
      approved: isPending ? 0 : contribution,
      pending: isPending ? contribution : 0,
      paidOut: parseNumber(table.value(row, "Paid Out")),
    });
  }
  return entries;
}

/**
 * The published cap table: the per-investor ledger grouped both ways — by fund
 * and by person — with each stake valued at its pro-rata slice of that fund's
 * current NAV.
 *
 * Investors are grouped by their raw sheet name so a person's rows always
 * reconcile, but only their public label is returned. Nothing this function
 * emits carries a full name.
 */
export async function getLpRoster(): Promise<LpRoster> {
  const [balanceRows, fundRows] = await Promise.all([
    csvByGid(GID_BALANCE_SHEET),
    csvByGid(GID_FUND_REGISTER),
  ]);
  if (!balanceRows) return EMPTY_ROSTER;

  const entries = parseBalanceSheet(balanceRows);
  if (entries.length === 0) return EMPTY_ROSTER;

  const labelFor = investorLabels(entries.map((entry) => entry.name));
  const label = (raw: string) => labelFor.get(raw) ?? raw;

  const register = new Map(
    (fundRows ? parseFunds(fundRows) : []).map((fund) => [
      normalizeHeader(fund.id),
      fund,
    ]),
  );
  // Fund numbering is the public chronology. Keep every roster view in
  // Fund 1 → Fund 2 → Fund 3 → Fund 4 → Fund 5 order even if Drive or the
  // source sheet returns rows in a different order.
  const fundOrder = [...new Set(entries.map((entry) => entry.fundId))].sort(
    (a, b) =>
      fundSequenceNumber(a) - fundSequenceNumber(b) || a.localeCompare(b),
  );

  const funds: LpFundGroup[] = [];
  for (const fundId of fundOrder) {
    const fundEntries = entries.filter((entry) => entry.fundId === fundId);
    // One investor can hold several rows in the same fund (a top-up).
    const byName = new Map<string, BalanceSheetEntry>();
    for (const entry of fundEntries) {
      const held = byName.get(entry.name);
      if (held) {
        held.approved += entry.approved;
        held.pending += entry.pending;
        held.paidOut += entry.paidOut;
      } else {
        byName.set(entry.name, { ...entry });
      }
    }

    // Sorted by the label that actually gets shown, so the rendered order is
    // the order a reader can verify.
    const holdings = [...byName.values()].sort(
      (a, b) =>
        b.approved - a.approved || label(a.name).localeCompare(label(b.name)),
    );
    const summary = register.get(normalizeHeader(fundId));
    const approvedCapital = holdings.reduce((sum, h) => sum + h.approved, 0);
    const currentNav = summary ? summary.currentNav : null;
    const values =
      currentNav === null
        ? holdings.map(() => null)
        : apportion(
            currentNav,
            holdings.map((h) => h.approved),
          );

    funds.push({
      id: fundId,
      name: summary?.name || fundId,
      deploymentStatus: summary?.deploymentStatus ?? "",
      approvedCapital,
      pendingCapital: holdings.reduce((sum, h) => sum + h.pending, 0),
      paidOut: holdings.reduce((sum, h) => sum + h.paidOut, 0),
      currentNav,
      // The label replaces the raw name here, at the boundary where fund data
      // stops being internal and becomes the published roster.
      holders: holdings.map((holding, index) => ({
        name: label(holding.name),
        fundId,
        approved: holding.approved,
        pending: holding.pending,
        paidOut: holding.paidOut,
        share: approvedCapital > 0 ? holding.approved / approvedCapital : 0,
        currentValue: values[index],
      })),
    });
  }

  const byName = new Map<string, Lp>();
  for (const fund of funds) {
    for (const holder of fund.holders) {
      const lp =
        byName.get(holder.name) ??
        {
          name: holder.name,
          approved: 0,
          pending: 0,
          paidOut: 0,
          funds: [],
          currentValue: null,
          net: null,
        };
      lp.approved += holder.approved;
      lp.pending += holder.pending;
      lp.paidOut += holder.paidOut;
      // A pending contribution is not yet a position, so it earns no fund tag —
      // it is disclosed as pending instead.
      if (holder.approved > 0 && !lp.funds.includes(fund.name)) {
        lp.funds.push(fund.name);
      }
      if (holder.currentValue !== null) {
        lp.currentValue = (lp.currentValue ?? 0) + holder.currentValue;
      }
      byName.set(holder.name, lp);
    }
  }

  const lps = [...byName.values()]
    .map((lp) => ({
      ...lp,
      net:
        lp.currentValue === null
          ? null
          : lp.currentValue + lp.paidOut - lp.approved,
    }))
    .sort((a, b) => b.approved - a.approved || a.name.localeCompare(b.name));

  const total = (key: "approved" | "pending" | "paidOut") =>
    lps.reduce((sum, lp) => sum + lp[key], 0);
  // Totalled from the fund NAVs rather than by re-adding the apportioned
  // slices, so the column and its total come from the same authority.
  const valued = funds.filter((fund) => fund.currentNav !== null);

  return {
    ok: lps.length > 0,
    lps,
    funds,
    totalApproved: total("approved"),
    totalPending: total("pending"),
    totalPaidOut: total("paidOut"),
    totalCurrentValue: valued.length
      ? valued.reduce((sum, fund) => sum + (fund.currentNav ?? 0), 0)
      : null,
  };
}
