import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Masthead from "@/components/Masthead";
import SiteFooter from "@/components/SiteFooter";
import { getReport } from "@/lib/reports";

export const revalidate = 28800;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const report = await getReport(id);
  return {
    title: report
      ? `${report.label} — Investor Report`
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
    report.metrics.find((item) => item.label === label)?.value ?? "—";
  const pnl = metric("Net P&L");
  const sessionReturn = metric("Return");

  return (
    <>
      <Masthead />
      <main className="investor-report-page">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="reveal mt-8 sm:mt-10">
            <Link
              href="/fund"
              className="report-back-link"
            >
              <span aria-hidden>←</span> Back to fund overview
            </Link>
          </div>

          <header className="report-hero reveal reveal-2">
            <div className="report-hero__topline">
              <span className="report-status-badge">
                Final management report
              </span>
              <span>{report.label} · Session closed</span>
            </div>

            <div className="report-hero__copy">
              <p className="report-hero__eyebrow">Alternative gaming strategy</p>
              <h1>{report.label} performance statement</h1>
              <p>
                A capital deployment and realized P&amp;L summary prepared from
                management-provided session records.
              </p>
            </div>

            <div className="report-kpi-grid" aria-label="Headline performance metrics">
              <ReportKpi
                label="Capital deployed"
                value={metric("Opening")}
                note="Opening investor capital"
                tone="capital"
              />
              <ReportKpi
                label="Closing value"
                value={metric("Closing NAV")}
                note="Net asset value at close"
                tone="value"
              />
              <ReportKpi
                label="Net profit"
                value={pnl}
                note="Realized session P&L"
                tone="profit"
              />
              <ReportKpi
                label="Session return"
                value={sessionReturn}
                note="Return on opening capital"
                tone="return"
              />
            </div>
          </header>

          <section className="report-performance-callout reveal reveal-3">
            <div>
              <span className="report-performance-callout__label">
                Capital result
              </span>
              <strong>{pnl} generated in 28m 25s</strong>
            </div>
            <p>
              Closing value reached {metric("Closing NAV")} from{" "}
              {metric("Opening")} of opening capital, with a reported{" "}
              {sessionReturn} session return.
            </p>
          </section>

          <section className="report-statement reveal reveal-3">
            <div className="report-statement__header">
              <div>
                <p>Detailed statement</p>
                <h2>P&amp;L, capital bridge, and operating commentary</h2>
              </div>
              <div className="report-statement__legend" aria-label="Report color key">
                <span className="report-legend report-legend--capital">Capital</span>
                <span className="report-legend report-legend--gain">Gain</span>
                <span className="report-legend report-legend--watch">Watch item</span>
                <span className="report-legend report-legend--loss">Drawdown</span>
              </div>
            </div>
            <article
              className="report-doc"
              dangerouslySetInnerHTML={{ __html: report.html }}
            />
          </section>

          <aside className="report-basis-note reveal reveal-3">
            <div>
              <span>Reporting basis</span>
              <strong>Management-prepared session statement</strong>
            </div>
            <p>
              Figures are presented from management-provided session records.
              No independent auditor opinion is presented. Signed gains and
              drawdowns are color-coded; unsigned dollar values represent
              capital or balances rather than profit.
            </p>
          </aside>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

function ReportKpi({
  label,
  value,
  note,
  tone,
}: {
  label: string;
  value: string;
  note: string;
  tone: "capital" | "value" | "profit" | "return";
}) {
  return (
    <div className={`report-kpi report-kpi--${tone}`}>
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{note}</small>
    </div>
  );
}
