"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import LuckyModeSwitch from "@/components/LuckyModeSwitch";
import { useLanguage } from "@/components/LanguageProvider";
import { DISCORD_INVITE } from "@/lib/links";

type NavItem = { label: string; href: string; external?: boolean };

/**
 * The pages, in reading order. Labels drop the shared "Investment" prefix — two
 * items opening with the same word cannot be told apart at a glance, and it cost
 * the row most of its width. The page headings stay spelled out in full. A
 * "Home" entry leads, so every screen has an explicit way back (the wordmark
 * links there too).
 */
export const NAV: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "The Fund", href: "/fund" },
  { label: "Strategies", href: "/strategies" },
  { label: "Team", href: "/team" },
  { label: "Current LPs", href: "/lps" },
];

/** Off-site destination. This is an action, not a place in the site. */
const COMMUNITY: NavItem = {
  label: "Community",
  href: DISCORD_INVITE,
  external: true,
};

// No "Become an LP" entry: the application form is embedded on the Current LPs
// page, which the nav already lists, so a second nav item pointed at an anchor
// inside a page one item to its left.

function NavLink({
  item,
  className,
  onClick,
}: {
  item: NavItem;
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

/**
 * The wordmark, flanked by flags while Lucky Mode is on — the on-state is
 * Hebrew, so the header dresses for the occasion. Decoration only: aria-hidden
 * keeps the accessible name of the home link as the plain wordmark.
 */
function Wordmark({ className }: { className?: string }) {
  const { language } = useLanguage();
  const lucky = language === "he";
  return (
    <span className={className}>
      {/* The spaces sit outside the animated spans — inside an inline-block they
          would rotate with the flag and jitter the gap. */}
      {lucky && (
        <>
          <span aria-hidden className="flag-wave">
            🇮🇱
          </span>{" "}
        </>
      )}
      Money Down Capital
      {lucky && (
        <>
          {" "}
          <span aria-hidden className="flag-wave flag-wave-lag">
            🇮🇱
          </span>
        </>
      )}
    </span>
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
    // pt-16 on mobile existed to clear the language control that used to float
    // at the top right. Lucky Mode is in the nav now, so the header sits back up
    // under the announcement bar instead of leaving a band of empty space.
    <header className="pt-8 max-w-4xl mx-auto px-6">
      <div className="flex items-center justify-between sm:justify-center gap-3">
        <Link href="/" onClick={() => setOpen(false)}>
          <h1 className="text-2xl sm:text-4xl whitespace-nowrap">
            <Wordmark />
          </h1>
        </Link>

        <div className="flex shrink-0 items-center gap-2 sm:hidden">
          {/* Hamburger — mobile only */}
          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="shrink-0 rounded-md border border-neutral-400 p-1.5 text-neutral-900 hover:border-neutral-600 active:bg-neutral-100 transition-colors"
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
      </div>

      {/* Desktop nav — the pages, then a rule, then what sits outside them:
          Community off-site, and Lucky Mode as a control.

          dir="ltr" pins the layout order so Community and Lucky Mode stay on the
          right even in the RTL Hebrew on-state; without it the whole row
          reverses and the toggle jumps to the left. */}
      <nav
        dir="ltr"
        className="mt-5 hidden flex-wrap items-center justify-center gap-x-7 gap-y-2.5 text-base sm:flex"
      >
        {NAV.map((x) => (
          <NavLink key={x.href} item={x} />
        ))}
        <span aria-hidden className="h-4 w-px bg-neutral-300" />
        <NavLink
          item={COMMUNITY}
          className="text-neutral-600 hover:text-neutral-900 transition-colors"
        />
        <LuckyModeSwitch />
      </nav>

      <hr className="mt-4 sm:mt-5 border-t border-neutral-300" />

      {/* Mobile full-screen menu overlay */}
      {open && (
        <div className="sm:hidden fixed inset-0 z-50 bg-[#f8f7f4] flex flex-col">
          {/* pt no longer has to clear a floating language control. */}
          <div className="flex items-center justify-between px-6 pt-10">
            {/* Wordmark matches the header behind it. At 1.75rem it wrapped to
                two lines once the close button took its space at 320px. */}
            <Link
              href="/"
              onClick={() => setOpen(false)}
              className="text-2xl no-underline hover:no-underline"
            >
              <Wordmark />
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
            <NavLink
              item={COMMUNITY}
              onClick={() => setOpen(false)}
              className="reveal block py-3 no-underline hover:no-underline"
            />
            {/* Lucky Mode sits apart from the pages, and stays open when
                toggled — the page switches language underneath, and closing the
                menu would hide the control that did it. */}
            <div className="reveal mt-5">
              <LuckyModeSwitch variant="block" />
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
