# New Zealand curriculum verification — 29 November 2026

## Curriculum pathway and implementation status

- National framework: Education (The New Zealand Curriculum and Te Marautanga o Aotearoa) National Curriculum Statement 2026.
- The New Zealand Curriculum and Te Marautanga o Aotearoa are distinct pathways. CBE Nexus currently labels its starter material for The New Zealand Curriculum pathway and notes that Māori-medium kura may use Te Marautanga o Aotearoa.
- Science Years 0–10 2026 comes into force on 1 January 2027. Years 9–10 schools must start implementation from 1 January 2027 and achieve full implementation as soon as practicable, no later than 31 December 2027.
- Mathematics and Statistics Years 0–10 is in force from 1 January 2026 for state schools adopting The New Zealand Curriculum.
- The 2026 Science learning sequence uses two strands: Physical Science and Biological Science. It is organised around knowledge and scientific practices.
- Year 10 is Phase 4 (Years 9–10). The curriculum expects increasingly independent inquiry, modelling, evidence critique, algebraic reasoning, data evaluation and scientific argument.
- Years 11–13 subject curriculum is on a separate timeline. Do not present Year 10 units as NCEA assessment standards or as prescribed national subject courses.

## Official sources consulted

1. Ministry of Education — Science Phases 1–4 (Years 0–10): https://newzealandcurriculum.tahurangi.education.govt.nz/5637290855.p
2. Tāhūrangi — Mathematics and Statistics Curriculum Years 0–10 2026: https://newzealandcurriculum.tahurangi.education.govt.nz/new-zealand-curriculum-online/new-zealand-curriculum/learning-areas/mathematics-and-statistics-curriculum/5637165587.c
3. Education (The New Zealand Curriculum and Te Marautanga o Aotearoa) National Curriculum Statement 2026: https://www.education.govt.nz/our-work/legislation/secondary-legislation/national-curriculum-statement-2026
4. Ministry of Education — National Curriculum Statement 2026 gazetted: https://tahurangi.education.govt.nz/national-curriculum-statement-2026-gazetted

## CBE Nexus initial implementation

- Data file: `country-online-notes-new-zealand-nzc-2026-learning-studio.js`
- Reader integration: data script is loaded before `country-online-notes.js` in `country-online-notes.html`.
- Level: Year 10 — New Zealand Curriculum 2026 (Te Mātaiaho; transition pathway).
- Study navigation: Biology, Chemistry, Physics and Mathematics.
- Biology, Chemistry and Physics are subject-focused navigation groupings within the integrated Science learning area; they are not represented as separate official national Year 10 science courses.
- Each subject currently has one learning unit with 6 teaching sections and 10 original practice questions.
- Totals: 4 units, 24 sections, 40 practice questions, 3,258 counted teaching words (section headings plus body text only).
- Status: starter/supplementary units only; not yet full 10,000-word textbook chapters. No prescribed textbook chapter sequence has been asserted.
- SEO fields: country-specific titles, descriptions, keywords, canonical path, GEO context, answer-engine topics and schema hints are stored in the country learningStudioSEO record and each unit.
- Validation: JavaScript syntax checked; executed in a mock browser data registry; all four subject records loaded; all question objects expose q, a and marks; HTML script order verified.
- Live deployment, production reader rendering, search indexing and organic ranking are not verified.

## Next quality steps

1. Expand each subject unit to at least 10,000 learner-visible teaching words, counting only headings and body text.
2. Map the units more granularly to official Phase 4 knowledge and practices statements and include local Aotearoa contexts with attributed sources.
3. Add further Year 10 mathematics and statistics learning sequences based on the official 2026 content.
4. Test the live country selector, chapter selector, metadata and reader on the deployed website before claiming public availability.
