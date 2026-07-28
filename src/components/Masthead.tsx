"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export const NAV: { label: string; href: string; external?: boolean }[] = [
  { label: "Home", href: "/" },
  { label: "The Fund", href: "/fund" },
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

  // Lock background scroll while the full-screen menu is open
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className="pt-10 sm:pt-16 max-w-4xl mx-auto px-6">
      <div className="flex items-center justify-between sm:justify-center gap-3">
        <Link href="/" onClick={() => setOpen(false)}>
          <h1 className="text-2xl sm:text-4xl whitespace-nowrap">Money Down Capital</h1>
        </Link>

        {/* Hamburger — mobile only */}
        <button
          type="button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="sm:hidden shrink-0 rounded-md border border-neutral-400 p-1.5 text-neutral-900 hover:border-neutral-600 active:bg-neutral-100 transition-colors"
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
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

      {/* Mobile full-screen menu overlay */}
      {open && (
        <div className="sm:hidden fixed inset-0 z-50 bg-[#f8f7f4] flex flex-col">
          <div className="flex items-center justify-between px-6 pt-10">
            <Link
              href="/"
              onClick={() => setOpen(false)}
              className="text-[1.75rem] no-underline hover:no-underline"
            >
              Money Down Capital
            </Link>
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => setOpen(false)}
              className="-mr-2 p-2 text-neutral-800"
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
                <line x1="5" y1="5" x2="19" y2="19" />
                <line x1="19" y1="5" x2="5" y2="19" />
              </svg>
            </button>
          </div>

          <nav className="flex-1 flex flex-col justify-center px-8 gap-2 text-2xl">
            {NAV.map((x) => (
              <NavLink
                key={x.href}
                item={x}
                onClick={() => setOpen(false)}
                className="reveal block py-3 no-underline hover:no-underline"
              />
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
