import type { Metadata } from "next";
import type { ReactNode } from "react";
import { LabFlagsProvider } from "@/components/lab/LabFlags";
import LabBanner from "@/components/lab/LabBanner";
import LabCursor from "@/components/lab/LabCursor";
import { SITE_URL } from "@/lib/seo";

/**
 * Preview pages for the React Bits redesign. Kept out of search engines, the
 * sitemap, llms.txt and the site search, and linked from nowhere on the site.
 */
export const metadata: Metadata = {
  title: "Design preview | Hariprashad Ravikumar",
  description: "A private preview of a design change to this site.",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
  alternates: { canonical: `${SITE_URL}/lab/` },
};

export default function LabLayout({ children }: { children: ReactNode }) {
  return (
    <LabFlagsProvider>
      <LabBanner />
      {children}
      <LabCursor />
    </LabFlagsProvider>
  );
}
