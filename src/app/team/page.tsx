import Image from "next/image";
import Masthead from "@/components/Masthead";
import SiteFooter from "@/components/SiteFooter";

const MEMBERS = [
  { name: "Eric", role: "Partner", photo: "/team-eric.webp" },
  { name: "Avi", role: "Partner", photo: "/team-avi.webp" },
  { name: "Angela", role: "Partner", photo: "/team-angela.webp" },
  { name: "Darius", role: "Partner", photo: "/team-darius.webp" },
  { name: "Andrew", role: "Partner", photo: "/team-andrew.webp" },
  { name: "Satvik", role: "Partner", photo: "/team-satvik.webp" },
  { name: "Rishid", role: "Partner", photo: "/team-rishid.webp" },
];

export default function TeamPage() {
  return (
    <>
      <Masthead />
      <main className="max-w-3xl mx-auto px-6">
        <h2 className="reveal text-2xl text-center mt-16 mb-12">Investment Team</h2>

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
                <div className="text-lg">{m.name}</div>
                <div className="text-sm text-neutral-500">{m.role}</div>
              </figcaption>
            </figure>
          ))}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
