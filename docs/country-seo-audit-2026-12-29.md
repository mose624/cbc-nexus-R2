# CBE Nexus — 196-country SEO and content audit
**Audit date:** 29 December 2026  
**Repository:** `mose624/cbc-nexus-R2`  
**Scope:** Country-page template, SEO rendering, country data loading and sitemap route coverage.

## Executive finding
CBE Nexus uses one shared country-page template at `global-schools.html`, with country-specific information assembled from many JavaScript data/profile files. The sitemap contains the 196 core `/global-schools/{slug}` country routes. The project also contains additional jurisdiction/profile data beyond that core set; those should be reconciled before changing the sitemap count.

## Confirmed implementation findings

1. **Country SEO metadata is generated in the browser.** The shared HTML template initially contains the same generic title and description for every country route. `global-schools.js` later reads the selected country data and updates `document.title`, the meta description, Open Graph and Twitter tags, canonical URL, WebPage/BreadcrumbList JSON-LD and (when present) FAQPage JSON-LD.
2. **Country content is data-driven.** The page reads `window.CBE_GLOBAL_COUNTRY_DATA[slug]`. The profile scripts are loaded separately and the renderer waits for the page load event before rendering the country profile.
3. **Fallback copy can mask incomplete profiles.** When country data is absent, the template supplies generic country text and a generic title/description. A page may therefore look populated while lacking enough country-specific evidence and useful detail.
4. **The status badge is not a full quality check.** The current `hasCountryData` condition marks a profile as having an overview when any one of several fields exists. It does not require a complete curriculum description, authority, language context, assessment pathway, official sources, FAQs or verification date.
5. **FAQ structured data is conditional.** FAQ content and FAQPage JSON-LD are only rendered when the country profile supplies FAQ records.
6. **Canonical country URLs are maintained in the shared route template.** The country route canonical is set to `https://cbenexus.com/global-schools/{slug}`; preserve these paths and existing redirects.
7. **The sitemap has 918 total URL entries in the current source snapshot**, including the core country routes. The separate sitemap-format repair is already proposed in PR #404; this audit does not change it.

## Main SEO risks

| Priority | Finding | Why it matters | Required action |
|---|---|---|---|
| High | Country title/description are initially generic in the HTML response | Search crawlers and social preview systems may encounter generic metadata before JavaScript rendering | Evaluate server-side or build-time country metadata rendering; preserve current canonical URLs |
| High | Generic fallback copy can make a weak profile appear complete | Thin or repetitive pages may not satisfy visitor intent or AdSense content-quality expectations | Require a minimum country-specific content and source checklist |
| High | Existing profile status only checks for any one field | Incomplete profiles can be labelled as available | Replace with a completeness score and explicit verified/partial/research status |
| High | Some profiles may lack current official source references or dates | Education rules and exam pathways change | Verify every country source and record a date; do not invent missing details |
| Medium | FAQ and FAQPage schema depend on country data | Pages without FAQs miss useful question coverage; schema must match visible content | Add only genuinely useful, visible, country-specific FAQs |
| Medium | Country data is spread across many scripts | Duplicate or later-overwritten profile records are harder to detect | Consolidate a generated registry or add automated duplicate/coverage checks |

## Recommended content standard for every country

Each country profile should contain:
- A unique, accurate SEO title and concise meta description.
- A country-specific H1 and a substantive introduction (not a directory boilerplate paragraph).
- Education stages and the correct curriculum or curricula, noting decentralised or multi-system arrangements.
- The responsible ministry, regulator or examining body.
- Language(s) of instruction, with regional, minority, bilingual and international-school caveats where relevant.
- National examinations, school-leaving qualifications or a clear explanation where assessment is decentralised.
- At least two useful FAQs that are answered in the visible page.
- Direct official HTTPS sources, with source labels and a last-verified date.
- Links to relevant CBE Nexus notes, curricula, examination resources and school information.
- A clear notice that CBE Nexus learning materials are supplementary unless explicitly verified as official.

Do not fabricate examination names, official curriculum status, school counts, vacancies, scholarships, rankings or source links. Distinguish national requirements from regional, provincial, state, school and international pathways.

## Automated read-only audit tool

The companion `scripts/audit-country-seo.js` script runs in the browser console on `/global-schools` after the country profile scripts have loaded. It audits every country in `window.CBE_GLOBAL_COUNTRIES` against the available profile data and reports:
- Missing or unusually short/long title and description.
- Missing heading, introduction, curriculum, authority, language and assessment pathway.
- Missing official HTTPS source links, FAQs, topic coverage and verification date.
- Exact duplicate titles, descriptions and introductions.

Run it by opening the Global Schools directory, waiting for the page to finish loading, pasting the script into DevTools Console, and inspecting `window.CBE_COUNTRY_SEO_AUDIT`.

**Important limitation:** This is a static data-quality audit. It does not verify HTTP status, redirects, server-rendered metadata, indexability, browser/mobile layout, live external links or the factual accuracy of official-source claims. Those require a separate crawl and source-by-source review.

## Safe implementation plan

1. Run the read-only audit against the complete loaded country registry and save its JSON output.
2. Group country pages by high, medium and low severity, then verify the official curriculum/examination facts before editing.
3. Correct country profiles in small batches, retaining each existing route, slug, canonical and relevant internal links.
4. Add a build-time/server-side metadata strategy only after confirming how Cloudflare Pages and Render serve the country routes.
5. Validate the rendered title, description, canonical, visible H1, structured data and source links for representative pages and then crawl all country routes.
6. Test desktop/mobile rendering and confirm no payment, login, marketplace, download or admin flows are affected.

## Not changed by this audit
No production deployment, merge, DNS, payment logic, authentication, database, learner data, existing country routes or redirects are changed by this report or audit script.
