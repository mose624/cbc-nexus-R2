#!/usr/bin/env node
/**
 * Build a reproducible inventory of the country online-notes library.
 *
 * Run from the repository root:
 *   node scripts/audit-online-notes-inventory.js
 *
 * The audit executes only the notes data-pack scripts in an isolated VM.
 * It does not execute the page renderer, network requests, or browser actions.
 * Any pack that fails to load is reported so its countries are not silently
 * classified as having no notes.
 */
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = process.cwd();
const htmlPath = path.join(root, "country-online-notes.html");
const rendererPath = path.join(root, "country-online-notes.js");
const outputDir = path.join(root, "reports");
const jsonPath = path.join(outputDir, "online-notes-inventory.json");
const mdPath = path.join(outputDir, "online-notes-inventory.md");

function read(file) {
  return fs.readFileSync(file, "utf8");
}
function localScriptSources(html) {
  const sources = [];
  for (const match of html.matchAll(/<script\b[^>]*\b(?:src|data-cbe-src)=["']([^"']+)["'][^>]*>/gi)) {
    const raw = match[1];
    if (/^https?:\/\//i.test(raw)) continue;
    const clean = raw.split("?")[0].split("#")[0].replace(/^\//, "");
    if (clean && clean.endsWith(".js") && !sources.includes(clean)) sources.push(clean);
  }
  return sources;
}
function getCountryList(renderer) {
  const match = renderer.match(/const fallbackCountries=(\[[\s\S]*?\]);const countries=/);
  if (!match) throw new Error("Could not extract the reader's fallback country list.");
  return JSON.parse(match[1]);
}
function isNotesPack(file) {
  return file !== "country-online-notes.js" &&
    file !== "learning-print.js" &&
    !/(^|\/)country-online-notes-seo\.js$/.test(file);
}
function makeSandbox() {
  const window = { CBE_COUNTRY_NOTES: {} };
  const document = {
    createElement() { return { style: {}, setAttribute() {}, appendChild() {}, remove() {} }; },
    querySelector() { return null; },
    querySelectorAll() { return []; },
    getElementById() { return null; },
    addEventListener() {},
    documentElement: { setAttribute() {} },
    head: { appendChild() {} },
    body: { appendChild() {} }
  };
  const sandbox = {
    window, document, console,
    URLSearchParams,
    location: { search: "", href: "https://cbenexus.com/country-online-notes.html" },
    setTimeout, clearTimeout,
    setInterval, clearInterval
  };
  sandbox.globalThis = sandbox;
  return sandbox;
}

const html = read(htmlPath);
const renderer = read(rendererPath);
const expectedCountries = getCountryList(renderer);
const scriptSources = localScriptSources(html);
const missingFiles = [];
const loadErrors = [];
const loadedPacks = [];
const afghanistanPackDiagnostics = [];
const sandbox = makeSandbox();

for (const source of scriptSources.filter(isNotesPack)) {
  const absolute = path.join(root, source);
  if (!fs.existsSync(absolute)) {
    missingFiles.push(source);
    continue;
  }
  try {
    vm.runInNewContext(read(absolute), sandbox, {
      filename: source,
      timeout: 1500,
      displayErrors: true
    });
    loadedPacks.push(source);
    const af = sandbox.window.CBE_COUNTRY_NOTES && sandbox.window.CBE_COUNTRY_NOTES.Afghanistan;
    if (af) {
      const levels = af.levels && typeof af.levels === "object" ? af.levels : {};
      const counts = Object.fromEntries(["Biology", "Chemistry", "Physics", "Mathematics", "Integrated Science"].map(subject => [subject, Object.values(levels).reduce((sum, level) => sum + (Array.isArray(level && level[subject]) ? level[subject].length : 0), 0)]));
      afghanistanPackDiagnostics.push({ source, levelCount: Object.keys(levels).length, counts });
    }
  } catch (error) {
    loadErrors.push({ file: source, error: String(error && error.message || error) });
  }
}

const library = sandbox.window.CBE_COUNTRY_NOTES || {};
const subjects = ["Biology", "Chemistry", "Physics", "Mathematics"];
const countryNames = [...new Set([...expectedCountries, ...Object.keys(library)])];
const countryRows = countryNames.map(countryName => {
  const country = library[countryName] || {};
  const levels = country.levels && typeof country.levels === "object" ? country.levels : {};
  const levelRows = [];
  const totals = Object.fromEntries(subjects.map(subject => [subject, 0]));
  for (const [levelName, levelData] of Object.entries(levels)) {
    const counts = {};
    for (const subject of subjects) {
      const chapters = levelData && levelData[subject];
      const count = Array.isArray(chapters) ? chapters.length : 0;
      counts[subject] = count;
      totals[subject] += count;
    }
    levelRows.push({ level: levelName, counts });
  }
  const presentSubjects = subjects.filter(subject => totals[subject] > 0);
  return {
    country: countryName,
    curriculum: country.curriculum || "",
    authority: country.authority || "",
    source: country.source || "",
    levels: levelRows,
    totals,
    presentSubjects,
    missingSubjects: subjects.filter(subject => totals[subject] === 0),
    status: presentSubjects.length === 0 ? "no-counted-core-subject-notes" :
      presentSubjects.length === subjects.length ? "four-core-subjects-present" :
      "partial-core-subject-coverage"
  };
});

const summary = {
  generatedAt: new Date().toISOString(),
  scope: "Country online-notes library loaded from local script tags; chapter counts are array-entry counts, not curriculum-completeness claims.",
  expectedCountryCount: expectedCountries.length,
  countriesAudited: countryRows.length,
  scriptsDiscovered: scriptSources.length,
  notesPacksLoaded: loadedPacks.length,
  missingScriptFiles: missingFiles,
  scriptLoadErrors: loadErrors,
  loadedPacks,
  afghanistanPackDiagnostics,
  countriesWithNoCountedCoreSubjectNotes: countryRows.filter(row => row.status === "no-counted-core-subject-notes").map(row => row.country),
  partialCoverageCountries: countryRows.filter(row => row.status === "partial-core-subject-coverage").map(row => row.country),
  fullFourSubjectCountries: countryRows.filter(row => row.status === "four-core-subjects-present").map(row => row.country),
  countryRows
};

fs.mkdirSync(outputDir, { recursive: true });
fs.writeFileSync(jsonPath, JSON.stringify(summary, null, 2) + "\n");
const lines = [
  "# Country online-notes inventory",
  "",
  `Generated: ${summary.generatedAt}`,
  "",
  "> Scope: counts entries in the runtime notes data after loading local notes packs in page order. A non-zero count does not prove full curriculum coverage, and a zero count is only conclusive when all packs load without errors.",
  "",
  "## Audit integrity",
  "",
  `- Expected countries in reader list: ${summary.expectedCountryCount}`,
  `- Countries represented in report: ${summary.countriesAudited}`,
  `- Local scripts discovered: ${summary.scriptsDiscovered}`,
  `- Notes packs loaded: ${summary.notesPacksLoaded}`,
  `- Missing script files: ${missingFiles.length}`,
  `- Script load errors: ${loadErrors.length}`,
  "",
  "## Coverage summary",
  "",
  `- No counted core-subject notes: ${summary.countriesWithNoCountedCoreSubjectNotes.length}`,
  `- Partial four-subject coverage: ${summary.partialCoverageCountries.length}`,
  `- All four core subjects present: ${summary.fullFourSubjectCountries.length}`,
  "",
  "## Country-by-country chapter counts",
  "",
  "| Country | Levels | Biology | Chemistry | Physics | Mathematics | Missing subjects |",
  "|---|---:|---:|---:|---:|---:|---|"
];
for (const row of countryRows) {
  const levelCount = row.levels.length;
  lines.push(`| ${row.country.replace(/\|/g, "\\|")} | ${levelCount} | ${row.totals.Biology} | ${row.totals.Chemistry} | ${row.totals.Physics} | ${row.totals.Mathematics} | ${row.missingSubjects.join(", ") || "—"} |`);
}
if (missingFiles.length) {
  lines.push("", "## Missing script files", "", ...missingFiles.map(file => `- ${file}`));
}
if (loadErrors.length) {
  lines.push("", "## Script load errors", "", ...loadErrors.map(item => `- ${item.file}: ${item.error}`));
}
lines.push("", "## Interpretation", "", "- Prioritise countries with no counted core-subject notes, then countries missing one or more of the four core subjects.", "- Confirm the country's actual curriculum, grade/level names, language and official source before writing new chapters.", "- Keep supplementary notes distinct from verified curriculum-aligned content.", "- Re-run this script after adding or changing notes packs to update the inventory.", "");
fs.writeFileSync(mdPath, lines.join("\n"));

console.log(JSON.stringify({
  json: path.relative(root, jsonPath),
  markdown: path.relative(root, mdPath),
  expectedCountryCount: summary.expectedCountryCount,
  countriesAudited: summary.countriesAudited,
  notesPacksLoaded: summary.notesPacksLoaded,
  missingScriptFiles: missingFiles.length,
  scriptLoadErrors: loadErrors.length,
  noCountedCoreSubjectNotes: summary.countriesWithNoCountedCoreSubjectNotes.length,
  partialCoverageCountries: summary.partialCoverageCountries.length
}, null, 2));
