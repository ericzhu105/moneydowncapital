import Link from "next/link";
import { formatUsd } from "@/lib/format";
import type { FundData } from "@/lib/fund";

/**
 * The fund's live position as one contained cell rather than a bare band.
 *
 * Earlier passes laid a label, a figure, an aside, and a link shoulder to
 * shoulder across a full-width strip, which read as four unrelated widgets with
 * a lake of empty space between them. Boxing it turns the four into one object:
 * the figure is the hero of its own tile, the verdict annotates it in muted ink
 * (a second accent colour competes with the number — see prior passes), and the
 * one action sits inside the same card. Capital, dividends, and NAV are
 * reconciled on /fund; the homepage carries the result. Renders nothing when the
 * ledger is unreachable.
 */
export default function FundPosition({ fund }: { fund: FundData }) {
  const down = fund.realizedPnl < 0;

  return (
    <section
      aria-label="Fund position"
      className="reveal reveal-4 mt-12 flex justify-center"
    >
      <div className="w-full max-w-sm rounded-2xl border border-neutral-200 bg-white/70 px-7 py-8 text-center shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
        <div className="text-[11px] uppercase leading-none tracking-[0.18em] text-neutral-400">
          Realized P&amp;L
        </div>

        {/* The figure owns the tile. A real minus sign and the colour carry the
            "loss" — no filled triangle shouting over the number. */}
        <div
          className={`mt-3.5 text-4xl leading-none tabular-nums sm:text-5xl ${
            down ? "text-red-600" : "text-emerald-700"
          }`}
        >
          {`${down ? "−" : "+"}${formatUsd(Math.abs(fund.realizedPnl))}`}
        </div>

        {/* Verdict as a neutral pill, not a second accent colour: it annotates
            the figure, so it stays quiet and lets the number keep the accent. */}
        <div className="mt-4 inline-block rounded-full border border-neutral-200 bg-[#f8f7f4] px-3 py-1 text-xs italic text-neutral-500">
          {down ? "Due for a big win" : "In the green"}
        </div>

        <div className="mt-6 border-t border-neutral-100 pt-5">
          <Link
            href="/fund#highlights"
            className="group inline-flex items-center gap-2 text-sm text-neutral-600 no-underline hover:no-underline hover:text-neutral-900 transition-colors"
          >
            <svg
              width="8"
              height="10"
              viewBox="0 0 8 10"
              aria-hidden
              className="shrink-0 fill-current"
            >
              <path d="M0 0.7v8.6L8 5z" />
            </svg>
            Watch the highlight reel
            <span
              aria-hidden
              className="transition-transform group-hover:translate-x-0.5"
            >
              →
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
