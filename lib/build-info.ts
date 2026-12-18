import fs from "node:fs";
import path from "node:path";

/**
 * Facts about this build, read once at build time (server only) and handed
 * to the page inspector in the header. Every value is real: the dates the
 * daily data jobs wrote into the data files, and the moment this static
 * export was built.
 */
export type BuildInfo = {
  builtAt: string; // ISO time this static export was built
  scholarUpdated: string | null; // YYYY-MM-DD from data/scholar.json
  githubUpdated: string | null; // YYYY-MM-DD from data/github-profile.json
};

function updatedField(file: string): string | null {
  try {
    const raw = fs.readFileSync(path.join(process.cwd(), "data", file), "utf8");
    const value = (JSON.parse(raw) as { updated?: unknown }).updated;
    return typeof value === "string" ? value : null;
  } catch {
    return null;
  }
}

export function getBuildInfo(): BuildInfo {
  return {
    builtAt: new Date().toISOString(),
    scholarUpdated: updatedField("scholar.json"),
    githubUpdated: updatedField("github-profile.json"),
  };
}
