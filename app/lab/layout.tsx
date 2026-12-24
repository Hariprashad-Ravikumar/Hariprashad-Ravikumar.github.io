import type { Metadata } from "next";
import type { ReactNode } from "react";
import { LabFlagsProvider } from "@/components/lab/LabFlags";
import LabBanner from "@/components/lab/LabBanner";
import { SITE_URL } from "@/lib/seo";

/**
 * The parts page for the React Bits look: each background and effect on its
 * own. Kept out of search engines, the sitemap, llms.txt and the site search,
 * and linked from nowhere on the site.
 */
export const metadata: Metadata = {
  title: "Parts | Hariprashad Ravikumar",
  description: "The animated parts used on this site, each on its own.",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
  alternates: { canonical: `${SITE_URL}/lab/` },
};

export default function LabLayout({ children }: { children: ReactNode }) {
  return (
    <LabFlagsProvider>
      <LabBanner />
      {children}
    </LabFlagsProvider>
  );
}
