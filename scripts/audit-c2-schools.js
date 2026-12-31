#!/usr/bin/env node
"use strict";

// Read-only audit: this script never edits source data or site files.
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const pagePath = path.join(root, "c2-schools.html");
const directoryPath = path.join(root, "c2-directory.js");
const secondaryPath = path.join(root, "data", "c2-schools-0.json");

function read(file) { return fs.readFileSync(file, "utf8"); }
function parseDirectory(source) {
  const start = source.indexOf("const schools=") + "const schools=".length;
  const end = source.indexOf("];\nconst counties=", start) + 1;
  if (start < "const schools=".length || end <= start) {
    throw new Error("Could not locate the C2 school array in c2-directory.js");
  }
  return JSON.parse(source.slice(start, end));
}
function csvCell(value) {
  const text = String(value ?? "");
  return '"' + text.replace(/"/g, '""') + '"';
}
function writeCsv(file, rows) {
  const columns = ["issue", "school", "knec", "directory_value", "comparison_value", "note"];
  const lines = [columns.join(",")];
  for (const row of rows) lines.push(columns.map(key => csvCell(row[key])).join(","));
  fs.writeFileSync(file, lines.join("\n") + "\n");
}
function tally(rows, key, missingValues) {
  return rows.filter(row => missingValues.includes(String(row[key] ?? "").trim())).length;
}

const page = read(pagePath);
const directory = parseDirectory(read(directoryPath));
const secondary = JSON.parse(read(secondaryPath));
if (!Array.isArray(directory) || !Array.isArray(secondary)) {
  throw new Error("Expected both C2 data sources to be arrays.");
}
const secondaryByKnec = new Map();
for (const row of secondary) {
  const knec = String(row[5] ?? "").trim();
  if (knec && !secondaryByKnec.has(knec)) secondaryByKnec.set(knec, row);
}
const findings = [];
for (const school of directory) {
  const knec = String(school.knec ?? "").trim();
  const other = secondaryByKnec.get(knec);
  if (other && String(school.county ?? "").trim().toLowerCase() !== String(other[1] ?? "").trim().toLowerCase()) {
    findings.push({
      issue: "county_disagreement",
      school: school.name,
      knec,
      directory_value: school.county,
      comparison_value: other[1],
      note: "Conflicting source values; verify against current Ministry records before correction."
    });
  }
  if (!String(school.county ?? "").trim() || school.county === "Not stated") {
    findings.push({
      issue: "county_missing",
      school: school.name,
      knec,
      directory_value: school.county,
      comparison_value: other?.[1] ?? "",
      note: other ? "Comparison value exists but requires authoritative verification." : "No matching record in the secondary file."
    });
  }
  for (const [field, label] of [["uic", "UIC"], ["knec", "KNEC code"], ["gender", "gender"], ["accommodation", "accommodation"]]) {
    if (!String(school[field] ?? "").trim() || String(school[field]).trim() === "Not stated") {
      findings.push({
        issue: "missing_" + field,
        school: school.name,
        knec,
        directory_value: school[field] ?? "",
        comparison_value: "",
        note: "Missing " + label + " value; verify before adding."
      });
    }
  }
}
const countBy = {};
for (const row of findings) countBy[row.issue] = (countBy[row.issue] || 0) + 1;
const title = (page.match(/<title>([\s\S]*?)<\/title>/i) || [])[1] || "";
const description = (page.match(/<meta\s+name=["']description["']\s+content=["']([^"']*)["']/i) || [])[1] || "";
const canonical = (page.match(/<link\s+rel=["']canonical["']\s+href=["']([^"']*)["']/i) || [])[1] || "";
const duplicateUIC = new Map();
const duplicateKnec = new Map();
for (const school of directory) {
  for (const [field, map] of [["uic", duplicateUIC], ["knec", duplicateKnec]]) {
    const value = String(school[field] ?? "").trim();
    if (value) map.set(value, (map.get(value) || 0) + 1);
  }
}
const duplicates = {
  uic: [...duplicateUIC].filter(([, count]) => count > 1).map(([value, count]) => ({ value, count })),
  knec: [...duplicateKnec].filter(([, count]) => count > 1).map(([value, count]) => ({ value, count }))
};
const report = {
  generatedAt: new Date().toISOString(),
  mode: "read-only",
  sources: ["c2-schools.html", "c2-directory.js", "data/c2-schools-0.json"],
  totals: { directoryRecords: directory.length, comparisonRecords: secondary.length, comparisonMatchesByKnec: directory.filter(s => secondaryByKnec.has(String(s.knec ?? "").trim())).length },
  missing: {
    county: tally(directory, "county", ["", "Not stated"]),
    uic: tally(directory, "uic", [""]),
    knec: tally(directory, "knec", [""]),
    gender: tally(directory, "gender", ["", "Not stated"]),
    accommodation: tally(directory, "accommodation", ["", "Not stated"])
  },
  duplicates,
  page: {
    title,
    titleLength: title.length,
    description,
    descriptionLength: description.length,
    canonical,
    hasVisibleRawCitationMarker: /cite/u.test(page)
  },
  findingCounts: countBy,
  findings
};
const outDir = path.join(root, "audit-output");
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, "c2-schools-audit.json"), JSON.stringify(report, null, 2) + "\n");
writeCsv(path.join(outDir, "c2-schools-findings.csv"), findings);
console.log(JSON.stringify({
  totals: report.totals,
  missing: report.missing,
  duplicates,
  page: report.page,
  findingCounts: countBy,
  outputs: ["audit-output/c2-schools-audit.json", "audit-output/c2-schools-findings.csv"]
}, null, 2));
