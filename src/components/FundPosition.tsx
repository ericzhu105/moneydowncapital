import Link from "next/link";
import { Pill } from "@/components/Ledger";
import { formatUsd } from "@/lib/format";
import type { FundData } from "@/lib/fund";

/**
 * The fund's live position as one fixed line: the number, the verdict, the
 * tape. This was a scrolling marquee of seven figures, then a five-column
 * grid of them — both made the reader work for a headline. Capital, dividends,
 * and available balances are all reconciled on /fund, so the homepage carries
 * only the result. Renders nothing at all when the ledger is unreachable.
 */
export default function FundPosition({ fund }: { fund: FundData }) {
  const down = fund.realizedPnl < 0;

  return (
    <section
      aria-label="Fund position"
      className="reveal reveal-4 mt-8 -mx-6 border-y border-neutral-200 px-6 py-4 sm:mx-0"
    >
      <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-3">
        <div className="flex items-baseline gap-2.5">
          <span className="text-[11px] uppercase tracking-[0.16em] text-neutral-400">
            Realized P&amp;L
          </span>
          <span
            className={`whitespace-nowrap text-lg tabular-nums sm:text-xl ${
              down ? "text-red-600" : "text-emerald-700"
            }`}
          >
            <span aria-hidden>{down ? "▼" : "▲"}</span>
            {/* The arrow and the colour carry the sign on screen; spell it out
                for anyone hearing the page instead of seeing it. */}
            <span className="sr-only">{down ? "Loss of" : "Gain of"}</span>{" "}
            {formatUsd(Math.abs(fund.realizedPnl))}
          </span>
        </div>

        <Pill tone={down ? "bad" : "good"}>
          {down ? "Due for a big win" : "In the green"}
        </Pill>

        <Link
          href="/fund#highlights"
          className="group inline-flex items-center gap-1.5 whitespace-nowrap text-sm text-neutral-500 no-underline hover:no-underline hover:text-neutral-900 transition-colors"
        >
          <span aria-hidden>▶</span>
          Watch the highlight reel
          <span
            aria-hidden
            className="transition-transform group-hover:translate-x-0.5"
          >
            →
          </span>
        </Link>
      </div>
    </section>
  );
}
