import Link from "next/link";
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
        <h1 className="text-h1 mx-auto mt-2 max-w-2xl text-balance text-[var(--ink-900)]">
          This page drifted off the lattice.
        </h1>
        <nav aria-label="Pages" className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm font-medium text-[var(--brand-500)]">
          <Link href="/" className="hover:underline">
            Home
          </Link>
          <Link href="/projects/" className="hover:underline">
            Projects
          </Link>
          <Link href="/publications/" className="hover:underline">
            Publications
          </Link>
          <Link href="/resume/" className="hover:underline">
            Résumé
          </Link>
        </nav>
      </div>
    </Container>
  );
}
