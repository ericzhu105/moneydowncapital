import Link from "next/link";
import { formatUsd } from "@/lib/format";
import type { FundData } from "@/lib/fund";

/**
 * The fund's live position as one fixed band: the figure on the left, the tape
 * on the right, the width of the strip between them.
 *
 * Earlier passes put a label, a figure, a pill, and a link shoulder to shoulder
 * on one centred line, which read as four unrelated widgets rather than one
 * statement. The number now owns a small block of its own — eyebrow above,
 * verdict beside it as an annotation — and the only other thing on the band is
 * the one action. Capital, dividends, and NAV are reconciled on /fund; the
 * homepage carries the result. Renders nothing when the ledger is unreachable.
 */
export default function FundPosition({ fund }: { fund: FundData }) {
  const down = fund.realizedPnl < 0;

  // Top rule only. This band is the last thing on the lander and the footer
  // opens with its own rule, so a bottom border here left two parallel lines a
  // few dozen pixels apart with nothing between them.
  return (
    <section
      aria-label="Fund position"
      className="reveal reveal-4 mt-10 -mx-6 border-t border-neutral-200 px-6 pt-6"
    >
      {/* Centred as one group, not justified to the band's edges: the figure and
          the reel belong together, and pushing them to opposite ends of a 720px
          strip left a lake of empty space between them.

          The action centres on the figure block rather than chasing its
          baseline — a two-line block and a one-line link have no baseline in
          common, and eyeballing one is what made the band look off. */}
      <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:items-center sm:justify-center sm:gap-10 sm:text-left">
        <div>
          {/* leading-none on both lines: the label's spacing comes from the
              margin below, not from inherited line-height slack, so the label
              and figure read as one unit inside the band's padding. */}
          <div className="text-[11px] uppercase leading-none tracking-[0.16em] text-neutral-400">
            Realized P&amp;L
          </div>
          <div className="mt-2.5 flex flex-wrap items-baseline justify-center gap-x-2.5 gap-y-1 sm:justify-start">
            {/* A real minus sign, not a dingbat: the sign and the colour say
                "loss" without a filled triangle shouting over the number. */}
            <span
              className={`whitespace-nowrap text-2xl leading-none tabular-nums sm:text-[1.7rem] ${
                down ? "text-red-600" : "text-emerald-700"
              }`}
            >
              {`${down ? "−" : "+"}${formatUsd(Math.abs(fund.realizedPnl))}`}
            </span>
            {/* The verdict annotates the figure, so it sits beside it at a
                lower weight instead of competing as its own badge. */}
            <span
              className={`text-sm italic leading-none ${
                down ? "text-red-700/75" : "text-emerald-700/75"
              }`}
            >
              {down ? "Due for a big win" : "In the green"}
            </span>
          </div>
        </div>

        <Link
          href="/fund#highlights"
          className="group inline-flex shrink-0 items-center gap-2.5 text-sm text-neutral-600 no-underline hover:no-underline hover:text-neutral-900 transition-colors"
        >
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-neutral-300 transition-colors group-hover:border-neutral-500">
            <svg
              width="8"
              height="10"
              viewBox="0 0 8 10"
              aria-hidden
              className="translate-x-[0.5px] fill-current"
            >
              <path d="M0 0.7v8.6L8 5z" />
            </svg>
          </span>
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
