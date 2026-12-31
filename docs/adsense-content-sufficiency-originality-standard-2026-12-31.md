# CBE Nexus — Content sufficiency and originality standard

**Prepared:** 31 December 2026  
**Branch:** `adsense-recovery-audit`  
**Purpose:** Editorial acceptance standard for public pages, country profiles, online notes, quizzes and free resources before another Google AdSense review.

## 1. The standard

Publish material because it helps a learner, parent, teacher or school complete a real task—not because a page needs more words or keywords. A page is ready only when its main promise is fulfilled by visible, accurate, usable content.

This is an internal editorial standard, not a guarantee of Google approval. AdSense reviews the whole site and its policy compliance.

## 2. What originality means

Originality is more than changing words in an existing article. Each substantial learning page should demonstrate a meaningful CBE Nexus contribution, such as:
- An explanation written for the named curriculum, grade and learner level.
- An independently constructed worked example with reasoning shown.
- A practical investigation, local application, data task, diagram or comparison that teaches the topic.
- Original practice questions with correct answers and marking guidance.
- A country-specific explanation grounded in that country's own curriculum, assessment system and official sources.
- Editorial synthesis that explains what reliable sources mean for learners.

Do not copy textbooks, examination papers, paid notes, competitor pages or government material wholesale. Do not lightly paraphrase a source and label it original. Do not fabricate authors, reviewers, qualifications, statistics, citations, curriculum facts or first-hand experience. AI may assist drafting, but a responsible editor must verify facts, examples, calculations, questions, answer keys and sources before publication.

## 3. Page acceptance checklist

Every public educational page must pass all applicable checks:

1. **Purpose:** Title, introduction and body agree about what the learner will learn.
2. **Audience and scope:** Country, curriculum, level/grade, subject and topic are explicit where relevant.
3. **Substance:** The page teaches in a coherent sequence; it is not keywords, headings, generic promises or a thin summary.
4. **Original contribution:** It includes meaningful original explanation, worked example, activity, data interpretation, comparison, diagram or assessment task.
5. **Accuracy:** Definitions, dates, calculations, curriculum claims and answers have been checked.
6. **Sources:** Important factual claims use credible primary sources where available; links work and their relevance is explained. Add a reviewed date when currency matters.
7. **Usability:** Internal links work, navigation is clear, mobile content is readable, and there are no empty sections or misleading buttons.
8. **Completion:** Content promised by the title/cards is present and accessible without unexplained errors.
9. **Distinctiveness:** It is not substantially interchangeable with another page after replacing only a country, grade, subject or keyword.
10. **Editorial accountability:** Publisher/editor identity and contact route are clear at site level. Never invent named authors or credentials.

There is no universal word count that guarantees AdSense approval. A short answer can be excellent when it resolves a narrow question; a very long page can still be low-value if repetitive, inaccurate or padded.

## 4. Country profile standard — all 196 countries

Each profile must be based on that country's own context. Verify and explain:
- Responsible ministry, regulator or education authority.
- Education stages and progression, including important national or regional variation.
- Curriculum framework(s) actually used and which learners/schools they apply to.
- Language(s) of instruction, noting regional or school-system differences.
- Major assessments and examinations, their purpose/level and responsible body.
- Relevant official resources and how learners, parents or teachers can use them.
- Country-specific FAQs that answer real questions, not repeated keyword variants.
- Dated authoritative sources.

Do not apply Kenya's CBC/CBE structure to Ghana, Nigeria, Afghanistan or another country unless that country's own authorities establish it. Where reliable information cannot be verified, say so; do not fill gaps with generic claims.

A country page is not complete merely because its URL, SEO title, flag, generic introduction, FAQ schema or profile object exists. Empty directory sections, unverified school counts, placeholder links and generic resource cards must be populated with verified value, removed, or clearly labelled unavailable/in development.

## 5. Online Notes standard

The current `online_notes` model includes curriculum, country, level, subject, topic, chapter, title, objectives, content, examples, practical, questions, answers, SEO fields and publication status. Use these fields to create a complete learning experience.

For each chapter, verify:
- Correct curriculum, country, grade/level, subject and syllabus scope.
- Specific, measurable learning objectives.
- Structured explanations, definitions, key terms and conceptual links.
- Original worked examples with full steps, units and reasoning.
- Relevant practical applications, investigations, diagrams or data interpretation.
- Original questions at suitable difficulty, including application/reasoning where appropriate.
- Complete answer key and marking guidance; independently check calculations and science explanations.
- References to the official syllabus/specification and reputable subject sources.
- Unique, accurate title and description.

Do not publish a chapter with empty objectives, examples, questions or answers where the page promises those elements. If a section is genuinely irrelevant, omit it rather than display an empty heading. Do not claim all-grade/all-subject coverage when only one level or topic exists.

## 6. Learning resources, quizzes and AI Academy

- **Free resources:** Every card opens a real resource. State format, level, subject and access requirements. Remove dead, duplicate or placeholder downloads.
- **Interactive questions/quizzes:** Test question loading, answer selection, marking, explanations, progress and retry. Explanations should teach why an answer is correct, not only show a letter.
- **AI Academy:** Advertised course/module/lesson counts must match real accessible items. Include outcomes, lesson content, examples and appropriate assessments.
- **Scholarships/jobs/directories:** Verify status, eligibility, deadlines and destination links. Show last-checked dates; do not present expired or unverified listings as current.
- **University resources:** Distinguish general guidance from official admissions, accreditation or qualification information; link to the institution or regulator.

## 7. Similarity and duplication review

Before publishing a new page or batch:
1. Compare title, introduction, headings, examples and question sets against existing pages.
2. Flag exact duplicate titles, descriptions and introductions.
3. Review near-duplicate body sections, not just exact matches.
4. Check that country pages contain facts and explanations unique to that country.
5. Check that subject notes are adapted to the specified syllabus, not merely relabelled.
6. Rewrite or consolidate pages serving the same intent without distinct value; preserve valid URLs with a separately approved canonical/redirect plan.

Automated similarity scores are triage signals only. They cannot decide accuracy or editorial value. No single percentage proves originality.

## 8. Internal quality rubric

Score each applicable category 0–2:

| Category | 0 | 1 | 2 |
|---|---|---|---|
| Accuracy and sourcing | Unsupported/materially wrong | Partly sourced; review needed | Verified credible sources |
| Depth and usefulness | Thin, generic or empty | Useful but incomplete | Fulfils page purpose |
| Original contribution | Copied/relabelled/template-only | Some original material | Clear original teaching/insight |
| Curriculum/audience fit | Wrong or unclear | Partly specified | Correct and scoped |
| Learning/functional value | Broken/unusable | Partly works | Complete and tested |
| Distinctiveness | Duplicate/interchangeable | Some unique details | Meaningfully distinct |
| Editorial quality | Errors/placeholders | Minor gaps | Clear, coherent and reviewed |

**Internal decision:** 12–14 = ready for final technical/policy checks; 8–11 = revise; 0–7 = do not publish. Any material factual error, copyright concern, broken core learning journey or fabricated source is an automatic hold regardless of score. This is CBE Nexus's internal rubric, not a Google scoring system.

## 9. Technical publishing safeguards

- Keep drafts unpublished until editorial checks pass.
- The current public reader renders objectives, chapter notes, examples, practical applications, questions and answers only when those fields are present. Verify the rendered public page contains intended sections.
- Test the public API and reader while logged out; published notes should be accessible as intended while drafts/admin functions remain protected.
- Avoid indexable thin pages that only show loading, “select a chapter”, API errors or empty states. Apply noindex to utility/empty states where justified; do not blanket-noindex useful content.
- Do not alter existing canonical routes, sitemap entries, authentication, M-Pesa, IntaSend, subscriptions, marketplace or downloads during editorial remediation.
- Keep account, admin, checkout and payment confirmation screens separate from substantive content; verify ad exclusions independently.

## 10. Work plan and evidence required

1. Run the country data audit against the fully loaded 196-country registry and export the complete result.
2. Crawl every country route and representative samples of each content type; verify status, canonical, indexability, rendered body and mobile experience.
3. Obtain a read-only inventory of published Online Notes from the production data source, without exposing learner/account data; classify by country/curriculum/level/subject and detect missing fields and duplicates.
4. Manually review representative high-traffic/high-impression pages and all high-risk thin/duplicate pages.
5. Review ad-bearing templates and restricted routes in a clean browser session and network log.
6. Create a prioritized remediation queue with affected URLs, evidence, correction and retest result.
7. Only after corrections are deployed and live-verified should CBE Nexus consider requesting another AdSense review.

## 11. Current status

This document establishes the editorial standard on the audit branch. It does not mean all 196 country pages, all notes, all resources or ad placements have passed. Production database inventory, similarity checks, live browser tests and factual verification remain pending. No production content, payment flow, URL, redirect or ad setting was changed by adding this standard.
