"use client";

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

  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={accessibleLabel}
      title={accessibleLabel}
      onClick={() => {
        toggleLanguage();
        onToggled?.();
      }}
      className={[
        // Matches the "Become an LP" pill it sits beside, so the pair reads as
        // two controls of equal standing rather than a button and a widget.
        "group inline-flex shrink-0 items-center rounded-full border transition-colors",
        on
          ? "border-neutral-900"
          : "border-neutral-300 hover:border-neutral-500",
        block
          ? "w-full justify-between px-6 py-3 text-xl"
          : "gap-2.5 px-4 py-1 text-base",
      ].join(" ")}
    >
      <span>{on ? "מצב מזל" : "Lucky Mode"}</span>
      {/* The knob is placed with flex rather than a transform, so it sits at the
          inline end in both directions — in Hebrew the page is RTL and a
          hard-coded translate would push it the wrong way. */}
      <span
        aria-hidden
        className={[
          "flex shrink-0 items-center rounded-full border transition-colors",
          on
            ? "justify-end border-neutral-900 bg-neutral-900"
            : "justify-start border-neutral-400 bg-transparent",
          block ? "h-6 w-11 p-[3px]" : "h-[18px] w-8 p-[2px]",
        ].join(" ")}
      >
        <span
          className={[
            "block rounded-full transition-colors",
            on ? "bg-white" : "bg-neutral-500",
            block ? "h-[18px] w-[18px]" : "h-3 w-3",
          ].join(" ")}
        />
      </span>
    </button>
  );
}
