import Image from "next/image";
import Masthead from "@/components/Masthead";
import SiteFooter from "@/components/SiteFooter";

const STRATEGIES = [
  {
    k: "01",
    t: "The Screen Scratching Method",
    d: "Our flagship edge. We have mapped the precise angles and pressure at which to scratch the screen mid-spin to coax the reels toward maximum payouts, a technique refined over tens of thousands of hours at the screen.",
    photo: "/screen-scratching-2.png",
    w: 1543,
    h: 1019,
  },
  {
    k: "02",
    t: "The Cleansing Method",
    d: "When one of our devices doesn't produce max wins, we cleanse it. Sacred Himalayan goats are brought in to urinate over it, purging the losing streak and restoring the rig to peak win-producing condition.",
    photo: "/goat-baptism.png",
    w: 1402,
    h: 1122,
  },
  {
    k: "03",
    t: "The VPN Strategy",
    d: "Location is everything. We route every session through the optimal jurisdictions, often obscure African provinces, to maximize wins.",
    photo: "/vpn-strategy-3.png",
    w: 1254,
    h: 1254,
  },
];

export default function StrategiesPage() {
  return (
    <>
      <Masthead />
      <main className="max-w-3xl mx-auto px-6">
        <h2 className="text-2xl text-center mt-16 mb-4">Investment Strategies</h2>
        <p className="text-center text-neutral-500 italic mb-16 max-w-xl mx-auto">
          A handful of proprietary methods, each earned the hard way.
        </p>

        <div className="space-y-20">
          {STRATEGIES.map((s, i) => (
            <article
              key={s.k}
              className={`flex flex-col gap-8 items-center md:items-start ${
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
                    className="w-auto h-auto max-h-[520px] max-w-full mx-auto border border-neutral-300"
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
      </main>
      <SiteFooter />
    </>
  );
}
