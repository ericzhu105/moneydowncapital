// Server-only: reads investing-session reports straight from the shared Drive
// tree. The root may contain nested folders; documents added anywhere below it
// are discovered automatically on the next shared 15-minute refresh.

import { unstable_cache } from "next/cache";
import { LIVE_DATA_REVALIDATE_SECONDS } from "@/lib/live-data";

const ROOT_FOLDER_ID =
  process.env.FUND_DRIVE_FOLDER_ID ?? "16akZ3cvOXPvEMs12OS_y2ahdFU_JSfc0";
// The balance-sheet spreadsheet lives in the same folder; it is not a report.
const SHEET_ID = "1rnh-KuYJvnVcRQYQ9sgKwHJ9M8zLK2C-QwxABRy7mn8";
const MAX_FOLDER_DEPTH = 4;
const DEFAULT_REPORT_YEAR = Number(process.env.FUND_REPORT_YEAR ?? "2026");

export type ReportMetric = { label: string; value: string };
export type Report = {
  id: string;
  title: string;
  label: string; // e.g. "July 26"
  sortKey: number; // higher = newer
  url: string;
  summary: string;
  metrics: ReportMetric[];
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
      next: {
        revalidate: LIVE_DATA_REVALIDATE_SECONDS,
        tags: ["fund-reports"],
      },
    });
    if (!res.ok) return null;
    return await res.text();
  } catch {
    return null;
  }
}

type DriveEntry = {
  id: string;
  title: string;
  kind: "document" | "folder" | "spreadsheet" | "other";
};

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
  ["fund-report-files-v2", ROOT_FOLDER_ID],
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
  const reportedOpening = named(
    /Opening capital\s*([+\-]?\$[\d,]+(?:\.\d{1,2})?)/i,
  );
  const reportedClosing = named(
    /Closing NAV\s*([+\-]?\$[\d,]+(?:\.\d{1,2})?)/i,
  );
  const reportedPeak = named(
    /Peak NAV\s*([+\-]?\$[\d,]+(?:\.\d{1,2})?)/i,
  );
  const derived = deriveSessionFromTransitions(text);
  const opening = reportedOpening ?? derived?.opening ?? null;
  const closing = reportedClosing ?? derived?.closing ?? null;

  const metrics: ReportMetric[] = [];
  if (opening !== null) metrics.push({ label: "Opening", value: money(opening) });
  if (closing !== null)
    metrics.push({ label: "Closing NAV", value: money(closing) });
  if (reportedPeak !== null)
    metrics.push({ label: "Peak", value: money(reportedPeak) });

  if (opening !== null && closing !== null) {
    const pnl = closing - opening;
    const returnPct = opening === 0 ? null : (pnl / opening) * 100;
    metrics.push({ label: "Net P&L", value: money(pnl, true) });
    if (returnPct !== null) {
      metrics.push({
        label: "Return",
        value: `${returnPct >= 0 ? "+" : "−"}${Math.abs(returnPct).toFixed(2)}%`,
      });
    }

    if (!summary) {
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

async function loadReports(): Promise<Report[]> {
  const docFiles = await getReportFiles();
  const reports = await Promise.all(
    docFiles.map(async (f, idx): Promise<Report> => {
      const text =
        (await fetchText(
          `https://docs.google.com/document/d/${f.id}/export?format=txt`,
        )) ?? "";
      const date = parseDate(f.title) ?? parseDate(text);
      const { summary, metrics } = summarize(text);
      return {
        id: f.id,
        title: f.title,
        label: date?.label ?? f.title,
        // fall back to folder order (newest usually last) when no date is found
        sortKey: date?.sortKey ?? idx,
        url: `/fund/reports/${f.id}`, // rendered on our own site, never Google Docs
        summary,
        metrics,
      };
    }),
  );

  return reports.sort((a, b) => b.sortKey - a.sortKey);
}

export const getReports = unstable_cache(
  loadReports,
  ["fund-reports-v3", ROOT_FOLDER_ID],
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

/** Wrap signed money/percent figures so they can be color-coded in the report:
 *  gains green, losses red. Unsigned dollar values stay neutral (capital). */
function colorizeFigures(html: string): string {
  // Losses first — parenthesised or minus-signed dollars, and negative percents.
  html = html.replace(
    /(\(\$[\d,]+(?:\.\d{2})?\)|[−-]\s?\$[\d,]+(?:\.\d{2})?|[−-]\s?[\d,]+(?:\.\d{1,2})?%)/g,
    '<span class="fig-neg">$1</span>',
  );
  // Gains — plus-signed dollars and percents.
  html = html.replace(
    /(\+\s?\$[\d,]+(?:\.\d{2})?|\+\s?[\d,]+(?:\.\d{1,2})?%)/g,
    '<span class="fig-pos">$1</span>',
  );
  return html;
}

/**
 * Google Docs exports carry emphasis as CSS classes, not markup — so stripping
 * classes would flatten every bold lead-in ("Performance drivers", "Risk
 * management") into ordinary body text and the memo reads as one undivided
 * block. Read the export's own stylesheet, work out which classes are bold or
 * italic, and promote those spans to <strong>/<em> before the attributes go.
 */
function preserveEmphasis(body: string, source: string): string {
  const style = source.match(/<style[^>]*>([\s\S]*?)<\/style>/i)?.[1] ?? "";
  const bold = new Set<string>();
  const italic = new Set<string>();
  const ruleRe = /\.([A-Za-z0-9_-]+)\s*\{([^}]*)\}/g;
  let rule: RegExpExecArray | null;
  while ((rule = ruleRe.exec(style))) {
    const body = rule[2];
    if (/font-weight\s*:\s*(?:700|800|900|bold)/i.test(body)) bold.add(rule[1]);
    if (/font-style\s*:\s*italic/i.test(body)) italic.add(rule[1]);
  }
  if (bold.size === 0 && italic.size === 0) return body;

  // Only spans are rewritten; block elements keep their own semantics.
  return body.replace(
    /<span class="([^"]*)">([\s\S]*?)<\/span>/g,
    (whole, classes: string, inner: string) => {
      const names = classes.split(/\s+/).filter(Boolean);
      const isBold = names.some((n) => bold.has(n));
      const isItalic = names.some((n) => italic.has(n));
      if (!isBold && !isItalic) return whole;
      let out = inner;
      if (isItalic) out = `<em>${out}</em>`;
      if (isBold) out = `<strong>${out}</strong>`;
      return `<span>${out}</span>`;
    },
  );
}

/**
 * Strip a Google Doc HTML export down to safe, self-styled semantic markup and
 * color-code signed figures. Removes <style>/<script>, event handlers, and all
 * class/id/style/dir/lang attributes. Unsupported audit claims are normalized
 * to the accurate "Management-Reported" label used by the site.
 */
function sanitizeDocHtml(html: string): string {
  const m = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  let s = preserveEmphasis(m ? m[1] : html, html);
  s = s.replace(/<style[\s\S]*?<\/style>/gi, "");
  s = s.replace(/<script[\s\S]*?<\/script>/gi, "");
  s = s.replace(/\son[a-z]+\s*=\s*"[^"]*"/gi, "");
  s = s.replace(/\son[a-z]+\s*=\s*'[^']*'/gi, "");
  s = s.replace(/\s(?:class|id|style|dir|lang)\s*=\s*"[^"]*"/gi, "");
  s = s.replace(/\s(?:class|id|style|dir|lang)\s*=\s*'[^']*'/gi, "");
  s = s.replace(/href\s*=\s*"javascript:[^"]*"/gi, 'href="#"');
  s = s.replace(
    /Status:\s*Audited(?:\s*(?:&|&amp;)\s*Verified)?/gi,
    "Status: Management-Reported",
  );
  s = s.replace(
    /This management report is an Audited summary/gi,
    "This management report is a management-prepared summary",
  );

  return colorizeFigures(s.trim());
}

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

/** Fetch a single report and render it as on-site HTML. Only docs that live in
 *  our shared folder are eligible (prevents rendering arbitrary doc IDs). */
async function loadReport(id: string): Promise<FullReport | null> {
  const files = await getReportFiles();
  const file = files.find((entry) => entry.id === id);
  if (!file) return null;

  const [raw, text] = await Promise.all([
    fetchText(`https://docs.google.com/document/d/${id}/export?format=html`),
    fetchText(`https://docs.google.com/document/d/${id}/export?format=txt`),
  ]);
  if (!raw) return null;

  const date = parseDate(file.title) ?? parseDate(text ?? "");
  const { summary, metrics } = metricsFromText(text ?? "");
  const { html, learnings } = extractLearnings(sanitizeDocHtml(raw));
  return {
    id,
    title: file.title,
    label: date?.label ?? file.title,
    html,
    summary,
    metrics,
    learnings,
  };
}

const getCachedReport = unstable_cache(
  loadReport,
  ["fund-full-report-v3", ROOT_FOLDER_ID],
  {
    revalidate: LIVE_DATA_REVALIDATE_SECONDS,
    tags: ["fund-reports"],
  },
);

export function getReport(id: string): Promise<FullReport | null> {
  return getCachedReport(id);
}

/** Parse a metric string like "+$338.00" / "($50)" / "-12.3%" into a number. */
function numFromMetric(s: string | undefined): number | null {
  if (!s) return null;
  const negative = /^\(.*\)$/.test(s.trim()) || /[−-]/.test(s);
  const n = parseFloat(s.replace(/[^0-9.]/g, ""));
  if (Number.isNaN(n)) return null;
  return negative ? -n : n;
}

/** Total of every session memo's Peak NAV — the combined all-time high across
 *  sessions. Reads the "Peak" metric extracted from each memo; sessions whose
 *  memo has no readable Peak NAV contribute nothing. */
export function sumSessionPeaks(reports: Report[]): number {
  return reports.reduce((total, report) => {
    const peak = numFromMetric(
      report.metrics.find((m) => m.label === "Peak")?.value,
    );
    return total + (peak ?? 0);
  }, 0);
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

/**
 * Session-only timeline, derived entirely from the P&L docs and ordered oldest
 * → newest. It is intentionally not aggregated into the lifetime balance-sheet
 * P&L. Dropping a report into any nested Drive folder extends this list.
 */
export async function getSessionTimeline(): Promise<TimelineSession[]> {
  const reports = await getReports();
  return reports
    .map((r): TimelineSession => {
      const value = (label: string) =>
        r.metrics.find((m) => m.label === label)?.value;
      const opening = numFromMetric(value("Opening"));
      const closing = numFromMetric(value("Closing NAV"));
      const peakNav = numFromMetric(value("Peak"));
      const pnlRaw = numFromMetric(value("Net P&L"));
      const pnl =
        pnlRaw ??
        (closing != null && opening != null ? closing - opening : 0);
      return {
        id: r.id,
        name: r.title,
        date: r.label,
        sortKey: r.sortKey,
        opening,
        closing,
        peakNav,
        pnl,
        reportUrl: r.url,
      };
    })
    .filter((s) => s.closing != null || s.pnl !== 0)
    .sort((a, b) => a.sortKey - b.sortKey); // oldest first for charting
}
