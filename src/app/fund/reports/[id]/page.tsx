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

  return (
    <>
      <Masthead />
      <main className="max-w-3xl mx-auto px-6">
        <div className="reveal mt-10">
          <Link
            href="/fund"
            className="text-sm text-neutral-500 hover:text-neutral-800 no-underline"
          >
            ← Back to The Fund
          </Link>
        </div>
        <div className="reveal reveal-2 mt-4 text-xs uppercase tracking-[0.18em] text-neutral-400">
          Investor Report · {report.label}
        </div>
        <article
          className="report-doc reveal reveal-2 mt-4 mb-10"
          dangerouslySetInnerHTML={{ __html: report.html }}
        />
      </main>
      <SiteFooter />
    </>
  );
}
