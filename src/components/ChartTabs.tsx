"use client";

import { useState } from "react";
import Link from "next/link";
import ComparisonChart from "@/components/ComparisonChart";
import SessionChart from "@/components/SessionChart";
import type { TimelineSession } from "@/lib/reports";
import type { Benchmark } from "@/lib/benchmark";
import { formatUsd, signedPct } from "@/lib/format";

type Pt = { t: number; ret: number };

export default function ChartTabs({
  timeline,
  fundSeries,
  benchmark,
  fundReturnPct,
}: {
  timeline: TimelineSession[];
  fundSeries: Pt[];
  benchmark: Benchmark;
  fundReturnPct: number;
}) {
  const [tab, setTab] = useState<"size" | "sp">("size");
  const outperformance = fundReturnPct - benchmark.returnPct;

  return (
    <section className="reveal reveal-3">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h3 className="text-xl">Performance Views</h3>
          <p className="text-sm text-neutral-500">
            {tab === "size"
              ? "Running all-time P&L, session by session, in fund order"
              : "Lifetime ledger return against the market benchmark"}
          </p>
        </div>
        <div
          role="tablist"
          aria-label="Chart view"
          className="inline-flex shrink-0 rounded-full border border-neutral-300 p-0.5 text-sm"
        >
          <button
            role="tab"
            aria-selected={tab === "size"}
            onClick={() => setTab("size")}
            className={`rounded-full px-4 py-1.5 transition-colors ${
              tab === "size"
                ? "bg-neutral-900 text-white"
                : "text-neutral-600 hover:text-neutral-900"
            }`}
          >
            Sessions
          </button>
          <button
            role="tab"
            aria-selected={tab === "sp"}
            onClick={() => setTab("sp")}
            className={`rounded-full px-4 py-1.5 transition-colors ${
              tab === "sp"
                ? "bg-neutral-900 text-white"
                : "text-neutral-600 hover:text-neutral-900"
            }`}
          >
            vs S&amp;P 500
          </button>
        </div>
      </div>

      {tab === "size" ? (
        <>
          <SessionChart timeline={timeline} />
          <details className="mt-5 text-sm">
            <summary className="cursor-pointer text-neutral-500 hover:text-neutral-800">
              View as table
            </summary>
            <TimelineTable timeline={timeline} />
          </details>
          <p className="mt-4 text-xs leading-relaxed text-neutral-500">
            Session P&amp;L = closing bankroll − opening bankroll. Each point is
            the running total of every session up to that point, so the last
            point is the fund&rsquo;s all-time P&amp;L and ties to the aggregate
            fund register. Sessions run in fund order; hover a point for that
            session&rsquo;s own result, which is a separate figure from the
            running total.
          </p>
        </>
      ) : (
        <>
          <p className="mb-8 text-[15px] leading-relaxed text-neutral-700 max-w-2xl">
            Over the same window, Money Down Capital returned{" "}
            {/* Colour tracks the sign — a negative return in the gain colour
                reads as an up year at a glance. */}
            <strong
              className={
                fundReturnPct >= 0 ? "text-emerald-700" : "text-red-600"
              }
            >
              {signedPct(fundReturnPct)}
            </strong>{" "}
            while the S&amp;P 500 returned{" "}
            <strong>{signedPct(benchmark.returnPct)}</strong>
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
              <>
                {" "}
                — trailing the index by{" "}
                <strong className="text-red-600">
                  {Math.abs(outperformance).toFixed(1)} points
                </strong>
                .
              </>
            )}
          </p>
          <ComparisonChart fund={fundSeries} sp={benchmark.series} />
          <p className="mt-4 text-xs text-neutral-400">
            S&amp;P 500 data: real daily closes from FRED
            {benchmark.from && benchmark.to
              ? ` (${benchmark.from} → ${benchmark.to})`
              : ""}
            , indexed to the start of the fund. Returns shown are cumulative, not
            annualized.
          </p>
        </>
      )}
    </section>
  );
}

function TimelineTable({ timeline }: { timeline: TimelineSession[] }) {
  return (
    <div className="mt-6 overflow-x-auto">
      <table className="w-full min-w-[520px] text-sm">
        <thead>
          <tr className="text-left text-neutral-400 border-b border-neutral-200">
            <th className="py-2 font-normal">Session</th>
            <th className="py-2 font-normal">Status</th>
            <th className="py-2 font-normal text-right">P&amp;L</th>
            <th className="py-2 font-normal text-right">Closing NAV</th>
            <th className="py-2 font-normal text-right">Memo</th>
          </tr>
        </thead>
        <tbody>
          {timeline.map((s) => (
            <tr key={s.id} className="border-b border-neutral-100">
              <td className="py-2">
                <div>{s.name ?? s.date}</div>
                {s.name && (
                  <div className="text-xs text-neutral-400">{s.date}</div>
                )}
              </td>
              <td className="py-2 text-neutral-500">{s.status || "—"}</td>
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
              <td className="py-2 text-right">
                {s.reportUrl ? (
                  <Link
                    href={s.reportUrl}
                    className="text-neutral-500 hover:text-neutral-900"
                  >
                    View →
                  </Link>
                ) : (
                  <span className="text-neutral-300">—</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
