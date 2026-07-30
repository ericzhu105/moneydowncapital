import Link from "next/link";
import { formatUsd } from "@/lib/format";
import type { FundData } from "@/lib/fund";

/**
 * The fund's live position as an account-summary card: the headline figure
 * anchored top-left, the one action top-right, then a rule and a row of
 * supporting stats that give the number context.
 *
 * A single big figure alone reads as an empty box — one datapoint can't fill a
 * card. Pairing the realized P&L with what it's made of (capital put in play,
 * dividends returned, NAV still on the books) turns a lonely number into a real
 * snapshot, the way an account header does. Everything reconciles on /fund; the
 * homepage carries the summary. Renders nothing when the ledger is unreachable.
 */
export default function FundPosition({ fund }: { fund: FundData }) {
  const down = fund.realizedPnl < 0;

  const stats = [
    { label: "Capital Deployed", value: fund.deployedToDate },
    { label: "Dividends Paid", value: fund.dividendsPaid },
    { label: "Current NAV", value: fund.currentNav },
  ];

  return (
    <section
      aria-label="Fund position"
      className="reveal reveal-4 mx-auto mt-12 max-w-xl text-left"
    >
      <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white/60 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
        {/* Headline row: the figure on the left, the one action on the right. */}
        <div className="flex items-start justify-between gap-4 px-6 pt-6 pb-5">
          <div>
            <div className="text-[10px] uppercase tracking-[0.18em] text-neutral-400">
              Realized P&amp;L
            </div>
            <div className="mt-2 flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
              {/* A real minus sign + colour carry the loss; no filled triangle. */}
              <span
                className={`text-3xl leading-none tabular-nums sm:text-4xl ${
                  down ? "text-red-600" : "text-emerald-700"
                }`}
              >
                {`${down ? "−" : "+"}${formatUsd(Math.abs(fund.realizedPnl))}`}
              </span>
              {/* Verdict annotates in muted ink — a second accent would fight
                  the figure for the same colour. */}
              <span className="text-sm italic text-neutral-500">
                {down ? "Due for a big win" : "In the green"}
              </span>
            </div>
          </div>

          <Link
            href="/fund#highlights"
            className="group mt-1 inline-flex shrink-0 items-center gap-2 rounded-full border border-neutral-300 px-3.5 py-1.5 text-xs text-neutral-700 no-underline hover:no-underline hover:border-neutral-500 hover:text-neutral-900 transition-colors sm:text-sm"
          >
            <svg
              width="7"
              height="9"
              viewBox="0 0 8 10"
              aria-hidden
              className="shrink-0 fill-current"
            >
              <path d="M0 0.7v8.6L8 5z" />
            </svg>
            <span className="hidden sm:inline">Watch the highlight reel</span>
            <span className="sm:hidden">Highlights</span>
            <span
              aria-hidden
              className="transition-transform group-hover:translate-x-0.5"
            >
              →
            </span>
          </Link>
        </div>

        {/* Supporting stats: what the headline is made of. Hairline dividers,
            equal columns — the KPI-group language used on /fund and /lps. */}
        <div className="grid grid-cols-3 divide-x divide-neutral-200 border-t border-neutral-200 bg-[#faf9f6]">
          {stats.map((s) => (
            <div key={s.label} className="px-4 py-3.5">
              <div className="text-[10px] uppercase tracking-[0.12em] text-neutral-400">
                {s.label}
              </div>
              <div className="mt-1 text-sm tabular-nums text-neutral-800 sm:text-base">
                {formatUsd(s.value)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
