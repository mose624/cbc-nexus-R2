# CBE Nexus — 196-country SEO completeness scoring

This report generator is read-only. It inspects the already-loaded `CBE_GLOBAL_COUNTRIES` and `CBE_GLOBAL_COUNTRY_DATA` objects on the Global Schools directory. It does not edit page content, metadata, routes, redirects, databases, payments, or stored data.

## Run

1. Open `https://cbenexus.com/global-schools` in a desktop browser.
2. Wait until the country directory and all country profile scripts finish loading.
3. Open browser Developer Tools → Console.
4. Paste the contents of `scripts/audit-country-seo.js`.
5. Review the country score table and issue table.
6. Export the complete results:
   - `CBE_COUNTRY_SEO_AUDIT_EXPORT("json")`
   - `CBE_COUNTRY_SEO_AUDIT_EXPORT("csv")`

The result is also available at `window.CBE_COUNTRY_SEO_AUDIT`.

## Score methodology

Each country starts at 100. The script deducts points for each detected data-completeness issue:

| Severity | Deduction |
|---|---:|
| High | 12 points |
| Medium | 6 points |
| Low | 2 points |

Grades: A (90–100), B (80–89), C (70–79), D (55–69), F (0–54).

The audit checks country-specific title and description, heading, introduction depth, curriculum context, education authority, instruction-language context, assessment pathway, official HTTPS sources, FAQs, topic coverage, verification date, and exact duplicates across titles, descriptions and introductions.

## Important interpretation

The score is a heuristic **content and metadata completeness indicator**, not a Google ranking score. A high score does not prove that a page is indexed, technically crawlable, factually correct, fast, mobile-friendly, or free of broken links. Source facts still require human verification against current national authorities. A country with decentralised education or no single national examination should explain that accurately rather than invent a qualification to satisfy the checklist.

## Technical checks still required

A separate full-site crawl must test each country URL's HTTP status, redirect chain, rendered HTML title/description/H1, canonical, robots directives, structured data, internal links, mobile rendering and sitemap inclusion. Search Console query and indexing data must be added when access is available.

## Safety

This branch only enhances the audit script and documentation. It does not modify the production website or deploy anything.
