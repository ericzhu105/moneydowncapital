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

export default function FundLoading() {
  return (
    <>
      <Masthead />
      <main className="max-w-3xl mx-auto px-6">
        <div
          role="status"
          aria-label="Loading fund data"
          className="mt-16 space-y-20"
        >
          <div className="flex flex-col items-center gap-3">
            <Block className="h-6 w-40" />
            <Block className="h-4 w-64" />
          </div>

          <div className="flex flex-col items-center gap-3">
            <Block className="h-4 w-56" />
            <Block className="h-16 w-72" />
            <Block className="h-4 w-48" />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-px bg-neutral-200 border border-neutral-200">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="bg-[#f8f7f4] p-4 sm:p-5">
                <Block className="h-3 w-16 mx-auto" />
                <Block className="mt-2 h-6 w-20 mx-auto" />
              </div>
            ))}
          </div>

          <div>
            <Block className="h-5 w-40 mb-2" />
            <Block className="h-4 w-72 mb-6" />
            <Block className="h-40 w-full" />
          </div>

          <span className="sr-only">Loading the fund dashboard…</span>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
