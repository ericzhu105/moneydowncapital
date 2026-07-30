import type { Metadata } from "next";
import { Suspense } from "react";
import "./globals.css";
import ReportBanner from "@/components/ReportBanner";
import { LanguageProvider } from "@/components/LanguageProvider";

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
    <html
      lang="en"
      dir="ltr"
      data-language="en"
      data-scroll-behavior="smooth"
      className="h-full"
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              '(function(){try{var l=localStorage.getItem("moneydown:language")==="he"?"he":"en";var r=document.documentElement;r.lang=l;r.dir=l==="he"?"rtl":"ltr";r.dataset.language=l;if(l==="en")r.dataset.i18nReady="true";else setTimeout(function(){r.dataset.i18nReady="true"},3000)}catch(e){document.documentElement.dataset.i18nReady="true"}})()',
          }}
        />
      </head>
      <body className="min-h-full">
        {/* Lucky Mode lives in the masthead, not here: floating it over the page
            meant the announcement bar had to reserve space for it. */}
        <LanguageProvider>
          <Suspense fallback={null}>
            <ReportBanner />
          </Suspense>
          {children}
        </LanguageProvider>
      </body>
    </html>
  );
}
