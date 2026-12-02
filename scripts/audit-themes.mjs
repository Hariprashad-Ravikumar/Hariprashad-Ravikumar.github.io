#!/usr/bin/env node
/**
 * Light/dark audit. Serves the static build in `out/`, then for every page and
 * both themes: measures text contrast (WCAG AA), flags icons that nearly match
 * their background, and saves a full-page screenshot to .theme-audit/.
 *
 *   npm run build && npm run audit:themes
 *
 * Exits 1 if any text fails contrast. Icon warnings are printed but do not fail.
 */
import http from "node:http";
import { readFile, readdir, mkdir, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "out");
const SHOTS = path.join(ROOT, ".theme-audit");
const PORT = 4174;
const SKIP = new Set(["cv", "WD-simulation-app", "_next", "_not-found"]);
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp", ".jpg": "image/jpeg", ".json": "application/json", ".woff2": "font/woff2", ".gif": "image/gif", ".mp4": "video/mp4", ".webm": "video/webm", ".pdf": "application/pdf", ".txt": "text/plain" };

async function routes(dir = OUT, base = "") {
  const found = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (!entry.isDirectory() || SKIP.has(entry.name)) continue;
    const sub = path.join(dir, entry.name);
    try {
      await stat(path.join(sub, "index.html"));
      found.push(`${base}/${entry.name}/`);
    } catch {}
    found.push(...(await routes(sub, `${base}/${entry.name}`)));
  }
  return found;
}

function serve() {
  return new Promise((resolve) => {
    const server = http.createServer(async (req, res) => {
      let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
      if (p.endsWith("/")) p += "index.html";
      try {
        const buf = await readFile(path.join(OUT, p));
        res.writeHead(200, { "content-type": MIME[path.extname(p)] || "application/octet-stream" });
        res.end(buf);
      } catch {
        res.writeHead(404).end("not found");
      }
    });
    server.listen(PORT, () => resolve(server));
  });
}

// Runs in the page. Colors are normalised by painting one pixel, so oklab /
// color-mix() values from Tailwind v4 are read correctly.
function scan() {
  const px = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  px.canvas.width = px.canvas.height = 1;
  const rgba = (css) => {
    px.clearRect(0, 0, 1, 1);
    px.fillStyle = "#000";
    px.fillStyle = css;
    px.fillRect(0, 0, 1, 1);
    const d = px.getImageData(0, 0, 1, 1).data;
    return [d[0], d[1], d[2], d[3] / 255];
  };
  const over = (f, b) => [0, 1, 2].map((i) => f[i] * f[3] + b[i] * (1 - f[3])).concat(1);
  const lum = (c) => {
    const v = c.slice(0, 3).map((x) => ((x /= 255) <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
    return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
  };
  const ratio = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
  const page = rgba(getComputedStyle(document.documentElement).getPropertyValue("--background-pearl") || "#fff");
  page[3] = 1;
  const bgOf = (el) => {
    const layers = [];
    for (let e = el; e; e = e.parentElement) {
      const b = rgba(getComputedStyle(e).backgroundColor);
      if (b[3] > 0) layers.push(b);
      if (b[3] >= 1) break;
    }
    return layers.reduceRight((acc, l) => over(l, acc), page);
  };
  const opacityOf = (el) => {
    let o = 1;
    for (let e = el; e; e = e.parentElement) o *= parseFloat(getComputedStyle(e).opacity);
    return o;
  };

  const text = [];
  const seen = new Set();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = walker.nextNode()); ) {
    const t = n.textContent.trim();
    const el = n.parentElement;
    if (!t || !el || seen.has(el) || el.closest("script,style,noscript")) continue;
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    if (r.width < 2 || r.height < 2 || cs.visibility === "hidden" || cs.display === "none") continue;
    seen.add(el);
    const fg = rgba(el instanceof SVGElement ? cs.fill : cs.color);
    fg[3] *= opacityOf(el);
    const bg = bgOf(el);
    const rr = ratio(over(fg, bg), bg);
    const size = parseFloat(cs.fontSize);
    const large = size >= 24 || (size >= 18.66 && parseInt(cs.fontWeight) >= 700);
    if (rr < (large ? 3 : 4.5)) text.push({ text: t.slice(0, 40), ratio: +rr.toFixed(2), tag: el.tagName });
  }

  // Icons: inline SVGs that are decorative marks. Compare their fill to the background.
  const icons = [];
  for (const svg of document.querySelectorAll("svg[aria-hidden='true']")) {
    const r = svg.getBoundingClientRect();
    if (r.width < 6 || r.height < 6 || r.width > 80) continue;
    const shape = svg.querySelector("path,circle,rect,polygon");
    if (!shape) continue;
    const cs = getComputedStyle(shape);
    const fill = cs.fill === "none" ? cs.stroke : cs.fill;
    const fg = rgba(fill);
    if (fg[3] === 0) continue;
    const bg = bgOf(svg);
    const rr = ratio(over(fg, bg), bg);
    if (rr < 2) icons.push({ label: (svg.closest("a,button")?.textContent || svg.parentElement?.tagName || "").trim().slice(0, 30), ratio: +rr.toFixed(2) });
  }
  return { text, icons };
}

const server = await serve();
const pages = ["/", ...(await routes())];
await mkdir(SHOTS, { recursive: true });
const browser = await chromium.launch();
let failures = 0;

for (const theme of ["light", "dark"]) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: "reduce" });
  await ctx.addInitScript((t) => localStorage.setItem("theme", t), theme);
  const page = await ctx.newPage();
  for (const route of pages) {
    await page.goto(`http://127.0.0.1:${PORT}${route}`, { waitUntil: "networkidle" });
    await page.waitForTimeout(1200); // mermaid / reveal animations
    const result = await page.evaluate(scan);
    const name = (route === "/" ? "home" : route.replace(/^\/|\/$/g, "").replace(/\//g, "_")) + `.${theme}.png`;
    await page.screenshot({ path: path.join(SHOTS, name), fullPage: true });
    failures += result.text.length;
    const tag = result.text.length ? "FAIL" : "ok  ";
    console.log(`${tag} ${theme.padEnd(5)} ${route}  text:${result.text.length} icons:${result.icons.length}`);
    for (const f of result.text.slice(0, 6)) console.log(`       text ${f.ratio}  "${f.text}" <${f.tag}>`);
    for (const f of result.icons.slice(0, 6)) console.log(`       icon ${f.ratio}  ${f.label || "(no label)"}`);
  }
  await ctx.close();
}
await browser.close();
server.close();
console.log(failures ? `\n${failures} text contrast failure(s). Screenshots: .theme-audit/` : "\nNo text contrast failures. Screenshots: .theme-audit/");
process.exit(failures ? 1 : 0);
