"use client";

import { useState } from "react";
import PerformanceChart from "@/components/PerformanceChart";
import ComparisonChart from "@/components/ComparisonChart";
import type { TimelineSession } from "@/lib/reports";
import type { Benchmark } from "@/lib/benchmark";

type Pt = { t: number; ret: number };

function usd(n: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n);
}
const signedPct = (n: number) =>
  `${n >= 0 ? "+" : "−"}${Math.abs(n).toFixed(1)}%`;

export default function ChartTabs({
  timeline,
  capital,
  fundSize,
  dividendsPaid,
  fundSeries,
  benchmark,
  fundReturnPct,
}: {
  timeline: TimelineSession[];
  capital: number;
  fundSize: number;
  dividendsPaid: number;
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
          <h3 className="text-xl">Fund Performance</h3>
          <p className="text-sm text-neutral-500">
            {tab === "size"
              ? "Built from each session report — profit above your capital, red zone below"
              : "Return since inception, against the market over the same stretch"}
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
            Fund Size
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
          <PerformanceChart
            timeline={timeline}
            capital={capital}
            current={fundSize}
          />
          <TimelineTable timeline={timeline} />
          <p className="mt-4 text-sm text-neutral-500">
            Started with {usd(capital)} · {usd(fundSize)} now · {usd(dividendsPaid)}{" "}
            paid back to investors.
          </p>
        </>
      ) : (
        <>
          <p className="mb-8 text-[15px] leading-relaxed text-neutral-700 max-w-2xl">
            Over the same window, Money Down Capital returned{" "}
            <strong className="text-emerald-700">{signedPct(fundReturnPct)}</strong>{" "}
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
              "."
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
                {usd(Math.abs(s.pnl))}
              </td>
              <td className="py-2 text-right tabular-nums text-neutral-600">
                {s.closing != null ? usd(s.closing) : "—"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
