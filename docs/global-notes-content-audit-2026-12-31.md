# CBE Nexus global online-notes content audit — 31 December 2026

## Scope and evidence examined

This is a first-pass audit of the content inventory and runtime loading architecture on `seo/global-online-notes-hub`. It is not a claim that all 196 country content libraries have been individually counted or curriculum-verified.

Files inspected:
- `country-online-notes.html` — runtime script manifest and learner-facing chapter-quality checklist.
- `country-online-notes.js` — country, level, subject and chapter query handling; empty-content fallback.
- `country-online-notes-data.js` — base notes data.
- Country/region learning-studio packs, including Africa/Asia packs, global country batches 31–196, country-specific subject packs and late-November 2026 additions.
- `country-curriculum-chapter-completion-register.js` — chapter inventory / quality-control register.

## Findings

### 1. Landing-page coverage is not the same as chapter coverage

The notes sitemap and country directory now represent all 196 country names, plus three additional education jurisdictions (Taiwan, Hong Kong and Puerto Rico). This establishes landing-page coverage only. It does not prove that each of the four core subjects has a published chapter for every country.

### 2. The chapter completion register is stale relative to the runtime content packs

The register declares version `2026-11-16-v2-country-reconciled`. The notes page, however, loads many later content packs dated 28–29 November 2026, including:
- Australia and New Zealand Learning Studio additions;
- Bangladesh HSC Biology additions;
- Gambia subject and Grade 7 curriculum packs;
- Ghana Biology, Chemistry, Physics and Mathematics extensions;
- UAE Grades 10–12 subject expansions;
- South Africa, Botswana, Namibia, Zambia, Zimbabwe, Lesotho, Eswatini and several West/Central African curriculum packs;
- Nigeria JSS1, Ghana Basic 7, Uganda Senior 1, Rwanda Senior 1 and Tanzania Form One packs;
- England KS3, Scotland Curriculum for Excellence, Wales Curriculum for Wales and Ireland Leaving Certificate subject packs.

The register therefore cannot be treated as the current authoritative count of published lessons until it is reconciled against every script actually loaded by the reader. In particular, its summary only counts a limited set of status labels and chapter records marked `curriculumVerified`; that is not equivalent to a complete runtime lesson count.

### 3. The reader has a useful empty-state safeguard

When a selected country/level/subject has no available chapters, the reader displays an explicit preparation notice rather than substituting another country's notes. The filtered view is set to `noindex,follow`. This is preferable to indexing empty or misleading combinations.

### 4. The chapter-quality checklist is per lesson, not proof of curriculum alignment

The reader reports objectives, explanation sections, diagrams, applications, worked examples, practical activities, misconceptions, questions and revision points. It also states that missing elements remain identified for editorial completion. This is useful quality control, but a lesson can meet a content checklist without being mapped to the correct official grade, subject sequence or assessment standard.

### 5. Curriculum evidence must be classified by document type

A national curriculum framework, a subject syllabus, a textbook contents page and a supplementary lesson are different evidence types. A textbook table of contents may support a provisional chapter inventory, but it does not automatically prove the current official syllabus or current assessment sequence. Country-specific subject names and pathways must be retained (for example, Life Sciences and Physical Sciences rather than assuming every system uses Biology and Chemistry).

## Recommended next implementation stage

1. Generate a machine-readable manifest of every script loaded by `country-online-notes.html`, preserving script order.
2. For each content pack, extract country, level, local subject name, chapter ID/title, source URL, language, and quality fields.
3. Reconcile all packs into one canonical inventory keyed by country + level + subject + chapter ID. Detect duplicates, conflicting titles, overwritten records and scripts that are not loaded by the reader.
4. Refresh `country-curriculum-chapter-completion-register.js` from that reconciled inventory; retain explicit evidence states such as framework-only, official syllabus mapped, textbook contents extracted, supplementary topic bank and fully curriculum-verified.
5. Produce country-by-country coverage counts for Biology, Chemistry, Physics and Mathematics, while separately counting local subject equivalents and languages.
6. Audit the highest-priority content packs against the latest official source documents, beginning with Kenya, Ghana, Nigeria, Uganda, Tanzania, South Africa, India, UAE, Australia and New Zealand.
7. Only mark a chapter complete when its curriculum mapping and content quality have both been reviewed. Do not auto-index empty country/level/subject combinations.

## Global curriculum evidence references

- UNESCO Institute for Statistics, International Standard Classification of Education (ISCED): https://www.uis.unesco.org/en/methods-and-tools/isced
- UNESCO UIS, definitions and criteria for national curriculum frameworks and subject curricula: https://www.uis.unesco.org/sites/default/files/medias/fichiers/2025/07/Metadata-04-07-01_0.pdf
- UNESCO IBE Documentation Centre: https://www.ibe.unesco.org/en/ibe-documentation-centre
- Kenya Institute of Curriculum Development, Basic Education Curriculum Framework: https://kicd.ac.ke/curriculum-reform/basic-education-curriculum-framework/

## Safety and deployment

This audit only records findings and the next content-inventory stage. No production merge or deployment was performed. No payment, authentication, checkout or database code was changed.
