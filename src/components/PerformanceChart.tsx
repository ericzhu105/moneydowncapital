"use client";

import { useRef, useState } from "react";
import type { TimelineSession } from "@/lib/reports";

function fmt(n: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n);
}

export default function PerformanceChart({
  timeline,
  capital,
  current,
}: {
  timeline: TimelineSession[];
  capital: number;
  current?: number;
}) {
  // Start from the capital line, then extend through each session's closing NAV.
  const points: { label: string; value: number }[] = [
    { label: "Capital in", value: capital },
  ];
  let running = capital;
  for (const s of timeline) {
    const v = s.closing ?? running + s.pnl;
    running = v;
    points.push({ label: s.date, value: v });
  }
  // Close the line on the current fund size so the chart matches the headline.
  if (current != null && Math.abs(current - running) > 0.005) {
    points.push({ label: "Now", value: current });
    running = current;
  }

  const W = 720;
  const H = 260;
  const padX = 14;
  const padTop = 24;
  const padBottom = 34;
  const values = points.map((p) => p.value);
  const min = Math.min(...values, capital);
  const max = Math.max(...values, capital);
  const span = max - min || 1;

  const x = (i: number) =>
    padX + (i * (W - padX * 2)) / Math.max(points.length - 1, 1);
  const y = (v: number) =>
    padTop + (1 - (v - min) / span) * (H - padTop - padBottom);

  const yBase = y(capital);
  const linePts = points.map((p, i) => `${x(i)},${y(p.value)}`).join(" ");
  const areaPts = `${x(0)},${yBase} ${linePts} ${x(points.length - 1)},${yBase}`;
  const last = points.length - 1;
  const lastVal = points[last].value;
  const up = lastVal >= capital;

  const svgRef = useRef<SVGSVGElement>(null);
  const [hover, setHover] = useState<number | null>(null);

  function onMove(e: React.PointerEvent) {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return;
    const vbX = ((e.clientX - rect.left) / rect.width) * W;
    let idx = Math.round(
      ((vbX - padX) / (W - padX * 2)) * Math.max(points.length - 1, 1),
    );
    idx = Math.max(0, Math.min(last, idx));
    setHover(idx);
  }

  const hp = hover != null ? points[hover] : null;
  const delta = hp ? hp.value - capital : 0;

  return (
    <figure>
      <div className="relative">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto"
          onPointerMove={onMove}
          onPointerLeave={() => setHover(null)}
          role="img"
          aria-label="Fund value across investing sessions, relative to capital invested"
        >
          <defs>
            <clipPath id="pc-above">
              <rect x="0" y="0" width={W} height={yBase} />
            </clipPath>
            <clipPath id="pc-below">
              <rect x="0" y={yBase} width={W} height={H - yBase} />
            </clipPath>
          </defs>
          {/* profit zone (green) above capital; red zone below */}
          <polygon points={areaPts} fill="#087a55" opacity="0.16" clipPath="url(#pc-above)" />
          <polygon points={areaPts} fill="#b4232c" opacity="0.14" clipPath="url(#pc-below)" />
          {/* capital baseline */}
          <line
            x1={padX}
            y1={yBase}
            x2={W - padX}
            y2={yBase}
            stroke="#9a9a9a"
            strokeWidth="1"
            strokeDasharray="4 4"
          />
          <text x={padX} y={yBase - 6} fontSize="11" fill="#9a9a9a">
            Capital in · {fmt(capital)}
          </text>
          {/* NAV line */}
          <polyline
            points={linePts}
            fill="none"
            stroke={up ? "#087a55" : "#b4232c"}
            strokeWidth="2.5"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          {/* hover guide + marker */}
          {hp && (
            <>
              <line
                x1={x(hover as number)}
                y1={padTop - 8}
                x2={x(hover as number)}
                y2={H - padBottom}
                stroke="#111111"
                strokeWidth="1"
                opacity="0.22"
              />
              <circle
                cx={x(hover as number)}
                cy={y(hp.value)}
                r="4.5"
                fill={up ? "#087a55" : "#b4232c"}
                stroke="#f8f7f4"
                strokeWidth="2"
              />
            </>
          )}
          {/* persistent end marker + label (hidden while hovering the end) */}
          {hover !== last && (
            <>
              <circle cx={x(last)} cy={y(lastVal)} r="4" fill={up ? "#087a55" : "#b4232c"} />
              <text x={x(last)} y={y(lastVal) - 10} textAnchor="end" fontSize="13" fill="#111111">
                {fmt(lastVal)}
              </text>
            </>
          )}
          {/* x-axis: first + last labels */}
          <text x={padX} y={H - 12} fontSize="12" fill="#9a9a9a">
            {points[0].label}
          </text>
          <text x={W - padX} y={H - 12} textAnchor="end" fontSize="12" fill="#9a9a9a">
            {points[last].label}
          </text>
        </svg>

        {/* HTML tooltip, positioned over the responsive SVG */}
        {hp && (
          <div
            className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-[135%] rounded-md bg-neutral-900 px-2.5 py-1.5 text-xs text-white shadow-lg whitespace-nowrap"
            style={{
              left: `${(x(hover as number) / W) * 100}%`,
              top: `${(y(hp.value) / H) * 100}%`,
            }}
          >
            <div className="font-medium tabular-nums">{fmt(hp.value)}</div>
            <div className="text-neutral-300">
              {hp.label}
              {(hover as number) > 0 && (
                <>
                  {" · "}
                  {delta >= 0 ? "+" : "−"}
                  {fmt(Math.abs(delta))} vs capital
                </>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm">
        <span className="inline-flex items-center gap-2">
          <span className="inline-block w-3 h-3 rounded-sm bg-emerald-600" aria-hidden />
          <span className="text-neutral-600">Profit zone</span>
          <span>above capital</span>
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="inline-block w-3 h-3 rounded-sm bg-red-600" aria-hidden />
          <span className="text-neutral-600">Red zone</span>
          <span>below capital</span>
        </span>
      </div>
    </figure>
  );
}
