import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Masthead from "@/components/Masthead";
import SiteFooter from "@/components/SiteFooter";
import ScrollToTop from "@/components/ScrollToTop";
import { getReport } from "@/lib/reports";
import { formatSessionName } from "@/lib/session-label";
import { videoForSession } from "@/lib/session-video";

// Must stay aligned with the shared Drive data cache.
export const revalidate = 900;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const report = await getReport(id);
  return {
    title: report
      ? `${formatSessionName(report.title)} — Investor Report`
      : "Investor Report — Money Down Capital",
  };
}

export default async function ReportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const report = await getReport(id);
  if (!report) notFound();

  const metric = (label: string) =>
    report.metrics.find((m) => m.label === label)?.value ?? null;
  const opening = metric("Opening");
  const closing = metric("Closing NAV");
  const netPnl = metric("Net P&L");
  const ret = metric("Return");
  const video = videoForSession(report.title);
  const isLoss = Boolean(netPnl && /(?:−|-|\()/.test(netPnl));
  const hasReportDate = report.label !== "Date not provided";

  return (
    <>
      <ScrollToTop navigationKey={id} />
      <Masthead />
      <main className="max-w-3xl mx-auto px-6">
        <div className="reveal mt-8">
          <Link
            href="/fund"
            className="text-sm text-neutral-500 hover:text-neutral-800 no-underline"
          >
            ← Back to The Fund
          </Link>
        </div>

        {/* Statement header */}
        <header className="reveal reveal-2 mt-5">
          <div className="flex flex-wrap items-center gap-3">
            <span className="report-badge">Management-Reported</span>
            <span className="text-xs uppercase tracking-[0.18em] text-neutral-400">
              Investor Report ·{" "}
              {hasReportDate ? `${report.label}, 2026` : report.label}
            </span>
          </div>
          <h1 className="mt-4 text-3xl sm:text-4xl tracking-tight">
            {formatSessionName(report.title)}
          </h1>
          <p className="mt-2 text-neutral-500">
            {`${
              hasReportDate ? `${report.label} performance statement` : "Session performance statement"
            } · Capital deployment & realized P&L`}
          </p>
        </header>

        {/* Headline KPIs — money made front and center */}
        {(opening || closing || netPnl || ret) && (
          <section className="reveal reveal-3 mt-8 grid grid-cols-2 lg:grid-cols-4 gap-px bg-neutral-200 border border-neutral-200 rounded-lg overflow-hidden">
            <Kpi label="Starting Bankroll" value={opening ?? "—"} tone="capital" />
            <Kpi
              label="Net P&L"
              value={netPnl ?? "—"}
              tone={isLoss ? "loss" : "profit"}
              big
            />
            <Kpi label="Ending Bankroll" value={closing ?? "—"} tone="value" />
            <Kpi
              label="Session Return"
              value={ret ?? "—"}
              tone={isLoss ? "loss" : "profit"}
            />
          </section>
        )}

        {/* Session result callout */}
        {netPnl && (
          <div
            className={`reveal reveal-3 mt-4 flex items-center gap-3 rounded-lg border px-5 py-4 ${
              isLoss
                ? "border-red-200 bg-red-50"
                : "border-emerald-200 bg-emerald-50"
            }`}
          >
            <span
              className={`text-lg ${
                isLoss ? "text-red-700" : "text-emerald-700"
              }`}
            >
              {isLoss ? "▼" : "▲"}
            </span>
            <p className={isLoss ? "text-red-900" : "text-emerald-900"}>
              <strong className="tabular-nums">{netPnl}</strong> recorded this
              session{ret ? ` — a ${ret} return on capital` : ""}.
            </p>
          </div>
        )}

        {/* What management learned this session — lifted out of the statement
            body so it reads before the numbers are picked apart. */}
        {report.learnings && (
          <section className="reveal reveal-3 mt-10">
            <h2 className="text-xl">Session Learnings</h2>
            <p className="mt-1 text-sm text-neutral-500">
              Operational observations carried into future sessions.
            </p>
            <div
              className="report-learnings mt-4"
              dangerouslySetInnerHTML={{ __html: report.learnings }}
            />
          </section>
        )}

        {/* Full statement */}
        <article
          className="report-doc reveal reveal-3 mt-10"
          dangerouslySetInnerHTML={{ __html: report.html }}
        />

        {/* Session recording */}
        {video && (
          <section className="reveal mt-14 mb-12">
            <div className="mb-4">
              <h2 className="text-xl">Investing Highlights</h2>
              <p className="text-sm text-neutral-500">
                Highlights from the session.
              </p>
            </div>
            <video
              controls
              preload="metadata"
              playsInline
              className="w-full rounded-lg border border-neutral-200 bg-black"
            >
              <source src={video} type="video/mp4" />
              Your browser does not support the video tag.
            </video>
          </section>
        )}
      </main>
      <SiteFooter />
    </>
  );
}

function Kpi({
  label,
  value,
  tone,
  big,
}: {
  label: string;
  value: string;
  tone: "capital" | "profit" | "loss" | "value";
  big?: boolean;
}) {
  const valueColor =
    tone === "profit"
      ? "text-emerald-700"
      : tone === "loss"
        ? "text-red-600"
      : tone === "value"
        ? "text-neutral-900"
        : "text-neutral-700";
  return (
    <div className="bg-[#f8f7f4] p-4 sm:p-5">
      <div className="text-[11px] uppercase tracking-[0.12em] text-neutral-400">
        {label}
      </div>
      <div
        className={`mt-1.5 tabular-nums ${valueColor} ${
          big ? "text-2xl sm:text-3xl" : "text-xl sm:text-2xl"
        }`}
      >
        {value}
      </div>
    </div>
  );
}
