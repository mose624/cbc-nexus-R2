# Afghanistan comprehensive online-notes programme — Phase 1
Date: 31 December 2026
Branch: `seo/global-online-notes-hub`

## Objective
Develop substantive, grade-specific Afghanistan supplementary notes for Grades 1–12, based on the Ministry of Education's published subject/grade textbook catalogue, while distinguishing archived book evidence from the revised curriculum. These are original CBE Nexus explanations, examples and practice tasks; they are not copied textbooks, official Ministry publications, official examinations or approved marking schemes.

## Evidence and curriculum caution
1. The Afghanistan Ministry of Education's textbook catalogue lists primary-grade subjects including mathematics, religious studies, life skills in early grades, social studies, art, handwriting, Pashto, Quran, Dari in Grades 4–6, science in Grades 4–6 and English in Grades 4–6. It lists third-language textbooks including Uzbeki, Balochi and Pashayi for specified grades.
2. The same catalogue lists Grades 7–9 and Grades 10–12 books including Mathematics, Biology, Physics, Chemistry, Dari, Pashto, English, Geography, History, Islamic/religious studies, Civic Education and selected other subjects. The older catalogue also lists Professional Skills, Art, Arabic and Tajweed in Grades 7–9, Computer Studies and Geology in Grade 10, and Tafsir in Grades 10–12.
3. The UNICEF/UNESCO Afghanistan Education Situation Report 2025 states that the de facto Ministry of Education formalised curriculum changes in February 2025; primary textbook revisions were reported complete by September 2025, while Grades 7–9 revisions were still ongoing. Subject hours and subject lists changed. Therefore, archived textbook presence is evidence of a published resource, not proof of the exact current 2026 approved sequence or classroom implementation.
4. Course content is labelled supplementary. Exact 2026 grade/subject sequence, language stream and implementation must be checked against the current Ministry and school scheme before certification.

## Phase 1 content pack added
File: `country-online-notes-afghanistan-comprehensive.js`

The pack is loaded by `country-online-notes.html` after the Asia batch 01 pack. It adds grade-level records to `window.CBE_COUNTRY_NOTES["Afghanistan"].levels` and does not overwrite the existing Grade 10 Biology pathway.

### New grade/subject coverage
| Grade band | Subject pathways added |
|---|---|
| Grades 1–3 | Mathematics |
| Grades 4–6 | Mathematics; Integrated Science |
| Grades 7–9 | Mathematics; Biology; Chemistry; Physics |
| Grades 10–12 | Mathematics; Biology; Chemistry; Physics |

Each added course has four original teaching sections per chapter, objectives, worked applications, Afghanistan-relevant contexts, practice questions with suggested answers, common misconceptions, review tasks and curriculum caveats. These are first authored units within each pathway, not a claim that every chapter in every subject has been completed.


### Quantified Phase 1 content
- Mathematics: 12 grades × 4 units = 48 units.
- Integrated Science: Grades 4–6 × 4 units = 12 units.
- Biology, Chemistry and Physics: 3 subjects × Grades 7–12 × 3 units = 54 units.
- **Total new Phase 1 content: 114 grade-specific units**, each with four teaching sections, two worked applications, three practical/transfer tasks and six original review questions with suggested answers.

### Existing Afghanistan Grade 10 Biology pathway retained
The pre-existing dedicated Grade 10 Biology textbook pathway remains in place. Its repository completion register reports Chapters 1–2 complete and Chapters 3–9 pending full completion; these statuses still require automated and editorial verification.

## Remaining subjects and language streams
The comprehensive programme must continue with the full grade-appropriate set, including:
- Dari, Pashto and English language/literature pathways;
- Islamic/religious studies, Quran, Tajweed and Tafsir where appropriate to the grade and school/textbook stream;
- Life Skills for Grades 1–3;
- Social Studies for Grades 4–6;
- History, Geography and Civic Education in the relevant secondary grades;
- Professional Skills in Grades 7–9 where confirmed in the current pathway;
- Computer Studies in Grades 10–12;
- Art, handwriting, Arabic and third-language pathways (Uzbeki, Balochi, Pashayi) where listed and applicable.

These subjects must not be forced into one uniform pathway: language of instruction, regional language offerings and school stream vary. Subject inclusion should be reconciled with the revised curriculum before publication as current.

## Validation status
- New script and reader loader committed to the isolated review branch.
- GitHub Actions run #11 passed `node --check country-online-notes-afghanistan-comprehensive.js` and the online-notes inventory generator.
- Inventory artifact `online-notes-inventory` was produced. The artifact contents have not yet been reviewed here, so no whole-repository country totals are claimed from it.
- No production merge or deployment performed.
- No payment, authentication, database, checkout or account code changed.

## Source references
- Ministry of Education textbook catalogue (official portal): https://moe.gov.af/index.php/dr/كتب-نصاب-تعليمى
- Ministry Grade 10 Biology textbook, Pashto: https://moe.gov.af/sites/default/files/2020-03/G10-Ps-Biology.pdf
- Ministry Grade 10 Biology textbook, Dari: https://moe.gov.af/sites/default/files/2020-03/G10-Dr-Biology.pdf
- UNICEF/UNESCO, *Afghanistan Education Situation Report 2025*: https://www.unicef.org/afghanistan/media/12691/file/Report_AFG_Education_PRINT_final-.pdf.pdf
- Secondary catalogue transcription with direct book file references (cross-check against official portal): https://github.com/LiaBooks/Afghan-CurriculumBooks/blob/main/README.md


### Inventory follow-up and correction
The first generated inventory artifact exposed a runtime issue in the new pack: the Mathematics registry was named `courses` while the generator loop referenced `mathCourses`. This was corrected in commit `5b73c6708bf663c680cdf1af052d4bd454741b6c`. A new workflow run is queued to rerun syntax validation and the inventory. The first artifact also reported pre-existing loader errors in several other country packs; these must be triaged separately and must not be mistaken for missing country notes.


### Reader-load and repository inventory verification
- Fixed the Afghanistan Biology source pack's nine literal escaped-newline sequences; `node --check` now passes.
- Fixed the inventory scanner to discover deferred `data-cbe-src` notes packs as well as ordinary `src` scripts.
- The expanded inventory exposed two Ireland packs that replaced the entire global `CBE_COUNTRY_NOTES` object. Changed both to merge their Ireland course data into the existing library instead of resetting other countries.
- The post-fix inventory artifact reports Afghanistan with 16 levels and the following loaded chapter-entry counts: Biology 30, Chemistry 21, Physics 21 and Mathematics 51. These are reader data-entry counts, not proof that every chapter is complete or curriculum-verified.
- The repository-wide inventory still reports 31 script load errors in other packs; those remain a separate remediation queue. Afghanistan's new pack passes its standalone runtime test and is loaded in the inventory diagnostics.


### Final Phase 1 verification (31 Dec 2026)
- GitHub Actions run #38 passed all checks: Afghanistan pack syntax, standalone runtime coverage test, Afghanistan Biology source syntax, Ireland mathematics merge syntax, Ireland English merge syntax and the full notes inventory generator.
- The inventory confirms 16 Afghanistan levels with 30 Biology, 21 Chemistry, 21 Physics and 51 Mathematics entries (all four core subjects present). It counts reader-loaded entries, not fully audited curriculum chapters.
- Repository inventory scope: 368 local scripts discovered, 336 loaded, 29 script-load errors and zero missing files. None of the reported load errors is the Afghanistan comprehensive pack or the Afghanistan Biology pack.
- Workflow run: https://github.com/mose624/cbc-nexus-R2/actions/runs/52942610063

## Completion standard
A grade/subject pathway is complete only when all planned chapters have full teaching explanations, grade-appropriate examples, diagrams or other meaningful visual explanations, practice questions and worked answers, and has been checked against the correct current textbook/syllabus edition and Dari/Pashto terminology. A course index, country landing page, generic global unit or chapter title alone does not count as completed notes.


## Phase 2 — Dari, Pashto and English language pathways
File: `country-online-notes-afghanistan-language-phase-2.js`

- Added a separate deferred reader pack after the Phase 1 Afghanistan pack.
- Dari: four learning units per grade, Grades 1–12 (48 units).
- Pashto: four learning units per grade, Grades 1–12 (48 units).
- English: four learning units per grade, Grades 4–12 (36 units).
- **Phase 2 total: 132 grade-specific language units.**
- Units cover progressive listening, speaking, script/orthography awareness, vocabulary, grammar, reading comprehension, literary response, research, composition, academic writing and communication.
- The content is original supplementary instruction in English. It does not reproduce official textbooks or assert a verified current grade-by-grade Ministry sequence.
- Dari and Pashto examples, spelling, grammar terminology and regional usage require native-speaker/teacher editorial review before being described as authoritative language instruction. Schools must confirm the learner's language-of-instruction stream and current prescribed textbook.
- The phase 2 loader is registered in `country-online-notes.html` using the existing deferred `data-cbe-src` mechanism.

Validation status at documentation update: GitHub Actions inventory run #43 was triggered by the latest reader-loader commit and was still in progress. Do not treat syntax/runtime validation as passed until that run completes successfully.

## Current staged coverage
- Phase 1: 114 mathematics and science units.
- Phase 2: 132 Dari, Pashto and English language units.
- Combined authored units: 246 across the above pathways only.
- Remaining subject programme is still substantial: religious studies/Quran/Tajweed/Tafsir where applicable, Life Skills, Social Studies, History, Geography, Civic Education, Computer Studies, Professional Skills, Art/handwriting, Arabic and applicable regional-language options. The 246-unit count is not a claim that Afghanistan's full Grades 1–12 curriculum is complete.
