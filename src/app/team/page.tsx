import Image from "next/image";
import Masthead from "@/components/Masthead";
import SiteFooter from "@/components/SiteFooter";

const MEMBERS = [
  { name: "Eric", role: "Partner", photo: "/eric.png" },
  { name: "Avi", role: "Partner", photo: "/avi-clean.png" },
  { name: "Angela", role: "Partner", photo: "/tyrone.png" },
  { name: "Darius", role: "Partner", photo: "/darius.png" },
  { name: "Andrew", role: "Partner", photo: "/andrew.png" },
  { name: "Satvik", role: "Partner", photo: "/satvik.png" },
];

export default function TeamPage() {
  return (
    <>
      <Masthead />
      <main className="max-w-3xl mx-auto px-6">
        <h2 className="text-2xl text-center mt-16 mb-12">Investment Team</h2>

        <div className="flex flex-wrap justify-center gap-8">
          {MEMBERS.map((m, i) => (
            <figure key={i} className="text-center w-36 sm:w-40 lg:w-44">
              {m.photo ? (
                <Image
                  src={m.photo}
                  alt={m.name}
                  width={300}
                  height={300}
                  className="w-full aspect-square object-cover border border-neutral-300"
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
