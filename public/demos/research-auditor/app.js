// The viewer. It renders text from documents and models, so nothing here ever uses innerHTML.
const $ = (s) => document.querySelector(s);
const el = (tag, attrs = {}, ...kids) => {
  const n = document.createElementNS(["svg", "line", "circle", "text", "path", "g"].includes(tag) ? "http://www.w3.org/2000/svg" : "http://www.w3.org/1999/xhtml", tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
    else n.setAttribute(k, v === true ? "" : v);
  }
  n.append(...kids.flat().filter((k) => k !== null && k !== undefined && k !== false));
  return n;
};

const TYPES = { lookup: "One fact", buried: "Buried detail", multihop: "Several facts", unanswerable: "No answer exists", live: "Asked now" };
const OUTCOME = {
  right: ["right-t", "right"], partial: ["soft", "only part of the answer"], wrong: ["wrong-t", "wrong"],
  refused: ["soft", "refused, though the papers do say"], "right-refusal": ["right-t", "right to refuse"],
};
const DOT = { right: "right", "right-refusal": "right", partial: "partial", wrong: "wrong", refused: "refused" };
let data, state = { model: "", q: "", type: "" };

// g_A^{u-d} becomes sub- and superscripts. Works on the plain-text form, so it needs no math library.
function rich(text) {
  const out = [];
  const re = /([_^])(\{[^{}]*\}|[-+]?[\p{L}\p{N}]+)/gu;
  let i = 0, m;
  text = text.replaceAll("\\%", "%").replaceAll("g-2", "g\u20112"); // the second one keeps g-2 on one line
  while ((m = re.exec(text))) {
    out.push(text.slice(i, m.index), el(m[1] === "_" ? "sub" : "sup", {}, m[2].replace(/^\{|\}$/g, "")));
    i = re.lastIndex;
  }
  out.push(text.slice(i));
  return out;
}

function segments(segs, from = -1, to = -1) {
  const out = [];
  let pos = 0;
  for (const s of segs) {
    const t = s[s.length - 1], a = pos, b = pos + t.length;
    pos = b;
    const wrap = (x, on) => (x ? [on ? el("mark", {}, rich(x)) : el("span", {}, rich(x))] : []);
    if (to <= a || from >= b) out.push(...wrap(t, false));
    else if (s[0] === "m") out.push(...wrap(t, true));
    else {
      const x = Math.max(0, from - a), y = Math.min(t.length, to - a);
      out.push(...wrap(t.slice(0, x), false), ...wrap(t.slice(x, y), true), ...wrap(t.slice(y), false));
    }
  }
  return out;
}

// ---- source panel

function showSource(id, span) {
  const box = $("#source");
  const p = data.passages[id];
  box.replaceChildren();
  if (!p) return box.append(el("p", { class: "soft" }, "Click a citation to see the passage it points to."));
  const paper = data.papers[p.paper] || { title: p.paper, authors: "", url: "" };
  const here = span && span.passage === id ? span : { start: -1, end: -1 };
  const anchor = id.split(":")[1].split("~")[0];
  const href = /^https:\/\/arxiv\.org\//.test(paper.url) ? `${paper.url}#${anchor}` : null;
  box.append(el("p", { class: "paper" }, paper.title), el("p", { class: "where" }, `${paper.authors}${p.section_title ? `, section “${p.section_title}”` : ""}`));
  if (p.grid?.length) {
    const spans = p.row_spans || [];
    const caption = p.segs.reduce((acc, s) => { if (acc.n < (spans.find((r) => r[1] > r[0]) || [0])[0]) { acc.out.push(s); acc.n += s.at(-1).length; } return acc; }, { n: 0, out: [] }).out;
    const rows = p.grid.map((row, i) => {
      const [a, b] = spans[i] || [0, 0];
      const hit = here.start >= 0 && b > a && here.start < b && here.end > a && here.end - here.start < b - a + 5;
      return el("tr", { class: hit ? "hit" : null }, row.map((c) => {
        const t = c.map((x) => x.at(-1)).join("");
        return el("td", { class: hit && here.values?.some((v) => t.includes(v)) ? "value" : null }, segments(c));
      }));
    });
    box.append(el("div", { class: "passage" }, segments(trimCaption(caption, spans))), el("div", { class: "scroll", tabindex: 0 }, el("table", {}, el("tbody", {}, rows))));
    (box.querySelector("td.value") || box.querySelector("tr.hit"))?.scrollIntoView({ block: "nearest", inline: "center" });
  } else box.append(el("div", { class: "passage" }, segments(p.segs, here.start, here.end)));
  if (href) box.append(el("p", {}, el("a", { href, target: "_blank", rel: "noopener noreferrer" }, "Read this paragraph on arXiv")));
  box.append(el("p", { class: "license" }, `Reproduced under ${/zero/.test(paper.license) ? "CC0 1.0" : "CC BY 4.0"}.`));
}

function trimCaption(segs, spans) {
  const first = (spans.find((r) => r[1] > r[0]) || [1e9])[0];
  let n = 0;
  return segs.map((s) => { const t = s.at(-1).slice(0, Math.max(0, first - n)); n += s.at(-1).length; return ["t", t]; });
}

// ---- claims

function readNumber(t) {
  const m = /([-−]?\d*\.?\d+)((?:\(\d*\.?\d+\))+|(?:\s*±\s*\d*\.?\d+)+)/.exec(t || "");
  if (!m) return null;
  const v = parseFloat(m[1].replace("−", "-")), dec = (m[1].split(".")[1] || "").length;
  const errs = [...m[2].matchAll(/\d*\.?\d+/g)].map((e) => (e[0].includes(".") ? parseFloat(e[0]) : parseInt(e[0], 10) * 10 ** -dec));
  return { v, e: Math.hypot(...errs) };
}

// Two error bars on one axis: what the sentence says, and what the paper says.
function bars(num) {
  const a = readNumber(num.claim), b = readNumber(num.source);
  if (!a || !b || num.ok) return null;
  const lo = Math.min(a.v - a.e, b.v - b.e), hi = Math.max(a.v + a.e, b.v + b.e), w = hi - lo || 1;
  const x = (v) => 74 + ((v - lo) / w) * 200;
  const row = (q, y, label, text, color) => el("g", { stroke: color, fill: color },
    el("text", { x: 0, y: y + 4, stroke: "none" }, label),
    el("line", { x1: x(q.v - q.e), x2: x(q.v + q.e), y1: y, y2: y, "stroke-width": 1.5 }),
    el("line", { x1: x(q.v - q.e), x2: x(q.v - q.e), y1: y - 5, y2: y + 5, "stroke-width": 1.5 }),
    el("line", { x1: x(q.v + q.e), x2: x(q.v + q.e), y1: y - 5, y2: y + 5, "stroke-width": 1.5 }),
    el("circle", { cx: x(q.v), cy: y, r: 3.5, stroke: "none" }),
    el("text", { x: 288, y: y + 4, stroke: "none" }, text));
  return el("div", { class: "bars" }, el("svg", { viewBox: "0 0 420 46", role: "img", "aria-label": `${num.claim} against ${num.source}` },
    row(a, 12, "the sentence", num.claim, "var(--bad)"), row(b, 34, "the paper", num.source, "var(--good)")));
}

// "2611.14103:S4.SS5.p8~2" reads as "2026, sec. 4.5".
function place(id) {
  const [paper, anchor] = id.split(":");
  const year = `20${paper.slice(0, 2)}`;
  const table = /\.T(\d+)/.exec(anchor), sec = /^S(\d+)(?:\.SS(\d+))?/.exec(anchor), app = /^A(\d+)/.exec(anchor);
  const at = anchor.startsWith("abstract") ? "abstract" : table ? `Table ${table[1]}`
    : sec && sec[1] !== "0" ? `sec. ${sec[1]}${sec[2] ? `.${sec[2]}` : ""}` : app ? `app. ${"ABCDEFGH"[app[1] - 1] || app[1]}` : "text";
  return `${year}, ${at}`;
}

function claimBox(c, i, verdicts) {
  const cites = c.cites.map((id) => {
    const p = data.passages[id];
    if (!p) return el("span", { class: "cite wrong-t" }, "no such passage");
    const name = `${data.papers[p.paper]?.short || p.paper} ${place(id)}`;
    return el("button", { class: "cite", type: "button", "aria-pressed": "false", onclick: (e) => {
      document.querySelectorAll(".cite[aria-pressed=true]").forEach((x) => x.setAttribute("aria-pressed", "false"));
      e.currentTarget.setAttribute("aria-pressed", "true");
      showSource(id, c.span);
      if (innerWidth <= 1080) $("#source").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    } }, name);
  });
  const checks = verdicts ? c.checks.map((k) => el("span", { class: k.ok ? "ok" : "no" }, el("b", {}, `${k.ok ? "✓" : "✗"} ${k.gate}`), ` ${k.ok ? "" : k.detail.replace(/^entailment /, "")}`)) : [];
  return el("div", { class: `claim${verdicts && !c.ok ? " removed" : ""}` }, el("p", {}, rich(c.text), ...cites),
    checks.length ? el("div", { class: "checks" }, checks) : null, verdicts ? (c.numbers || []).map(bars) : null);
}

function traceList(run) {
  const say = {
    route: (e) => (e.decision === "loop" ? "needs the full loop" : "simple lookup, skips planning"),
    plan: (e) => (e.parts || []).join(" | "),
    retrieve: (e) => Object.entries(e.found || {}).map(([q, ids]) => `“${q}” found ${ids.length}`).join("; "),
    grade: (e) => Object.entries(e.best || {}).map(([, v]) => `best score ${v}`).join("; ") + (e.open?.length ? `, ${e.open.length} part still open` : ""),
    rewrite: (e) => Object.values(e.queries || {}).map((q) => `“${q}”`).join("; "),
    draft: (e) => `${(e.claims || []).length} claims`,
    verify: (e) => `${(e.claims || []).filter((c) => c.ok).length} of ${(e.claims || []).length} pass`,
    repair: (e) => `${(e.returned || []).length} rewritten claims came back`,
    look_again: () => "searched for what was missing and read the next passages",
    cover: (e) => (e.answered ? "the claims answer the question" : `not answered: ${e.missing}`),
  };
  return el("details", {}, el("summary", {}, "What it did"), el("ol", { class: "trace" }, run.trace.map((e) =>
    el("li", {}, el("b", {}, e.step.replace("_", " ")), el("span", {}, e.error ? `failed: ${e.error}` : (say[e.step]?.(e) ?? "")),
      el("span", { class: "n" }, e.llm ? `${e.llm.seconds.toFixed(0)} s, ${e.llm.prompt_tokens + e.llm.output_tokens} tokens` : e.wall ? `${e.wall.toFixed(1)} s` : "")))));
}

function runSection(title, run, gates) {
  const [cls, word] = OUTCOME[run.outcome] || ["", ""];
  const s = el("section", {}, el("h3", {}, title, el("span", { class: `outcome ${cls}` }, word),
    el("span", { class: "cost" }, `${run.cost.llm_calls} model calls, ${(run.cost.prompt_tokens + run.cost.output_tokens).toLocaleString()} tokens, ${run.cost.llm_seconds.toFixed(0)} s`)));
  if (run.status === "refused") s.append(el("p", { class: "refusal" }, gates ? "No verified answer. " : "No answer given. ", run.missing ? `Missing: ${run.missing}` : ""));
  if (run.status === "refused" && gates && run.claims.length) s.append(el("p", { class: "soft" }, "These sentences passed the checks but were judged not to answer the question:"));
  s.append(...run.claims.map((c, i) => claimBox(c, i, gates)));
  for (const a of run.agreement || []) s.append(el("p", { class: "sigma" }, rich(`${a.a} and ${a.b} are ${a.sigma}σ apart, taking the errors as independent.`)));
  if (gates && run.removed.length) s.append(el("details", { open: run.removed.length < 4 }, el("summary", {}, `${run.removed.length} sentence${run.removed.length > 1 ? "s" : ""} removed before you would see ${run.removed.length > 1 ? "them" : "it"}`), ...run.removed.map((c, i) => claimBox(c, i, true))));
  s.append(traceList(run));
  return s;
}

// ---- page

function showQuestion() {
  const q = data.questions.find((x) => x.id === state.q);
  const box = $("#answer");
  if (!q) return;
  const runs = data.runs[state.model]?.[q.id] || {};
  const gold = q.type === "unanswerable" ? `The papers do not answer this: ${q.why}.` : q.need ? `Expected: ${q.need.map((n) => n.value || n.text.replace(/[[\]\\]/g, "")).join(" and ")}` : "";
  box.replaceChildren(el("h2", {}, rich(q.q)), el("p", { class: "gold" }, rich(gold)));
  if (runs.loop) box.append(runSection("Audited answer", runs.loop, true));
  if (runs.plain) box.append(runSection("Plain RAG, same model", runs.plain, false));
  if (!runs.loop && !runs.plain) box.append(el("p", { class: "soft" }, "No recorded run with this model."));
  showSource(null);
  box.querySelector(".cite[aria-pressed]")?.click?.call && innerWidth > 1080 && box.querySelector("button.cite")?.click();
  document.querySelectorAll("#questions button").forEach((b) => b.setAttribute("aria-current", String(b.dataset.id === q.id)));
  history.replaceState(null, "", `#${q.id}`);
}

function list() {
  $("#questions").replaceChildren(...data.questions.filter((q) => !state.type || q.type === state.type).map((q) => {
    const o = data.runs[state.model]?.[q.id]?.loop?.outcome;
    return el("li", {}, el("button", { type: "button", "data-id": q.id, onclick: () => { state.q = q.id; showQuestion(); if (innerWidth <= 720) $("#answer").scrollIntoView(); } },
      el("span", { class: `dot ${DOT[o] || ""}`, title: OUTCOME[o]?.[1] || "" }), el("span", {}, rich(q.q))));
  }));
}

function filters() {
  const types = ["", ...new Set(data.questions.map((q) => q.type))];
  $("#filters").replaceChildren(...types.map((t) => el("button", { type: "button", "aria-pressed": String(state.type === t), onclick: () => { state.type = t; filters(); list(); showQuestion(); } }, TYPES[t] || "All")));
}

async function ask(e) {
  e.preventDefault();
  const q = $("#question").value.trim();
  if (!q) return;
  const box = $("#answer");
  const log = el("ol", { class: "trace" });
  box.replaceChildren(el("h2", {}, q), el("p", { class: "soft" }, "Nothing is shown until it has passed the checks."), log);
  const res = await fetch("api/ask", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ question: q }) });
  if (!res.ok) return log.append(el("li", {}, el("b", {}, "error"), el("span", {}, (await res.json()).detail || res.statusText)));
  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
  let buf = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buf += value;
    const lines = buf.split("\n");
    buf = lines.pop();
    for (const line of lines.filter(Boolean)) {
      const msg = JSON.parse(line);
      if (msg.step) log.append(el("li", {}, el("b", {}, msg.step.replace("_", " ")), el("span", {}, msg.note || ""), el("span", {})));
      if (msg.error) log.append(el("li", {}, el("b", {}, "error"), el("span", {}, msg.error)));
      if (msg.answer) {
        const id = `live-${Date.now()}`;
        Object.assign(data.passages, msg.answer.passages);
        data.questions.unshift({ id, type: "live", q });
        ((data.runs[state.model] ??= {})[id] = { loop: msg.answer });
        state.q = id; state.type = "";
        filters(); list(); showQuestion();
      }
    }
  }
}

async function start() {
  data = await (await fetch("data/runs.json")).json();
  const models = Object.keys(data.runs);
  state.model = data.model || models[0] || "";
  state.q = data.questions.some((q) => `#${q.id}` === location.hash) ? location.hash.slice(1) : data.start || data.questions[0]?.id;
  $("#model").replaceChildren(...models.map((m) => el("option", { value: m }, m)));
  $("#model").value = state.model;
  $("#model").addEventListener("change", (e) => { state.model = e.target.value; list(); showQuestion(); });
  const exported = "static" in document.documentElement.dataset;  // no server behind a static copy
  const live = exported ? {} : await fetch("api/health").then((r) => (r.ok ? r.json() : {})).catch(() => ({}));
  $("#mode").textContent = live.live ? `Live, using ${live.model}` : "Recorded benchmark runs";
  if (live.live) { $("#ask").hidden = false; $("#ask").addEventListener("submit", ask); }
  addEventListener("hashchange", () => { if (data.questions.some((q) => `#${q.id}` === location.hash)) { state.q = location.hash.slice(1); showQuestion(); } });
  filters(); list(); showQuestion();
}
start().catch((e) => $("#answer").replaceChildren(el("p", { class: "wrong-t" }, `Could not load the recorded runs: ${e.message}`)));
