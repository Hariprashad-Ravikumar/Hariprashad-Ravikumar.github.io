// Tests for the Map's job match. Run with: npm run test:map
import assert from "node:assert/strict";
import test from "node:test";
import { buildMatchers, matchPosting, overlap } from "../lib/skill-match.ts";

const skill = (id, aliases, extra = {}) => ({ id, label: id, group: "g", aliases, ...extra });
const data = {
  site: "",
  groups: [],
  skills: [
    skill("python", ["python"], { family: "lang" }),
    skill("cpp", ["c++", "c/c++"], { family: "lang" }),
    skill("react", ["=React", "react.js"]),
    skill("ci-cd", ["ci/cd", "github actions"]),
    skill("git", ["=Git", "github"]),
    skill("kubernetes", ["kubernetes", "k8s"]),
    skill("postgres", ["postgres", "postgresql"], { family: "store" }),
    skill("regression", ["regression!"]),
    skill("ml", ["machine learning", "=ML"]),
    skill("tensorflow", ["tensorflow"], { listed: true }),
  ],
  work: ["a", "b", "c"].map((id) => ({ id, title: id, short: id, kind: "project", page: "/", links: 0 })),
  edges: [
    ["python", "a"], ["python", "b"], ["kubernetes", "b"], ["ci-cd", "a"], ["ci-cd", "b"], ["react", "c"],
    ["postgres", "a"], ["cpp", "c"], ["git", "c"], ["regression", "a"], ["ml", "a"],
  ].map(([s, w]) => ({ skill: s, work: w, page: "/", quote: "x" })),
  outside: [
    { label: "React Native", aliases: ["react native"] },
    { label: "R", aliases: ["=R"], family: "lang" },
    { label: "Go", aliases: ["=Go", "golang"], family: "lang" },
    { label: "Java", aliases: ["=Java"], family: "lang" },
    { label: "Snowflake", aliases: ["snowflake"], family: "store" },
    { label: "SQL", aliases: ["=SQL"], near: "postgres" },
    { label: "Swift", aliases: ["=Swift", "=iOS"] },
  ],
};
const matchers = buildMatchers(data);
const run = (text) => {
  const r = matchPosting(text, data, matchers);
  return { shown: r.shown.map((s) => s.key).sort(), partly: r.partly.map((s) => `${s.label}:${s.why}`).sort(), missing: r.missing.map((s) => s.label).sort(), raw: r };
};

test("finds synonyms and near names", () => {
  assert.deepEqual(run("K8s, PostgreSQL and React.js").shown, ["kubernetes", "postgres", "react"]);
  assert.deepEqual(run("machine-learning in PYTHON").shown, ["ml", "python"]);
});

test("the longest name wins", () => {
  assert.deepEqual(run("GitHub Actions").shown, ["ci-cd"]);
  const native = run("React Native");
  assert.deepEqual([native.shown, native.missing], [[], ["React Native"]]);
});

test("ordinary words are not skills", () => {
  const r = run("We react fast, go beyond, and Go to market. R&D team. Reactive people. HTML. Catch regressions.");
  assert.deepEqual([r.shown, r.partly, r.missing], [[], [], []]);
});

test("one-letter and symbol names keep their edges", () => {
  assert.deepEqual(run("Python, R, or C++").shown, ["cpp", "python"]);
  assert.deepEqual(run("SQL and R.\nMore").missing, ["R"]);
  assert.deepEqual(run("Reports to R. Smith").missing, []);
  assert.deepEqual(run("Tools: R, Go").missing, ["Go", "R"]);
});

test("either-or lists count the alternative only within one family", () => {
  assert.deepEqual(run("such as Snowflake, Postgres, or similar").partly, ["Snowflake:alternative"]);
  assert.deepEqual(run("Python and Java").missing, ["Java"]);
  assert.deepEqual(run("Snowflake or Python").missing, ["Snowflake"]);
});

test("résumé-only and nearby skills are never counted as shown", () => {
  const r = run("TensorFlow and SQL");
  assert.deepEqual(r.shown, []);
  assert.deepEqual(r.partly, ["SQL:near", "tensorflow:listed"]);
});

test("nice-to-haves are marked", () => {
  const r = run("Requirements\n- Python\nNice to have\n- Kubernetes\n- Python").raw;
  assert.equal(r.shown.find((s) => s.key === "python").optional, false);
  assert.equal(r.shown.find((s) => s.key === "kubernetes").optional, true);
});

test("says so when the main ask is missing", () => {
  assert.equal(run("iOS Engineer\nSwift, iOS and Swift again. CI/CD.").raw.mainGap?.label, "Swift");
  assert.equal(run("Python Engineer\nPython, Python, Swift").raw.mainGap, null);
});

test("reads the page that shows the most first", () => {
  assert.equal(run("Kubernetes, Python, CI/CD").raw.readFirst[0].work, "b");
});

test("empty and odd input is safe", () => {
  for (const t of ["", "   ", "🙂🙂", "a".repeat(200_000), "((((", "\\d+[a-z]"]) assert.equal(run(t).raw.shown.length, 0);
});

test("overlap puts work with every skill first", () => {
  const rows = overlap(["python", "kubernetes"], data.edges);
  assert.deepEqual(rows[0], { work: "b", has: ["python", "kubernetes"] });
});
