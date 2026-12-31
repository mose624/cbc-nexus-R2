/* CBE Nexus — read-only country SEO quality audit.
 * Run after all deferred country profile scripts have loaded on /global-schools.
 * This script does not change page content, metadata, routes, or stored data.
 */
(function (root) {
  "use strict";
  const countries = Array.isArray(root.CBE_GLOBAL_COUNTRIES) ? root.CBE_GLOBAL_COUNTRIES : [];
  const registry = root.CBE_GLOBAL_COUNTRY_DATA || {};
  const issues = [];
  const rows = [];
  const seen = { titles: new Map(), descriptions: new Map(), intros: new Map() };
  const clean = value => String(value == null ? "" : value).replace(/\s+/g, " ").trim();
  const hasText = value => clean(value).length > 0;
  const asList = value => Array.isArray(value) ? value : [];
  const add = (row, code, severity, detail) => row.issues.push({ code, severity, detail });
  const urlIsHttps = value => {
    try { return new URL(value).protocol === "https:"; } catch (_) { return false; }
  };
  countries.forEach(country => {
    if (!country || !country.slug) return;
    const data = registry[country.slug] || {};
    const row = {
      name: clean(country.name),
      slug: clean(country.slug),
      url: clean(country.url),
      title: clean(data.seoTitle || ""),
      description: clean(data.seoDescription || ""),
      heading: clean(data.seoHeading || ""),
      intro: clean(data.seoIntro || ""),
      curriculum: clean(data.curriculum || data.curriculumDescription || ""),
      authority: clean(data.authority || data.curriculumAuthority || ""),
      language: clean(data.instructionLanguages || data.officialLanguages || data.language || data.curriculumLanguages || ""),
      exams: hasText(data.exams) || asList(data.exams).length > 0 || asList(data.examsDetail).length > 0,
      sources: asList(data.officialSources).length ? asList(data.officialSources) : asList(data.sources),
      faqs: asList(data.seoFaqs),
      topics: asList(data.seoTopics),
      verifiedAt: clean(data.verifiedAt || data.lastVerified || ""),
      issues: []
    };
    if (!row.title) add(row, "missing-seo-title", "high", "No country-specific SEO title is defined in the country data.");
    else if (row.title.length < 30 || row.title.length > 70) add(row, "title-length", "medium", "Title length is " + row.title.length + " characters; review for clarity and truncation.");
    if (!row.description) add(row, "missing-meta-description", "high", "No country-specific meta description is defined.");
    else if (row.description.length < 70 || row.description.length > 160) add(row, "description-length", "medium", "Description length is " + row.description.length + " characters; review for useful, concise wording.");
    if (!row.heading) add(row, "missing-country-heading", "high", "No country-specific page heading is defined.");
    if (row.intro.length < 250) add(row, "short-or-missing-introduction", "high", "Country introduction has " + row.intro.length + " characters; add useful, country-specific context.");
    if (!data || !Object.keys(data).length) add(row, "missing-country-profile", "high", "No country-specific profile object was found in the loaded registry.");
    if (row.curriculum.length < 20) add(row, "missing-curriculum-context", "high", "Curriculum or education-pathway context is missing or too short.");
    if (row.authority.length < 10) add(row, "missing-education-authority", "medium", "Name the relevant ministry, regulator or responsible authority.");
    if (row.language.length < 5) add(row, "missing-language-context", "medium", "Add the principal language(s) of instruction and explain variation where relevant.");
    if (!row.exams) add(row, "missing-assessment-pathway", "medium", "No examination, assessment or school-completion pathway is listed.");
    const validSources = row.sources.filter(source => source && urlIsHttps(source.url));
    if (!validSources.length) add(row, "missing-official-source-links", "high", "No officialSources/sources array with a valid HTTPS link was found.");
    const usableFaqs = row.faqs.filter(faq => faq && hasText(faq.question) && hasText(faq.answer));
    if (usableFaqs.length < 2) add(row, "insufficient-faqs", "medium", "Only " + usableFaqs.length + " usable FAQ records found; aim for at least two accurate country-specific questions.");
    if (row.topics.length < 4) add(row, "thin-topic-coverage", "low", "Only " + row.topics.length + " SEO topic phrases found; add relevant non-repetitive topic coverage.");
    if (!/^20\d{2}-\d{2}-\d{2}$/.test(row.verifiedAt)) add(row, "missing-verification-date", "medium", "Add a YYYY-MM-DD verification date for the profile's official references.");
    [["titles", row.title], ["descriptions", row.description], ["intros", row.intro]].forEach(([kind, value]) => {
      if (!value) return;
      const key = value.toLowerCase();
      if (!seen[kind].has(key)) seen[kind].set(key, []);
      seen[kind].get(key).push(row.slug);
    });
    rows.push(row);
  });
  Object.entries(seen).forEach(([kind, values]) => {
    values.forEach(slugs => {
      if (slugs.length > 1) {
        slugs.forEach(slug => {
          const row = rows.find(item => item.slug === slug);
          if (row) add(row, "duplicate-" + kind, "high", "Exact duplicate " + kind.slice(0, -1) + " shared by: " + slugs.join(", "));
        });
      }
    });
  });
  rows.forEach(row => row.issues.forEach(issue => issues.push({
    country: row.name, slug: row.slug, code: issue.code, severity: issue.severity, detail: issue.detail
  })));
  const summary = {
    auditedAt: new Date().toISOString(),
    registryCountries: rows.length,
    countriesWithNoIssues: rows.filter(row => !row.issues.length).length,
    countriesWithIssues: rows.filter(row => row.issues.length).length,
    issueCounts: {
      high: issues.filter(issue => issue.severity === "high").length,
      medium: issues.filter(issue => issue.severity === "medium").length,
      low: issues.filter(issue => issue.severity === "low").length
    },
    checks: ["country-specific title and description", "heading and introduction depth", "curriculum and authority context", "language and assessment pathway", "official HTTPS source links", "FAQs and topic coverage", "verification date", "exact duplicate title/description/introduction"],
    limitations: "Static data audit only. It does not test HTTP status, redirects, browser rendering, canonical response headers, indexability, mobile layout, live external links, or factual accuracy of source claims."
  };
  const scoreFor = row => Math.max(0, 100 - row.issues.reduce((total, issue) => total + (issue.severity === "high" ? 12 : issue.severity === "medium" ? 6 : 2), 0));
  rows.forEach(row => {
    row.score = scoreFor(row);
    row.grade = row.score >= 90 ? "A" : row.score >= 80 ? "B" : row.score >= 70 ? "C" : row.score >= 55 ? "D" : "F";
    row.priority = row.issues.some(issue => issue.severity === "high") ? "high" : row.issues.some(issue => issue.severity === "medium") ? "medium" : row.issues.length ? "low" : "none";
  });
  summary.averageScore = rows.length ? Math.round(rows.reduce((sum, row) => sum + row.score, 0) / rows.length) : 0;
  summary.scoreBands = {
    excellent: rows.filter(row => row.score >= 90).length,
    good: rows.filter(row => row.score >= 80 && row.score < 90).length,
    needsWork: rows.filter(row => row.score >= 60 && row.score < 80).length,
    critical: rows.filter(row => row.score < 60).length
  };
  summary.priorityCountries = rows.filter(row => row.priority === "high").length;
  summary.limitations += " Scores are heuristic completeness indicators, not Google ranking scores or proof of factual accuracy.";
  const result = { summary, issues, countries: rows };
  root.CBE_COUNTRY_SEO_AUDIT_EXPORT = function (format) {
    const csvCell = value => '"' + String(value == null ? "" : value).replace(/"/g, '""') + '"';
    const csv = ["country,slug,url,score,grade,priority,issue_count,high,medium,low",
      ...rows.map(row => [row.name,row.slug,row.url,row.score,row.grade,row.priority,row.issues.length,
        row.issues.filter(x => x.severity === "high").length,
        row.issues.filter(x => x.severity === "medium").length,
        row.issues.filter(x => x.severity === "low").length].map(csvCell).join(","))].join("\n");
    const payload = format === "csv" ? csv : JSON.stringify(result, null, 2);
    const blob = new Blob([payload], { type: format === "csv" ? "text/csv;charset=utf-8" : "application/json;charset=utf-8" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = format === "csv" ? "cbe-nexus-196-country-seo-audit.csv" : "cbe-nexus-196-country-seo-audit.json";
    link.click();
    URL.revokeObjectURL(link.href);
  };
  root.CBE_COUNTRY_SEO_AUDIT = result;
  if (root.console && console.table) {
    console.log("CBE Nexus country SEO audit", summary);
    console.table(rows.map(row => ({ country: row.name, slug: row.slug, score: row.score, grade: row.grade, priority: row.priority, issues: row.issues.length })));
    console.log("Detailed issues: window.CBE_COUNTRY_SEO_AUDIT.issues");
    console.log("Full result: window.CBE_COUNTRY_SEO_AUDIT");
  }
  return result;
})(window);
