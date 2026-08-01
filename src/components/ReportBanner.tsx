import Link from "next/link";
import { getReports } from "@/lib/reports";
import { formatSessionName } from "@/lib/session-label";

// Site-wide announcement bar for the most recent investing session/report.
// Rendered in the root layout so it appears on every page.
export default async function ReportBanner() {
  const reports = await getReports();
  // A newly published report can legitimately have no supplied session date.
  // Let the report registry feature it without distorting chronological order.
  const featured = reports.find((report) => report.featured) ?? reports[0];
  if (!featured) return null;

  return (
    // Symmetric padding: the bar no longer reserves a gutter for a floating
    // language control, so the line centres on the page again.
    <Link
      href={featured.url}
      className="group block border-b border-neutral-200 bg-[#efece4] px-4 py-2.5 text-center text-[13px] no-underline hover:no-underline sm:px-6 sm:text-sm"
    >
      <span className="inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1 sm:gap-x-2.5">
        <span className="rounded-full bg-neutral-900 px-2 py-0.5 text-[10px] uppercase tracking-wide text-white">
          New
        </span>
        {/* At 320px the sentence needs both lines it takes; keeping the session
            name in the same run stops it being orphaned from its label. */}
        <span className="text-neutral-800">
          {featured.featured
            ? `Featured investor report — ${formatSessionName(featured.title)}`
            : `Most recent investing session — ${formatSessionName(featured.title)}`}
        </span>
        <span className="whitespace-nowrap text-neutral-500 group-hover:text-neutral-800 transition-colors">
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
