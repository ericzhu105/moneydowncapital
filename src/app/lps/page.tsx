import type { Metadata } from "next";
import Link from "next/link";
import Masthead from "@/components/Masthead";
import SiteFooter from "@/components/SiteFooter";
import { getLpRoster, formatUsd, type Lp } from "@/lib/fund";
import { LIVE_DATA_REFRESH_LABEL } from "@/lib/live-data";

// Must stay aligned with the shared ledger cache.
export const revalidate = 900;

export const metadata: Metadata = {
  title: "Current LPs — Money Down Capital",
  description:
    "The limited partners currently backing Money Down Capital, straight from the fund's balance sheet.",
};

export default async function LpsPage() {
  const roster = await getLpRoster();
  const pendingLps = roster.lps.filter((lp) => lp.pending > 0).length;

  return (
    <>
      <Masthead />
      <main className="max-w-3xl mx-auto px-6">
        <h2 className="reveal text-2xl sm:text-3xl text-center mt-16 mb-3">
          Current LPs
        </h2>
        <p className="reveal reveal-2 mb-12 text-center text-neutral-500 italic max-w-xl mx-auto">
          The partners who put money down. Read from the fund&rsquo;s balance
          sheet {LIVE_DATA_REFRESH_LABEL}.
        </p>

        {!roster.ok ? (
          <p className="text-center text-neutral-500 italic py-16">
            The balance sheet is momentarily unreachable. Please check back
            shortly.
          </p>
        ) : (
          <div className="space-y-12">
            {/* Roster totals */}
            <section className="reveal reveal-3 grid grid-cols-1 sm:grid-cols-3 gap-px border border-neutral-200 bg-neutral-200">
              <Stat label="Limited Partners" value={String(roster.lps.length)} />
              <Stat
                label="Capital Committed"
                value={formatUsd(roster.totalApproved)}
              />
              <Stat
                label="Distributions Paid"
                value={formatUsd(roster.totalPaidOut)}
              />
            </section>

            {/* The roster itself */}
            <section className="reveal reveal-3">
              <div className="overflow-x-auto rounded-lg border border-neutral-200">
                <table className="w-full text-sm">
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
                        Paid Out
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {roster.lps.map((lp) => (
                      <LpRow key={lp.name} lp={lp} />
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-neutral-500">
                Committed shows approved contributions only.
                {pendingLps > 0
                  ? ` ${formatUsd(roster.totalPending)} of pending contributions is listed separately and excluded, matching the fund's approved capital.`
                  : ""}{" "}
                Paid Out is distributions returned to date, not a current
                position value.
              </p>
            </section>

            {/* Open invitation */}
            <section className="reveal reveal-3 rounded-lg border border-neutral-200 bg-[#f8f7f4] px-5 py-6 text-center">
              <h3 className="text-xl">Want your name on this list?</h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-neutral-600">
                The book is open. See{" "}
                <Link href="/fund" className="underline underline-offset-2">
                  where the fund stands
                </Link>{" "}
                first — we would rather you join with your eyes open.
              </p>
              <a
                href="https://docs.google.com/forms/d/e/1FAIpQLSfXt8lKdqxAysN_iPag-AoNEcSqyNWiSwDxKHwHZBLreHM3Ew/viewform?usp=header"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex items-center justify-center gap-1.5 rounded-full border border-neutral-300 px-6 py-2.5 text-base no-underline hover:no-underline hover:border-neutral-500 transition-colors"
              >
                Become an LP
                <span aria-hidden>→</span>
              </a>
            </section>
          </div>
        )}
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
      </td>
      <td className="whitespace-nowrap px-3 py-3 text-right tabular-nums">
        {formatUsd(lp.approved)}
      </td>
      <td className="whitespace-nowrap px-3 py-3 text-right tabular-nums text-neutral-600">
        {lp.paidOut > 0 ? formatUsd(lp.paidOut) : "—"}
      </td>
    </tr>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-[#f8f7f4] px-5 py-5 sm:py-6">
      <div className="text-[11px] uppercase tracking-[0.12em] leading-tight text-neutral-400 sm:min-h-[2.4em]">
        {label}
      </div>
      <div className="mt-2 whitespace-nowrap text-2xl tabular-nums sm:text-[1.7rem]">
        {value}
      </div>
    </div>
  );
}
