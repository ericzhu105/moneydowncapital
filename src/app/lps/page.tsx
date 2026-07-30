import type { Metadata } from "next";
import Masthead from "@/components/Masthead";
import SiteFooter from "@/components/SiteFooter";
import {
  MoneyCell,
  SectionHead,
  StatusPill,
  Tile,
} from "@/components/Ledger";
import { getLpRoster, formatUsd, type Lp, type LpFundGroup } from "@/lib/fund";
import { BECOME_AN_LP_FORM, BECOME_AN_LP_FORM_EMBED } from "@/lib/links";
import { LIVE_DATA_REFRESH_LABEL } from "@/lib/live-data";
import HashScroll from "@/components/HashScroll";

// Must stay aligned with the shared ledger cache.
export const revalidate = 900;

export const metadata: Metadata = {
  title: "Current LPs — Money Down Capital",
  description:
    "The limited partners currently backing Money Down Capital: what each one put in, what their stake is worth now, and what has been paid back.",
};

/** Whole percent under 10%, one decimal above — a stake reads as a share, not a measurement. */
function formatShare(share: number): string {
  const pct = share * 100;
  return `${pct >= 10 ? pct.toFixed(1) : pct.toFixed(pct < 1 ? 2 : 1)}%`;
}

export default async function LpsPage() {
  const roster = await getLpRoster();
  const pendingLps = roster.lps.filter((lp) => lp.pending > 0).length;
  // Position = what the stake is worth now plus what has already come back.
  // Against capital in, that is the only number an LP actually cares about.
  const totalPosition =
    roster.totalCurrentValue === null
      ? null
      : roster.totalCurrentValue + roster.totalPaidOut - roster.totalApproved;

  return (
    <>
      <Masthead />
      <main className="max-w-3xl mx-auto px-6">
        <h2 className="reveal text-2xl sm:text-3xl text-center mt-16 mb-3">
          Current LPs
        </h2>
        <p className="reveal reveal-2 mb-12 text-center text-neutral-500 italic max-w-xl mx-auto">
          The partners who put money down, and exactly where that leaves them.
          Read from the fund&rsquo;s balance sheet {LIVE_DATA_REFRESH_LABEL}.
        </p>

        {!roster.ok ? (
          <p className="text-center text-neutral-500 italic py-16">
            The balance sheet is momentarily unreachable. Please check back
            shortly.
          </p>
        ) : (
          <div className="space-y-14">
            {/* Hero number — the partnership's standing, all-in */}
            {totalPosition !== null && (
              <section className="reveal reveal-2 text-center">
                <div className="text-xs uppercase tracking-[0.2em] text-neutral-400">
                  Combined LP Position
                </div>
                <div
                  className={`mt-3 text-5xl sm:text-6xl tracking-tight tabular-nums ${
                    totalPosition >= 0 ? "text-emerald-700" : "text-red-600"
                  }`}
                >
                  <span className="align-middle text-3xl sm:text-4xl mr-2">
                    {totalPosition >= 0 ? "▲" : "▼"}
                  </span>
                  {formatUsd(Math.abs(totalPosition))}
                </div>
                <div className="mt-3 text-sm text-neutral-500">
                  {formatUsd(roster.totalApproved)} committed ·{" "}
                  {formatUsd(roster.totalCurrentValue ?? 0)} still on the books ·{" "}
                  {formatUsd(roster.totalPaidOut)} already returned
                </div>
              </section>
            )}

            {/* Roster totals */}
            <section className="reveal reveal-3 grid grid-cols-2 gap-px border border-neutral-200 bg-neutral-200 sm:grid-cols-4">
              <Tile
                dense
                label="Limited Partners"
                value={String(roster.lps.length)}
              />
              <Tile
                dense
                label="Capital Committed"
                value={formatUsd(roster.totalApproved)}
              />
              <Tile
                dense
                label="Stakes Worth Now"
                value={
                  roster.totalCurrentValue === null
                    ? "—"
                    : formatUsd(roster.totalCurrentValue)
                }
                tone={
                  roster.totalCurrentValue !== null &&
                  roster.totalCurrentValue < roster.totalApproved
                    ? "loss"
                    : undefined
                }
              />
              <Tile
                dense
                label="Distributions Paid"
                value={formatUsd(roster.totalPaidOut)}
                tone="gain"
              />
            </section>

            {/* One row per partner, funds collapsed */}
            <section className="reveal reveal-3">
              <SectionHead
                title="The Roster"
                note="One line per partner, every fund they hold combined"
              />
              <div className="overflow-x-auto rounded-lg border border-neutral-200">
                <table className="w-full min-w-[620px] text-sm">
                  <thead className="bg-[#efece4] text-left text-neutral-600">
                    <tr>
                      <th className="whitespace-nowrap px-3 py-3 font-normal">
                        Limited Partner
                      </th>
                      <th className="whitespace-nowrap px-3 py-3 font-normal">
                        Funds
                      </th>
                      <th className="whitespace-nowrap px-3 py-3 text-right font-normal">
                        Committed
                      </th>
                      <th className="whitespace-nowrap px-3 py-3 text-right font-normal">
                        Worth Now
                      </th>
                      <th className="whitespace-nowrap px-3 py-3 text-right font-normal">
                        Paid Out
                      </th>
                      <th className="whitespace-nowrap px-3 py-3 text-right font-normal">
                        Position
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {roster.lps.map((lp) => (
                      <LpRow key={lp.name} lp={lp} />
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="border-t border-neutral-300 bg-[#efece4]">
                      <td className="px-3 py-3" colSpan={2}>
                        <strong>{`All partners (${roster.lps.length})`}</strong>
                      </td>
                      <MoneyCell value={roster.totalApproved} />
                      <MoneyCell value={roster.totalCurrentValue} />
                      <MoneyCell value={roster.totalPaidOut} muted />
                      <MoneyCell value={totalPosition} signed tone />
                    </tr>
                  </tfoot>
                </table>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-neutral-500">
                Committed counts approved contributions only.
                {pendingLps > 0
                  ? ` ${formatUsd(roster.totalPending)} of pending contributions is listed separately and excluded, matching the fund's approved capital.`
                  : ""}{" "}
                Worth Now is the partner&rsquo;s pro-rata slice of each
                fund&rsquo;s current NAV — an accounting position, not a
                redemption offer. Position adds Worth Now and Paid Out, then
                subtracts capital in.
              </p>
            </section>

            {/* The same ledger, cut by fund */}
            <section className="reveal reveal-3">
              <SectionHead
                title="Cap Table by Fund"
                note="Every fund's book, and each partner's share of it"
              />
              <div className="space-y-8">
                {roster.funds.map((fund) => (
                  <FundCapTable key={fund.id} fund={fund} />
                ))}
              </div>
            </section>

            {/* Open invitation — the form lives on the page now, not off-site */}
            <section
              id="become-an-lp"
              className="reveal reveal-3 scroll-mt-24 rounded-lg border border-neutral-200 bg-[#f8f7f4] px-5 py-6"
            >
              <h3 className="text-center text-xl">
                Want to make generational wealth?
              </h3>
              <div className="mx-auto mt-5 max-w-xl overflow-hidden rounded-lg border border-neutral-200 bg-white">
                <iframe
                  title="Become an LP"
                  src={BECOME_AN_LP_FORM_EMBED}
                  className="block w-full"
                  height={1180}
                  loading="lazy"
                >
                  Loading the application…
                </iframe>
              </div>
              <p className="mt-3 text-center text-xs text-neutral-400">
                Form not loading?{" "}
                <a
                  href={BECOME_AN_LP_FORM}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline hover:no-underline"
                >
                  Open it in a new tab
                </a>
                .
              </p>
            </section>
          </div>
        )}
        <HashScroll />
      </main>
      <SiteFooter />
    </>
  );
}

function LpRow({ lp }: { lp: Lp }) {
  return (
    <tr className="border-t border-neutral-200">
      <td className="px-3 py-3">
        <div className="whitespace-nowrap">{lp.name}</div>
        {lp.pending > 0 && (
          <div className="mt-0.5 whitespace-nowrap text-xs text-neutral-500">
            {`${formatUsd(lp.pending)} pending, excluded`}
          </div>
        )}
      </td>
      <td className="px-3 py-3">
        {/* An LP whose only contribution is still pending holds no fund yet. */}
        {lp.funds.length === 0 ? (
          <span className="text-neutral-400">—</span>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {lp.funds.map((fund) => (
              <span
                key={fund}
                className="inline-flex whitespace-nowrap rounded-full border border-neutral-200 bg-neutral-50 px-2 py-0.5 text-[11px] text-neutral-700"
              >
                {fund}
              </span>
            ))}
          </div>
        )}
      </td>
      <MoneyCell value={lp.approved} />
      <MoneyCell value={lp.currentValue} />
      <MoneyCell value={lp.paidOut} muted dashZero />
      <MoneyCell value={lp.net} signed tone />
    </tr>
  );
}

function FundCapTable({ fund }: { fund: LpFundGroup }) {
  // Every holder in a wiped-out fund shows $0.00, so say it once in the header
  // instead of asking the reader to infer it from a column of zeroes.
  const wipedOut = fund.currentNav === 0 && fund.approvedCapital > 0;
  // A cap table lists holders of record. A contribution still waiting on
  // approval owns no share of the fund, so it is disclosed under the table
  // rather than given a row of dashes inside it.
  const holders = fund.holders.filter((holder) => holder.approved > 0);
  const pendingOnly = fund.holders.filter(
    (holder) => holder.approved === 0 && holder.pending > 0,
  );

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <h4 className="text-base">{fund.name}</h4>
          <StatusPill status={fund.deploymentStatus} />
        </div>
        <div className="text-xs text-neutral-500 tabular-nums">
          {`${holders.length} ${
            holders.length === 1 ? "partner" : "partners"
          } · ${formatUsd(fund.approvedCapital)} committed · ${
            fund.currentNav === null
              ? "NAV not published"
              : `${formatUsd(fund.currentNav)} NAV`
          }`}
          {wipedOut ? " — nothing left to apportion" : ""}
        </div>
      </div>
      <div className="overflow-x-auto rounded-lg border border-neutral-200">
        <table className="w-full min-w-[520px] text-sm">
          <thead className="bg-[#efece4] text-left text-neutral-600">
            <tr>
              <th className="whitespace-nowrap px-3 py-2.5 font-normal">
                Limited Partner
              </th>
              <th className="whitespace-nowrap px-3 py-2.5 text-right font-normal">
                Stake
              </th>
              <th className="whitespace-nowrap px-3 py-2.5 text-right font-normal">
                Committed
              </th>
              <th className="whitespace-nowrap px-3 py-2.5 text-right font-normal">
                Worth Now
              </th>
              <th className="whitespace-nowrap px-3 py-2.5 text-right font-normal">
                Paid Out
              </th>
            </tr>
          </thead>
          <tbody>
            {holders.map((holder) => (
              <tr
                key={holder.name}
                className="border-t border-neutral-200"
              >
                <td className="px-3 py-2.5">
                  <div className="whitespace-nowrap">{holder.name}</div>
                  {holder.pending > 0 && (
                    <div className="mt-0.5 whitespace-nowrap text-xs text-neutral-500">
                      {`${formatUsd(holder.pending)} pending, excluded`}
                    </div>
                  )}
                </td>
                <td className="whitespace-nowrap px-3 py-2.5 text-right tabular-nums text-neutral-600">
                  {formatShare(holder.share)}
                </td>
                <MoneyCell value={holder.approved} />
                <MoneyCell value={holder.currentValue} />
                <MoneyCell value={holder.paidOut} muted dashZero />
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t border-neutral-300 bg-[#efece4]">
              <td className="px-3 py-2.5">
                <strong>Total</strong>
              </td>
              <td className="whitespace-nowrap px-3 py-2.5 text-right tabular-nums">
                {fund.approvedCapital > 0 ? "100%" : "—"}
              </td>
              <MoneyCell value={fund.approvedCapital} />
              <MoneyCell value={fund.currentNav} />
              <MoneyCell value={fund.paidOut} muted dashZero />
            </tr>
          </tfoot>
        </table>
      </div>
      {pendingOnly.length > 0 && (
        <p className="mt-2 text-xs text-neutral-500">
          {`Pending and excluded from the table above: ${pendingOnly
            .map((holder) => `${holder.name} ${formatUsd(holder.pending)}`)
            .join(", ")}.`}
        </p>
      )}
    </div>
  );
}
