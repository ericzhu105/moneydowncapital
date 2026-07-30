"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { formatSessionName } from "@/lib/session-label";
import type { Report } from "@/lib/reports";
import { useLanguage } from "@/components/LanguageProvider";
import { searchableText } from "@/lib/i18n";

/** Recent-first: higher fund number, then session, reads as newest on top. */
function recencyKey(report: Report): number {
  const fund = report.title.match(/fund\s*(\d+)/i);
  const session = report.title.match(/s(?:ession)?\s*(\d+)/i);
  return (
    (fund ? parseInt(fund[1], 10) : 0) * 100 +
    (session ? parseInt(session[1], 10) : 0)
  );
}

function metric(report: Report, label: string): string | null {
  return report.metrics.find((m) => m.label === label)?.value ?? null;
}

function toneClass(value: string | null): string {
  if (!value) return "text-neutral-500";
  if (/^\+/.test(value)) return "text-emerald-700";
  if (/^[−-]|^\(/.test(value)) return "text-red-600";
  return "text-neutral-700";
}

export default function ReportsLibrary({ reports }: { reports: Report[] }) {
  const [query, setQuery] = useState("");
  const { language } = useLanguage();

  const sorted = useMemo(
    () => [...reports].sort((a, b) => recencyKey(b) - recencyKey(a)),
    [reports],
  );

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return sorted;
    return sorted.filter((r) =>
      [
        formatSessionName(r.title),
        r.label,
        r.summary,
        ...r.metrics.map((m) => `${m.label} ${m.value}`),
      ]
        .map((value) => searchableText(value, language))
        .join(" ")
        .toLowerCase()
        .includes(needle),
    );
  }, [language, sorted, query]);

  return (
    <div>
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search reports — fund, date, figure…"
        aria-label="Search investor reports"
        className="mb-4 w-full rounded-lg border border-neutral-300 bg-transparent px-3.5 py-2 text-sm placeholder:text-neutral-400 focus:border-neutral-500 focus:outline-none"
      />

      {filtered.length === 0 ? (
        <p className="py-8 text-center text-sm italic text-neutral-500">
          No reports match “{query}”.
        </p>
      ) : (
        <div className="divide-y divide-neutral-200 overflow-hidden rounded-lg border border-neutral-200">
          {filtered.map((r) => {
            const net = metric(r, "Net P&L");
            const ret = metric(r, "Return");
            return (
              <Link
                key={r.id}
                href={r.url}
                className="group flex flex-wrap items-baseline gap-x-4 gap-y-1 px-4 py-3 no-underline transition-colors hover:bg-neutral-50 hover:no-underline"
              >
                <span className="text-[15px] text-neutral-900">
                  {formatSessionName(r.title)}
                </span>
                <span className="text-xs text-neutral-400">{r.label}</span>
                <span className="ml-auto flex items-baseline gap-3 tabular-nums text-sm">
                  {net ? (
                    <>
                      <span className={toneClass(net)}>{net}</span>
                      {ret && <span className={toneClass(ret)}>{ret}</span>}
                    </>
                  ) : (
                    metric(r, "Closing NAV") && (
                      <span className="text-neutral-500">
                        Closes {metric(r, "Closing NAV")}
                      </span>
                    )
                  )}
                  <span className="text-neutral-400 transition-colors group-hover:text-neutral-800">
                    Read{" "}
                    <span className="inline-block transition-transform group-hover:translate-x-0.5">
                      →
                    </span>
                  </span>
                </span>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
