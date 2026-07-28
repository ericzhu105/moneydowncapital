import Link from "next/link";
import Masthead from "@/components/Masthead";
import SiteFooter from "@/components/SiteFooter";
import { getFundData, formatUsd } from "@/lib/fund";

// Keep the "already paying back" figures live from the ledger.
export const revalidate = 28800;

const STEPS = [
  {
    k: "01",
    t: "Partners pool their capital",
    d: "The fund is capitalized entirely by its partners. Every dollar committed joins a single, shared pool.",
  },
  {
    k: "02",
    t: "Capital is allocated",
    d: "Based on the size of the fund, each partner is allotted a portion of the pool — their personal stake to put to work.",
  },
  {
    k: "03",
    t: "Partners run it up",
    d: (
      <>
        Every partner takes their allocation to the tables and, armed with our{" "}
        <Link href="/strategies" className="underline underline-offset-2">
          proprietary methods
        </Link>
        , works to run that money up.
      </>
    ),
  },
  {
    k: "04",
    t: "Money flows back to investors",
    d: "What the fund makes is returned to investors — at the partners' discretion, not by rigid formula. Each round, we distribute back whatever we judge reasonable, and payouts are already underway.",
  },
];

export default async function HowItWorksPage() {
  const fund = await getFundData();
  const pctReturned =
    fund.capitalRaised > 0
      ? Math.round((fund.dividendsPaid / fund.capitalRaised) * 100)
      : 0;

  return (
    <>
      <Masthead />
      <main className="max-w-2xl mx-auto px-6">
        <h2 className="reveal text-2xl text-center mt-16 mb-4">How the Fund Works</h2>
        <p className="reveal reveal-2 text-center text-neutral-500 italic mb-16 max-w-xl mx-auto">
          One simple, ruthless premise: put capital in the hands of those bold enough to run it up.
        </p>

        <div className="divide-y divide-neutral-300 border-t border-neutral-300">
          {STEPS.map((s, i) => (
            <div
              key={s.k}
              className="reveal py-8 flex gap-6"
              style={{ animationDelay: `${0.14 + i * 0.07}s` }}
            >
              <div className="text-2xl text-neutral-400 shrink-0 w-10">{s.k}</div>
              <div>
                <h3 className="text-xl">{s.t}</h3>
                <p className="mt-2 text-lg leading-relaxed">{s.d}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Distribution model */}
        <section className="reveal mt-24 border-t border-neutral-300 pt-16">
          <h3 className="text-2xl">The Distribution Model</h3>
          <p className="mt-3 text-lg leading-relaxed">
            Winning is variance; keeping it is discipline. Two things govern the fund: how much
            we put at risk, and how much of what comes back we choose to return.
          </p>

          <div className="mt-12 grid gap-10 md:grid-cols-2">
            <div>
              <h4 className="text-lg">Deployment: the 5% rule</h4>
              <p className="mt-3 leading-relaxed text-neutral-700">
                No more than <strong>5% of the fund</strong>{" "}
                is ever live in a single round. That oversized reserve is deliberate: it&rsquo;s
                what lets us survive a cold streak instead of busting on one.
              </p>
            </div>

            <div>
              <h4 className="text-lg">Distribution: at our discretion</h4>
              <p className="mt-3 leading-relaxed text-neutral-700">
                There&rsquo;s no rigid formula. After each run, the partners look at the
                fund&rsquo;s position and distribute back whatever amount they judge{" "}
                <em>reasonable</em> — enough to keep returning real money to investors, while
                leaving enough on the table to fund the next run. Generous in the good stretches,
                conservative after a cold one.
              </p>
            </div>
          </div>

          {fund.ok && fund.capitalRaised > 0 && (
            <div className="mt-12 border border-neutral-300 p-6 sm:p-8">
              <div className="text-sm text-neutral-400 uppercase tracking-wide">
                Where it stands today
              </div>
              <ul className="mt-4 space-y-1.5 text-neutral-700">
                <li>
                  <strong>{formatUsd(fund.capitalRaised)}</strong> raised from partners.
                </li>
                <li>
                  <strong>{formatUsd(fund.dividendsPaid)}</strong>{" "}
                  already returned as dividends — that&rsquo;s{" "}
                  <strong>{pctReturned}%</strong>{" "}
                  of principal back in investors&rsquo; hands.
                </li>
                <li>
                  <strong>{formatUsd(fund.fundSize)}</strong> current fund size, still
                  compounding.
                </li>
              </ul>
              <p className="mt-4 text-sm text-neutral-500">
                Payouts aren&rsquo;t a someday promise — investors are already being paid back.
              </p>
            </div>
          )}

          <div className="mt-12">
            <h4 className="text-lg">Re-evaluation: three strikes</h4>
            <p className="mt-2 leading-relaxed text-neutral-700">
              A partner who loses their deployed bankroll three or more times (about{" "}
              <strong>$300</strong> in cumulative losses) is put up for re-evaluation. The
              remaining partners then vote as a group on whether they keep their seat.
            </p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
