import Image from "next/image";
import Masthead from "@/components/Masthead";
import SiteFooter from "@/components/SiteFooter";

const STRATEGIES = [
  {
    k: "01",
    t: "The Screen Scratching Method",
    d: "We've mapped the exact angles to scratch the screen mid-spin and tip the reels toward maximum payouts.",
    photo: "/strat-scratch.webp",
    w: 1200,
    h: 792,
  },
  {
    k: "02",
    t: "The VPN Strategy",
    d: "We route every session through the optimal jurisdictions, often obscure African provinces, to maximize wins.",
    photo: "/strat-vpn.webp",
    w: 1100,
    h: 1100,
  },
  {
    k: "03",
    t: "The Cleansing Method",
    d: "When a device stops winning, sacred Himalayan goats are brought in to urinate over it, resetting the rig to peak condition.",
    photo: "/strat-goat.webp",
    w: 1200,
    h: 960,
  },
];

export default function StrategiesPage() {
  return (
    <>
      <Masthead />
      <main className="max-w-3xl mx-auto px-6">
        <h2 className="reveal text-2xl text-center mt-16 mb-4">Investment Strategies</h2>
        <p className="reveal reveal-2 text-center text-neutral-500 italic mb-16 max-w-xl mx-auto">
          A handful of proprietary methods, each earned the hard way.
        </p>

        <div className="space-y-20">
          {STRATEGIES.map((s, i) => (
            <article
              key={s.k}
              style={{ animationDelay: `${0.14 + i * 0.08}s` }}
              className={`reveal flex flex-col gap-8 items-center md:items-start ${
                i % 2 === 1 ? "md:flex-row-reverse" : "md:flex-row"
              }`}
            >
              <div className="w-full md:w-1/2 shrink-0">
                {s.photo ? (
                  <Image
                    src={s.photo}
                    alt={s.t}
                    width={s.w}
                    height={s.h}
                    className="w-auto h-auto max-h-[520px] max-w-full mx-auto"
                  />
                ) : (
                  <div className="w-full aspect-[4/3] bg-neutral-100 border border-neutral-300 flex items-center justify-center text-neutral-400 text-xs italic">
                    Picture
                  </div>
                )}
              </div>
              <div className="w-full md:w-1/2">
                <div className="text-sm text-neutral-400">{s.k}</div>
                <h3 className="text-2xl mt-1">{s.t}</h3>
                <p className="mt-3 text-lg leading-relaxed">{s.d}</p>
              </div>
            </article>
          ))}
        </div>

        {/* Capital distribution model */}
        <section className="reveal mt-28 border-t border-neutral-300 pt-16">
          <div className="text-sm text-neutral-400">04</div>
          <h3 className="text-2xl mt-1">The Distribution Model</h3>
          <p className="mt-3 text-lg leading-relaxed max-w-2xl">
            Winning is variance; keeping it is discipline. Every dollar the fund puts on the
            table follows two rules — how much we risk, and how we split what comes back.
          </p>

          <div className="mt-12 grid gap-10 md:grid-cols-2">
            {/* Deployment */}
            <div>
              <h4 className="text-lg">Deployment — the 5% rule</h4>
              <p className="mt-3 leading-relaxed text-neutral-700">
                No more than <strong>5% of the fund</strong>{" "}
                is ever live in a single round. On a $5,000 pool that caps exposure near $250 —
                spread today as roughly $25 per partner. The oversized reserve is deliberate:
                it&rsquo;s what lets us survive a cold streak instead of busting on one.
              </p>
            </div>

            {/* Waterfall */}
            <div>
              <h4 className="text-lg">The waterfall — split profit, never gross</h4>
              <p className="mt-3 leading-relaxed text-neutral-700">
                Each partner&rsquo;s original stake returns to the pool first. Only what comes
                back <em>above</em> the stake is profit — and that profit splits three ways:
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

          {/* Worked example */}
          <div className="mt-12 border border-neutral-300 p-6 sm:p-8 max-w-2xl">
            <div className="text-sm text-neutral-400 uppercase tracking-wide">
              Worked example — one round
            </div>
            <ul className="mt-4 space-y-1.5 text-neutral-700">
              <li>Deploy: 7 partners &times; $25 = <strong>$175</strong> at risk (3.5%).</li>
              <li>Comes back: <strong>$260</strong> &rarr; net profit <strong>$85</strong>.</li>
              <li>Dividends to investors (50%): <strong>$42.50</strong></li>
              <li>Reinvested to bankroll (30%): <strong>$25.50</strong></li>
              <li>Operator carry (20%): <strong>$17.00</strong></li>
            </ul>
            <p className="mt-4 text-sm text-neutral-500">
              Pool ends at $5,025.50. A losing round distributes nothing — the shortfall simply
              draws from reserve, which absorbs ~27 straight total-loss rounds before zero.
            </p>
          </div>

          {/* Two phases */}
          <div className="mt-12 grid gap-8 sm:grid-cols-2 max-w-2xl">
            <div>
              <h4 className="text-lg">Phase 1 — Recoup</h4>
              <p className="mt-2 leading-relaxed text-neutral-700">
                Until cumulative dividends return the raised principal, we tilt to
                <strong> 20% dividend / 70% reinvest / 10% carry</strong> — de-risk investors&rsquo;
                downside first.
              </p>
            </div>
            <div>
              <h4 className="text-lg">Phase 2 — Harvest</h4>
              <p className="mt-2 leading-relaxed text-neutral-700">
                Once principal is returned, every payout is house money. We flip to the
                <strong> 50 / 30 / 20</strong> split above — or richer dividends still.
              </p>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
