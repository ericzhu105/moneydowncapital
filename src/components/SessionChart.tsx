"use client";

import { useEffect, useRef, useState } from "react";
import type { TimelineSession } from "@/lib/reports";

// Sessions are self-contained — each opens and closes its own bankroll — so this
// plots session P&L against a $0 baseline rather than a running NAV. The wash
// above the line is profit, below it is loss; direction plus the signed label
// carries the reading, so the green/red pair never stands alone.
const GAIN = "#087a55";
const LOSS = "#b4232c";
const INK = "#3a352c";
const SURFACE = "#f8f7f4";

const MAX_W = 720;
const MIN_W = 320;
const H = 300;
const PAD = { top: 30, right: 22, bottom: 40, left: 58 };

function usd(n: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n);
}

/** Signed, compact axis/label money: +$338, −$9.5K. */
function compact(n: number, signed = false): string {
  const abs = Math.abs(n);
  const body =
    abs >= 1000
      ? `$${(abs / 1000).toFixed(abs % 1000 === 0 ? 0 : 1)}K`
      : `$${abs.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
  if (!signed) return n < 0 ? `−${body}` : body;
  return `${n < 0 ? "−" : "+"}${body}`;
}

/** A domain that contains zero and lands on round tick values. */
function niceScale(values: number[]): { min: number; max: number; step: number } {
  const lo = Math.min(0, ...values);
  const hi = Math.max(0, ...values);
  const range = hi - lo || 1;
  const rough = range / 5;
  const mag = Math.pow(10, Math.floor(Math.log10(rough)));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= rough) ?? mag * 10;
  return {
    min: Math.floor(lo / step) * step,
    max: Math.ceil(hi / step) * step,
    step,
  };
}

export default function SessionChart({
  timeline,
}: {
  timeline: TimelineSession[];
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [hover, setHover] = useState<number | null>(null);
  // Track the rendered width so one SVG unit stays ≈ one CSS pixel. Without
  // this a fixed viewBox squeezes the axis text down to ~6px on a phone.
  const [W, setW] = useState(MAX_W);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      const width = entry.contentRect.width;
      if (width > 0) setW(Math.max(MIN_W, Math.min(MAX_W, Math.round(width))));
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const PLOT_W = W - PAD.left - PAD.right;
  const PLOT_H = H - PAD.top - PAD.bottom;

  const scale = niceScale(timeline.map((s) => s.pnl));
  const span = scale.max - scale.min || 1;
  const y = (v: number) => PAD.top + (1 - (v - scale.min) / span) * PLOT_H;
  const yZero = y(0);

  const last = timeline.length - 1;
  const x = (i: number) =>
    last === 0 ? PAD.left + PLOT_W / 2 : PAD.left + (i * PLOT_W) / last;

  const line = timeline.map((s, i) => `${x(i)},${y(s.pnl)}`).join(" ");
  const area = `${x(0)},${yZero} ${line} ${x(last)},${yZero}`;

  const ticks: number[] = [];
  for (let v = scale.min; v <= scale.max + scale.step / 2; v += scale.step) {
    ticks.push(Math.round(v * 100) / 100);
  }

  // Label selectively: the best session, the worst, and the most recent.
  const best = timeline.reduce((a, b) => (b.pnl > a.pnl ? b : a), timeline[0]);
  const worst = timeline.reduce((a, b) => (b.pnl < a.pnl ? b : a), timeline[0]);
  const labelled = new Set(
    [best?.id, worst?.id, timeline.at(-1)?.id].filter(Boolean) as string[],
  );

  // Thin out date ticks once they stop fitting side by side (~78px each).
  const dateEvery = Math.max(
    1,
    Math.ceil(78 / (last === 0 ? PLOT_W : PLOT_W / last)),
  );

  function onMove(e: React.PointerEvent) {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return;
    const localX = ((e.clientX - rect.left) / rect.width) * W;
    const i = Math.round(((localX - PAD.left) / (PLOT_W || 1)) * last);
    setHover(Math.max(0, Math.min(last, i)));
  }

  const active = hover != null ? timeline[hover] : null;
  const activeReturn =
    active && active.opening ? (active.pnl / active.opening) * 100 : null;
  // Keep the tooltip inside the figure at the first and last points.
  const activeFrac = active ? x(hover as number) / W : 0.5;
  const tooltipAlign =
    activeFrac < 0.18
      ? "translate-x-0"
      : activeFrac > 0.82
        ? "-translate-x-full"
        : "-translate-x-1/2";

  return (
    <figure className="mt-6">
      <div ref={wrapRef} className="relative">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto touch-none"
          onPointerMove={onMove}
          onPointerLeave={() => setHover(null)}
          role="img"
          aria-label="Profit or loss for each investing session, plotted against a zero baseline"
        >
          <defs>
            <clipPath id="sc-above">
              <rect x="0" y="0" width={W} height={yZero} />
            </clipPath>
            <clipPath id="sc-below">
              <rect x="0" y={yZero} width={W} height={H - yZero} />
            </clipPath>
          </defs>

          {/* gridlines — hairline, solid, recessive */}
          {ticks.map((t) => (
            <g key={t}>
              <line
                x1={PAD.left}
                y1={y(t)}
                x2={W - PAD.right}
                y2={y(t)}
                stroke={t === 0 ? "#b8b2a4" : "#e4dfd4"}
                strokeWidth="1"
              />
              <text
                x={PAD.left - 10}
                y={y(t) + 4}
                textAnchor="end"
                fontSize="11"
                fill="#6f6a5f"
                style={{ fontVariantNumeric: "tabular-nums" }}
              >
                {compact(t)}
              </text>
            </g>
          ))}

          {/* profit wash above the baseline, loss wash below */}
          <polygon points={area} fill={GAIN} opacity="0.12" clipPath="url(#sc-above)" />
          <polygon points={area} fill={LOSS} opacity="0.12" clipPath="url(#sc-below)" />

          <polyline
            points={line}
            fill="none"
            stroke={INK}
            strokeWidth="2"
            strokeLinejoin="round"
            strokeLinecap="round"
          />

          {/* hover crosshair */}
          {active && (
            <line
              x1={x(hover as number)}
              y1={PAD.top}
              x2={x(hover as number)}
              y2={H - PAD.bottom}
              stroke={INK}
              strokeWidth="1"
              opacity="0.25"
            />
          )}

          {timeline.map((s, i) => {
            const color = s.pnl >= 0 ? GAIN : LOSS;
            const isHover = hover === i;
            return (
              <g key={s.id}>
                <circle
                  cx={x(i)}
                  cy={y(s.pnl)}
                  r={isHover ? 5.5 : 4.5}
                  fill={color}
                  stroke={SURFACE}
                  strokeWidth="2"
                />
                {(labelled.has(s.id) || isHover) && (
                  <text
                    x={x(i)}
                    y={s.pnl >= 0 ? y(s.pnl) - 12 : y(s.pnl) + 20}
                    textAnchor={i === last ? "end" : i === 0 ? "start" : "middle"}
                    fontSize="12"
                    fill={color}
                    style={{ fontVariantNumeric: "tabular-nums" }}
                  >
                    {compact(s.pnl, true)}
                  </text>
                )}
                {i % dateEvery === 0 && (
                  <text
                    x={x(i)}
                    y={H - 14}
                    textAnchor={i === last ? "end" : i === 0 ? "start" : "middle"}
                    fontSize="12"
                    fill="#6f6a5f"
                  >
                    {s.date}
                  </text>
                )}
              </g>
            );
          })}
        </svg>

        {active && (
          <div
            className={`pointer-events-none absolute z-10 -translate-y-[115%] whitespace-nowrap rounded-md bg-neutral-900 px-2.5 py-1.5 text-xs text-white shadow-lg ${tooltipAlign}`}
            style={{
              left: `${(x(hover as number) / W) * 100}%`,
              top: `${(y(active.pnl) / H) * 100}%`,
            }}
          >
            <div className="font-medium">{active.name ?? active.date}</div>
            {active.name && (
              <div className="text-neutral-400">{active.date}</div>
            )}
            <div className="tabular-nums">
              {active.pnl >= 0 ? "+" : "−"}
              {usd(Math.abs(active.pnl))}
              {activeReturn != null &&
                ` · ${activeReturn >= 0 ? "+" : "−"}${Math.abs(activeReturn).toFixed(1)}%`}
            </div>
            <div className="text-neutral-300 tabular-nums">
              {active.opening != null ? usd(active.opening) : "—"} →{" "}
              {active.closing != null ? usd(active.closing) : "—"}
            </div>
          </div>
        )}
      </div>

      <figcaption className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm">
        <span className="inline-flex items-center gap-2">
          <span
            className="inline-block h-3 w-3 rounded-sm"
            style={{ background: GAIN }}
            aria-hidden
          />
          <span className="text-neutral-600">Winning session</span>
          <span className="text-neutral-400">above $0</span>
        </span>
        <span className="inline-flex items-center gap-2">
          <span
            className="inline-block h-3 w-3 rounded-sm"
            style={{ background: LOSS }}
            aria-hidden
          />
          <span className="text-neutral-600">Losing session</span>
          <span className="text-neutral-400">below $0</span>
        </span>
      </figcaption>
    </figure>
  );
}
