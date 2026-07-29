"use client";

import { useRef, useState } from "react";
import type { BenchPoint } from "@/lib/benchmark";

type Pt = { t: number; ret: number };

function pct(n: number): string {
  return `${n >= 0 ? "+" : "−"}${Math.abs(n).toFixed(1)}%`;
}

/** Linear-interpolate a normalized series' return at position t ∈ [0,1]. */
function interp(series: Pt[], t: number): number {
  if (series.length === 0) return 0;
  if (t <= series[0].t) return series[0].ret;
  const lastP = series[series.length - 1];
  if (t >= lastP.t) return lastP.ret;
  for (let i = 1; i < series.length; i++) {
    if (t <= series[i].t) {
      const a = series[i - 1];
      const b = series[i];
      const f = (t - a.t) / (b.t - a.t || 1);
      return a.ret + (b.ret - a.ret) * f;
    }
  }
  return lastP.ret;
}

export default function ComparisonChart({
  fund,
  sp,
}: {
  fund: Pt[];
  sp: BenchPoint[];
}) {
  const W = 720;
  const H = 280;
  const padX = 16;
  const padTop = 26;
  const padBottom = 34;

  const allRet = [...fund.map((p) => p.ret), ...sp.map((p) => p.ret), 0];
  const min = Math.min(...allRet);
  const max = Math.max(...allRet);
  const span = max - min || 1;

  const X = (t: number) => padX + t * (W - padX * 2);
  const Y = (r: number) =>
    padTop + (1 - (r - min) / span) * (H - padTop - padBottom);

  const path = (s: Pt[]) => s.map((p) => `${X(p.t)},${Y(p.ret)}`).join(" ");
  const yZero = Y(0);

  const fundEnd = fund[fund.length - 1]?.ret ?? 0;
  const spEnd = sp[sp.length - 1]?.ret ?? 0;
  // The fund's colour follows its result, not its identity — drawing a losing
  // line in the gain colour reads as an up year at a glance.
  const fundColor = fundEnd >= 0 ? "#087a55" : "#b4232c";

  const svgRef = useRef<SVGSVGElement>(null);
  const [hoverT, setHoverT] = useState<number | null>(null);

  function onMove(e: React.PointerEvent) {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return;
    const vbX = ((e.clientX - rect.left) / rect.width) * W;
    const t = Math.max(0, Math.min(1, (vbX - padX) / (W - padX * 2)));
    setHoverT(t);
  }

  const hFund = hoverT != null ? interp(fund, hoverT) : 0;
  const hSp = hoverT != null ? interp(sp, hoverT) : 0;

  return (
    <figure>
      <div className="relative">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto"
          onPointerMove={onMove}
          onPointerLeave={() => setHoverT(null)}
          role="img"
          aria-label="Money Down Capital return versus the S&P 500 over the same period"
        >
          {/* zero baseline */}
          <line
            x1={padX}
            y1={yZero}
            x2={W - padX}
            y2={yZero}
            stroke="#8a8578"
            strokeWidth="1"
            strokeDasharray="4 4"
          />
          <text x={padX} y={yZero - 6} fontSize="11" fill="#6f6a5f">
            Start · 0%
          </text>

          {/* S&P 500 — muted */}
          <polyline
            points={path(sp)}
            fill="none"
            stroke="#8a8a8a"
            strokeWidth="2"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          {/* Money Down — green when up, red when down */}
          <polyline
            points={path(fund)}
            fill="none"
            stroke={fundColor}
            strokeWidth="2.75"
            strokeLinejoin="round"
            strokeLinecap="round"
          />

          {/* hover guide + markers */}
          {hoverT != null && (
            <>
              <line
                x1={X(hoverT)}
                y1={padTop - 8}
                x2={X(hoverT)}
                y2={H - padBottom}
                stroke="#111111"
                strokeWidth="1"
                opacity="0.2"
              />
              <circle cx={X(hoverT)} cy={Y(hSp)} r="4" fill="#8a8a8a" stroke="#f8f7f4" strokeWidth="1.5" />
              <circle cx={X(hoverT)} cy={Y(hFund)} r="4.5" fill={fundColor} stroke="#f8f7f4" strokeWidth="2" />
            </>
          )}

          {/* end labels */}
          <text x={X(1) - 2} y={Y(fundEnd) - 10} textAnchor="end" fontSize="13" fill={fundColor} fontWeight="600">
            Money Down {pct(fundEnd)}
          </text>
          <text x={X(1) - 2} y={Y(spEnd) + 16} textAnchor="end" fontSize="12" fill="#6b6b6b">
            S&P 500 {pct(spEnd)}
          </text>
        </svg>

        {hoverT != null && (
          <div
            className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-[130%] rounded-md bg-neutral-900 px-2.5 py-1.5 text-xs text-white shadow-lg whitespace-nowrap"
            style={{ left: `${(X(hoverT) / W) * 100}%`, top: `${(Y(Math.max(hFund, hSp)) / H) * 100}%` }}
          >
            <div className="tabular-nums">
              <span className={hFund >= 0 ? "text-emerald-400" : "text-red-400"}>
                Money Down
              </span>{" "}
              {pct(hFund)}
            </div>
            <div className="tabular-nums text-neutral-300">S&amp;P 500 {pct(hSp)}</div>
          </div>
        )}
      </div>

      <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm">
        <span className="inline-flex items-center gap-2">
          <span
            className="inline-block w-3 h-3 rounded-sm"
            style={{ background: fundColor }}
            aria-hidden
          />
          <span className="text-neutral-600">Money Down Capital</span>
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="inline-block w-3 h-3 rounded-sm bg-neutral-400" aria-hidden />
          <span className="text-neutral-600">S&amp;P 500</span>
        </span>
      </div>
    </figure>
  );
}
