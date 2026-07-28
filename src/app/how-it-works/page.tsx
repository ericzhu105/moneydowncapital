import Link from "next/link";
import Masthead from "@/components/Masthead";
import SiteFooter from "@/components/SiteFooter";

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
    t: "Winnings are distributed",
    d: "What comes back flows to the pool and is distributed to partners in proportion to their stake. The bolder the run, the greater the share.",
  },
];

export default function HowItWorksPage() {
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

        {/* Capital distribution model */}
        <section className="reveal mt-24 border-t border-neutral-300 pt-16">
          <h3 className="text-2xl">The Distribution Model</h3>
          <p className="mt-3 text-lg leading-relaxed">
            Winning is variance; keeping it is discipline. Every dollar the fund puts on the
            table follows two rules: how much we risk, and how we split what comes back.
          </p>

          <div className="mt-12 grid gap-10 md:grid-cols-2">
            <div>
              <h4 className="text-lg">Deployment: the 5% rule</h4>
              <p className="mt-3 leading-relaxed text-neutral-700">
                No more than <strong>5% of the fund</strong>{" "}
                is ever live in a single round. On a $5,000 pool that caps exposure near $250,
                spread today as roughly $25 per partner.
                The oversized reserve is deliberate: it&rsquo;s what lets us survive a cold streak
                instead of busting on one.
              </p>
            </div>

            <div>
              <h4 className="text-lg">The waterfall: split profit, never gross</h4>
              <p className="mt-3 leading-relaxed text-neutral-700">
                Each partner&rsquo;s original stake returns to the pool first. Only what comes back{" "}
                <em>above</em> the stake is profit, and that profit splits three ways:
              </p>
              <dl className="mt-5 divide-y divide-neutral-200 border-y border-neutral-200">
                {[
                  ["50%", "Investor dividends", "Cash leaves the fund and locks in real gains."],
                  ["30%", "Reinvested bankroll", "Grows deployable capital and rebuilds after losses."],
                  ["20%", "Operator carry", "Pays the partners who run the fund."],
                ].map(([pct, label, note]) => (
                  <div key={label} className="flex gap-4 py-3">
                    <dt className="w-14 shrink-0 text-xl tabular-nums">{pct}</dt>
                    <dd>
                      <div>{label}</div>
                      <div className="text-sm text-neutral-500">{note}</div>
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          <div className="mt-12 border border-neutral-300 p-6 sm:p-8">
            <div className="text-sm text-neutral-400 uppercase tracking-wide">
              Worked example: one round
            </div>
            <ul className="mt-4 space-y-1.5 text-neutral-700">
              <li>Deploy: 7 partners &times; $25 = <strong>$175</strong> at risk (3.5%).</li>
              <li>Comes back: <strong>$260</strong> &rarr; net profit <strong>$85</strong>.</li>
              <li>Dividends to investors (50%): <strong>$42.50</strong></li>
              <li>Reinvested to bankroll (30%): <strong>$25.50</strong></li>
              <li>Operator carry (20%): <strong>$17.00</strong></li>
            </ul>
            <p className="mt-4 text-sm text-neutral-500">
              Pool ends at $5,025.50. A losing round distributes nothing; the shortfall simply
              draws from reserve, which absorbs ~27 straight total-loss rounds before zero.
            </p>
          </div>

          <div className="mt-12 grid gap-8 sm:grid-cols-2">
            <div>
              <h4 className="text-lg">Phase 1: Recoup</h4>
              <p className="mt-2 leading-relaxed text-neutral-700">
                Until cumulative dividends return the raised principal, we tilt to{" "}
                <strong>20% dividend / 70% reinvest / 10% carry</strong>{" "}
                to de-risk investors&rsquo; downside first.
              </p>
            </div>
            <div>
              <h4 className="text-lg">Phase 2: Harvest</h4>
              <p className="mt-2 leading-relaxed text-neutral-700">
                Once principal is returned, every payout is house money. We flip to the{" "}
                <strong>50 / 30 / 20</strong> split above, or richer dividends still.
              </p>
            </div>
          </div>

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
