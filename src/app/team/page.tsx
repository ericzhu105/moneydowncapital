import Image from "next/image";
import Masthead from "@/components/Masthead";
import SiteFooter from "@/components/SiteFooter";

const MEMBERS = [
  { name: "Eric", role: "Partner", specialty: "Sugar Rush 1000", photo: "/team-eric.webp" },
  { name: "Avi", role: "Partner", specialty: "Le Bandit", photo: "/team-avi.webp" },
  { name: "Angela", role: "Partner", specialty: "Big Juan Bonanza", photo: "/team-angela.webp" },
  { name: "Darius", role: "Partner", specialty: "Le Digger", photo: "/team-darius.webp" },
  { name: "Andrew", role: "Partner", specialty: "Blackjack", photo: "/team-andrew.webp" },
  { name: "Arul", role: "Partner", specialty: "Indian Baccarat", photo: "/team-arul.webp" },
  { name: "Satvik", role: "Partner", specialty: "Wanted Dead or a Wild", photo: "/team-satvik.webp" },
  { name: "Jaggey", role: "Partner", specialty: "Plinko", photo: "/team-jaggey.webp" },
  { name: "Victor", role: "Partner", specialty: "Big Bass Bonanza", photo: "/team-victor.webp" },
  { name: "Ethan", role: "Partner", specialty: "Roulette", photo: "/team-ethan.webp" },
  { name: "Henry", role: "Partner", specialty: "Blackjack", photo: "/team-henry.webp" },
  { name: "Ryan", role: "Partner", specialty: "Fat Panda", photo: "/team-ryan.webp" },
  // Transparent cutouts rather than plates with the page colour baked in, so the
  // portrait sits on the background instead of in a lighter square of its own.
  // New portraits should be prepared this way — see the Visual Direction section
  // of docs/claude-fund-design-handoff.md.
  { name: "Colm", role: "Partner", specialty: "Clucking Hell", photo: "/team-colm-cutout.webp" },
  { name: "Dick", role: "Partner", specialty: "Dice", photo: "/team-dick.webp" },
];

export default function TeamPage() {
  return (
    <>
      <Masthead />
      <main className="max-w-3xl mx-auto px-6">
        <h2 className="reveal text-2xl text-center mt-16 mb-3">Investment Team</h2>
        <p className="reveal reveal-2 text-center text-neutral-500 italic mb-12 max-w-xl mx-auto">
          Our seasoned investment team.
        </p>

        <div className="flex flex-wrap justify-center gap-8">
          {MEMBERS.map((m, i) => (
            <figure
              key={i}
              className="reveal text-center w-36 sm:w-40 lg:w-44"
              style={{ animationDelay: `${0.06 + i * 0.05}s` }}
            >
              {m.photo ? (
                <Image
                  src={m.photo}
                  alt={m.name}
                  width={800}
                  height={800}
                  className="w-full aspect-square object-cover"
                />
              ) : (
                <div className="w-full aspect-square bg-neutral-100 border border-neutral-300 flex items-center justify-center text-neutral-400 text-xs italic">
                  Photo
                </div>
              )}
              <figcaption className="mt-3">
                <div className="text-lg leading-tight">{m.name}</div>
                <div className="text-sm text-neutral-500">{m.role}</div>
                <div className="mt-3 text-[11px] uppercase tracking-[0.12em] text-neutral-400">
                  Specialty
                </div>
                <div className="mt-1 inline-block rounded-full border border-neutral-300 px-3 py-1 text-xs text-neutral-700 leading-snug">
                  {m.specialty}
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
