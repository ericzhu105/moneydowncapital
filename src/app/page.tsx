import Image from "next/image";
import Masthead from "@/components/Masthead";
import SiteFooter from "@/components/SiteFooter";

export default function Home() {
  return (
    <>
      <Masthead />
      <main className="max-w-3xl mx-auto px-6">
        {/* Hero */}
        <section className="text-center mt-16">
          <h2 className="reveal text-3xl sm:text-5xl leading-[1.15] tracking-tight">
            <span className="block">Generational Wealth</span>
            <span className="block">
              is made by the{" "}
              <em className="font-bold italic tracking-wide underline decoration-[1.5px] underline-offset-[6px]">
                bold
              </em>
              .
            </span>
          </h2>
          <figure className="mt-10 reveal reveal-2">
            <div className="mx-auto w-full max-w-xl overflow-hidden">
              <Image
                src="/miners-2.png"
                alt="Two miners tunneling toward diamonds — one turns back just short of the reward"
                width={1448}
                height={1086}
                priority
                className="w-full h-auto kenburns"
              />
            </div>
            <figcaption className="mt-3 text-sm text-neutral-500 italic">
              A private investment partnership.
            </figcaption>
          </figure>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
