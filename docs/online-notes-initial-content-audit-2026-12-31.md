# CBE Nexus — Initial Online Notes Content Audit

**Date:** 31 December 2026  
**Branch:** `adsense-recovery-audit`  
**Scope:** Repository-backed review of the Online Notes Library and country-specific learning studio. Read-only; no production changes.

## Executive finding

CBE Nexus has useful foundations for original educational content, but the available evidence does not yet establish that the live notes catalogue is sufficiently complete, distinctive or consistently curriculum-aligned for an AdSense review. Two different systems must be counted separately:

1. The Supabase-backed `online_notes` library, served by `/api/online-notes`.
2. The country-specific learning studio, which loads static/deferred JavaScript data files such as `country-online-notes-data.js` and `country-online-notes-afghanistan-comprehensive.js`.

A chapter present in one system must not be counted as published in the other. Repository code is not proof of live publication.

## Confirmed implementation facts

### A. Supabase-backed Online Notes Library

- The database schema contains curriculum, country, level, subject, topic, chapter, title, objectives, content, examples, practical, questions, answers, SEO title/description/keywords, status and timestamps.
- Public list requests return only metadata fields for published notes, ordered by `updated_at` and capped at **500 records**. There is no pagination in the reviewed route.
- The admin list route is also capped at 500 records.
- The public reader fetches a selected note client-side using `/api/online-notes?id=...`; it inserts the note title and learning sections after the page loads.
- The library cards show curriculum/country/level/subject, title and a short description, then link to the reader.
- The reader template has one static canonical URL, `https://cbenexus.com/online-notes.html`, even though individual notes are selected with an `id` query parameter. The reviewed code updates the document title and meta description client-side, but does not update the canonical URL.
- The route's server-side data lookup is protected by published status for public reads; admin reads require an admin session. This is a positive separation to retain.

### B. Risks and corrections for the database-backed library

| ID | Severity | Evidence-based issue | Recommended correction |
|---|---|---|---|
| ON-01 | High | Public and admin list endpoints are limited to 500 with no pagination. If more than 500 records exist, the library/admin inventory can silently omit older records. | Add cursor/page pagination and an explicit total count; test ordering and filters. |
| ON-02 | High | Individual chapter content is fetched after client-side page load; the HTML template itself is a generic loading shell. | Evaluate server-rendered or build-generated chapter pages with unique body content and metadata, while preserving current reader URLs and API behaviour. Test crawler rendering before changing architecture. |
| ON-03 | High | Every query-selected chapter shares the static `/online-notes.html` canonical. | Design unique stable chapter URLs and self-referencing canonicals, with carefully tested redirects/canonicals to preserve current links. Do not canonicalise all chapters to the library or generic reader. |
| ON-04 | High | The current save route requires title/content but does not enforce objectives, examples, practical work, questions, answers, source references, review date or minimum editorial quality before a note can be marked published. | Add a publication checklist and validation/approval state. Keep drafts private; allow a justified “not applicable” for sections rather than forcing filler. |
| ON-05 | Medium | The database schema has no dedicated source register, author/editor attribution or reviewed-on field. | Add structured references and editorial review metadata in a separately tested migration; do not invent author credentials. |
| ON-06 | Medium | The library card description falls back to generic phrases when SEO description/topic/chapter is missing. | Require a specific accurate summary for publication; avoid generic fallback copy on indexable chapter cards. |
| ON-07 | Medium | The library UI's list is driven by the public metadata endpoint and currently has no explicit display of total catalogue coverage. | Show accurate totals and clear empty/error states; do not imply 196-country or all-subject coverage without data. |

### C. Country-specific learning studio — Afghanistan sample

The page `/country-online-notes.html` includes a deferred load for `/country-online-notes-afghanistan-comprehensive.js`. That file explicitly labels its material as original CBE Nexus supplementary teaching material, not an official textbook reproduction, and warns that archived textbook editions and current 2026 implementation require verification. This is good editorial transparency.

A static inspection of that file found:
- 42,927 characters and approximately 5,712 lexical tokens/words by a simple source-text count (not a learner-visible word-count certification).
- Grade labels from Grade 1 through Grade 12.
- The file contains short topic-entry teaching descriptions, including Mathematics topics and integrated science material. It is not a single full chapter or proof of full all-subject coverage.
- The file-level source comments and metadata identify historical Ministry textbook catalogue material and UNICEF/UNESCO curriculum-revision reporting, and explicitly warn that the current grade-by-grade sequence and implementation need verification.
- A separate Afghanistan Grade 7 evidence extraction records four Ministry-hosted historical textbooks and their contents-page chapter lists, but also warns that these editions are not confirmed as the current approved/revised 2026 versions.
- The repository's Asia quality correction register says Afghanistan Grade 10 Biology Chapters 1 and 2 were previously expanded to over 10,000 teaching words each, with Chapters 3–9 and other subjects still pending. That register is an earlier claim; this audit has not located and independently recounted those chapter bodies in the current repository snapshot.

**Interpretation:** Afghanistan has some substantive, original supplementary material and useful source cautions, but the visible country studio file alone does not establish complete Grade 1–12 coverage for Biology, Chemistry, Physics and Mathematics. Do not advertise it as complete across all grades/subjects.

### D. General country studio risks

The country studio loads multiple deferred batch files. A list of country names or a subject selector is not evidence that a complete syllabus-aligned chapter exists. Each country/grade/subject must be inventoried from the actual loaded lesson data, and starter banks must be labelled supplementary until the official syllabus and grade/pathway mapping are checked.

## Priority work queue

1. **P0 — Obtain a complete live catalogue inventory.** The current public API is capped at 500 and the review environment cannot directly query the connected Supabase project. Obtain an authorized read-only export or database connection. Required fields: id, curriculum, country, level, subject, topic, chapter, title, objectives, content, examples, practical, questions, answers, status, timestamps and SEO metadata. Exclude private learner/account data.
2. **P0 — Reconcile both notes systems.** Create separate inventories for database-backed notes and country-studio notes; identify duplicates and avoid double-counting.
3. **P1 — Audit completeness.** For every published note, flag empty/missing learning fields, suspiciously short content, placeholder text, generic descriptions and mismatched grade/curriculum metadata.
4. **P1 — Audit originality.** Compare titles, introductions, section text, examples and question/answer sets for exact and near-duplicates. Human-review flagged cases; automated similarity is triage, not proof of copying.
5. **P1 — Verify curriculum and source alignment.** Check the current syllabus/specification and textbook edition by country, grade, pathway and language. Clearly distinguish official facts from CBE Nexus supplementary explanations.
6. **P1 — Fix indexability.** Resolve the generic canonical and client-rendered chapter shell through a tested architecture proposal; preserve existing links and redirects.
7. **P2 — Add editorial controls.** Require references, reviewed date and a publication checklist; prevent placeholder or incomplete notes from being published.
8. **P2 — Retest public experience.** Test representative chapters logged out, on mobile, with JavaScript/network failures, and verify all links and learning interactions.

## Evidence limitations

- This is a repository/code audit, not a live Supabase content export.
- The exact live number of published notes is unknown.
- The 500-record endpoint cap means the current public endpoint cannot prove a complete inventory if the table has more than 500 published rows.
- No page-by-page live rendering, crawler simulation, or AdSense ad-placement network test was run here.
- Word counts from source files include code, metadata and string content unless separately parsed; they must not be presented as learner-visible word counts.
- No claim is made that Google AdSense will approve the site.

## Safety and change log

No production files, database rows, SEO routes, canonical tags, payment code, redirects, ad settings or content were changed. This report is committed only to the `adsense-recovery-audit` branch.
