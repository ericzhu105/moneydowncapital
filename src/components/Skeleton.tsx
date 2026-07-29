/** A pulsing placeholder block for loading skeletons. */
export function Block({ className = "" }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-lg bg-[#efece4] ${className}`}
      aria-hidden
    />
  );
}
