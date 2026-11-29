# New Zealand curriculum verification — 29 November 2026

## Curriculum pathway and implementation status

- National framework: Education (The New Zealand Curriculum and Te Marautanga o Aotearoa) National Curriculum Statement 2026.
- The New Zealand Curriculum and Te Marautanga o Aotearoa are distinct pathways. CBE Nexus currently labels its starter material for The New Zealand Curriculum pathway and notes that Māori-medium kura may use Te Marautanga o Aotearoa.
- Science Years 0–10 2026 comes into force on 1 January 2027. Years 9–10 schools must start implementation from 1 January 2027 and achieve full implementation as soon as practicable, no later than 31 December 2027.
- Mathematics and Statistics Years 0–10 is in force from 1 January 2026 for state schools adopting The New Zealand Curriculum.
- The 2026 Science learning sequence uses two strands: Physical Science and Biological Science. It is organised around knowledge and scientific practices.
- Year 10 is Phase 4 (Years 9–10). The curriculum expects increasingly independent inquiry, modelling, evidence critique, algebraic reasoning, data evaluation and scientific argument.
- Years 11–13 subject curriculum is on a separate timeline. Do not present Year 10 units as NCEA assessment standards or as prescribed national subject courses.

## Additional Phase 4 evidence checked on 29 November 2026

- Official Phase 4 Science sequence (Years 9–10), including separate knowledge and practices, prokaryotic/eukaryotic cell organisation, variation, infectious disease, diffusion/photosynthesis/respiration, thermoregulation, ecosystems and water: https://newzealandcurriculum.tahurangi.education.govt.nz/nzc---science-phase-4-years-9-10/5637290857.p
- Official Science Years 0–10 2026 curriculum and implementation date: https://newzealandcurriculum.tahurangi.education.govt.nz/new-zealand-curriculum-online/new-zealand-curriculum/learning-areas/science-curriculum/5637165588.c
- Official Phase 4 Mathematics and Statistics sequence (Years 9–10): https://newzealandcurriculum.tahurangi.education.govt.nz/nzc---mathematics-and-statistics-phase-4-years-9-10/5637291579.p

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
- Each subject has one learning unit. Biology has now been expanded to 12 teaching sections and 20 original practice questions; Chemistry, Physics and Mathematics remain at 6 sections and 10 questions each.
- Current totals: 4 units, 30 sections, 50 practice questions. Biology contains 2,051 counted teaching words (section headings plus body text only); total across all four subjects is 4,423 words. The original all-subject starter count was 3,258 words.
- Biology expansion adds prokaryotic/eukaryotic cell comparison, microscopy and magnification, discrete/continuous variation, infectious disease and prevention, mammalian thermoregulation, and ecosystem water cycles/kaitiakitanga. These align to the official Phase 4 Science knowledge and practices page.
- Status: starter/supplementary units only; Biology is still below the 10,000-word chapter target. Chemistry, Physics and Mathematics are also below target. No prescribed textbook chapter sequence has been asserted.
- SEO fields: country-specific titles, descriptions, keywords, canonical path, GEO context, answer-engine topics and schema hints are stored in the country learningStudioSEO record and each unit.
- Validation: JavaScript syntax checked; executed in a mock browser data registry; all four subject records loaded; all question objects expose q, a and marks; HTML script order verified.
- Live deployment, production reader rendering, search indexing and organic ranking are not verified.

## Next quality steps

1. Expand Biology from 2,051 to at least 10,000 learner-visible teaching words, counting only headings and body text; then deepen Chemistry, Physics and Mathematics to the same standard.
2. Map the units more granularly to official Phase 4 knowledge and practices statements and include local Aotearoa contexts with attributed sources.
3. Add further Year 10 mathematics and statistics learning sequences based on the official 2026 content.
4. Test the live country selector, chapter selector, metadata and reader on the deployed website before claiming public availability.


## New Zealand Year 10 Biology — life-process expansion (29 November 2026)

Added six detailed learner-facing sections to the existing Phase 4 Biology study pathway:
- Photosynthesis: light capture, limiting factors and links between energy and matter.
- Investigating photosynthesis: destarching, iodine starch test, safe ethanol handling and limitations.
- Cellular respiration: aerobic respiration, ATP, mitochondria and distinction from breathing.
- Diffusion, osmosis and exchange surfaces, including a potato-cylinder mass investigation.
- Plant transport: xylem, phloem, transpiration and potometer limitations.
- Homeostasis and negative feedback, including mammalian thermoregulation.

The question bank increased from 20 to 35 questions. Verified learner-visible content now has 18 sections, 35 revision questions and 3,205 words counted from section headings and teaching bodies only. This remains below the project's 10,000-word chapter target; it is a further expansion, not a completed textbook-length chapter. Official Phase 4 sequence includes photosynthesis, cellular respiration, diffusion, thermoregulation and practical investigation of these processes; see the official Ministry/Tāhūrangi Phase 4 Science sequence: https://newzealandcurriculum.tahurangi.education.govt.nz/nzc---science-phase-4-years-9-10/5637290857.p. The Science Years 0–10 2026 curriculum begins 1 January 2027; Years 9–10 full implementation is required by 31 December 2027. The existing 2007 Science curriculum remains in force during the transition until 1 January 2027.

Repository data file update commit: cb7f4dd4592035fa4935e656f12d73706111f681. JavaScript syntax and mock reader-data loading passed after re-fetching the committed file. Live deployment, production rendering and search indexing were not verified.


## New Zealand Year 10 Biology — immunity, disease evidence and ecosystem fieldwork expansion (29 November 2026)

Added seven learner-facing sections to the Biology study pathway:
- Innate defences, physical/chemical barriers, inflammation and phagocytosis.
- Adaptive immunity, antigens, antibodies, lymphocytes and memory cells.
- Vaccination and public-health protection, including absolute versus relative risk and evidence evaluation.
- Disease-spread data, epidemic patterns, rates per 100,000 and interpretation limitations.
- Antimicrobial resistance as natural selection in bacterial populations.
- Ecosystem fieldwork using quadrats, transects and abiotic measurements.
- Ecosystem restoration, baseline monitoring, comparison sites and place-based kaitiakitanga.

Biology now contains 25 teaching sections, 35 original revision questions and 5,200 counted learner-visible teaching words. Count includes section headings and body text only; it excludes objectives, worked examples, activities, summaries, questions, metadata and SEO. The chapter remains below the 10,000-word target and requires further substantive expansion. The three other New Zealand units remain starter content: Chemistry 6 sections / 822 words; Physics 6 / 801; Mathematics 6 / 749. Across all four subjects: 43 sections, 65 questions and 7,572 counted teaching words.

Curriculum mapping is based on the official Phase 4 Science knowledge and practices sequence. It explicitly includes disease and immunity (pathogens, barriers, white blood cells, antibodies, vaccines), analysis of infectious-disease spread and prevention evidence, and ecological sampling and human impacts. Source: https://newzealandcurriculum.tahurangi.education.govt.nz/nzc---science-phase-4-years-9-10/5637290857.p. The official Phase 4 framework expects evidence critique, data-quality evaluation and scientific argument: https://newzealandcurriculum.tahurangi.education.govt.nz/5637290855.p.

Repository data file commit: 3e16e69f4252b8f6c9dce7a3d9c5885af3025694. The committed file was fetched again; JavaScript syntax passed, the script loaded into a mock browser registry, all four subject records loaded, and all Biology question records exposed q, a and marks fields. Live deployment, production rendering, indexing and ranking remain unverified.


## New Zealand Year 10 Biology — DNA, gene expression and inheritance expansion (29 November 2026)

Added six learner-facing sections: DNA nucleotide structure, complementary base pairing, double-helix models and scientific evidence; gene expression, transcription, translation, protein function and mutation; alleles, genotype, phenotype and dominant/recessive inheritance models; meiosis, fertilisation, independent assortment and crossing over; gene–environment interactions, complex traits and tuatara temperature-dependent sex determination; and genetic variation, selection pressures and population change.

Biology now has 31 sections, 35 revision questions and 6,647 counted learner-visible teaching words (section headings plus body text only). Chemistry has 6 sections / 822 words, Physics 6 / 801, and Mathematics 6 / 749. Across all four subjects: 49 sections, 65 questions and 9,019 counted teaching words. Biology remains below the 10,000-word chapter target; this is a substantive expansion, not a completed chapter.

The additions map to official Phase 4 Science knowledge and practices: DNA, genes and chromosomes; proteins and traits; gene–environment influences; discrete/continuous variation; DNA models and evidence; and analysis of variation. Official Phase 4 sequence: https://newzealandcurriculum.tahurangi.education.govt.nz/nzc---science-phase-4-years-9-10/5637290857.p. Framework and implementation status: https://newzealandcurriculum.tahurangi.education.govt.nz/5637290855.p.

Repository data commit: 934185fec1f36a27a2639d045f277ace12d75741. The committed file was re-fetched; JavaScript syntax passed and mock browser registry loading passed for all four subject units. Live deployment, production rendering, indexing and ranking were not verified.


## New Zealand Year 10 Biology expansion — 29 November 2026

- Data file: `country-online-notes-new-zealand-nzc-2026-learning-studio.js`
- Latest verified commit: `5bb7beb11b70705c5692cffe2c10040d6aebf44b`
- Biology unit: 44 learner-visible sections; 77 revision questions; 10,082 counted teaching words (section headings + section bodies only; excludes objectives, examples, activities, questions, and metadata).
- Added DNA extraction practical; inheritance probability and Punnett-square limitations; variation sampling and data displays; endemic biodiversity and conservation evidence; food-web effects and introduced predators; freshwater eutrophication and water-quality monitoring; biological report writing; disease-rate calculations; phenotype/environment interactions; photosynthesis data analysis; scientific model evaluation; and claim-evidence-reasoning.
- SEO metadata: revised descriptive title and unique description; 33 targeted keyword phrases covering New Zealand Year 10 Biology, NZC Phase 4, DNA/genetics/inheritance, practical investigations, ecosystems, freshwater and exam revision. Keywords are descriptive topic signals, not a guarantee of ranking; avoid keyword stuffing.
- Metadata mapping repair: Biology previously passed several question arrays as separate function arguments, causing a question group to be read as SEO metadata. The shared unit builder now flattens question groups and reads the final metadata array, preserving all 77 questions and exposing the correct title, description and keyword list.
- Verification: latest data file re-fetched; JavaScript syntax check passed; mock registry load passed; Biology count confirmed at 10,082 words; all subject units loaded. Production deployment, crawl, indexing and ranking have not been verified.
- Curriculum mapping remains a CBE Nexus supplementary Biology study pathway within the integrated New Zealand Science learning area, not a separate official Year 10 Biology course. Official Phase 4 sequence: https://newzealandcurriculum.tahurangi.education.govt.nz/nzc---science-phase-4-years-9-10/5637290857.p. Science Years 9–10 implementation begins 1 January 2027 and is to be completed by 31 December 2027.
- Search guidance: create helpful people-first content, descriptive page titles and snippets, crawlable internal links and appropriate structured data. Search engines decide whether and when to crawl, index and display pages; no ranking position or indexing outcome is promised.


## New Zealand Year 10 Chemistry expansion — 29 November 2026

- Data file: `country-online-notes-new-zealand-nzc-2026-learning-studio.js`
- Latest data commit after Chemistry expansion and shared metadata enhancement: `c0912840f7b0c931dde880f88ed870a0e743caa4`.
- Chemistry now has 18 learner-visible sections, 25 revision questions and 3,463 counted teaching words (section headings plus section bodies only). It remains below the 10,000-word chapter target and requires further substantive expansion.
- Added periodic-table patterns; atomic structure, isotopes and model limitations; electron arrangements and ion formation; ionic lattices and formula writing; covalent bonding and molecular structures; compound naming and formula interpretation; conservation of mass and equation balancing; combination and decomposition reactions; complete/incomplete combustion; neutralisation and salts; substance-identification tests; and reaction-rate investigation design and evaluation.
- Chemistry SEO metadata now uses a descriptive New Zealand Year 10 title, a detailed unique description and 35 country/topic-specific phrases for NZC Phase 4 Physical Science, atomic structure, bonding, formulae, equations, acids, reaction types, collision theory and practical investigations.
- Shared learning-unit metadata now supplies eight answer-focused FAQ items from each unit's revision questions, which the existing reader turns into FAQPage JSON-LD. Aotearoa New Zealand / Phase 4 / curriculum-pathway GEO context is also attached to each unit. This enhances semantic context but does not guarantee AI citations, indexing or rankings.
- Combined Year 10 content totals after this update: Biology 44 sections / 77 questions / 10,082 words; Chemistry 18 / 25 / 3,463; Physics 6 / 10 / 801; Mathematics 6 / 10 / 749. Overall: 74 sections, 122 questions and 15,095 counted teaching words.
- Official curriculum mapping: Phase 4 Physical Science includes atomic theory, periodic table, electron arrangements, chemical bonding, formulae, balanced equations and conservation of mass; Year 10 knowledge/practices also cover combination, combustion, decomposition and neutralisation. Source: https://newzealandcurriculum.tahurangi.education.govt.nz/nzc---science-phase-4-years-9-10/5637290857.p and official 2026 Science content: https://newzealandcurriculum.tahurangi.education.govt.nz/new-zealand-curriculum-online/new-zealand-curriculum/learning-areas/science-curriculum/5637165588.c. Years 9–10 implementation begins 1 January 2027 and must be completed by 31 December 2027.
- Verification: latest JavaScript fetched again; syntax check passed; mock browser registry loaded; all four subjects present; Chemistry count, 25 questions, 35 keywords and eight FAQ schema items checked. Production deployment, crawl, Google indexing and ranking have not been verified.


## Curriculum scope correction — Chemistry (29 November 2026)

The Chemistry unit was re-labelled to distinguish official Year 9 prerequisite knowledge, official Year 10 Phase 4 core content, general supporting knowledge, and supplementary enrichment. A curriculum map was added at the start of the unit. The official Year 9 Physical Science sequence covers periodic-table organisation, atomic theory, atomic structure, electron shells and valence electrons. The official Year 10 sequence covers chemical bonding, ions, ionic/covalent compounds, polyatomic ions, formulae and naming, word/symbol equations, balancing and conservation of mass. The Chemical Change strand places acids/bases, pH and standard substance-identification tests in Year 9; Year 10 includes combination, combustion, decomposition and neutralisation, product prediction, controlled investigations, safety, tests and balanced equations. Reaction-rate theory and displacement reactions are explicitly identified as supplementary rather than mandatory core Year 10 outcomes. This is an integrated Phase 4 Science study pathway, not a claim that New Zealand has a standalone national Year 10 Chemistry course.

Official references:
- Ministry of Education, Science Years 0–10 (2026), Physical Science and Chemical Change: https://web-assets.education.govt.nz/s3fs-public/2026-11/Education%20%28NZC%20and%20TMoA%29%20National%20Curriculum%20Statement%202026%20%281%29.pdf
- Tāhūrangi, NZC Science Phase 4 (Years 9–10): https://newzealandcurriculum.tahurangi.education.govt.nz/nzc---science-phase-4-years-9-10/5637290857.p
- Ministry of Education implementation statement: https://www.education.govt.nz/our-work/legislation/secondary-legislation/national-curriculum-statement-2026

Verification: JavaScript syntax check passed; mock country registry load passed; Chemistry unit contains 19 sections including the new curriculum map. Live deployment, page rendering in production, crawling, indexing and ranking remain unverified.


## Physics and Mathematics curriculum audit — 29 November 2026

### Physics / Physical Science pathway
- Reframed as a CBE Nexus Physics study pathway within integrated NZC Science, not a standalone national Year 10 Physics course.
- Added a year-level map distinguishing Year 9 motion/position-time graphs, electric charge and circuits, waves/sound/light, and Year 10 acceleration, F = ma, Newton's laws, action-reaction and air-resistance/buoyancy investigations.
- Re-labelled velocity-time graphs and selected advanced energy treatments as extension where they are not explicit year-specific requirements.
- Physics now contains 10 sections including curriculum map. Three substantive additions cover pressure in solids, pressure in fluids/hydraulics, and buoyancy/air-resistance investigations. Further expansion is required before this unit can be considered comprehensive.
- Official Phase 4 evidence: https://newzealandcurriculum.tahurangi.education.govt.nz/nzc---science-phase-4-years-9-10/5637290857.p (see Physical Science, Matter Interactions and Energy, Motion and Forces).

### Mathematics and Statistics
- Reframed the unit around the six official strands: Number, Algebra, Measurement, Geometry, Statistics and Probability.
- Added explicit Year 9–10 mapping and two substantive Number sections covering indices, roots, scientific notation, significant figures, ratios, percentages, GST, simple interest and compound interest.
- Re-labelled simultaneous-equation methods and trigonometric ratios as extension where not explicitly required by the Phase 4 sequence; aligned right-triangle geometry to Pythagoras and similarity.
- Existing Mathematics section count: 9 including curriculum map. Further expansion is required before this unit can be considered comprehensive.
- Official Phase 4 evidence: https://newzealandcurriculum.tahurangi.education.govt.nz/nzc---mathematics-and-statistics-phase-4-years-9-10/5637291579.p (six strands, Year 9/Year 10 teaching sequence, number/algebra/measurement/geometry/statistics/probability).

### Implementation and transition note
The Science Phase 4 page states that the current Science curriculum remains in effect until 1 January 2027; the National Curriculum Statement 2026 requires Years 9–10 Science implementation to start on 1 January 2027 and be completed no later than 31 December 2027. The Mathematics and Statistics Years 0–10 2026 statement came into force on 1 January 2026 for state schools adopting The New Zealand Curriculum; the 2026 Phase 4 page states that it is replaced from 1 January 2027. Schools should follow the applicable curriculum statement and transition arrangements rather than assuming all subjects share the same transition date.

Verification after Physics additions: JavaScript syntax check passed; mock registry load passed; Physics and Mathematics units found in the New Zealand Year 10 registry with 10 and 9 sections respectively. This is a scope and sequence audit, not evidence of complete textbook coverage. Production deployment, page rendering, crawling, indexing and ranking remain unverified.


## Physics substantive expansion — 29 November 2026

The Physics pathway has been expanded and corrected against the official 2026 Science Phase 4 sequence for Years 9–10. The curriculum map identifies the 2026 statement's 1 January 2027 commencement and the Year 9–10 full-implementation deadline of 31 December 2027. It distinguishes Year 9 motion/position-time graphs, net force, solid pressure, electric charge/circuits and electricity generation from Year 10 acceleration/F=ma/Newton's laws, fluid pressure/hydraulics, buoyancy and wave interactions with matter. CBE Nexus explicitly marks additional energy equations and Ohm's-law depth as supporting learning where not specified as year-level outcomes.

Added teaching sections address resultant forces and free-body diagrams; pressure calculations and contact area; electric charge, current, voltage, resistance, series/parallel circuits and safety; acceleration and Newton's laws; fair tests for air resistance and buoyancy; mechanical waves, sound, light, reflection and refraction; electromagnetic waves and public-claim evaluation; position-time investigations; fluid pressure and hydraulic force transfer; and evidence-based conclusions.

The unit now contains 23 sections and 4,519 learner-facing teaching words (section headings and section bodies only). It remains below the 10,000-word quality target and is not yet complete. SEO title and description were updated to cover motion, forces, pressure, circuits and waves; the unit retains 33 targeted keyword phrases, eight AI-search FAQ entries and Aotearoa New Zealand GEO context.

Official sources:
- Tāhūrangi, NZC Science Phase 4 (Years 9–10): https://newzealandcurriculum.tahurangi.education.govt.nz/nzc---science-phase-4-years-9-10/5637290857.p
- Ministry of Education, Science Years 0–10 2026 statement (PDF): https://web-assets.education.govt.nz/s3fs-public/2026-11/Education%20%28NZC%20and%20TMoA%29%20National%20Curriculum%20Statement%202026%20%281%29.pdf
- National Curriculum Statement 2026 implementation requirements: https://www.education.govt.nz/our-work/legislation/secondary-legislation/national-curriculum-statement-2026

Verification: JavaScript syntax check passed; mock registry load passed; Physics unit located under New Zealand Year 10. Production deployment, live rendering, crawling, indexing and ranking are not verified.
