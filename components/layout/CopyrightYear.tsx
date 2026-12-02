"use client";

import { useEffect, useState } from "react";

const START_YEAR = 2023;

// Static export bakes the year in at build time (and CI rebuilds every Jan 1).
// On the client we re-read the clock so the year is right even before a rebuild.
export default function CopyrightYear() {
  const [year, setYear] = useState(() => new Date().getFullYear());

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  const range = year > START_YEAR ? `${START_YEAR}–${year}` : `${START_YEAR}`;
  return <span suppressHydrationWarning>{range}</span>;
}
