import Link from "next/link";

export const NAV: { label: string; href: string; external?: boolean }[] = [
  { label: "Home", href: "/" },
  { label: "Investment Strategies", href: "/strategies" },
  { label: "How It Works", href: "/how-it-works" },
  { label: "Investment Team", href: "/team" },
  { label: "Community", href: "https://discord.gg/A6vASFpEwp", external: true },
  {
    label: "Become an LP",
    href: "https://docs.google.com/forms/d/e/1FAIpQLSfXt8lKdqxAysN_iPag-AoNEcSqyNWiSwDxKHwHZBLreHM3Ew/viewform?usp=header",
    external: true,
  },
];

export default function Masthead() {
  return (
    <header className="pt-10 sm:pt-16 text-center max-w-4xl mx-auto px-6">
      <Link href="/">
        <h1 className="text-[1.75rem] sm:text-4xl mb-5 sm:mb-6">Money Down Capital</h1>
      </Link>
      <nav className="flex justify-center flex-wrap gap-x-5 sm:gap-x-7 gap-y-1 text-base">
        {NAV.map((x) =>
          x.external ? (
            <a
              key={x.href}
              href={x.href}
              target="_blank"
              rel="noopener noreferrer"
              className="py-1"
            >
              {x.label}
            </a>
          ) : (
            <Link key={x.href} href={x.href} className="py-1">
              {x.label}
            </Link>
          )
        )}
      </nav>
      <hr className="mt-5 sm:mt-6 border-t border-neutral-300" />
    </header>
  );
}
