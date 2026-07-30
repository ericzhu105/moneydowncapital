"use client";

import { useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";

// Fixed trajectories for the payout coins — a spread of angles and heights so
// the burst looks scattered rather than a tidy fan. --cx/--cy/--cr feed the
// coinBurst keyframe; the small delay stagger makes them leave in a ripple.
const COINS = [
  { cx: "-26px", cy: "-30px", cr: "-150deg", delay: "0ms" },
  { cx: "-13px", cy: "-40px", cr: "120deg", delay: "45ms" },
  { cx: "1px", cy: "-36px", cr: "-90deg", delay: "20ms" },
  { cx: "12px", cy: "-42px", cr: "165deg", delay: "60ms" },
  { cx: "24px", cy: "-30px", cr: "-125deg", delay: "12ms" },
  { cx: "18px", cy: "-22px", cr: "85deg", delay: "80ms" },
  { cx: "-20px", cy: "-24px", cr: "110deg", delay: "70ms" },
];

/**
 * "Lucky Mode" is the house name for the language switch: off is English, on is
 * Hebrew. It reads as a switch rather than an EN/עברית segmented control because
 * there is one thing being turned on, not two peers being chosen between.
 *
 * The control lives in the masthead — in the desktop nav beside "Become an LP",
 * and inside the mobile menu — rather than floating over the page. Every route
 * renders the masthead, so the switch stays reachable everywhere.
 *
 * Two notes on the copy:
 *
 * - The visible label is chosen here rather than run through the translation
 *   table, so no mapping changes. Hebrew is the on state, so the label being
 *   Hebrew is itself part of the state read.
 * - The accessible name reuses the two strings the table already carries
 *   ("Translate to Hebrew" / "Switch to English"), which means the switch
 *   announces itself in the language the visitor is currently reading.
 */
export default function LuckyModeSwitch({
  variant = "inline",
  onToggled,
}: {
  /** `inline` sits in the desktop nav; `block` fills a row in the mobile menu. */
  variant?: "inline" | "block";
  onToggled?: () => void;
}) {
  const { language, toggleLanguage } = useLanguage();
  const on = language === "he";
  const accessibleLabel = on ? "Switch to English" : "Translate to Hebrew";
  const block = variant === "block";

  // Bumps on every OFF→ON flip; re-keys the coin overlay so the payout replays.
  const [payout, setPayout] = useState(0);

  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={accessibleLabel}
      title={accessibleLabel}
      onClick={() => {
        // `on` is the pre-toggle state, so !on means we're turning it on — the
        // only direction that pays out. Turning Lucky Mode off is quiet.
        if (!on) setPayout((n) => n + 1);
        toggleLanguage();
        onToggled?.();
      }}
      className={[
        // Matches the "Become an LP" pill it sits beside, so the pair reads as
        // two controls of equal standing rather than a button and a widget.
        // `relative` anchors the coin burst; a tiny press-in adds tactility.
        "group relative inline-flex shrink-0 items-center rounded-full border transition-[border-color,transform] duration-200 active:scale-[0.97]",
        on
          ? "border-neutral-900"
          : "border-neutral-300 hover:border-neutral-500",
        block
          ? "w-full justify-between px-6 py-3 text-xl"
          : "gap-2.5 px-4 py-1 text-base",
      ].join(" ")}
    >
      <span>{on ? "מצב מזל" : "Lucky Mode"}</span>
      {/* The track is pinned to dir="ltr" so the knob's slide is a stable
          physical transform (off → left, on → right) even when the page itself
          is RTL Hebrew. A springy easing gives the knob a little overshoot as it
          lands — the animation the switch was missing when it moved by flex
          alignment, which can't transition. */}
      <span
        aria-hidden
        dir="ltr"
        className={[
          "flex shrink-0 items-center rounded-full border transition-colors duration-300",
          on ? "border-neutral-900 bg-neutral-900" : "border-neutral-400 bg-transparent",
          block ? "h-6 w-11 p-[3px]" : "h-[18px] w-8 p-[2px]",
        ].join(" ")}
      >
        <span
          className={[
            "block rounded-full",
            "transition-[transform,background-color] duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)]",
            on
              ? `bg-white ${block ? "translate-x-5" : "translate-x-4"}`
              : "translate-x-0 bg-neutral-500",
            block ? "h-[18px] w-[18px]" : "h-3 w-3",
          ].join(" ")}
        />
      </span>

      {/* Payout — a spray of gold coins on OFF→ON, keyed so it replays every
          time. pointer-events-none so it never eats the click; the coins are
          free to fly outside the pill since the button isn't clipped. */}
      {payout > 0 && (
        <span
          key={payout}
          aria-hidden
          className="pointer-events-none absolute inset-0 z-10 overflow-visible"
        >
          {COINS.map((c, i) => (
            <span
              key={i}
              className="lucky-coin absolute left-1/2 top-1/2 flex h-3 w-3 -ml-1.5 -mt-1.5 items-center justify-center rounded-full text-[7px] font-bold text-amber-900 shadow-sm ring-1 ring-amber-600/40"
              style={{
                background:
                  "radial-gradient(circle at 32% 30%, #fef3c7, #fbbf24 55%, #d97706)",
                ["--cx" as string]: c.cx,
                ["--cy" as string]: c.cy,
                ["--cr" as string]: c.cr,
                animationDelay: c.delay,
              }}
            >
              $
            </span>
          ))}
        </span>
      )}
    </button>
  );
}
