# CBE Nexus — AdSense recovery audit (read-only)

**Audit date:** 31 December 2026  
**Repository:** `mose624/cbc-nexus-R2`  
**Base commit:** `6009d97aa5ae7b705ed73829d91415a6ab501561`  
**Branch:** `adsense-recovery-audit`  
**Status:** Initial evidence report; country-by-country runtime execution and full URL crawl remain pending.

## 1. Safety and scope

This branch contains audit documentation only. No production files, payment code, authentication, database records, DNS, redirects, sitemap entries, country routes or ad configuration have been changed.

Protected flows:
- M-Pesa STK Push and existing Kenyan payment flows.
- IntaSend and international checkout.
- Subscription plans and marketplace seller settlement.
- Login, admin authentication, downloads and learner records.
- Existing `.com` and legacy `.co.ke` URLs and redirects.

This report distinguishes repository-confirmed facts, observed page evidence and tests that remain pending. It does not claim AdSense approval or identify a single guaranteed cause of the rejection.

## 2. Executive assessment

The most important risk areas are:
1. Country pages can appear populated through generic fallback copy even when country-specific evidence is missing.
2. Country SEO metadata is initially generic in the shared HTML and subsequently updated in the browser by JavaScript.
3. Online Notes and resource directories need verification that advertised collections open substantive, accessible material.
4. Ad exclusions for login, admin, checkout and other non-content screens need rendered-page/network verification.
5. The sitemap count differs between the 29 December audit snapshot (918 URLs) and the current repository snapshot inspected on 31 December (919 URLs); this should be reconciled before any sitemap change.

**Readiness decision:** Do not request another AdSense review until the remaining high-priority content, rendered-page, ad-placement and crawl checks are completed.

## 3. Verified repository findings

### 3.1 Country page architecture

Files:
- `global-schools.html`
- `global-schools.js`
- `global-schools-data.js`
- `scripts/audit-country-seo.js`
- `docs/country-seo-audit-2026-12-29.md`

Confirmed:
- Country pages use a shared template and country-specific data registry.
- The shared HTML initially contains generic metadata; `global-schools.js` updates title, description, social metadata, canonical and structured data after loading country data.
- Generic fallback copy can make an incomplete profile appear more complete than it is.
- The current profile-availability check accepts the presence of any one of several fields; it does not enforce all essential content elements.
- FAQ content and FAQPage structured data are conditional on country FAQ records.
- The existing canonical pattern is `https://cbenexus.com/global-schools/{slug}`; preserve these routes.

Risk: **High**.  
Correction: establish a country-level completeness status; never use generic fallback copy as evidence that a country profile is complete. Evaluate build-time/server-rendered country metadata without changing current canonical routes.

### 3.2 Existing country audit tool

The existing `scripts/audit-country-seo.js` is a read-only browser-console audit. It checks:
- Unique country title and meta description.
- Country-specific heading and introduction depth.
- Curriculum, authority and language context.
- Assessment pathway.
- Official HTTPS sources.
- At least two usable FAQs.
- Topic coverage.
- Verification date.
- Exact duplicate titles, descriptions and introductions.

Its own limitations are important: it does not test HTTP responses, redirects, browser rendering, canonical response headers, indexability, mobile layout, live source links or factual accuracy.

**Execution status:** The script has been inspected but has not been executed against the fully loaded live 196-country registry in this audit. No country pass/fail counts are asserted.

### 3.3 Sitemap and crawl controls

Repository files inspected: `sitemap.xml`, `robots.txt`, `ads.txt`, `index.html`.

Confirmed in current repository snapshot:
- `sitemap.xml` contains 919 unique URL entries.
- No exact duplicate URL entries were found in that file.
- The inspected sitemap contains no query-string URLs and no `.co.ke` URLs.
- The homepage canonical is `https://cbenexus.com/`.
- The homepage title and H1 are global-education oriented.
- `robots.txt` allows public crawling and disallows selected API, admin, upload and backend paths.
- `ads.txt` contains the publisher declaration `google.com, pub-5389130412342963, DIRECT, f08c47fec0942fa0`.

Historical discrepancy: `docs/country-seo-audit-2026-12-29.md` records 918 sitemap URLs in its source snapshot. The current inspected file has 919. Reconcile the change by comparing commits; do not remove URLs to force a count.

Not verified: whether every sitemap URL returns 200, is canonical, indexable, useful and internally linked; whether sitemap-index entries are consistent; or whether production currently serves exactly the inspected repository version.

### 3.4 Homepage

File: `index.html`; URL: `https://cbenexus.com/`.

Confirmed repository facts:
- Homepage title, description, H1 and canonical point to the global education positioning.
- The homepage source inspected did not contain the conventional AdSense loader URL. This alone does not prove ads are absent; Auto ads or another script/injection path may be used.
- The source needs a full content hierarchy and rendered UX review before recommending structural edits.

Risk: **Medium to High**, pending rendered inspection.  
Correction: simplify repeated/competing calls to action while retaining distinct learning, school, curriculum, marketplace and Kenya-specific services.

### 3.5 Online Notes and resource routes

Routes requiring functional validation:
- `/country-online-notes.html`
- `/online-notes-library.html`
- `/free-resources.html`
- `/interactive-questions.html`
- `/quizzes.html`
- `/ai-training.html`
- `/resources.html` and relevant category/grade routes.

Observed page evidence from the initial audit:
- Country Online Notes can expose generic selector prompts such as “Select a chapter to begin”; verify whether a selected country/level/subject actually loads published chapters.
- Free Resources has displayed a live-library availability failure message in indexed content; verify the live API and provide a useful fallback while retaining accessible free lessons.
- Interactive Questions describes availability as dependent on published question banks; verify that selected paths open real questions, marking and explanations.
- AI Academy advertises structured courses/modules; verify that advertised lessons and assessments are accessible and complete.

Risk: **High to Critical**, depending on live test results.  
Correction: show actual availability, keep working lessons accessible during API failure, and avoid empty or misleading resource cards.

### 3.6 Country profile examples

The initial public-page review identified incomplete or unverified profile sections on:
- `/global-schools/afghanistan`
- `/global-schools/ghana`
- `/global-schools/nigeria`

These are sample investigation targets, not a substitute for the full 196-country audit. Some country information exists, but empty headings, missing curated resources or incomplete directory fields need verification and remediation. Do not infer that all information is absent.

Afghanistan: the latest main commit publishes a supplementary Biology notes pack. That is a positive update but does not establish complete notes coverage across grades and subjects.

Ghana: ensure the country profile and notes follow Ghana's own curriculum and examination pathways, not Kenya CBC/CBE assumptions.

Nigeria: verify national and state-level distinctions and avoid presenting one pathway as universally applicable.

## 4. Ad placement and restricted-screen checks

Routes to inspect in the rendered browser and network log:
- Login and registration routes (including `/login.html` where present).
- `/admin-console.html` and all admin routes.
- Payment initiation, checkout, callback, confirmation and receipt routes.
- M-Pesa STK confirmation/status routes.
- IntaSend checkout/return routes.
- Empty search/filter states and navigation-only screens.
- Substantive educational content pages.

Risk: **Critical** until verified.  
Required test:
1. Load each route in a clean browser session.
2. Record whether an AdSense request or ad iframe appears.
3. Confirm the page's actual purpose and visible publisher content.
4. Verify ad exclusions on login, admin, payment and other non-content screens.
5. Confirm ad placements do not obscure content or mislead users.

No claim is made that ads currently appear on every listed route. The repository search did not find the conventional loader string in the homepage source; the complete site-wide ad-loading mechanism remains unverified.

## 5. Trust and publisher information

Pages to verify:
- `/about.html` (confirm exact production route and repository filename)
- `/contact.html`
- `/privacy-policy.html`
- `/terms-and-conditions.html`
- `/copyright.html`

Checks:
- Publisher identity and editorial responsibility are clear.
- Author/editor information is accurate and not fabricated.
- Contact details work and are consistent with the canonical domain.
- Policies match actual data collection, payments, downloads, marketplace and advertising practices.
- Educational claims link to credible primary sources and show review dates.

A contact email on a legacy domain is not by itself a policy violation; verify that it is controlled and operational before changing it.

## 6. 196-country audit protocol

For each of the 196 core country routes, record:
- Country name, slug and canonical URL.
- Country-specific title, description and H1.
- Introduction length and country specificity.
- Education stages and curriculum context.
- Responsible authority/regulator.
- Language(s) of instruction, including relevant variation.
- Examination and assessment pathways.
- Official HTTPS source URLs and verification date.
- At least two useful, visible, accurate FAQs.
- Relevant learning-resource links and actual availability.
- Exact duplicate metadata/introduction checks.
- Visible fallback/empty states.

Classify each route:
- **Pass:** essential country-specific information and sources are present; no critical technical issue detected.
- **Partial:** useful country information exists but one or more important fields/resources need work.
- **Fail:** missing profile, generic/fallback-only content, material inaccuracies, or broken/unavailable core experience.
- **Needs factual review:** fields exist but source accuracy or currentness has not been confirmed.

Do not mark a country Pass solely because a profile object or SEO title exists. Do not invent curriculum, examination, school counts, sources, rankings, scholarships or dates. Record unknowns honestly.

## 7. URL and technical validation protocol

For every sitemap URL and important internal destination, capture:
- Requested URL.
- HTTP status and redirect chain.
- Final URL.
- Canonical tag and canonical response header if any.
- Robots meta and X-Robots-Tag.
- Sitemap inclusion.
- Indexable content and visible H1.
- Internal-link discoverability.
- Mobile rendering and horizontal overflow.
- JavaScript/API failures.
- Whether the page is a content page, navigation page, account screen or transaction screen.

Preserve valid existing URLs and page-specific redirects. Only propose a redirect where the destination is a true equivalent. Do not blanket-redirect country or educational-resource pages to the homepage.

## 8. Prioritised remediation register

| ID | Scope | Priority | Required evidence/action |
|---|---|---|---|
| R01 | 196 country profiles | Critical | Execute existing audit on full registry; save JSON; verify facts and sources |
| R02 | Country fallback/status logic | High | Prevent fallback text from implying completeness; preserve routes |
| R03 | Country metadata rendering | High | Evaluate build-time/server-side metadata; retain current canonical URLs |
| R04 | Online Notes reader | Critical | Verify real chapters by country/grade/subject; test anonymous access |
| R05 | Free Resources | High | Resolve library failure state and maintain useful fallback |
| R06 | Interactive Questions/Quizzes | High | Test live banks, marking, feedback and empty states |
| R07 | Ad exclusions | Critical | Browser/network audit of login, admin, checkout and transactional routes |
| R08 | Sitemap | High | Reconcile 918/919 snapshot difference and crawl all 919 current entries |
| R09 | Homepage | Medium | Review rendered content hierarchy, repeated sections and user journeys |
| R10 | Trust pages | Medium | Verify editorial identity, contacts and policy accuracy |
| R11 | Mobile UX | High | Test real narrow viewport and content visibility |
| R12 | Redirect/canonical integrity | High | Audit URL-by-URL, preserving valuable legacy paths and SEO equity |

## 9. Acceptance criteria before AdSense resubmission

- The 196-country audit output exists and all high-risk countries have documented remediation or honest partial/research labels.
- Core advertised Online Notes and learning-resource journeys open substantive content.
- No critical learning route ends in a broken, empty or misleading state.
- Ads are excluded from login, admin, checkout, payment confirmation and other restricted/non-content screens.
- Sitemap URLs have been crawled; redirects, canonicals and indexability are reconciled.
- Public trust/contact pages are accurate and functional.
- Mobile users can access the main content without obstructive layout defects.
- Existing payments, authentication, marketplace and download flows pass regression tests.
- No production deployment occurs until changes are reviewed and approved.

## 10. Work not yet performed

- The 196-country browser audit has not been run; no country totals or pass/fail results are fabricated.
- No full 919-URL HTTP crawl has been completed.
- No complete browser/network ad-placement inspection has been completed.
- No factual source-by-source review of all countries has been completed.
- No production changes, PR merge or deployment has occurred.

**Next execution step:** run `scripts/audit-country-seo.js` after the complete country registry and profile scripts load on `/global-schools`; export `window.CBE_COUNTRY_SEO_AUDIT` as JSON and attach the output to this report. Then conduct the URL crawl and rendered ad-exclusion tests.
