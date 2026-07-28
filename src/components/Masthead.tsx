import Link from "next/link";
import Image from "next/image";

export const NAV: { label: string; href: string; external?: boolean }[] = [
  { label: "Home", href: "/" },
  { label: "How It Works", href: "/how-it-works" },
  { label: "Investment Strategies", href: "/strategies" },
  { label: "Investment Team", href: "/team" },
  { label: "Community", href: "https://discord.gg/A6vASFpEwp", external: true },
];

export default function Masthead() {
  return (
    <header className="pt-16 text-center max-w-3xl mx-auto px-6">
      <Link href="/" className="inline-block mb-6">
        <Image
          src="/mdc-logo.webp"
          alt="Money Down Capital"
          width={900}
          height={900}
          priority
          className="w-56 sm:w-64 h-auto mx-auto"
        />
      </Link>
      <nav className="flex justify-center flex-wrap gap-x-6 sm:gap-x-10 gap-y-2 text-base sm:text-lg">
        {NAV.map((x) =>
          x.external ? (
            <a key={x.href} href={x.href} target="_blank" rel="noopener noreferrer">
              {x.label}
            </a>
          ) : (
            <Link key={x.href} href={x.href}>
              {x.label}
            </Link>
          )
        )}
      </nav>
      <hr className="mt-6 border-t border-neutral-300" />
    </header>
  );
}
