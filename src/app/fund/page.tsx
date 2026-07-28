import type { Metadata } from "next";
import Link from "next/link";
import Masthead from "@/components/Masthead";
import SessionRecording from "@/components/SessionRecording";
import SiteFooter from "@/components/SiteFooter";
import { getFundData, formatUsd, type Session } from "@/lib/fund";
import { getReports, type Report } from "@/lib/reports";

// Route-level ISR: the page is regenerated at most every 8 hours (~3x/day).
export const revalidate = 28800;

export const metadata: Metadata = {
  title: "The Fund — Money Down Capital",
  description: "Live fund size, capital, dividends, and performance.",
};

export default async function FundPage() {
  const [data, reports] = await Promise.all([getFundData(), getReports()]);
  const dividendsOutstanding = Math.max(
    0,
    data.capitalRaised - data.dividendsPaid,
  );
  const returnOnCapital = data.capitalRaised
    ? (data.totalPnl / data.capitalRaised) * 100
    : 0;
  const capitalMultiple = data.capitalRaised
    ? data.fundSize / data.capitalRaised
    : 0;

  return (
    <>
      <Masthead />
      <main className="fund-overview-page">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <header className="fund-hero reveal">
            <div className="fund-hero__topline">
              <span>Money Down Capital</span>
              <span className="fund-status">
                <i aria-hidden />
                Ledger current
              </span>
            </div>
            <div className="fund-hero__copy">
              <p>Investor capital statement</p>
              <h1>Fund performance, made legible.</h1>
              <span>
                Capital contributed, current value, realized P&amp;L, and
                distributions in one management-prepared overview.
              </span>
            </div>

            {!data.ok ? (
              <p className="fund-data-unavailable">
                The fund ledger is momentarily unreachable. Please check back
                shortly.
              </p>
            ) : (
              <>
                <div className="fund-value">
                  <span>Current fund value</span>
                  <strong>{formatUsd(data.fundSize)}</strong>
                  <p className={data.totalPnl >= 0 ? "is-positive" : "is-negative"}>
                    {data.totalPnl >= 0 ? "▲" : "▼"}{" "}
                    {data.totalPnl >= 0 ? "+" : "−"}
                    {formatUsd(Math.abs(data.totalPnl))} cumulative P&amp;L on{" "}
                    {formatUsd(data.capitalRaised)} contributed capital
                  </p>
                </div>

                <section className="fund-kpi-grid" aria-label="Fund headline metrics">
                  <Tile
                    label="Capital invested"
                    value={formatUsd(data.capitalRaised)}
                    note="Contributed principal"
                    tone="capital"
                  />
                  <Tile
                    label="Cumulative P&L"
                    value={`${data.totalPnl >= 0 ? "+" : "−"}${formatUsd(
                      Math.abs(data.totalPnl),
                    )}`}
                    note={`${returnOnCapital >= 0 ? "+" : ""}${returnOnCapital.toFixed(
                      2,
                    )}% on contributed capital`}
                    tone={data.totalPnl >= 0 ? "profit" : "loss"}
                  />
                  <Tile
                    label="Distributions paid"
                    value={formatUsd(data.dividendsPaid)}
                    note="Returned to investors"
                    tone="distribution"
                  />
                  <Tile
                    label="Current multiple"
                    value={`${capitalMultiple.toFixed(2)}x`}
                    note={`${data.investors.length} recorded investors`}
                    tone="value"
                  />
                </section>
              </>
            )}
          </header>

          {data.ok && (
            <div className="fund-content reveal reveal-2">
              <section className="fund-panel">
                <SectionHead
                  eyebrow="Capital account"
                  title="Fund composition"
                  note="Contributed principal and earned P&L inside current fund value"
                />
                <CompositionBar
                  capital={data.capitalRaised}
                  pnl={data.totalPnl}
                  fundSize={data.fundSize}
                />
                <div className="fund-ratio-grid">
                  <Ratio
                    label="Return on contributed capital"
                    value={`${returnOnCapital >= 0 ? "+" : ""}${returnOnCapital.toFixed(
                      2,
                    )}%`}
                    tone={returnOnCapital >= 0 ? "positive" : "negative"}
                  />
                  <Ratio
                    label="Capital currently represented in NAV"
                    value={formatUsd(data.fundSize)}
                    tone="capital"
                  />
                  <Ratio
                    label="Distributions to date"
                    value={formatUsd(data.dividendsPaid)}
                    tone="distribution"
                  />
                </div>
              </section>

              <section className="fund-panel">
                <SectionHead
                  eyebrow="Performance history"
                  title="Fund value over time"
                  note="Closing balance after each recorded investing session"
                />
                {data.sessions.length >= 2 ? (
                  <>
                    <FundLineChart
                      sessions={data.sessions}
                      baseline={data.capitalRaised}
                    />
                    <SessionsTable sessions={data.sessions} />
                  </>
                ) : (
                  <EmptyState />
                )}
              </section>

              <section className="fund-panel">
                <SectionHead
                  eyebrow="Capital partners"
                  title="Investor accounts"
                  note="Recorded contributions and distributions paid to date"
                />
                <div className="investor-list">
                  {data.investors.map((inv) => {
                    const max = Math.max(
                      ...data.investors.map((investor) => investor.amount),
                      1,
                    );
                    return (
                      <div key={inv.name} className="investor-row">
                        <div className="investor-row__name">{inv.name}</div>
                        <div className="investor-row__bar" aria-hidden>
                          <div
                            style={{ width: `${(inv.amount / max) * 100}%` }}
                          />
                        </div>
                        <div className="investor-row__amount">
                          <strong>{formatUsd(inv.amount)}</strong>
                          <span>{formatUsd(inv.dividends)} distributed</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="investor-summary">
                  <span>
                    <strong>{formatUsd(data.dividendsPaid)}</strong> distributed
                  </span>
                  <span>
                    <strong>{formatUsd(dividendsOutstanding)}</strong> contributed
                    capital net of distributions
                  </span>
                </div>
              </section>

              <section className="fund-panel">
                <SectionHead
                  eyebrow="Reporting library"
                  title="Investor reports"
                  note="Session-level P&L, capital bridges, strategy attribution, and management commentary"
                />
                {reports.length > 0 ? (
                  <div className="report-card-list">
                    {reports.map((report) => (
                      <ReportCard key={report.id} report={report} />
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-neutral-500 italic">
                    Reports will appear here as they are published to the fund
                    ledger.
                  </p>
                )}
              </section>

              <section className="fund-panel fund-panel--explanation">
                <SectionHead
                  eyebrow="Method"
                  title="How to read the capital account"
                  note="The relationship between contributed capital, P&L, NAV, and distributions"
                />
                <div className="fund-explainer-grid">
                  <p>
                    <strong>Capital invested</strong> is the principal contributed
                    by partners. It is the starting base against which cumulative
                    P&amp;L is measured.
                  </p>
                  <p>
                    <strong>Net asset value</strong> is the current fund value
                    after recorded gains and losses. It can move above or below
                    contributed capital.
                  </p>
                  <p>
                    <strong>Distributions</strong> are amounts already returned to
                    investors. They are shown separately from current NAV to avoid
                    counting the same cash twice.
                  </p>
                </div>
              </section>

              <SessionRecording />
            </div>
          )}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

function Tile({
  label,
  value,
  note,
  tone,
}: {
  label: string;
  value: string;
  note: string;
  tone: "capital" | "profit" | "loss" | "distribution" | "value";
}) {
  return (
    <div className={`fund-kpi fund-kpi--${tone}`}>
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{note}</small>
    </div>
  );
}

function ReportCard({ report }: { report: Report }) {
  return (
    <Link
      href={report.url}
      className="report-card group"
    >
      <div className="report-card__topline">
        <span>Final management report</span>
        <span>
          View statement <i aria-hidden>→</i>
        </span>
      </div>
      <h3>{report.label} performance statement</h3>
      {report.metrics.length > 0 && (
        <div className="report-card__metrics">
          {report.metrics.slice(0, 4).map((metric) => (
            <span
              key={metric.label}
              className={
                metric.label === "Net P&L" || metric.label === "Return"
                  ? "is-profit"
                  : metric.label === "Opening"
                    ? "is-capital"
                    : "is-value"
              }
            >
              <small>{metric.label}</small>
              <strong>{metric.value}</strong>
            </span>
          ))}
        </div>
      )}
      {report.summary && (
        <p>{report.summary}</p>
      )}
    </Link>
  );
}

function SectionHead({
  eyebrow,
  title,
  note,
}: {
  eyebrow: string;
  title: string;
  note: string;
}) {
  return (
    <div className="fund-section-head">
      <p>{eyebrow}</p>
      <h2>{title}</h2>
      <span>{note}</span>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="fund-empty-state">
      Session history will appear when dated closing balances are added to the
      ledger.
    </div>
  );
}

function Ratio({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: "positive" | "negative" | "capital" | "distribution";
}) {
  return (
    <div className={`fund-ratio fund-ratio--${tone}`}>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function CompositionBar({
  capital,
  pnl,
  fundSize,
}: {
  capital: number;
  pnl: number;
  fundSize: number;
}) {
  if (pnl >= 0) {
    const total = capital + pnl || 1;
    const capPct = (capital / total) * 100;
    const profitPct = (pnl / total) * 100;
    return (
      <div className="fund-composition">
        <div className="fund-composition__bar">
          <div
            className="fund-composition__capital"
            style={{ width: `${capPct}%` }}
          />
          <div
            className="fund-composition__profit"
            style={{ width: `${profitPct}%` }}
          />
        </div>
        <div className="fund-composition__legend">
          <LegendItem tone="capital" label="Capital invested" value={formatUsd(capital)} />
          <LegendItem tone="profit" label="Earned P&L" value={`+${formatUsd(pnl)}`} />
          <span>= {formatUsd(fundSize)} current value</span>
        </div>
      </div>
    );
  }
  // Loss: fund is below capital raised.
  const lossPct = capital ? (Math.min(Math.abs(pnl), capital) / capital) * 100 : 0;
  return (
    <div className="fund-composition">
      <div className="fund-composition__bar">
        <div
          className="fund-composition__capital"
          style={{ width: `${100 - lossPct}%` }}
        />
        <div
          className="fund-composition__loss"
          style={{ width: `${lossPct}%` }}
        />
      </div>
      <div className="fund-composition__legend">
        <LegendItem tone="capital" label="Current value" value={formatUsd(fundSize)} />
        <LegendItem tone="loss" label="Drawdown" value={`−${formatUsd(Math.abs(pnl))}`} />
        <span>of {formatUsd(capital)} invested</span>
      </div>
    </div>
  );
}

function LegendItem({
  tone,
  label,
  value,
}: {
  tone: "capital" | "profit" | "loss";
  label: string;
  value: string;
}) {
  return (
    <span className={`fund-legend fund-legend--${tone}`}>
      <i aria-hidden />
      <span>{label}</span>
      <strong>{value}</strong>
    </span>
  );
}

function FundLineChart({
  sessions,
  baseline,
}: {
  sessions: Session[];
  baseline: number;
}) {
  // Prefer explicit fund size; otherwise reconstruct from cumulative P&L.
  let running = baseline;
  const values = sessions.map((s) => {
    if (s.fundSize != null && s.fundSize > 0) {
      running = s.fundSize;
      return s.fundSize;
    }
    running += s.pnl;
    return running;
  });

  const W = 720;
  const H = 260;
  const padX = 12;
  const padTop = 20;
  const padBottom = 34;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;

  const x = (i: number) =>
    padX + (i * (W - padX * 2)) / Math.max(sessions.length - 1, 1);
  const y = (v: number) =>
    padTop + (1 - (v - min) / span) * (H - padTop - padBottom);

  const line = values.map((v, i) => `${x(i)},${y(v)}`).join(" ");
  const area = `${padX},${H - padBottom} ${line} ${x(values.length - 1)},${
    H - padBottom
  }`;
  const lastIdx = values.length - 1;

  return (
    <figure>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full h-auto"
        role="img"
        aria-label="Line chart of fund size after each investing session"
      >
        <polygon points={area} fill="#0f8a5f" opacity="0.12" />
        <polyline
          points={line}
          fill="none"
          stroke="#0f8a5f"
          strokeWidth="3"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        {/* end marker */}
        <circle cx={x(lastIdx)} cy={y(values[lastIdx])} r="5" fill="#0f8a5f" />
        {/* value label on the last point */}
        <text
          x={x(lastIdx)}
          y={y(values[lastIdx]) - 10}
          textAnchor="end"
          fontSize="13"
          fill="#0b5d43"
          fontWeight="700"
        >
          {formatUsd(values[lastIdx])}
        </text>
        {/* date axis: first + last */}
        <text x={padX} y={H - 12} fontSize="12" fill="#667085">
          {sessions[0].date}
        </text>
        <text x={W - padX} y={H - 12} textAnchor="end" fontSize="12" fill="#667085">
          {sessions[lastIdx].date}
        </text>
      </svg>
    </figure>
  );
}

function SessionsTable({ sessions }: { sessions: Session[] }) {
  return (
    <div className="fund-sessions-table">
      <table>
        <thead>
          <tr>
            <th>Date</th>
            <th>P&amp;L</th>
            <th>Fund value</th>
          </tr>
        </thead>
        <tbody>
          {sessions.map((s, i) => (
            <tr key={i}>
              <td>{s.date}</td>
              <td className={s.pnl >= 0 ? "is-positive" : "is-negative"}>
                {s.pnl >= 0 ? "+" : "−"}
                {formatUsd(Math.abs(s.pnl))}
              </td>
              <td>
                {s.fundSize != null ? formatUsd(s.fundSize) : "—"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
