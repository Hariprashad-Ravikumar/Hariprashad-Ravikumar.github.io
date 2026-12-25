import Link from "next/link";
import RiseText from "@/components/ui/RiseText";
import Container from "@/components/layout/Container";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Page not found | Hariprashad Ravikumar",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <Container>
      <div data-not-found className="py-24 text-center">
        <p className="text-eyebrow text-center text-[var(--accent-700)]">404</p>
        <RiseText
          text="This page drifted off the lattice."
          className="text-h1 mx-auto mt-2 max-w-2xl text-balance text-[var(--ink-900)]"
        />
        <nav aria-label="Pages" className="rise-after mt-8 flex flex-wrap justify-center gap-x-6 gap-y-1 text-sm font-medium text-[var(--brand-500)]">
          <Link href="/" className="inline-flex min-h-8 items-center hover:underline">
            Home
          </Link>
          <Link href="/projects/" className="inline-flex min-h-8 items-center hover:underline">
            Projects
          </Link>
          <Link href="/publications/" className="inline-flex min-h-8 items-center hover:underline">
            Publications
          </Link>
          <Link href="/resume/" className="inline-flex min-h-8 items-center hover:underline">
            Résumé
          </Link>
        </nav>
      </div>
    </Container>
  );
}
