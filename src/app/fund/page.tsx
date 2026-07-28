import type { Metadata } from "next";
import Link from "next/link";
import Masthead from "@/components/Masthead";
import SiteFooter from "@/components/SiteFooter";
import PerformanceChart from "@/components/PerformanceChart";
import ComparisonChart from "@/components/ComparisonChart";
import { getFundData, formatUsd } from "@/lib/fund";
import {
  getReports,
  getSessionTimeline,
  type Report,
  type TimelineSession,
} from "@/lib/reports";
import { getSp500Benchmark } from "@/lib/benchmark";

// Route-level ISR: the page is regenerated at most every 8 hours (~3x/day).
export const revalidate = 28800;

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
  const dividendsOutstanding = Math.max(
    0,
    data.capitalRaised - data.dividendsPaid,
  );

  // Money Down's return path, indexed to capital and normalized to [0,1] time.
  const fundReturnPct =
    data.capitalRaised > 0
      ? (data.fundSize / data.capitalRaised - 1) * 100
      : 0;
  const navPath = [data.capitalRaised];
  for (const s of timeline) {
    navPath.push(s.closing ?? navPath[navPath.length - 1] + s.pnl);
  }
  if (Math.abs(navPath[navPath.length - 1] - data.fundSize) > 0.005) {
    navPath.push(data.fundSize);
  }
  const fundSeries = navPath.map((v, i) => ({
    t: navPath.length > 1 ? i / (navPath.length - 1) : 0,
    ret: data.capitalRaised > 0 ? (v / data.capitalRaised - 1) * 100 : 0,
  }));
  const outperformance = fundReturnPct - benchmark.returnPct;

  return (
    <>
      <Masthead />
      <main className="max-w-3xl mx-auto px-6">
        <h2 className="reveal text-2xl text-center mt-16 mb-3">The Fund</h2>
        <p className="reveal reveal-2 text-center text-neutral-500 italic mb-14 max-w-xl mx-auto">
          Synced from our ledger a few times a day — nothing here is stored.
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
                all-time {data.totalPnl >= 0 ? "profit" : "loss"} on{" "}
                {formatUsd(data.capitalRaised)} raised
              </div>
            </section>

            {/* Metric tiles */}
            <section className="reveal reveal-3 grid grid-cols-2 sm:grid-cols-4 gap-px bg-neutral-200 border border-neutral-200">
              <Tile label="Capital Raised" value={formatUsd(data.capitalRaised)} />
              <Tile
                label="Total P&L"
                value={`${data.totalPnl >= 0 ? "+" : "−"}${formatUsd(
                  Math.abs(data.totalPnl),
                )}`}
              />
              <Tile label="Dividends Paid" value={formatUsd(data.dividendsPaid)} />
              <Tile label="Investors" value={String(data.investors.length)} />
            </section>

            {/* Fund composition */}
            <section className="reveal reveal-3">
              <SectionHead
                title="Fund Composition"
                note="How the current balance breaks down"
              />
              <CompositionBar
                capital={data.capitalRaised}
                pnl={data.totalPnl}
                fundSize={data.fundSize}
              />
            </section>

            {/* Fund size over time — built from the session P&L reports */}
            <section className="reveal reveal-3">
              <SectionHead
                title="Fund Size Over Time"
                note="Built from each session report — profit above your capital, red zone below"
              />
              {timeline.length >= 1 ? (
                <>
                  <PerformanceChart
                    timeline={timeline}
                    capital={data.capitalRaised}
                    current={data.fundSize}
                  />
                  <TimelineTable timeline={timeline} />
                  <p className="mt-4 text-sm text-neutral-500">
                    Started with {formatUsd(data.capitalRaised)} ·{" "}
                    {formatUsd(data.fundSize)} now ·{" "}
                    {formatUsd(data.dividendsPaid)} paid back to investors.
                  </p>
                </>
              ) : (
                <EmptyState />
              )}
            </section>

            {/* Money Down vs S&P 500 */}
            {data.capitalRaised > 0 && (
              <section className="reveal reveal-3">
                <SectionHead
                  title="Money Down vs the S&P 500"
                  note="Return since inception, against the market over the same stretch"
                />
                <p className="mb-8 text-[15px] leading-relaxed text-neutral-700 max-w-2xl">
                  Over the same window, Money Down Capital returned{" "}
                  <strong className="text-emerald-700">
                    {fundReturnPct >= 0 ? "+" : "−"}
                    {Math.abs(fundReturnPct).toFixed(1)}%
                  </strong>{" "}
                  while the S&amp;P 500 returned{" "}
                  <strong>
                    {benchmark.returnPct >= 0 ? "+" : "−"}
                    {Math.abs(benchmark.returnPct).toFixed(1)}%
                  </strong>
                  {outperformance > 0 ? (
                    <>
                      {" "}
                      — outperforming the index by{" "}
                      <strong className="text-emerald-700">
                        {outperformance.toFixed(1)} points
                      </strong>
                      .
                    </>
                  ) : (
                    "."
                  )}
                </p>
                <ComparisonChart fund={fundSeries} sp={benchmark.series} />
                <p className="mt-4 text-xs text-neutral-400">
                  S&amp;P 500 data: real daily closes from FRED
                  {benchmark.from && benchmark.to
                    ? ` (${benchmark.from} → ${benchmark.to})`
                    : ""}
                  , indexed to the start of the fund. Returns shown are cumulative,
                  not annualized.
                </p>
              </section>
            )}

            {/* Investors */}
            <section className="reveal reveal-3">
              <SectionHead
                title="Investors"
                note="Contributions and dividends paid to date"
              />
              <div className="space-y-3">
                {data.investors.map((inv) => {
                  const max = Math.max(...data.investors.map((i) => i.amount), 1);
                  return (
                    <div key={inv.name} className="flex items-center gap-3">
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
                {formatUsd(dividendsOutstanding)} of capital still on the table.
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
                note="Session P&L write-ups, straight from the ledger"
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
      the fund&rsquo;s Drive folder. Publish a session report and it appears here
      automatically.
    </div>
  );
}

function CompositionBar({
  capital,
  pnl,
  fundSize,
}: {
  capital: number;
  pnl: number;
  fundSize: number;
}) {
  if (pnl >= 0) {
    const total = capital + pnl || 1;
    const capPct = (capital / total) * 100;
    const profitPct = (pnl / total) * 100;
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
          <LegendItem swatch="bg-neutral-400" label="Profit" value={formatUsd(pnl)} />
          <span className="text-neutral-400">= {formatUsd(fundSize)} fund size</span>
        </div>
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
        <LegendItem swatch="bg-neutral-800" label="Remaining" value={formatUsd(fundSize)} />
        <LegendItem swatch="bg-neutral-300" label="Loss" value={formatUsd(Math.abs(pnl))} />
        <span className="text-neutral-400">of {formatUsd(capital)} raised</span>
      </div>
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

function TimelineTable({ timeline }: { timeline: TimelineSession[] }) {
  return (
    <div className="mt-6 overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-neutral-400 border-b border-neutral-200">
            <th className="py-2 font-normal">Session</th>
            <th className="py-2 font-normal text-right">P&amp;L</th>
            <th className="py-2 font-normal text-right">Closing NAV</th>
          </tr>
        </thead>
        <tbody>
          {timeline.map((s) => (
            <tr key={s.id} className="border-b border-neutral-100">
              <td className="py-2">{s.date}</td>
              <td
                className={`py-2 text-right tabular-nums ${
                  s.pnl >= 0 ? "text-emerald-700" : "text-red-600"
                }`}
              >
                {s.pnl >= 0 ? "+" : "−"}
                {formatUsd(Math.abs(s.pnl))}
              </td>
              <td className="py-2 text-right tabular-nums text-neutral-600">
                {s.closing != null ? formatUsd(s.closing) : "—"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
