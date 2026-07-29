import Image from "next/image";
import Link from "next/link";
import Masthead from "@/components/Masthead";
import SiteFooter from "@/components/SiteFooter";
import { getFundData, formatUsd } from "@/lib/fund";

// Must stay aligned with the shared ledger cache.
export const revalidate = 900;

export default async function Home() {
  // The hero sells the ambition; this carries the actual position. It reads
  // from the live ledger so it can never drift from /fund, and it renders
  // nothing at all when the ledger is unreachable rather than guessing.
  const fund = await getFundData();
  const down = fund.realizedPnl < 0;

  return (
    <>
      <Masthead />
      <main className="max-w-3xl mx-auto px-6">
        {/* Hero */}
        <section className="text-center mt-5 sm:mt-6">
          <a
            href="/strategies"
            className="reveal group inline-flex items-center gap-2 mb-5 rounded-full border border-neutral-300 px-3.5 py-1.5 text-xs sm:text-sm no-underline hover:no-underline hover:border-neutral-500 transition-colors"
          >
            <span className="rounded-full bg-neutral-900 text-white px-2 py-0.5 text-[10px] uppercase tracking-wide">
              New
            </span>
            <span className="text-neutral-600">Our 2026 investing strategies</span>
            <span aria-hidden className="text-neutral-500 transition-transform group-hover:translate-x-0.5">
              →
            </span>
          </a>
          <h2 className="text-3xl sm:text-5xl leading-[1.15] tracking-tight">
            <span className="reveal reveal-1 block">Generational Wealth</span>
            <span className="reveal reveal-2 block">
              is made by the <em className="italic">bold</em>.
            </span>
          </h2>
          <figure className="mt-5">
            <div className="reveal reveal-3 overflow-hidden -mx-6 w-[calc(100%+3rem)] sm:mx-auto sm:w-full sm:flex sm:justify-center">
              <Image
                src="/miners.webp"
                alt="Two miners tunneling toward diamonds — one turns back just short of the reward"
                width={1500}
                height={1000}
                priority
                className="kenburns w-full h-auto sm:w-auto sm:max-h-[34vh]"
              />
            </div>
            <figcaption className="reveal reveal-4 mt-2 text-sm text-neutral-500 italic">
              A high-risk quantitative firm investing in slots and other casino games.
            </figcaption>
          </figure>

          <div className="reveal reveal-4 mt-4 flex flex-col sm:flex-row items-stretch sm:items-center sm:justify-center gap-3 max-w-xs sm:max-w-none mx-auto">
            <Link
              href="/fund"
              className="group inline-flex items-center justify-center gap-1.5 rounded-full border border-neutral-300 px-6 py-2.5 text-base no-underline hover:no-underline hover:border-neutral-500 transition-colors"
            >
              The fund
              <span aria-hidden className="transition-transform group-hover:translate-x-0.5">→</span>
            </Link>
            <Link
              href="/team"
              className="group inline-flex items-center justify-center gap-1.5 rounded-full border border-neutral-300 px-6 py-2.5 text-base no-underline hover:no-underline hover:border-neutral-500 transition-colors"
            >
              Meet the investment team
              <span aria-hidden className="transition-transform group-hover:translate-x-0.5">→</span>
            </Link>
          </div>

          {/* Live fund position — compact, echoes the fund hero, links to the
              full breakdown. Single teaser (the highlight reel lives on /fund). */}
          {fund.ok && (
            <Link
              href="/fund"
              className="reveal reveal-4 group mt-7 inline-flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1.5 no-underline hover:no-underline"
            >
              <span
                className={`inline-flex items-baseline gap-1.5 text-lg sm:text-xl tabular-nums ${
                  down ? "text-red-600" : "text-emerald-700"
                }`}
              >
                <span aria-hidden className="text-sm">
                  {down ? "▼" : "▲"}
                </span>
                {formatUsd(Math.abs(fund.realizedPnl))}
              </span>
              <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-700">
                {down ? "Loss (Due for a big win)" : "Gain"}
              </span>
              <span className="text-xs text-neutral-400 underline decoration-neutral-300 underline-offset-4 transition-colors group-hover:text-neutral-700 group-hover:decoration-neutral-500">
                See the numbers →
              </span>
            </Link>
          )}
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
