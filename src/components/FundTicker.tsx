import { formatUsd } from "@/lib/format";
import type { FundData } from "@/lib/fund";

type TickerItem = { label: string; value: string; tone?: "gain" | "loss" };

/**
 * A financial-style marquee of the fund's live position. Two identical copies
 * scroll as one -50% loop for a seamless cycle; pauses on hover. Links through
 * to the fund page (and its highlight reel).
 */
export default function FundTicker({ fund }: { fund: FundData }) {
  const down = fund.realizedPnl < 0;

  const items: TickerItem[] = [
    {
      label: "Realized P&L",
      value: `${down ? "▼" : "▲"} ${formatUsd(Math.abs(fund.realizedPnl))}`,
      tone: down ? "loss" : "gain",
    },
    {
      label: "Status",
      value: down ? "Due for a big win" : "In the green",
      tone: down ? "loss" : "gain",
    },
    { label: "Current NAV", value: formatUsd(fund.currentNav) },
    { label: "Approved Capital", value: formatUsd(fund.approvedCapital) },
    { label: "Dividends Paid", value: formatUsd(fund.dividendsPaid) },
    { label: "Available", value: formatUsd(fund.availableToDeploy) },
    { label: "Highlight Reel", value: "▶ Watch" },
  ];

  const Row = () => (
    <div className="flex shrink-0 items-center" aria-hidden>
      {items.map((it, i) => (
        <span key={i} className="flex items-center whitespace-nowrap">
          <span className="text-[11px] uppercase tracking-[0.16em] text-neutral-400">
            {it.label}
          </span>
          <span
            className={`ml-2 text-sm tabular-nums ${
              it.tone === "loss"
                ? "text-red-600"
                : it.tone === "gain"
                  ? "text-emerald-700"
                  : "text-neutral-800"
            }`}
          >
            {it.value}
          </span>
          <span className="mx-6 text-neutral-300">•</span>
        </span>
      ))}
    </div>
  );

  return (
    <a
      href="/fund#highlights"
      aria-label="Fund position — view the full breakdown and highlight reel"
      className="reveal reveal-4 group mt-8 -mx-6 block overflow-hidden border-y border-neutral-200 py-3 no-underline hover:no-underline sm:mx-0"
    >
      <div className="ticker-track flex w-max">
        <Row />
        <Row />
      </div>
    </a>
  );
}
