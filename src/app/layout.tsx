import type { Metadata } from "next";
import { Suspense } from "react";
import "./globals.css";
import ReportBanner from "@/components/ReportBanner";

export const metadata: Metadata = {
  title: "Money Down Capital",
  description:
    "Money Down Capital — a private investment partnership. Generational wealth is made by the bold.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full">
        <Suspense fallback={null}>
          <ReportBanner />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
