"use client";

import { useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";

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
  const [bump, setBump] = useState(0);

  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={accessibleLabel}
      title={accessibleLabel}
      onClick={() => {
        // Bump re-keys the inner knob so the stretch replays on every flip;
        // starting at 0 (and only animating once bumped) keeps it still on load.
        setBump((n) => n + 1);
        toggleLanguage();
        onToggled?.();
      }}
      className={[
        // Matches the "Become an LP" pill it sits beside, so the pair reads as
        // two controls of equal standing rather than a button and a widget.
        // A tiny press-in on tap gives the toggle a physical, tactile feel.
        "group inline-flex shrink-0 items-center rounded-full border transition-[border-color,transform] duration-200 active:scale-[0.97]",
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
          is RTL Hebrew. Two layers: the wrapper carries the slide + press-squish
          (transform), the inner circle carries colour + the liquid stretch
          (a keyframe), so the two transforms never collide. */}
      <span
        aria-hidden
        dir="ltr"
        className={[
          "flex shrink-0 items-center rounded-full border transition-colors duration-300 ease-out",
          on ? "border-neutral-900 bg-neutral-900" : "border-neutral-400 bg-transparent",
          block ? "h-6 w-11 p-[3px]" : "h-[18px] w-8 p-[2px]",
        ].join(" ")}
      >
        <span
          className={[
            "block will-change-transform",
            "transition-transform duration-[380ms] ease-[cubic-bezier(0.5,0,0.15,1)] group-active:scale-90",
            on
              ? block ? "translate-x-5" : "translate-x-4"
              : "translate-x-0",
            block ? "h-[18px] w-[18px]" : "h-3 w-3",
          ].join(" ")}
        >
          <span
            key={bump}
            className={[
              "block h-full w-full rounded-full shadow-[0_1px_2px_rgba(0,0,0,0.22)] transition-colors duration-300",
              on ? "bg-white" : "bg-neutral-500",
              bump > 0 ? "knob-stretch" : "",
            ].join(" ")}
          />
        </span>
      </span>
    </button>
  );
}
