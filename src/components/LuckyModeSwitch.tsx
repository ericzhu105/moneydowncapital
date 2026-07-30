"use client";

import { useMemo, useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";

// Fixed trajectories for the payout coins — a spread of angles and heights so
// the burst looks scattered rather than a tidy fan. --cx/--cy/--cr feed the
// coinBurst keyframe; the small delay stagger makes them leave in a ripple.
const COINS = [
  { cx: "-26px", cy: "-30px", cr: "-150deg", delay: 0 },
  { cx: "-13px", cy: "-40px", cr: "120deg", delay: 45 },
  { cx: "1px", cy: "-36px", cr: "-90deg", delay: 20 },
  { cx: "12px", cy: "-42px", cr: "165deg", delay: 60 },
  { cx: "24px", cy: "-30px", cr: "-125deg", delay: 12 },
  { cx: "18px", cy: "-22px", cr: "85deg", delay: 80 },
  { cx: "-20px", cy: "-24px", cr: "110deg", delay: 70 },
];

// Slot machine bits. Each reel is a column of symbols ending on the jackpot 7,
// scrolled up by the reelSpin keyframe and eased to a stop.
const REEL_ITEM = 30; // px per symbol cell (and the reel window height)
const REEL_WIDTH = 26; // px
const SLOT_SYMBOLS = ["🍒", "💎", "🔔", "⭐", "🍋", "🍉", "🎰"];
const JACKPOT = "7️⃣";
// The three reels stop left-to-right; the coins pay out just after the last one
// lands, so the burst reads as the consequence of hitting 7-7-7.
const REEL_LENGTHS = [18, 22, 26];
const REEL_DURATIONS = [780, 1010, 1240];
const COIN_BASE_DELAY = 1180;

function buildReel(len: number): string[] {
  const cells = Array.from(
    { length: len - 1 },
    () => SLOT_SYMBOLS[Math.floor(Math.random() * SLOT_SYMBOLS.length)],
  );
  cells.push(JACKPOT);
  return cells;
}

/**
 * The payout: a mini slot machine pops above the toggle, the three reels spin
 * down and settle on 7-7-7, then a spray of gold coins bursts from the switch.
 * Rendered under a remounting key so it replays on every OFF→ON, and always
 * pointer-events-none so it never intercepts the click.
 */
function PayoutFx() {
  const reels = useMemo(() => REEL_LENGTHS.map(buildReel), []);

  return (
    <>
      {/* Slot machine, centred above the pill (dir=ltr keeps it steady in the
          RTL Hebrew on-state). */}
      <span
        dir="ltr"
        className="slot-card absolute bottom-full left-1/2 z-50 mb-2 flex items-stretch gap-1 rounded-xl border border-amber-300 bg-white px-1.5 py-1.5 shadow-lg"
      >
        {reels.map((reel, i) => (
          <span
            key={i}
            className="relative overflow-hidden rounded-md border border-amber-200 bg-[#fbf7ec]"
            style={{ height: REEL_ITEM, width: REEL_WIDTH }}
          >
            <span
              className="slot-reel block"
              style={
                {
                  animationDuration: `${REEL_DURATIONS[i]}ms`,
                  "--reel-end": `-${(reel.length - 1) * REEL_ITEM}px`,
                } as React.CSSProperties
              }
            >
              {reel.map((s, j) => (
                <span
                  key={j}
                  className="flex items-center justify-center text-lg leading-none"
                  style={{ height: REEL_ITEM }}
                >
                  {s}
                </span>
              ))}
            </span>
          </span>
        ))}
      </span>

      {/* Coins, bursting from the switch after the reels land. */}
      <span className="absolute inset-0 z-10 overflow-visible">
        {COINS.map((c, i) => (
          <span
            key={i}
            className="lucky-coin absolute left-1/2 top-1/2 -ml-1.5 -mt-1.5 flex h-3 w-3 items-center justify-center rounded-full text-[7px] font-bold text-amber-900 shadow-sm ring-1 ring-amber-600/40"
            style={
              {
                background:
                  "radial-gradient(circle at 32% 30%, #fef3c7, #fbbf24 55%, #d97706)",
                "--cx": c.cx,
                "--cy": c.cy,
                "--cr": c.cr,
                animationDelay: `${COIN_BASE_DELAY + c.delay}ms`,
              } as React.CSSProperties
            }
          >
            $
          </span>
        ))}
      </span>
    </>
  );
}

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

      {/* Payout — slot spin + coin burst on OFF→ON, keyed so it replays every
          time. pointer-events-none so it never eats the click; nothing is
          clipped, so the machine and coins are free to sit outside the pill. */}
      {payout > 0 && (
        <span
          key={payout}
          aria-hidden
          className="pointer-events-none absolute inset-0 overflow-visible"
        >
          <PayoutFx />
        </span>
      )}
    </button>
  );
}
