"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { LIVE_DATA_REFRESH_COOLDOWN_SECONDS } from "@/lib/live-data";

const STORAGE_KEY = "moneydown:last-data-check";

export default function DataRefreshButton() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [remaining, setRemaining] = useState(0);

  useEffect(() => {
    const updateRemaining = () => {
      const lastCheck = Number(sessionStorage.getItem(STORAGE_KEY) ?? 0);
      const elapsed = Math.floor((Date.now() - lastCheck) / 1000);
      setRemaining(
        Math.max(0, LIVE_DATA_REFRESH_COOLDOWN_SECONDS - elapsed),
      );
    };

    updateRemaining();
    const timer = window.setInterval(updateRemaining, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const checkForUpdates = () => {
    if (remaining > 0 || isPending) return;
    sessionStorage.setItem(STORAGE_KEY, String(Date.now()));
    setRemaining(LIVE_DATA_REFRESH_COOLDOWN_SECONDS);
    startTransition(() => router.refresh());
  };

  const disabled = remaining > 0 || isPending;
  const label = isPending
    ? "Checking…"
    : remaining > 0
      ? `Checked · ${remaining}s`
      : "Check for updates";

  return (
    <button
      type="button"
      onClick={checkForUpdates}
      disabled={disabled}
      className="rounded-full border border-neutral-300 px-3.5 py-1.5 text-xs text-neutral-600 transition-colors hover:border-neutral-500 hover:text-neutral-900 disabled:cursor-not-allowed disabled:opacity-55"
      title="Checks the shared server cache. Google Sheets is pulled at most once every 15 minutes."
    >
      {label}
    </button>
  );
}
