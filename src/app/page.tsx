import Image from "next/image";
import Masthead from "@/components/Masthead";
import SiteFooter from "@/components/SiteFooter";

export default function Home() {
  return (
    <>
      <Masthead />
      <main className="max-w-3xl mx-auto px-6">
        {/* Hero */}
        <section className="text-center mt-8 sm:mt-10">
          <h2 className="text-3xl sm:text-5xl leading-[1.15] tracking-tight">
            <span className="reveal reveal-1 block">Generational Wealth</span>
            <span className="reveal reveal-2 block">
              is made by the <em className="italic">bold</em>.
            </span>
          </h2>
          <figure className="mt-6">
            <div className="reveal reveal-3 mx-auto w-full max-w-3xl overflow-hidden">
              <Image
                src="/miners.webp"
                alt="Two miners tunneling toward diamonds — one turns back just short of the reward"
                width={1500}
                height={1000}
                priority
                className="kenburns w-full h-auto"
              />
            </div>
            <figcaption className="reveal reveal-4 mt-3 text-sm text-neutral-500 italic">
              A high-stakes fund for the intrepid few.
            </figcaption>
          </figure>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
