import type { Metadata } from "next";
import Link from "next/link";
import Masthead from "@/components/Masthead";
import SiteFooter from "@/components/SiteFooter";
import ChartTabs from "@/components/ChartTabs";
import { getFundData, formatUsd } from "@/lib/fund";
import {
  getReports,
  getSessionTimeline,
  type Report,
  type TimelineSession,
} from "@/lib/reports";
import { getSp500Benchmark } from "@/lib/benchmark";
import { LIVE_DATA_REFRESH_LABEL } from "@/lib/live-data";

// Must be a statically analyzable literal in Next 16.
export const revalidate = 900;

export const metadata: Metadata = {
  title: "The Fund — Money Down Capital",
  description:
    "Live fund size, capital, dividends, performance, and how the fund works.",
};

export default async function FundPage() {
  const [data, reports, timeline, benchmark] = await Promise.all([
    getFundData(),
    getReports(),
    getSessionTimeline(),
    getSp500Benchmark(),
  ]);
  const capitalNotDistributed = Math.max(
    0,
    data.capitalRaised - data.dividendsPaid,
  );
  const latestSession = timeline.at(-1) ?? null;

  // Lifetime return comes only from the balance-sheet P&L. Session bankrolls
  // are separate and must not be substituted for current fund size.
  const fundReturnPct =
    data.capitalRaised > 0
      ? (data.totalPnl / data.capitalRaised) * 100
      : 0;
  const fundSeries = [
    { t: 0, ret: 0 },
    { t: 1, ret: fundReturnPct },
  ];

  return (
    <>
      <Masthead />
      <main className="max-w-3xl mx-auto px-6">
        <h2 className="reveal text-2xl text-center mt-16 mb-3">The Fund</h2>
        <p className="reveal reveal-2 text-center text-neutral-500 italic mb-14 max-w-xl mx-auto">
          Synced from the live ledger {LIVE_DATA_REFRESH_LABEL}. Reloading the
          page does not create a duplicate pull.
        </p>

        {!data.ok ? (
          <p className="text-center text-neutral-500 italic py-16">
            The fund ledger is momentarily unreachable. Please check back shortly.
          </p>
        ) : (
          <div className="space-y-20">
            {/* Hero number */}
            <section className="reveal reveal-2 text-center">
              <div className="text-xs uppercase tracking-[0.2em] text-neutral-400">
                Current Fund Size
              </div>
              <div className="mt-3 text-5xl sm:text-6xl tracking-tight tabular-nums">
                {formatUsd(data.fundSize)}
              </div>
              <div className="mt-3 text-sm text-neutral-500">
                {data.totalPnl >= 0 ? "▲" : "▼"} {formatUsd(Math.abs(data.totalPnl))}{" "}
                lifetime ledger {data.totalPnl >= 0 ? "profit" : "loss"} on{" "}
                {formatUsd(data.capitalRaised)} raised
              </div>
            </section>

            {/* Metric tiles */}
            <section className="reveal reveal-3 grid grid-cols-2 sm:grid-cols-4 gap-px bg-neutral-200 border border-neutral-200">
              <Tile label="Capital Raised" value={formatUsd(data.capitalRaised)} />
              <Tile
                label="Lifetime P&L"
                value={`${data.totalPnl >= 0 ? "+" : "−"}${formatUsd(
                  Math.abs(data.totalPnl),
                )}`}
              />
              <Tile label="Dividends Paid" value={formatUsd(data.dividendsPaid)} />
              <Tile label="Investors" value={String(data.investors.length)} />
            </section>

            {/* Session accounting stays separate from the lifetime ledger. */}
            {latestSession && <SessionSnapshot session={latestSession} />}

            {/* Lifetime ledger bridge */}
            <section className="reveal reveal-3">
              <SectionHead
                title="Lifetime P&L Reconciliation"
                note="Balance-sheet aggregation, independent of any one session"
              />
              <LedgerBridge
                capital={data.capitalRaised}
                pnl={data.totalPnl}
                totalLedger={data.totalLedger}
                currentFundSize={data.fundSize}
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

            {/* Investors */}
            <section className="reveal reveal-3">
              <SectionHead
                title="Investors"
                note="Contributions and dividends paid to date"
              />
              <div className="space-y-3">
                {data.investors.map((inv, index) => {
                  const max = Math.max(...data.investors.map((i) => i.amount), 1);
                  return (
                    <div key={`${inv.name}-${index}`} className="flex items-center gap-3">
                      <div className="w-16 sm:w-28 shrink-0 text-sm truncate">
                        {inv.name}
                      </div>
                      <div className="flex-1 min-w-0 h-2.5 bg-neutral-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-neutral-800 rounded-full"
                          style={{ width: `${(inv.amount / max) * 100}%` }}
                        />
                      </div>
                      <div className="w-24 sm:w-40 shrink-0 text-right text-sm tabular-nums text-neutral-600">
                        {formatUsd(inv.amount)}
                        <span className="block sm:inline text-neutral-400">
                          <span className="hidden sm:inline"> · </span>
                          {formatUsd(inv.dividends)}
                          <span className="hidden sm:inline"> div</span>
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
              <p className="mt-5 text-sm text-neutral-500">
                {formatUsd(data.dividendsPaid)} paid out ·{" "}
                {formatUsd(capitalNotDistributed)} of contributed capital has not
                been distributed as dividends.
              </p>
            </section>

            {/* How the fund works */}
            <section className="reveal reveal-3">
              <SectionHead
                title="How the Fund Works"
                note="The premise, in four moves"
              />
              <ol className="space-y-4 text-[15px] leading-relaxed text-neutral-700 max-w-2xl list-none">
                {[
                  ["Partners pool capital", "Every dollar committed joins a single, shared book."],
                  ["It's deployed in small stakes", "Capital is allotted per partner and played across high-variance sessions."],
                  ["Partners run it up", <>Armed with our <Link href="/strategies" className="underline underline-offset-2">proprietary methods</Link>, each partner works their allocation.</>],
                  ["Money flows back", "Winnings are returned to investors as dividends, at the partners' discretion — and payouts are already underway."],
                ].map(([t, d], i) => (
                  <li key={i} className="flex gap-4">
                    <span className="text-neutral-400 tabular-nums shrink-0">0{i + 1}</span>
                    <span>
                      <strong className="font-semibold">{t}.</strong> {d}
                    </span>
                  </li>
                ))}
              </ol>

              <div className="mt-10 grid gap-8 sm:grid-cols-3 max-w-2xl">
                <div>
                  <h4 className="text-base">The 5% rule</h4>
                  <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                    No more than 5% of the fund is ever live in one round. The oversized
                    reserve is what lets us survive a cold streak instead of busting on one.
                  </p>
                </div>
                <div>
                  <h4 className="text-base">Distribution at discretion</h4>
                  <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                    No rigid formula. After each run the partners return whatever they judge
                    reasonable — generous in good stretches, conservative after a cold one.
                  </p>
                </div>
                <div>
                  <h4 className="text-base">Three strikes</h4>
                  <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                    Lose your deployed bankroll three or more times (~$300) and your seat goes
                    to a group vote of the remaining partners.
                  </p>
                </div>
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

function Tile({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-[#f8f7f4] p-4 sm:p-5 text-center">
      <div className="text-[11px] uppercase tracking-[0.12em] text-neutral-400">
        {label}
      </div>
      <div className="mt-1.5 text-xl sm:text-2xl tabular-nums">{value}</div>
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
        <div className="text-lg">{report.label} — Investor Report</div>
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

function EmptyState() {
  return (
    <div className="border border-dashed border-neutral-300 rounded-lg p-8 text-center text-sm text-neutral-500 italic">
      The performance timeline builds itself from the session P&amp;L reports in
      the fund&rsquo;s Drive folders. Publish a session document and it appears
      here after the next refresh window.
    </div>
  );
}

function SessionSnapshot({ session }: { session: TimelineSession }) {
  const returnPct =
    session.opening && session.opening !== 0
      ? (session.pnl / session.opening) * 100
      : null;
  const pnlTone =
    session.pnl >= 0 ? "text-emerald-700" : "text-red-600";

  return (
    <section className="reveal reveal-3">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 className="text-xl">Latest Investing Session</h3>
          <p className="text-sm text-neutral-500">
            Session result only — not the lifetime P&amp;L
          </p>
        </div>
        <Link
          href={`/fund/reports/${session.id}`}
          className="text-sm text-neutral-500 no-underline hover:text-neutral-900"
        >
          View {session.date} report →
        </Link>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-px overflow-hidden rounded-lg border border-neutral-200 bg-neutral-200">
        <Tile
          label="Opening Bankroll"
          value={session.opening == null ? "—" : formatUsd(session.opening)}
        />
        <Tile
          label="Closing Bankroll"
          value={session.closing == null ? "—" : formatUsd(session.closing)}
        />
        <div className="bg-[#f8f7f4] p-4 text-center sm:p-5">
          <div className="text-[11px] uppercase tracking-[0.12em] text-neutral-400">
            Session P&amp;L
          </div>
          <div className={`mt-1.5 text-xl tabular-nums sm:text-2xl ${pnlTone}`}>
            {session.pnl >= 0 ? "+" : "−"}
            {formatUsd(Math.abs(session.pnl))}
          </div>
        </div>
        <div className="bg-[#f8f7f4] p-4 text-center sm:p-5">
          <div className="text-[11px] uppercase tracking-[0.12em] text-neutral-400">
            Session Return
          </div>
          <div className={`mt-1.5 text-xl tabular-nums sm:text-2xl ${pnlTone}`}>
            {returnPct == null
              ? "—"
              : `${returnPct >= 0 ? "+" : "−"}${Math.abs(returnPct).toFixed(
                  2,
                )}%`}
          </div>
        </div>
      </div>
      <p className="mt-3 text-xs leading-relaxed text-neutral-500">
        Formula: closing session bankroll − opening session bankroll. Lifetime
        P&amp;L above is pulled separately from the balance sheet.
      </p>
    </section>
  );
}

function LedgerBridge({
  capital,
  pnl,
  totalLedger,
  currentFundSize,
}: {
  capital: number;
  pnl: number;
  totalLedger: number;
  currentFundSize: number;
}) {
  if (pnl >= 0) {
    const bridgeTotal = capital + pnl || 1;
    const capPct = (capital / bridgeTotal) * 100;
    const profitPct = (pnl / bridgeTotal) * 100;
    return (
      <div>
        <div className="flex w-full h-10 gap-0.5">
          <div
            className="h-full bg-neutral-800 rounded-l-md flex items-center justify-center"
            style={{ width: `${capPct}%` }}
          />
          <div
            className="h-full bg-neutral-400 rounded-r-md flex items-center justify-center"
            style={{ width: `${profitPct}%` }}
          />
        </div>
        <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm">
          <LegendItem swatch="bg-neutral-800" label="Capital raised" value={formatUsd(capital)} />
          <LegendItem swatch="bg-neutral-400" label="Lifetime P&L" value={formatUsd(pnl)} />
          <span className="text-neutral-400">
            = {formatUsd(totalLedger)} gross ledger
          </span>
        </div>
        <p className="mt-2 text-xs text-neutral-500">
          Current recorded fund size: {formatUsd(currentFundSize)}.
        </p>
      </div>
    );
  }
  // Loss: fund is below capital raised.
  const lossPct = capital ? (Math.min(Math.abs(pnl), capital) / capital) * 100 : 0;
  return (
    <div>
      <div className="flex w-full h-10 gap-0.5">
        <div
          className="h-full bg-neutral-800 rounded-l-md"
          style={{ width: `${100 - lossPct}%` }}
        />
        <div
          className="h-full bg-neutral-300 rounded-r-md"
          style={{ width: `${lossPct}%` }}
        />
      </div>
      <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm">
        <LegendItem swatch="bg-neutral-800" label="Capital raised" value={formatUsd(capital)} />
        <LegendItem swatch="bg-neutral-300" label="Lifetime loss" value={formatUsd(Math.abs(pnl))} />
        <span className="text-neutral-400">
          = {formatUsd(totalLedger)} gross ledger
        </span>
      </div>
      <p className="mt-2 text-xs text-neutral-500">
        Current recorded fund size: {formatUsd(currentFundSize)}.
      </p>
    </div>
  );
}

function LegendItem({
  swatch,
  label,
  value,
}: {
  swatch: string;
  label: string;
  value: string;
}) {
  return (
    <span className="inline-flex items-center gap-2">
      <span className={`inline-block w-3 h-3 rounded-sm ${swatch}`} aria-hidden />
      <span className="text-neutral-600">{label}</span>
      <span className="tabular-nums">{value}</span>
    </span>
  );
}
