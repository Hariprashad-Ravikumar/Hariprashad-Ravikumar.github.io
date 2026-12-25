import "./globals.css";
import Nav from "@/components/layout/Nav";
import { getBuildInfo } from "@/lib/build-info";
import Footer from "@/components/layout/Footer";
import PageTransition from "@/components/layout/PageTransition";
import LabCursor from "@/components/lab/LabCursor";
import MotionPreviewBadge from "@/components/lab/MotionPreviewBadge";
import { buildMetadata, SITE_URL } from "@/lib/seo";
import { EDUCATION } from "@/content/resume";
import { GOOGLE_SCHOLAR_URL } from "@/content/publications";

export const metadata = {
  metadataBase: new URL(SITE_URL),
  ...buildMetadata({
    title: "Hariprashad Ravikumar | Computational Physicist, GPU & ML Engineer",
    description:
      "Physics PhD (NMSU, 2026) building GPU-accelerated ML and simulation software: lattice QCD on HPC, CUDA C++, and a HAMR simulator built at Western Digital R&D.",
    path: "/",
    image: "/og/home.jpg",
  }),
};

// Runs before first paint so the page never flashes the wrong theme.
const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem("theme");if(t!=="light"&&t!=="dark"){t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}document.documentElement.dataset.theme=t;var m=document.getElementById("theme-color-meta");if(m)m.setAttribute("content",t==="dark"?"#000000":"#ffffff")}catch(e){}})();`;

// Motion v2 preview: ?motion=v2 turns it on for this browser (remembered),
// ?motion=off turns it off. Visitors without it see the live look.
const MOTION_SCRIPT = `(function(){try{var k="motion-preview",q=new URLSearchParams(location.search).get("motion");if(q==="v2")localStorage.setItem(k,"v2");else if(q==="off")localStorage.removeItem(k);if(localStorage.getItem(k)==="v2")document.documentElement.dataset.motion="v2"}catch(e){}})();`;

// §11: JSON-LD Person schema.
const PERSON_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "Person",
  "@id": `${SITE_URL}/#person`,
  name: "Hariprashad Ravikumar",
  alternateName: ["Hari", "Hari Ravikumar", "Hariprashad R.", "Ravikumar"],
  jobTitle: "Computational Physicist (PhD, Physics)",
  description:
    "Computational physicist with a Physics PhD from New Mexico State University. Builds GPU-accelerated machine learning and simulation software: lattice QCD on HPC, symbolic regression, CUDA C++.",
  image: `${SITE_URL}/images/hero/headshot-1920.webp`,
  hasCredential: EDUCATION.map((e) => ({
    "@type": "EducationalOccupationalCredential",
    credentialCategory: "degree",
    name: e.degree,
    recognizedBy: { "@type": "CollegeOrUniversity", name: e.org },
  })),
  affiliation: {
    "@type": "CollegeOrUniversity",
    name: "New Mexico State University",
  },
  alumniOf: [...new Set(EDUCATION.map((e) => e.org))].map((name) => ({
    "@type": "CollegeOrUniversity",
    name,
  })),
  knowsAbout: [
    "Lattice QCD",
    "Transverse Momentum Dependent Distributions (TMD)",
    "GPU-accelerated HPC",
    "Machine Learning",
    "Symbolic Regression",
    "Heat-Assisted Magnetic Recording",
    "CUDA C++",
    "PyTorch",
    "Large Language Models",
    "Monte Carlo Methods",
    "Light-Front Dynamics",
  ],
  sameAs: [
    "https://www.linkedin.com/in/hariprashad-ravikumar/",
    "https://github.com/Hariprashad-Ravikumar",
    "https://orcid.org/0000-0002-3276-852X",
    "https://inspirehep.net/authors/2905335",
    "https://www.scopus.com/authid/detail.uri?authorId=60365450300",
    "https://www.researchgate.net/profile/Hariprashad-Ravikumar",
    "https://app.joinhandshake.com/profiles/hariprashad-ravikumar",
    "https://claude.ai/u/hari8",
    ...(GOOGLE_SCHOLAR_URL ? [GOOGLE_SCHOLAR_URL] : []),
  ],
  url: SITE_URL,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className="h-full"
      suppressHydrationWarning
    >
      <head>
        <meta id="theme-color-meta" name="theme-color" content="#ffffff" />
        <script
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }}
        />
        <script
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: MOTION_SCRIPT }}
        />
      </head>
      <body className="flex min-h-full flex-col antialiased" suppressHydrationWarning>
        <script
          type="application/ld+json"
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: JSON.stringify(PERSON_JSON_LD) }}
        />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-[var(--r-sm)] focus:bg-[var(--cta-bg)] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[var(--cta-fg)]"
        >
          Skip to content
        </a>
        <Nav build={getBuildInfo()} />
        <PageTransition>
          <main id="main" tabIndex={-1} data-ai-content className="flex-1 focus:outline-none">{children}</main>
        </PageTransition>
        <Footer />
        {/* Soft cursor glow: mouse and trackpad only, off for reduced motion. */}
        <LabCursor />
        <MotionPreviewBadge />
        <script async src="https://www.googletagmanager.com/gtag/js?id=G-NNHPM3N7SY" />
        <script
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', 'G-NNHPM3N7SY');
            `,
          }}
        />
      </body>
    </html>
  );
}
