"use client";

import Link from "next/link";
import { useState } from "react";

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

function NavLink({
  item,
  className,
  onClick,
}: {
  item: (typeof NAV)[number];
  className?: string;
  onClick?: () => void;
}) {
  if (item.external) {
    return (
      <a
        href={item.href}
        target="_blank"
        rel="noopener noreferrer"
        className={className}
        onClick={onClick}
      >
        {item.label}
      </a>
    );
  }
  return (
    <Link href={item.href} className={className} onClick={onClick}>
      {item.label}
    </Link>
  );
}

export default function Masthead() {
  const [open, setOpen] = useState(false);

  return (
    <header className="pt-10 sm:pt-16 max-w-4xl mx-auto px-6">
      <div className="relative flex items-center justify-center">
        <Link href="/" onClick={() => setOpen(false)}>
          <h1 className="text-[1.75rem] sm:text-4xl">Money Down Capital</h1>
        </Link>

        {/* Hamburger — mobile only */}
        <button
          type="button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="sm:hidden absolute right-0 top-1/2 -translate-y-1/2 -mr-2 p-2 text-neutral-800"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          >
            {open ? (
              <>
                <line x1="5" y1="5" x2="19" y2="19" />
                <line x1="19" y1="5" x2="5" y2="19" />
              </>
            ) : (
              <>
                <line x1="3.5" y1="7" x2="20.5" y2="7" />
                <line x1="3.5" y1="12" x2="20.5" y2="12" />
                <line x1="3.5" y1="17" x2="20.5" y2="17" />
              </>
            )}
          </svg>
        </button>
      </div>

      {/* Desktop nav */}
      <nav className="hidden sm:flex justify-center flex-wrap gap-x-7 gap-y-1 text-base mt-6">
        {NAV.map((x) => (
          <NavLink key={x.href} item={x} />
        ))}
      </nav>

      <hr className="mt-5 sm:mt-6 border-t border-neutral-300" />

      {/* Mobile nav drawer */}
      {open && (
        <nav className="reveal sm:hidden flex flex-col text-lg">
          {NAV.map((x) => (
            <NavLink
              key={x.href}
              item={x}
              onClick={() => setOpen(false)}
              className="block py-3.5 border-b border-neutral-200 last:border-b-0 no-underline hover:no-underline"
            />
          ))}
        </nav>
      )}
    </header>
  );
}
