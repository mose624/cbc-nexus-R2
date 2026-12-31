# Country-by-country online-notes quality audit — 31 December 2026

## Country 1 of 196: Afghanistan

**Overall result: PARTIALLY COMPLETE.** Afghanistan has a real country-specific Grade 10 Biology pathway in the reader, but its other core science and mathematics coverage is still largely shared supplementary material rather than a verified Afghanistan-specific chapter sequence.

### Runtime availability and specificity

The following files are loaded by `country-online-notes.html` on the audit branch:
- `country-online-notes-asia-batch-01-learning-studio.js`
- `country-online-notes-global-deep-wave1-2026.js`

The Asia Batch 01 file contains a dedicated Afghanistan Grade 10 Biology textbook pathway. It maps chapters to the Afghanistan Ministry of Education Grade 10 Biology textbook (Pashto edition, Solar Hijri 1398) and provides Dari and Pashto source PDF links. The code identifies the pathway as an archived textbook route and explicitly cautions that current school implementation and assessment arrangements need confirmation.

The country-specific Biology pathway contains the textbook chapter sequence:
1. Scientific Methods
2. Metabolism and Inorganic Compounds
3. Organic Compounds
4. Disease and Prevention
5. Genetics and Its Importance
6. Hereditary Traits
7. Evolution
8. Environment
9. Biological Diversity

The Asia quality-correction register dated 29 November 2026 reports:
- Chapter 1: complete; 63 sections and 10,239 visible teaching words.
- Chapter 2: complete; 24 sections and 10,144 visible teaching words.
- Chapters 3–9: pending full-chapter completion.
This is a repository status claim; a fresh automated word-count and content-quality test should still be run before certification.

### Subject-by-subject result

| Subject / pathway | Available in reader? | Country-specific? | Audit result |
|---|---|---|---|
| Biology — Grade 10 Ministry textbook pathway | Yes | Yes; mapped to Afghanistan Grade 10 textbook chapters | **Partially complete** — Chapters 1–2 reported complete; Chapters 3–9 pending full completion and validation |
| Chemistry | Yes, as shared upper-secondary supplementary unit(s) | No verified Afghanistan-specific chapter sequence | **Generic / curriculum mapping required** |
| Physics | Yes, as shared upper-secondary supplementary unit(s) | No verified Afghanistan-specific chapter sequence | **Generic / curriculum mapping required** |
| Mathematics | Yes, as shared upper-secondary supplementary unit(s) | No verified Afghanistan-specific chapter sequence | **Generic / curriculum mapping required** |
| Grade 6 Integrated Science | Topic crosswalk exists in the Afghanistan sequence-verification record | Provisional topic mapping; not a completed reader chapter set | **Not yet a completed notes pathway** |

### Why the generic units do not count as country-specific notes

The global deep-wave script builds the same shared Biology, Chemistry, Physics and Mathematics lesson templates for many countries, then appends country context and the national authority. For Afghanistan, contextual phrases mention water management, mountain agriculture, irrigation, public health and energy access. This is useful localisation, but it does not establish that the underlying chapter order, explanations, examples and assessments follow Afghanistan's curriculum.

The Asia Batch 01 script also creates common subject starter material across five countries. Afghanistan's dedicated Grade 10 Biology section is the exception; the shared Chemistry, Physics and Mathematics units should not be counted as Afghanistan-specific full chapters.

### Curriculum and source cautions

- The Afghanistan-specific Biology route cites Ministry Grade 10 Biology textbook PDFs in Pashto and Dari, print year 1398 SH.
- The repository's sequence-verification record says current adoption and local assessment status are not independently confirmed.
- A separate Grade 7 textbook extraction/register records textbook contents for Biology, Chemistry, Physics and Mathematics, but marks those chapter records `curriculumVerified: false`; the historical edition's current 2026 replacement/revision status is unresolved.
- The Grade 6 Integrated Science topic crosswalk is provisional and is not a verified current 2026 syllabus order.

### Required corrections before Afghanistan can be marked complete

1. Re-run a visible teaching-word count and section/diagram/question checks for Grade 10 Biology Chapters 1–2.
2. Complete and quality-check Biology Chapters 3–9 against the cited Grade 10 textbook, while clearly labelling the edition and its adoption uncertainty.
3. Retrieve and verify the applicable Afghanistan curriculum and textbook pathway for Chemistry, Physics and Mathematics before authoring separate subject chapters. Preserve integrated Science where the actual grade pathway uses it.
4. Map grade, subject, language (Dari/Pashto), edition and approval status explicitly; do not present old textbook contents as confirmed current policy.
5. Replace or clearly label generic global starter units so that learners are not misled into treating them as Afghanistan-specific curriculum notes.

### Evidence files

- `country-online-notes.html` — runtime script loading.
- `country-online-notes-asia-batch-01-learning-studio.js` — Afghanistan-specific Grade 10 Biology pathway and shared starter units.
- `country-online-notes-global-deep-wave1-2026.js` — shared global supplementary subject templates.
- `country-online-notes-asia-quality-correction-register-2026-11-29.md` — reported Biology Chapter 1–2 completion status.
- `country-curriculum-chapter-sequence-verification-afghanistan-2026-11-16.js` — country curriculum context and provisional Grade 6 Integrated Science crosswalk.
- `country-curriculum-chapter-completion-register.js` — Grade 7 textbook contents evidence and verification flags.

## Audit rule for the next countries

A country is not marked complete merely because its page or shared subject starter units exist. Each subject must be checked against the correct national pathway, grade, language, textbook/curriculum edition and actual reader-loaded content. Generic material with a country name or local-context sentence is classified as generic, not country-specific.
