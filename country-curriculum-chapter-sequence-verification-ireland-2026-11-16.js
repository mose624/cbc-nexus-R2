/* Preliminary framework mapping only; not a completed textbook audit. */
export const countryCurriculumVerification = {
  "country": "Ireland",
  "registrySlug": "ireland",
  "auditDate": "2026-11-29",
  "educationFramework": "Ireland has an eight-year primary cycle, a three-year Junior Cycle and a Senior Cycle with Leaving Certificate pathways. The redeveloped Primary Curriculum Framework (2023) and five curriculum-area specifications were launched in 2025 for phased enactment. Junior Cycle uses subject specifications and key skills; Senior Cycle subject availability and levels vary by school and cohort.",
  "subjects": [
    {
      "subject": "Biology",
      "officialMapping": "Junior Cycle Science is integrated across Nature of Science, Physical World, Chemical World, Biological World and Earth and Space. A revised Leaving Certificate Biology specification was introduced for fifth-year students in September 2025; the legacy syllabus applies to candidates sitting examinations through June 2026.",
      "gradeByGradeSequenceVerified": false,
      "officialChapterCount": null,
      "cbeNexusChaptersWritten": 1,
      "notes": "One original CBE Nexus supplementary Leaving Certificate Biology chapter is published for the revised 2025 specification. It has 76 teaching sections, 11,934 learner-facing body words, 62 revision questions and eight FAQs. The official textbook chapter count remains unverified; this is not an official textbook contents sequence."
    },
    {
      "subject": "Chemistry",
      "officialMapping": "Junior Cycle Science integrates chemistry within its Chemical World strand. Senior Cycle Chemistry remains a distinct current subject pathway; NCCA has approved development of a new Physical Science specification (formerly Physics and Chemistry) for planned introduction from September 2027, subject to ministerial approval.",
      "gradeByGradeSequenceVerified": false,
      "officialChapterCount": null,
      "cbeNexusChaptersWritten": 1,
      "notes": "One original CBE Nexus supplementary chapter is published for the revised September 2025 Leaving Certificate Chemistry specification. It contains 53 teaching sections, 10,824 learner-facing body words, 54 revision questions and eight FAQs. The official textbook chapter count remains unverified; this is not an official textbook contents sequence."
    },
    {
      "subject": "Physics",
      "officialMapping": "Junior Cycle Science integrates physics within its Physical World strand. Senior Cycle Physics remains a distinct current subject pathway; a new Physical Science specification is planned from September 2027, subject to ministerial approval. Keep old and new examination cohorts separate.",
      "gradeByGradeSequenceVerified": false,
      "officialChapterCount": null,
      "cbeNexusChaptersWritten": 1,
      "notes": "One original CBE Nexus supplementary chapter is published for the revised September 2025 Leaving Certificate Physics specification. It contains 67 learning sections, 26,037 learner-facing body words, 63 revision questions, eight FAQs, seven worked examples and ten practical activities. The official textbook chapter count remains unverified; this is not an official textbook contents sequence."
    },
    {
      "subject": "Mathematics",
      "officialMapping": "Mathematics is a distinct subject in Junior Cycle and Senior Cycle. Senior Cycle offers Ordinary and Higher levels (and Foundation level where applicable); check the current specification and cohort before making transition claims.",
      "gradeByGradeSequenceVerified": false,
      "officialChapterCount": null,
      "cbeNexusChaptersWritten": 1,
      "notes": "One original CBE Nexus supplementary chapter published for the current Leaving Certificate Mathematics syllabus (examinations from 2015): 52 learning sections and 13,802 learner-facing body words, 62 revision questions, eight FAQs, five worked examples, four diagrams and eight practical investigations. The 2026 draft redevelopment remains non-final. Official textbook chapter count remains unverified."
    },
    {
      "subject": "English",
      "officialMapping": "The current Leaving Certificate English syllabus remains applicable to examinations through June 2028. Curriculum Online states that the replacement specification will be introduced no earlier than September 2027 for fifth-year students. The current course is assessed at Higher and Ordinary Level; prescribed texts are examination-year specific.",
      "gradeByGradeSequenceVerified": false,
      "officialChapterCount": null,
      "cbeNexusChaptersWritten": 1,
      "notes": "One original CBE Nexus supplementary chapter is published for the current Leaving Certificate English syllabus: 38 learning sections, 10,125 learner-facing body words, 41 revision questions, eight FAQs, three diagrams and eight practical activities. Official textbook chapter count remains unverified; this is not an official textbook contents sequence."
    }
  ],
  "sources": [
    "NCCA Primary Curriculum Framework; Department of Education Junior Cycle publications; Curriculum Online Leaving Certificate Biology specification; NCCA Junior Cycle Science; NCCA Senior Cycle redevelopment information. Sources retrieved 2026-11-29."
  ],
  "nextActions": [
    "Extract the current Leaving Certificate Biology learning outcomes from the 2025 specification and map them into original CBE Nexus teaching chapters.",
    "Extract grade-by-grade outcomes, topics, hours and practical work.",
    "Map school tracks and examination pathways.",
    "Author and verify CBE Nexus chapters only after sequence validation."
  ]
};

export const chapterEvidenceReconciliation = { reviewedOn: "2026-11-16", country: "Ireland", gradeSequenceEvidence: "Primary education has an eight-year cycle; Junior Cycle covers the first three post-primary years. Junior Cycle Science is integrated through Nature of Science, Physical, Chemical, Biological, and Earth and Space strands. Senior Cycle offers specialist subjects including Biology, Chemistry and Physics.", textbookEvidence: "Official curriculum specifications identified; no approved textbook contents inspected. Senior Cycle subject availability can vary by school.", actualTextbookContentsInspected: false, officialTextbookChapterCountsVerified: false, officialChapterCount: null, evidenceSource: "https://ncca.ie/en/primary/primary-curriculum-framework-and-curriculum-areas/ ; https://www.gov.ie/en/department-of-education/publications/junior-cycle/ ; https://www.curriculumonline.ie/senior-cycle/senior-cycle-subjects/biology/ ; https://curriculumonline.ie/getmedia/04e86311-7225-4cf3-a723-675e33154daf/SC-BIOLOGY-Spec-ENG.pdf", nextRequiredWork: "Extract the official grade/year/term sequence for Mathematics and integrated or specialist sciences from the current national documents; inspect actual approved/adopted student textbook contents pages and record exact chapter titles and counts separately." };
