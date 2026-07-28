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
      </main>
      <SiteFooter />
    </>
  );
}
