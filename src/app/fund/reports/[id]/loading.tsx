import Masthead from "@/components/Masthead";
import SiteFooter from "@/components/SiteFooter";

function Block({ className = "" }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-lg bg-[#efece4] ${className}`}
      aria-hidden
    />
  );
}

export default function ReportLoading() {
  return (
    <>
      <Masthead />
      <main className="max-w-3xl mx-auto px-6">
        <div role="status" aria-label="Loading investor report" className="mt-8">
          <Block className="h-4 w-32" />

          <div className="mt-8">
            <Block className="h-5 w-40" />
            <Block className="mt-4 h-9 w-72" />
            <Block className="mt-3 h-4 w-56" />
          </div>

          <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-px bg-neutral-200 border border-neutral-200 rounded-lg overflow-hidden">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="bg-[#f8f7f4] p-4 sm:p-5">
                <Block className="h-3 w-20" />
                <Block className="mt-2 h-6 w-24" />
              </div>
            ))}
          </div>

          <div className="mt-10 space-y-3">
            <Block className="h-4 w-full" />
            <Block className="h-4 w-full" />
            <Block className="h-4 w-2/3" />
          </div>

          <span className="sr-only">Loading the investor report…</span>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
