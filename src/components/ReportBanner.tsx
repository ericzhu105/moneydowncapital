import Link from "next/link";
import { getReports } from "@/lib/reports";
import { formatSessionName } from "@/lib/session-label";

// Site-wide announcement bar for the most recent investing session/report.
// Rendered in the root layout so it appears on every page.
export default async function ReportBanner() {
  const reports = await getReports();
  const latest = reports[0];
  if (!latest) return null;

  return (
    <Link
      href={latest.url}
      className="group block border-b border-neutral-200 bg-[#efece4] px-6 py-2.5 text-center text-sm no-underline hover:no-underline"
    >
      <span className="inline-flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1">
        <span className="rounded-full bg-neutral-900 px-2 py-0.5 text-[10px] uppercase tracking-wide text-white">
          New
        </span>
        <span className="text-neutral-800">
          {`Most recent investing session — ${formatSessionName(latest.title)}`}
        </span>
        <span className="text-neutral-500 group-hover:text-neutral-800 transition-colors">
          read it{" "}
          <span
            aria-hidden
            className="inline-block transition-transform group-hover:translate-x-0.5"
          >
            →
          </span>
        </span>
      </span>
    </Link>
  );
}
