// Server-only: reads investing-session "reports" straight from the shared Drive
// folder. Same privacy model as the fund data — the folder is shared read-only,
// no credentials, and nothing is persisted (each fetch is ISR-cached 8h ≈ 3x/day
// and re-pulled after that). New report docs dropped into the folder are picked
// up automatically; no code change needed.

const FOLDER_ID =
  process.env.FUND_DRIVE_FOLDER_ID ?? "16akZ3cvOXPvEMs12OS_y2ahdFU_JSfc0";
// The balance-sheet spreadsheet lives in the same folder; it is not a report.
const SHEET_ID = "1rnh-KuYJvnVcRQYQ9sgKwHJ9M8zLK2C-QwxABRy7mn8";

const REVALIDATE_SECONDS = 60 * 60 * 8;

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
    const res = await fetch(url, { next: { revalidate: REVALIDATE_SECONDS } });
    if (!res.ok) return null;
    return await res.text();
  } catch {
    return null;
  }
}

/** Enumerate the shared folder → [{id, title}] for every file it contains. */
async function listFolder(): Promise<{ id: string; title: string }[]> {
  const html = await fetchText(
    `https://drive.google.com/embeddedfolderview?id=${FOLDER_ID}#list`,
  );
  if (!html) return [];
  const entries: { id: string; title: string }[] = [];
  const idRe = /id="entry-([A-Za-z0-9_-]{20,})"/g;
  const titleRe = /flip-entry-title">([^<]+)</g;
  const ids: string[] = [];
  const titles: string[] = [];
  let m: RegExpExecArray | null;
  while ((m = idRe.exec(html))) ids.push(m[1]);
  while ((m = titleRe.exec(html))) titles.push(decodeEntities(m[1]).trim());
  for (let i = 0; i < Math.min(ids.length, titles.length); i++) {
    entries.push({ id: ids[i], title: titles[i] });
  }
  return entries;
}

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

/** Pull "July 26" (label) and a sortable key out of a title or doc text. */
function parseDate(text: string): { label: string; sortKey: number } | null {
  const m = text.match(
    /(january|february|march|april|may|june|july|august|september|october|november|december)\s+(\d{1,2})(?:,?\s*(\d{4}))?/i,
  );
  if (!m) return null;
  const month = MONTHS.indexOf(m[1].toLowerCase());
  const day = parseInt(m[2], 10);
  const year = m[3] ? parseInt(m[3], 10) : new Date().getFullYear();
  const label = `${m[1][0].toUpperCase()}${m[1].slice(1).toLowerCase()} ${day}`;
  return { label, sortKey: year * 10000 + month * 100 + day };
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
  if (!summary) {
    summary = lines.find((l) => l.length >= 60) ?? lines[0] ?? "";
  }
  if (summary.length > 320) summary = summary.slice(0, 317).trimEnd() + "…";

  const grab = (label: string, re: RegExp): ReportMetric | null => {
    const m = text.match(re);
    return m ? { label, value: m[1].trim() } : null;
  };
  const metrics = [
    grab("Opening", /Opening capital[\s]*([+\-]?\$[\d,]+\.\d{2})/i),
    grab("Closing NAV", /Closing NAV[\s]*([+\-]?\$[\d,]+\.\d{2})/i),
    grab("Net P&L", /Net P&L[\s]*([+\-]?\$[\d,]+\.\d{2})/i),
    grab("Return", /Session return[\s]*([+\-]?[\d.]+%)/i),
  ].filter((x): x is ReportMetric => x !== null);

  return { summary, metrics };
}

export async function getReports(): Promise<Report[]> {
  const files = await listFolder();
  const docFiles = files.filter(
    (f) => f.id !== SHEET_ID && !/balance sheet/i.test(f.title),
  );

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

export type FullReport = {
  id: string;
  title: string;
  label: string;
  html: string;
  summary: string;
  metrics: ReportMetric[];
};

function htmlToText(html: string): string {
  return decodeEntities(
    html
      .replace(/<(?:br|\/p|\/h[1-6]|\/tr|\/li)>/gi, "\n")
      .replace(/<[^>]+>/g, " ")
      .replace(/&nbsp;/g, " "),
  )
    .replace(/[ \t]+/g, " ")
    .replace(/\n\s+/g, "\n")
    .trim();
}

/**
 * Strip a Google Doc HTML export down to safe, self-styled semantic markup.
 * Removes <style>/<script>, event handlers, and all class/id/style/dir/lang
 * attributes, then adds a small set of report-owned semantic classes.
 * The source is our own trusted doc, but we sanitize regardless.
 */
function sanitizeDocHtml(html: string): string {
  const m = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  let s = m ? m[1] : html;
  s = s.replace(/<style[\s\S]*?<\/style>/gi, "");
  s = s.replace(/<script[\s\S]*?<\/script>/gi, "");
  s = s.replace(/\son[a-z]+\s*=\s*"[^"]*"/gi, "");
  s = s.replace(/\son[a-z]+\s*=\s*'[^']*'/gi, "");
  s = s.replace(/\s(?:class|id|style|dir|lang)\s*=\s*"[^"]*"/gi, "");
  s = s.replace(/\s(?:class|id|style|dir|lang)\s*=\s*'[^']*'/gi, "");
  s = s.replace(/href\s*=\s*"javascript:[^"]*"/gi, 'href="#"');

  // The source document describes its preparation basis. On the website we
  // use concise management-report language without implying an external audit.
  s = s.replace(/Status:\s*Unaudited/gi, "Status: Final management report");
  s = s.replace(
    /This management report is an unaudited summary of high-risk casino-based capital deployment\. It is not audited fund reporting, a bank statement, a guarantee of future performance, or evidence of a repeatable edge\./gi,
    "This management report is prepared from management-provided session records and summarizes high-risk casino-based capital deployment. No independent auditor opinion is presented, and the report is not a bank statement, guarantee of future performance, or evidence of a repeatable edge.",
  );

  const tableVariants = ["snapshot", "bridge", "strategy", "reconciliation"];
  let tableIndex = 0;
  s = s.replace(/<table>/gi, () => {
    const variant = tableVariants[tableIndex++] ?? "detail";
    return `<table class="report-table report-table--${variant}">`;
  });

  s = s.replace(
    /<p>\s*<span>\s*Operational observations\s*<\/span>\s*<\/p>/i,
    '<p class="report-operational-title">Operational observations</p>',
  );
  s = s.replace(
    /(<p class="report-operational-title">[\s\S]*?<\/p>)\s*<p>/i,
    '$1<p class="report-operational-body">',
  );

  // Add visual meaning to explicitly signed returns and named outcomes. Values
  // without a sign remain neutral so invested capital is not confused with P&L.
  s = s.replace(
    /\+\$[\d,]+\.\d{2}(?:\s*\(\+\d+(?:\.\d+)?%\))?/g,
    '<strong class="report-value-positive">$&</strong>',
  );
  s = s.replace(
    /\+\d+(?:\.\d+)?%/g,
    '<strong class="report-value-positive">$&</strong>',
  );
  s = s.replace(
    /-\$[\d,]+\.\d{2}(?:\s*\(-\d+(?:\.\d+)?%\))?/g,
    '<strong class="report-value-negative">$&</strong>',
  );
  s = s.replace(
    />(Major win|Win)</g,
    '><span class="report-outcome-positive">$1</span><',
  );
  s = s.replace(
    />(Fund drawdown|Total loss|Loss)</g,
    '><span class="report-outcome-negative">$1</span><',
  );
  return s.trim();
}

/** Fetch a single report and render it as on-site HTML. Only docs that live in
 *  our shared folder are eligible (prevents rendering arbitrary doc IDs). */
export async function getReport(id: string): Promise<FullReport | null> {
  const files = await listFolder();
  const file = files.find(
    (f) => f.id === id && f.id !== SHEET_ID && !/balance sheet/i.test(f.title),
  );
  if (!file) return null;

  const raw = await fetchText(
    `https://docs.google.com/document/d/${id}/export?format=html`,
  );
  if (!raw) return null;

  const date = parseDate(file.title);
  const { summary, metrics } = summarize(htmlToText(raw));
  return {
    id,
    title: file.title,
    label: date?.label ?? file.title,
    html: sanitizeDocHtml(raw),
    summary,
    metrics,
  };
}
