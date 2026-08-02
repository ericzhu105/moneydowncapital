// Server-only: reads investing-session reports straight from the shared Drive
// tree. The root may contain nested folders; documents added anywhere below it
// are discovered automatically on the next shared 15-minute refresh.

import "server-only";

import { unstable_cache } from "next/cache";
import { LIVE_DATA_REVALIDATE_SECONDS } from "@/lib/live-data";
import { sanitizeDocHtml } from "@/lib/sanitize-report-html";

const ROOT_FOLDER_ID =
  process.env.FUND_DRIVE_FOLDER_ID ?? "16akZ3cvOXPvEMs12OS_y2ahdFU_JSfc0";
// The balance-sheet spreadsheet lives in the same folder; it is not a report.
const SHEET_ID = "1rnh-KuYJvnVcRQYQ9sgKwHJ9M8zLK2C-QwxABRy7mn8";
// Fund Sessions tab: authoritative session dates (Fund/Session/Internal Label/Date).
const FUND_SESSIONS_GID = "635670035";
const MAX_FOLDER_DEPTH = 4;
const MAX_UPSTREAM_TEXT_LENGTH = 5_000_000;
const UPSTREAM_TIMEOUT_MS = 10_000;
const DEFAULT_REPORT_YEAR = Number(process.env.FUND_REPORT_YEAR ?? "2026");
const REPORT_EXPORT_SCHEMA_VERSION = "fund2-s1-v4";

export type ReportMetric = { label: string; value: string };
export type Report = {
  id: string;
  title: string;
  label: string; // e.g. "July 26"
  sortKey: number; // higher = newer
  url: string;
  summary: string;
  metrics: ReportMetric[];
  /** Explicit homepage promotion, independent of the session's reporting date. */
  featured?: boolean;
};

function decodeEntities(s: string): string {
  return s
    .replace(/&amp;/g, "&")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

async function fetchText(url: string): Promise<string | null> {
  try {
    const res = await fetch(url, {
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
      next: {
        revalidate: LIVE_DATA_REVALIDATE_SECONDS,
        tags: ["fund-reports"],
      },
    });
    if (!res.ok) return null;
    const contentLength = Number(res.headers.get("content-length") ?? 0);
    if (
      Number.isFinite(contentLength) &&
      contentLength > MAX_UPSTREAM_TEXT_LENGTH
    ) {
      return null;
    }
    const text = await res.text();
    return text.length <= MAX_UPSTREAM_TEXT_LENGTH ? text : null;
  } catch {
    return null;
  }
}

type DriveEntry = {
  id: string;
  title: string;
  kind: "document" | "folder" | "spreadsheet" | "other";
};

type SessionReportEntry = {
  id: string;
  title: string;
  featured?: boolean;
};

/**
 * Last-known-good public report registry. Google occasionally blocks Drive
 * folder and Sheets export requests from serverless data centers; seeding the
 * live ledger index with published reports keeps their routes available during
 * those transient upstream failures. Live sheet rows override these titles and
 * continue to add future sessions without a deploy.
 */
const PUBLISHED_REPORTS: SessionReportEntry[] = [
  {
    id: "1Jgsw8oHU7O64vIH3fHFoEkB19VJuk5IKn1drPw4xfdA",
    title: "Fund 1 S1",
  },
  {
    id: "1hDtp2AELncGjwtwWH3gG0wTMjp0AoVwMde_pL7E3M0E",
    title: "Fund 2 S1",
    // The session date was not supplied, so feature the newly published report
    // explicitly instead of inventing a date to make it sort as most recent.
    featured: true,
  },
  {
    id: "1cmL8n3FZZtTct_amZdvbB_cNX-Zw7x6g2ui4VNkBwoc",
    title: "Fund 3 S1",
  },
  {
    id: "1CKDcioeg5dMmVkJi3Y3nb0M3tm9rZSHs-iEcBfq-QfY",
    title: "Fund 4 S1",
  },
  {
    id: "1XDeVx0V-NHfNQClN7-rWCcNtMos7MWJolYZE2sfNdDE",
    title: "Fund 5 S1",
  },
];

/** Parse a Google Sheets CSV export, including quoted currency values. */
function parseCsv(csv: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;

  for (let i = 0; i < csv.length; i += 1) {
    const character = csv[i];
    if (quoted) {
      if (character === '"' && csv[i + 1] === '"') {
        field += '"';
        i += 1;
      } else if (character === '"') {
        quoted = false;
      } else {
        field += character;
      }
    } else if (character === '"') {
      quoted = true;
    } else if (character === ",") {
      row.push(field);
      field = "";
    } else if (character === "\n") {
      row.push(field.replace(/\r$/, ""));
      rows.push(row);
      row = [];
      field = "";
    } else {
      field += character;
    }
  }

  if (field || row.length) {
    row.push(field.replace(/\r$/, ""));
    rows.push(row);
  }
  return rows;
}

/**
 * Session reports explicitly approved in the Fund Sessions ledger. The sheet
 * is the reliable runtime allowlist; Drive folder enumeration remains a
 * fallback for legacy documents that have not been linked there yet.
 */
async function loadSessionReportIndex(): Promise<SessionReportEntry[]> {
  const entries = new Map(
    PUBLISHED_REPORTS.map((entry) => [entry.id, entry]),
  );
  const csv = await fetchText(
    `https://docs.google.com/spreadsheets/d/${SHEET_ID}/export?format=csv&gid=${FUND_SESSIONS_GID}&schema=report-urls-v1`,
  );
  if (!csv) return [...entries.values()];

  const rows = parseCsv(csv);
  const headers = (rows[0] ?? []).map((header) =>
    header.trim().toLowerCase(),
  );
  const titleIndex = headers.indexOf("internal label");
  const urlIndex = headers.indexOf("memo url");
  if (titleIndex === -1 || urlIndex === -1) return [...entries.values()];

  for (const row of rows.slice(1)) {
    const title = (row[titleIndex] ?? "").trim();
    const url = (row[urlIndex] ?? "").trim();
    const match = url.match(
      /docs\.google\.com\/document\/d\/([A-Za-z0-9_-]{20,128})/,
    );
    if (!title || !match) continue;
    entries.set(match[1], {
      ...entries.get(match[1]),
      id: match[1],
      title,
    });
  }
  return [...entries.values()];
}

const getSessionReportIndex = unstable_cache(
  loadSessionReportIndex,
  ["fund-session-report-index-v3", SHEET_ID],
  {
    revalidate: LIVE_DATA_REVALIDATE_SECONDS,
    tags: ["fund-reports"],
  },
);

/** Enumerate one public folder without requiring a Drive API key. */
async function listFolder(folderId: string): Promise<DriveEntry[]> {
  const html = await fetchText(
    `https://drive.google.com/embeddedfolderview?id=${folderId}#list`,
  );
  if (!html) return [];

  const entries: DriveEntry[] = [];
  const entryRe =
    /<div class="flip-entry" id="entry-([A-Za-z0-9_-]{20,})"[\s\S]*?<a href="([^"]+)"[\s\S]*?<div class="flip-entry-title">([^<]+)<\/div>/g;
  let m: RegExpExecArray | null;
  while ((m = entryRe.exec(html))) {
    const href = decodeEntities(m[2]);
    const kind: DriveEntry["kind"] = href.includes("/drive/folders/")
      ? "folder"
      : href.includes("/document/d/")
        ? "document"
        : href.includes("/spreadsheets/d/")
          ? "spreadsheet"
          : "other";
    entries.push({
      id: m[1],
      title: decodeEntities(m[3]).trim(),
      kind,
    });
  }
  return entries;
}

/**
 * Walk the public Drive tree and return Google Docs only. This handles the
 * current Root → Investing Sessions structure while tolerating future nested
 * year/month folders. Depth and visited checks prevent accidental runaway walks.
 */
async function walkReportDocuments(
  folderId: string,
  depth: number,
  visited: Set<string>,
): Promise<DriveEntry[]> {
  if (depth > MAX_FOLDER_DEPTH || visited.has(folderId)) return [];
  visited.add(folderId);

  const entries = await listFolder(folderId);
  const documents = entries.filter(
    (entry) =>
      entry.kind === "document" &&
      entry.id !== SHEET_ID &&
      !/balance sheet/i.test(entry.title),
  );
  const folders = entries.filter((entry) => entry.kind === "folder");
  const nested = await Promise.all(
    folders.map((folder) =>
      walkReportDocuments(folder.id, depth + 1, visited),
    ),
  );
  return documents.concat(...nested);
}

const getReportFiles = unstable_cache(
  () => walkReportDocuments(ROOT_FOLDER_ID, 0, new Set<string>()),
  ["fund-report-files-v3", ROOT_FOLDER_ID],
  {
    revalidate: LIVE_DATA_REVALIDATE_SECONDS,
    tags: ["fund-reports"],
  },
);

const MONTHS = [
  "january",
  "february",
  "march",
  "april",
  "may",
  "june",
  "july",
  "august",
  "september",
  "october",
  "november",
  "december",
];

/**
 * Pull "July 26" (label) and a sortable key out of a title or doc text.
 * Accepts both full and abbreviated month names ("July 26", "Jul 27,
 * 2026") — session docs write either — and always emits the full-month
 * label so the timeline reads consistently.
 */
function parseDate(text: string): { label: string; sortKey: number } | null {
  const m = text.match(
    /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+(\d{1,2})(?:,?\s*(\d{4}))?/i,
  );
  if (!m) return null;
  const stem = m[1].toLowerCase();
  const month = MONTHS.findIndex((name) => name.startsWith(stem));
  if (month === -1) return null;
  const day = parseInt(m[2], 10);
  const year = m[3] ? parseInt(m[3], 10) : DEFAULT_REPORT_YEAR;
  const name = MONTHS[month];
  const label = `${name[0].toUpperCase()}${name.slice(1)} ${day}`;
  return { label, sortKey: year * 10000 + (month + 1) * 100 + day };
}

function parseAmount(raw: string | undefined): number | null {
  if (!raw) return null;
  const negative = /^\(.*\)$/.test(raw.trim()) || /^[−-]/.test(raw.trim());
  const value = Number.parseFloat(raw.replace(/[^0-9.]/g, ""));
  if (Number.isNaN(value)) return null;
  return negative ? -value : value;
}

function parsePercent(raw: string | undefined): number | null {
  if (!raw) return null;
  const negative = /^\(.*\)$/.test(raw.trim()) || /^[−-]/.test(raw.trim());
  const value = Number.parseFloat(raw.replace(/[^0-9.]/g, ""));
  if (Number.isNaN(value)) return null;
  return negative ? -value : value;
}

function money(value: number, signed = false): string {
  const amount = Math.abs(value).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  if (!signed) return `$${amount}`;
  return `${value >= 0 ? "+" : "−"}$${amount}`;
}

/**
 * Derive session boundaries from a raw play log such as
 * "$9,500 -> $8,000" ... "$13,067.80 -> $17,800 -> 0".
 *
 * This formula is intentionally session-only:
 *   session P&L = closing session bankroll - opening session bankroll
 * It is never added to or substituted for the balance sheet's lifetime P&L.
 */
function deriveSessionFromTransitions(text: string): {
  opening: number;
  closing: number;
} | null {
  const transitions = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => /(?:→|->|>)/.test(line) && /\d/.test(line))
    .map((line) =>
      Array.from(
        line.matchAll(/\$?\s*(-?\d[\d,]*(?:\.\d+)?)/g),
        (match) => parseAmount(match[1]),
      ).filter((value): value is number => value !== null),
    )
    .filter((values) => values.length >= 2);

  if (transitions.length === 0) return null;
  return {
    opening: transitions[0][0],
    closing: transitions[transitions.length - 1].at(-1) ?? 0,
  };
}

/** Best-effort extraction of a prose summary + a few headline figures. */
function summarize(text: string): { summary: string; metrics: ReportMetric[] } {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  // Summary = first substantial prose sentence mentioning money or a percentage.
  let summary = "";
  for (const l of lines) {
    if (l.length >= 90 && /[$%]/.test(l) && /[a-z]/.test(l) && l.includes(" ")) {
      summary = l;
      break;
    }
  }
  const named = (re: RegExp) => parseAmount(text.match(re)?.[1]);
  const namedPercent = (re: RegExp) => parsePercent(text.match(re)?.[1]);
  const reportedOpening = named(
    /(?:Opening capital|Opening balance|Starting balance|Starting bankroll)\s*([+\-−]?\$[\d,]+(?:\.\d{1,2})?|\(\$[\d,]+(?:\.\d{1,2})?\))/i,
  );
  const reportedClosing = named(
    /(?:Closing NAV|Closing balance|Ending balance|Ending bankroll)\s*([+\-−]?\$[\d,]+(?:\.\d{1,2})?|\(\$[\d,]+(?:\.\d{1,2})?\))/i,
  );
  const reportedPeak = named(
    /(?:Peak NAV|Peak balance|Peak session balance)\s*([+\-−]?\$[\d,]+(?:\.\d{1,2})?|\(\$[\d,]+(?:\.\d{1,2})?\))/i,
  );
  const reportedPnl = named(
    /(?:Net P&L|Profit\s*\/\s*Loss|Session P&L)\s*([+\-−]?\$[\d,]+(?:\.\d{1,2})?|\(\$[\d,]+(?:\.\d{1,2})?\))/i,
  );
  const reportedReturn = namedPercent(
    /(?:Session return|Return)\s*([+\-−]?\d[\d,]*(?:\.\d+)?%|\(\d[\d,]*(?:\.\d+)?%\))/i,
  );
  const derived = deriveSessionFromTransitions(text);
  const opening = reportedOpening ?? derived?.opening ?? null;
  const closing = reportedClosing ?? derived?.closing ?? null;
  const pnl =
    reportedPnl ??
    (opening !== null && closing !== null ? closing - opening : null);
  const returnPct =
    reportedReturn ??
    (opening !== null && opening !== 0 && pnl !== null
      ? (pnl / opening) * 100
      : null);

  const metrics: ReportMetric[] = [];
  if (opening !== null) metrics.push({ label: "Opening", value: money(opening) });
  if (closing !== null)
    metrics.push({ label: "Closing NAV", value: money(closing) });
  if (reportedPeak !== null)
    metrics.push({ label: "Peak", value: money(reportedPeak) });

  if (pnl !== null) {
    metrics.push({ label: "Net P&L", value: money(pnl, true) });
    if (returnPct !== null) {
      metrics.push({
        label: "Return",
        value: `${returnPct >= 0 ? "+" : "−"}${Math.abs(returnPct).toFixed(2)}%`,
      });
    }

    if (!summary && opening !== null && closing !== null) {
      summary = `Session bankroll moved from ${money(opening)} to ${money(
        closing,
      )}, producing ${money(pnl, true)} in session P&L${
        returnPct === null
          ? "."
          : ` (${returnPct >= 0 ? "+" : "−"}${Math.abs(returnPct).toFixed(2)}%).`
      }`;
    }
  }

  if (!summary) {
    summary = lines.find((l) => l.length >= 60) ?? lines[0] ?? "";
  }
  if (summary.length > 320) summary = summary.slice(0, 317).trimEnd() + "…";

  return { summary, metrics };
}

/**
 * Session dates keyed by internal label (e.g. "fund 4 s1"). The Fund Sessions
 * tab is the authoritative date source; memo docs often omit a date, so we fall
 * back to this so the report label matches the session's real date.
 */
async function loadSessionDates(): Promise<
  Record<string, { label: string; sortKey: number }>
> {
  const csv = await fetchText(
    `https://docs.google.com/spreadsheets/d/${SHEET_ID}/export?format=csv&gid=${FUND_SESSIONS_GID}`,
  );
  if (!csv) return {};
  const out: Record<string, { label: string; sortKey: number }> = {};
  // Columns 0–3 (Fund, Session, Internal Label, Date) are comma-free, so a
  // naive split is safe even though later currency columns are quoted.
  for (const row of csv.split(/\r?\n/).slice(1)) {
    const cols = row.split(",");
    const internal = (cols[2] ?? "").trim().toLowerCase();
    const dateStr = (cols[3] ?? "").trim();
    const m = dateStr.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (!internal || !m) continue;
    const month = parseInt(m[1], 10);
    const day = parseInt(m[2], 10);
    const year = parseInt(m[3], 10);
    const name = MONTHS[month - 1];
    if (!name) continue;
    out[internal] = {
      label: `${name[0].toUpperCase()}${name.slice(1)} ${day}`,
      sortKey: year * 10000 + month * 100 + day,
    };
  }
  return out;
}

const getSessionDates = unstable_cache(loadSessionDates, [
  "fund-session-dates-v1",
  SHEET_ID,
], {
  revalidate: LIVE_DATA_REVALIDATE_SECONDS,
  tags: ["fund-reports"],
});

async function loadReports(): Promise<Report[]> {
  const [folderFiles, sessionIndex, sessionDates] = await Promise.all([
    getReportFiles(),
    getSessionReportIndex(),
    getSessionDates(),
  ]);
  const filesById = new Map(folderFiles.map((file) => [file.id, file]));
  for (const entry of sessionIndex) {
    if (!filesById.has(entry.id)) {
      filesById.set(entry.id, { ...entry, kind: "document" });
    }
  }
  const docFiles = [...filesById.values()];
  const featuredReportIds = new Set(
    sessionIndex.filter((entry) => entry.featured).map((entry) => entry.id),
  );
  const reports = await Promise.all(
    docFiles.map(async (f, idx): Promise<Report> => {
      const text =
        (await fetchText(
          `https://docs.google.com/document/d/${f.id}/export?format=txt&schema=${REPORT_EXPORT_SCHEMA_VERSION}`,
        )) ?? "";
      const date =
        parseDate(f.title) ??
        parseDate(text) ??
        sessionDates[f.title.trim().toLowerCase()];
      const { summary, metrics } = summarize(text);
      return {
        id: f.id,
        title: f.title,
        label: date?.label ?? "Date not provided",
        // fall back to folder order (newest usually last) when no date is found
        sortKey: date?.sortKey ?? idx,
        url: `/fund/reports/${f.id}`, // rendered on our own site, never Google Docs
        summary,
        metrics,
        featured: featuredReportIds.has(f.id) || undefined,
      };
    }),
  );

  return reports.sort((a, b) => b.sortKey - a.sortKey);
}

export const getReports = unstable_cache(
  loadReports,
  ["fund-reports-v8", ROOT_FOLDER_ID, REPORT_EXPORT_SCHEMA_VERSION],
  {
    revalidate: LIVE_DATA_REVALIDATE_SECONDS,
    tags: ["fund-reports"],
  },
);

export type FullReport = {
  id: string;
  title: string;
  label: string;
  html: string;
  summary: string;
  metrics: ReportMetric[];
  /** The doc's "Operational observations" prose, pulled out of the statement
   *  body so it can be surfaced near the top as session learnings. */
  learnings: string | null;
};

/**
 * Lift the doc's "Operational observations" block (its heading + the paragraph
 * that follows) out of the statement body. It reads as what management learned
 * this session, so the page shows it up top instead of mid-document. Returns the
 * remaining statement HTML plus the extracted prose — heading dropped, inline
 * emphasis kept. If the doc has no such block, the HTML is returned untouched.
 */
function extractLearnings(html: string): { html: string; learnings: string | null } {
  // Match on the paragraph's text, not its markup — the heading carries inline
  // <span>/<strong> wrappers that vary between exports.
  const paragraphs: { start: number; end: number; inner: string }[] = [];
  const paragraphRe = /<p[^>]*>([\s\S]*?)<\/p>/g;
  let m: RegExpExecArray | null;
  while ((m = paragraphRe.exec(html))) {
    paragraphs.push({
      start: m.index,
      end: paragraphRe.lastIndex,
      inner: m[1],
    });
  }
  const plain = (s: string) =>
    s.replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").trim();

  for (let i = 0; i < paragraphs.length - 1; i++) {
    if (!/^(operational observations|observations|learnings)$/i.test(
      plain(paragraphs[i].inner),
    )) {
      continue;
    }
    const body = paragraphs[i + 1];
    if (!plain(body.inner)) continue;
    return {
      html: html.slice(0, paragraphs[i].start) + html.slice(body.end),
      learnings: body.inner.replace(/&nbsp;/g, " ").trim(),
    };
  }
  return { html, learnings: null };
}

/** Best-effort headline figures from the doc's plain-text export. */
function metricsFromText(text: string): { summary: string; metrics: ReportMetric[] } {
  return summarize(text);
}

/** Escape plain text and wrap it into paragraphs — a graceful fallback body for
 *  when the styled HTML export can't be fetched but the text export can. */
function plainTextToHtml(text: string): string {
  return text
    .split(/\n{2,}/)
    .map((para) => para.trim())
    .filter(Boolean)
    .map(
      (para) =>
        `<p>${para
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/\n/g, "<br/>")}</p>`,
    )
    .join("");
}

/** Fetch a single report and render it as on-site HTML. Only docs linked by the
 *  Fund Sessions ledger or found in our shared folder are eligible. */
async function loadReport(id: string): Promise<FullReport | null> {
  const sessionIndex = await getSessionReportIndex();
  const indexed = sessionIndex.find((entry) => entry.id === id);
  let file: DriveEntry | undefined = indexed
    ? { ...indexed, kind: "document" }
    : undefined;
  if (!file) {
    const files = await getReportFiles();
    file = files.find((entry) => entry.id === id);
  }
  if (!file) return null;

  const [raw, text] = await Promise.all([
    fetchText(
      `https://docs.google.com/document/d/${id}/export?format=html&schema=${REPORT_EXPORT_SCHEMA_VERSION}`,
    ),
    fetchText(
      `https://docs.google.com/document/d/${id}/export?format=txt&schema=${REPORT_EXPORT_SCHEMA_VERSION}`,
    ),
  ]);
  // Render from whichever export the host can reach. Some environments get the
  // plain-text export but not the styled HTML export for a given doc — fall back
  // to text rather than 404-ing a report we know is valid.
  if (!raw && !text) return null;

  const sessionDates = await getSessionDates();
  const date =
    parseDate(file.title) ??
    parseDate(text ?? "") ??
    sessionDates[file.title.trim().toLowerCase()];
  const { summary, metrics } = metricsFromText(text ?? "");
  const { html, learnings } = raw
    ? extractLearnings(sanitizeDocHtml(raw))
    : { html: plainTextToHtml(text ?? ""), learnings: null };
  return {
    id,
    title: file.title,
    label: date?.label ?? "Date not provided",
    html,
    summary,
    metrics,
    learnings,
  };
}

const getCachedReport = unstable_cache(
  loadReport,
  ["fund-full-report-v7", ROOT_FOLDER_ID, REPORT_EXPORT_SCHEMA_VERSION],
  {
    revalidate: LIVE_DATA_REVALIDATE_SECONDS,
    tags: ["fund-reports"],
  },
);

export function getReport(id: string): Promise<FullReport | null> {
  if (!/^[A-Za-z0-9_-]{20,128}$/.test(id)) return Promise.resolve(null);
  return getCachedReport(id);
}

export type TimelineSession = {
  id: string;
  name?: string;
  date: string; // e.g. "July 26"
  sortKey: number;
  opening: number | null;
  closing: number | null;
  peakNav?: number | null;
  pnl: number;
  reportUrl?: string | null;
  /** Ledger-reported session status (e.g. "Complete", "In Progress"). */
  status?: string;
};
