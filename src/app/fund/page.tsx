import type { Metadata } from "next";
import Link from "next/link";
import Masthead from "@/components/Masthead";
import HashScroll from "@/components/HashScroll";
import { videoForSession } from "@/lib/session-video";
import SiteFooter from "@/components/SiteFooter";
import ChartTabs from "@/components/ChartTabs";
import DataRefreshButton from "@/components/DataRefreshButton";
import {
  getFundData,
  formatUsd,
  type FundSummary,
} from "@/lib/fund";
import {
  getReports,
  type Report,
  type TimelineSession,
} from "@/lib/reports";
import { getSp500Benchmark } from "@/lib/benchmark";
import { formatSessionName, sessionOnly } from "@/lib/session-label";
import { LIVE_DATA_REFRESH_LABEL } from "@/lib/live-data";

// Must be a statically analyzable literal in Next 16.
export const revalidate = 900;

export const metadata: Metadata = {
  title: "The Fund — Money Down Capital",
  description:
    "Live fund size, capital, dividends, performance, and how the fund works.",
};

export default async function FundPage() {
  const [data, reports, benchmark] = await Promise.all([
    getFundData(),
    getReports(),
    getSp500Benchmark(),
  ]);
  const reportsByTitle = new Map(
    reports.map((report) => [report.title.trim().toLowerCase(), report]),
  );
  const timeline: TimelineSession[] = data.sessions.map((session) => {
    const report =
      reportsByTitle.get(session.memoLabel.trim().toLowerCase()) ??
      reportsByTitle.get(session.label.trim().toLowerCase());
    return {
      id: report?.id ?? session.id,
      // `date` is the time axis; the session's own name rides along in `name`.
      name: formatSessionName(session.label),
      date: session.date,
      sortKey: session.sortKey,
      opening: session.opening,
      closing: session.closing,
      peakNav: session.peakNav,
      pnl: session.pnl,
      reportUrl: report?.url ?? null,
      status: session.status,
    };
  });
  const latestSession = timeline.at(-1) ?? null;
  // Server-render time doubles as the freshness stamp: this page is served
  // from the shared 15-minute ISR cache, so it reflects the last time the
  // cache was populated, not the visitor's clock.
  const asOf = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short",
  }).format(new Date());

  // Overtime return comes from the aggregate fund register. Individual session
  // bankrolls remain separate records and are not substituted for current NAV.
  const fundReturnPct =
    data.approvedCapital > 0
      ? (data.realizedPnl / data.approvedCapital) * 100
      : 0;
  const fundSeries = [
    { t: 0, ret: 0 },
    { t: 1, ret: fundReturnPct },
  ];
  // All-time loss = how far current NAV sits below the capital put in.
  const allTimeLoss = data.approvedCapital - data.currentNav;
  // This is the sum of session-specific peaks recorded in the spreadsheet.
  // The sessions occurred at different times, so it is not a simultaneous
  // portfolio NAV or a lifetime high-water mark.
  const peakSum = data.combinedSessionPeakNav;

  return (
    <>
      <Masthead />
      <HashScroll />
      <main className="max-w-3xl mx-auto px-6">
        <h2 className="reveal text-2xl sm:text-3xl text-center mt-16 mb-6">
          The Fund
        </h2>
        {/* One meta strip: state of the data and the control that refreshes it,
            on a single line rather than three stacked centred blocks. */}
        <div className="reveal reveal-2 mb-12 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-xs text-neutral-400">
          <span
            className={`inline-flex items-center gap-1.5 ${
              data.ok ? "text-neutral-500" : "text-amber-700"
            }`}
          >
            <span
              aria-hidden
              className={`inline-block h-1.5 w-1.5 rounded-full ${
                data.ok ? "bg-emerald-600" : "bg-amber-500"
              }`}
            />
            {data.ok ? `Updated ${asOf}` : "Showing last-known data"}
          </span>
          <span aria-hidden className="text-neutral-300">
            ·
          </span>
          <span>{`Refreshes ${LIVE_DATA_REFRESH_LABEL}`}</span>
          <DataRefreshButton />
        </div>

        {!data.ok ? (
          <p className="text-center text-neutral-500 italic py-16">
            The fund ledger is momentarily unreachable. Please check back shortly.
          </p>
        ) : (
          <div className="space-y-14">
            {/* Hero number — realized overtime performance */}
            <section className="reveal reveal-2 text-center">
              <div className="flex items-center justify-center gap-2.5 text-xs uppercase tracking-[0.2em] text-neutral-400">
                <span>Realized Fund P&amp;L</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-wide ${
                    data.realizedPnl >= 0
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {data.realizedPnl >= 0 ? "Gain" : "Loss (Due for a big win)"}
                </span>
              </div>
              <div
                className={`mt-3 text-5xl sm:text-6xl tracking-tight tabular-nums ${
                  data.realizedPnl >= 0 ? "text-emerald-700" : "text-red-600"
                }`}
              >
                <span className="align-middle text-3xl sm:text-4xl mr-2">
                  {data.realizedPnl >= 0 ? "▲" : "▼"}
                </span>
                {formatUsd(Math.abs(data.realizedPnl))}
              </div>
              <div className="mt-3 text-sm text-neutral-500">
                {formatUsd(data.currentNav)} current NAV ·{" "}
                {formatUsd(data.approvedCapital)} approved capital
              </div>
            </section>

            {/* Executive performance summary */}
            <section className="reveal reveal-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-px bg-neutral-200 border border-neutral-200">
                {peakSum > 0 ? (
                  <Tile
                    label="Combined Session Peaks"
                    value={formatUsd(peakSum)}
                    note="Peaks from separate sessions — not simultaneous NAV"
                  />
                ) : (
                  <Tile
                    label={allTimeLoss > 0 ? "All-Time Loss" : "All-Time Gain"}
                    value={formatUsd(Math.abs(allTimeLoss))}
                    tone={allTimeLoss > 0 ? "loss" : "gain"}
                  />
                )}
                <Tile
                  label="Capital Available to Deploy"
                  value={formatUsd(data.availableToDeploy)}
                  tone="gain"
                />
                <Tile
                  label="Dividends Paid"
                  value={formatUsd(data.dividendsPaid)}
                />
              </div>
            </section>

            <FundOverview funds={data.funds} reportsByTitle={reportsByTitle} />

            {/* Session accounting stays separate from the lifetime ledger. */}
            {latestSession && (
              <div id="highlights" className="space-y-5 scroll-mt-24">
                <SessionSnapshot session={latestSession} />
                {videoForSession(latestSession.name) && (
                  <video
                    controls
                    preload="metadata"
                    playsInline
                    poster="/highlight-poster.jpg"
                    className="reveal reveal-3 w-full rounded-lg border border-neutral-200 bg-black"
                  >
                    <source
                      src={videoForSession(latestSession.name)!}
                      type="video/mp4"
                    />
                    Your browser does not support the video tag.
                  </video>
                )}
              </div>
            )}

            {/* Overtime fund reconciliation */}
            <section className="reveal reveal-3">
              <SectionHead
                title="Fund NAV Reconciliation"
                note="Approved capital + realized P&L − paid dividends = current NAV"
              />
              <NavReconciliation
                approvedCapital={data.approvedCapital}
                realizedPnl={data.realizedPnl}
                dividendsPaid={data.dividendsPaid}
                currentNav={data.currentNav}
                pendingCapital={data.pendingCapital}
              />
            </section>

            {/* Session performance and lifetime benchmark remain separate views. */}
            {timeline.length >= 1 ? (
              <ChartTabs
                timeline={timeline}
                fundSeries={fundSeries}
                benchmark={benchmark}
                fundReturnPct={fundReturnPct}
              />
            ) : (
              <section className="reveal reveal-3">
                <SectionHead
                  title="Investing Sessions"
                  note="Calculated independently from each session report"
                />
                <EmptyState />
              </section>
            )}

            {/* How the fund works */}
            <section className="reveal reveal-3">
              <SectionHead
                title="How the Fund Works"
                note="The premise, in four moves"
              />
              {/* The four moves read as a ledger: fixed number column, ruled
                  rows, one claim per line. */}
              <ol className="list-none rounded-lg border border-neutral-200 overflow-hidden">
                {[
                  [
                    "Partners pool capital",
                    "Every dollar committed joins a single, shared book.",
                  ],
                  [
                    "It's deployed in small stakes",
                    "Capital is allotted per partner and played across high-variance sessions.",
                  ],
                  [
                    "Partners run it up",
                    <>
                      Armed with our{" "}
                      <Link
                        href="/strategies"
                        className="underline underline-offset-2"
                      >
                        proprietary methods
                      </Link>
                      , each partner works their allocation.
                    </>,
                  ],
                  [
                    "Money flows back",
                    "Winnings are returned to investors as dividends, at the partners' discretion — and payouts are already underway.",
                  ],
                ].map(([title, body], i) => (
                  <li
                    key={i}
                    className="flex gap-4 sm:gap-6 bg-[#f8f7f4] px-4 py-4 sm:px-5 [&+li]:border-t [&+li]:border-neutral-200"
                  >
                    <span className="w-6 shrink-0 pt-0.5 text-xs tabular-nums tracking-[0.12em] text-neutral-500">
                      {`0${i + 1}`}
                    </span>
                    <span className="text-[15px] leading-relaxed text-neutral-700">
                      <strong className="font-semibold text-neutral-900">
                        {`${title}.`}
                      </strong>{" "}
                      {body}
                    </span>
                  </li>
                ))}
              </ol>

              <div className="mt-8 grid gap-px border border-neutral-200 bg-neutral-200 sm:grid-cols-3">
                {[
                  [
                    "The 5% rule",
                    "Position limit",
                    "No more than 5% of the fund is ever live in one round. The oversized reserve is what lets us survive a cold streak instead of busting on one.",
                  ],
                  [
                    "Distribution at discretion",
                    "Payout policy",
                    "No rigid formula. After each run the partners return whatever they judge reasonable — generous in good stretches, conservative after a cold one.",
                  ],
                  [
                    "Three strikes",
                    "Partner review",
                    "Lose your deployed bankroll three or more times (~$300) and your seat goes to a group vote of the remaining partners.",
                  ],
                ].map(([title, kicker, body]) => (
                  <div key={title} className="bg-[#f8f7f4] p-5">
                    <div className="text-[11px] uppercase tracking-[0.12em] text-neutral-500">
                      {kicker}
                    </div>
                    <h4 className="mt-1.5 text-base">{title}</h4>
                    <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                      {body}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* Reports library */}
            <section className="reveal reveal-3">
              <SectionHead
                title="Investor Reports"
                note={`Session documents discovered from Drive ${LIVE_DATA_REFRESH_LABEL}`}
              />
              {reports.length > 0 ? (
                <div className="space-y-4">
                  {reports.map((r) => (
                    <ReportCard key={r.id} report={r} />
                  ))}
                </div>
              ) : (
                <p className="text-sm text-neutral-500 italic">
                  Reports will appear here as they&rsquo;re published to the fund
                  ledger.
                </p>
              )}
            </section>
          </div>
        )}
      </main>
      <SiteFooter />
    </>
  );
}

/**
 * Label above, figure below, and — when a number needs qualifying — the caveat
 * inside the tile it belongs to rather than as a page-wide footnote. Left-set
 * so the three parts stack as one column and match the statement tables.
 */
function Tile({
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

function ReportCard({ report }: { report: Report }) {
  return (
    <Link
      href={report.url}
      className="group block border border-neutral-200 rounded-lg p-5 sm:p-6 no-underline hover:no-underline hover:border-neutral-400 transition-colors"
    >
      <div className="flex items-baseline justify-between gap-4">
        <div>
          <div className="text-lg">{formatSessionName(report.title)}</div>
          <div className="mt-0.5 text-sm text-neutral-500">
            {`${report.label} · Session memo`}
          </div>
        </div>
        <span className="shrink-0 text-sm text-neutral-500 group-hover:text-neutral-800 transition-colors">
          Read full report{" "}
          <span className="inline-block transition-transform group-hover:translate-x-0.5">
            →
          </span>
        </span>
      </div>
      {report.metrics.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm tabular-nums">
          {report.metrics.map((m) => (
            <span key={m.label}>
              <span className="text-neutral-400">{m.label}</span>{" "}
              <span className="text-neutral-800">{m.value}</span>
            </span>
          ))}
        </div>
      )}
      {report.summary && (
        <p className="mt-3 text-[15px] leading-relaxed text-neutral-600">
          {report.summary}
        </p>
      )}
    </Link>
  );
}

function SectionHead({ title, note }: { title: string; note: string }) {
  return (
    <div className="mb-6">
      <h3 className="text-xl">{title}</h3>
      <p className="text-sm text-neutral-500">{note}</p>
    </div>
  );
}

function EmptyState({
  message = "Add the session to the Fund Sessions tab and publish its matching memo in Drive. It will appear here after the next refresh window.",
}: {
  message?: string;
}) {
  return (
    <div className="border border-dashed border-neutral-300 rounded-lg p-8 text-center text-sm text-neutral-500 italic">
      {message}
    </div>
  );
}

function SessionSnapshot({ session }: { session: TimelineSession }) {
  const returnPct =
    session.opening && session.opening !== 0
      ? (session.pnl / session.opening) * 100
      : null;

  return (
    <section className="reveal reveal-3">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h3 className="text-xl">
              {session.name
                ? formatSessionName(session.name)
                : "Latest Investing Session"}
            </h3>
            <SessionStatusBadge status={session.status} />
          </div>
          <p className="text-sm text-neutral-500">
            {`${session.date} · Session result only — not the lifetime P&L`}
          </p>
        </div>
        {session.reportUrl && (
          <Link
            href={session.reportUrl}
            className="text-sm text-neutral-500 no-underline hover:text-neutral-900"
          >
            View memo →
          </Link>
        )}
      </div>
      {/* Five tiles over two mobile columns leaves an orphan cell, so the last
          one spans the width rather than exposing an empty gap block. */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-px overflow-hidden rounded-lg border border-neutral-200 bg-neutral-200 [&>*:last-child]:col-span-2 sm:[&>*:last-child]:col-span-1">
        <Tile
          dense
          label="Opening Bankroll"
          value={session.opening == null ? "—" : formatUsd(session.opening)}
        />
        <Tile
          dense
          label="Closing Bankroll"
          value={session.closing == null ? "—" : formatUsd(session.closing)}
        />
        <Tile
          dense
          label="Peak NAV"
          value={session.peakNav == null ? "—" : formatUsd(session.peakNav)}
        />
        <Tile
          dense
          label="Session P&L"
          value={`${session.pnl >= 0 ? "+" : "−"}${formatUsd(
            Math.abs(session.pnl),
          )}`}
          tone={session.pnl >= 0 ? "gain" : "loss"}
        />
        <Tile
          dense
          label="Session Return"
          value={
            returnPct == null
              ? "—"
              : `${returnPct >= 0 ? "+" : "−"}${Math.abs(returnPct).toFixed(2)}%`
          }
          tone={session.pnl >= 0 ? "gain" : "loss"}
        />
      </div>
    </section>
  );
}

function FundOverview({
  funds,
  reportsByTitle,
}: {
  funds: FundSummary[];
  reportsByTitle: Map<string, Report>;
}) {
  // "Available to Deploy" only diverges from NAV while capital is actually out
  // in a session. When every row repeats its NAV, the column is noise — drop it
  // and let the Capital Available tile above carry the total.
  const showAvailable = funds.some(
    (fund) => Math.abs(fund.availableToDeploy - fund.currentNav) > 0.005,
  );
  return (
    <section className="reveal reveal-3">
      <SectionHead
        title="Fund Overview"
        note="Aggregate balances only — no individual investor data"
      />
      {funds.length === 0 ? (
        <EmptyState message="Funds will appear here once the Fund Register tab lists at least one fund." />
      ) : (
        <div className="overflow-x-auto rounded-lg border border-neutral-200">
          <table className="w-full min-w-[680px] text-sm">
            <thead className="bg-[#efece4] text-left text-neutral-600">
              <tr>
                <th className="whitespace-nowrap px-3 py-3 font-normal">Fund</th>
                <th className="whitespace-nowrap px-3 py-3 font-normal">
                  Deployment
                </th>
                <th className="whitespace-nowrap px-3 py-3 text-right font-normal">
                  Approved
                </th>
                <th className="whitespace-nowrap px-3 py-3 text-right font-normal">
                  Current NAV
                </th>
                {showAvailable && (
                  <th className="whitespace-nowrap px-3 py-3 text-right font-normal">
                    Available
                  </th>
                )}
                <th className="whitespace-nowrap px-3 py-3 text-right font-normal">
                  P&amp;L
                </th>
                <th className="whitespace-nowrap px-3 py-3 font-normal">
                  Latest Session
                </th>
              </tr>
            </thead>
            <tbody>
              {funds.map((fund) => {
                const memo = reportsByTitle.get(
                  fund.latestMemo.trim().toLowerCase(),
                );
                return (
                  <tr key={fund.id} className="border-t border-neutral-200">
                    <td className="px-3 py-3">
                      <div className="whitespace-nowrap">
                        {fund.name || fund.id}
                      </div>
                      {fund.pendingCapital > 0 && (
                        <div className="mt-0.5 whitespace-nowrap text-xs text-neutral-500">
                          {`${formatUsd(fund.pendingCapital)} pending, excluded`}
                        </div>
                      )}
                    </td>
                    <td className="px-3 py-3">
                      <StatusPill status={fund.deploymentStatus} />
                    </td>
                    <MoneyCell value={fund.approvedCapital} />
                    <MoneyCell value={fund.currentNav} />
                    {showAvailable && (
                      <MoneyCell value={fund.availableToDeploy} />
                    )}
                    <MoneyCell value={fund.realizedPnl} signed tone />
                    <td className="whitespace-nowrap px-3 py-3">
                      {fund.latestSession ? (
                        memo ? (
                          <Link
                            href={memo.url}
                            className="text-neutral-700 hover:text-neutral-900"
                          >
                            {`${sessionOnly(memo.title, fund.id)} →`}
                            <span className="block text-xs text-neutral-400">
                              {fund.latestSession}
                            </span>
                          </Link>
                        ) : (
                          <span className="text-neutral-500">
                            {fund.latestSession}
                          </span>
                        )
                      ) : (
                        <span className="text-neutral-400">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

const PILL_TONES = {
  good: "border-emerald-200 bg-emerald-50 text-emerald-800",
  info: "border-blue-200 bg-blue-50 text-blue-800",
  warn: "border-amber-200 bg-amber-50 text-amber-800",
  bad: "border-red-200 bg-red-50 text-red-800",
  neutral: "border-neutral-200 bg-neutral-50 text-neutral-700",
} as const;

function Pill({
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
function StatusPill({ status }: { status: string }) {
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

/** Session status from the Fund Sessions tab — a separate vocabulary, where
 *  "Closed" means finished rather than out of capital. */
function SessionStatusBadge({ status }: { status?: string }) {
  if (!status) return null;
  const s = status.toLowerCase();
  const tone = /(complete|closed|settled|final)/.test(s)
    ? "good"
    : /(progress|open|active|live)/.test(s)
      ? "info"
      : /(pending|review|draft)/.test(s)
        ? "warn"
        : /(cancel|void|bust)/.test(s)
          ? "bad"
          : "neutral";
  return <Pill tone={tone}>{status}</Pill>;
}

function MoneyCell({
  value,
  signed = false,
  tone = false,
}: {
  value: number;
  signed?: boolean;
  tone?: boolean;
}) {
  const color = tone
    ? value > 0
      ? "text-emerald-700"
      : value < 0
        ? "text-red-600"
        : "text-neutral-500"
    : "";
  return (
    <td className={`px-3 py-2.5 text-right tabular-nums whitespace-nowrap ${color}`}>
      {signed && value !== 0 ? (value > 0 ? "+" : "−") : ""}
      {formatUsd(Math.abs(value))}
    </td>
  );
}

function NavReconciliation({
  approvedCapital,
  realizedPnl,
  dividendsPaid,
  currentNav,
  pendingCapital,
}: {
  approvedCapital: number;
  realizedPnl: number;
  dividendsPaid: number;
  currentNav: number;
  pendingCapital: number;
}) {
  const rows = [
    { label: "Approved capital", value: approvedCapital, operator: "" },
    { label: "Realized session P&L", value: realizedPnl, operator: "+" },
    { label: "Dividends already paid", value: -dividendsPaid, operator: "−" },
  ];
  return (
    <div className="overflow-hidden rounded-lg border border-neutral-200">
      <div className="divide-y divide-neutral-200">
        {rows.map((row) => (
          <div
            key={row.label}
            className="flex items-center justify-between gap-6 px-5 py-3 text-sm"
          >
            <span className="text-neutral-600">
              {row.operator && (
                <span className="mr-2 inline-block w-3 text-neutral-400">
                  {row.operator}
                </span>
              )}
              {row.label}
            </span>
            <span
              className={`tabular-nums ${
                row.value < 0 ? "text-red-600" : ""
              }`}
            >
              {row.value < 0 ? "−" : ""}
              {formatUsd(Math.abs(row.value))}
            </span>
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between gap-6 border-t border-neutral-300 bg-[#efece4] px-5 py-4">
        <strong>Current NAV</strong>
        <strong className="tabular-nums">{formatUsd(currentNav)}</strong>
      </div>
      <div className="border-t border-neutral-200 px-5 py-3 text-xs text-neutral-500">
        Pending contributions of {formatUsd(pendingCapital)} are shown
        separately and do not enter this calculation.
      </div>
    </div>
  );
}
