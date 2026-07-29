import Masthead from "@/components/Masthead";
import SiteFooter from "@/components/SiteFooter";
import { Block } from "@/components/Skeleton";

export default function FundLoading() {
  return (
    <>
      <Masthead />
      <main className="max-w-3xl mx-auto px-6">
        <div
          role="status"
          aria-label="Loading fund data"
          className="mt-16 space-y-14"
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

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-px bg-neutral-200 border border-neutral-200">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex flex-col items-center bg-[#f8f7f4] px-4 py-6 sm:py-7">
                <Block className="h-3 w-24" />
                <Block className="mt-2 h-6 w-24" />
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
