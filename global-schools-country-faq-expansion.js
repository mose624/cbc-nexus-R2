/* CBE Nexus: country-specific FAQ expansion for the 196-country directory.
 * Adds up to 10 evidence-led search-intent FAQs per country profile.
 * Answers use only facts already present in that country's profile. Missing facts
 * are explicitly identified instead of being guessed. Search-volume rankings
 * must be validated separately with Search Console/Ahrefs; no volume is fabricated.
 */
(function(){
  "use strict";
  const countries = Array.isArray(window.CBE_GLOBAL_COUNTRIES) ? window.CBE_GLOBAL_COUNTRIES : [];
  const data = window.CBE_GLOBAL_COUNTRY_DATA || {};
  const clean = value => String(value == null ? "" : value).replace(/\\s+/g, " ").trim();
  const listNames = (items, key) => (Array.isArray(items) ? items : [])
    .map(item => clean(typeof item === "string" ? item : item && item[key]))
    .filter(Boolean);
  const first = (...values) => values.map(clean).find(Boolean) || "";
  const sourceSummary = d => {
    const items = Array.isArray(d.sources) ? d.sources : [];
    const names = items.slice(0, 4).map(x => clean(x && x.name)).filter(Boolean);
    return names.length ? "Use the official references listed on this country page, including " + names.join("; ") + ". Check the authority's latest notices because rules can change." : "The country page does not yet list enough verified official source links for this topic. Check the national Ministry of Education or the legally responsible education authority before relying on unofficial summaries.";
  };
  countries.forEach(country => {
    if (!country || !country.slug || !country.name) return;
    const d = data[country.slug];
    if (!d || typeof d !== "object") return;
    const exams = listNames(d.exams, "name");
    const schools = Array.isArray(d.schools) ? d.schools : [];
    const schoolSources = schools.map(x => clean(x && x.name)).filter(Boolean).slice(0, 3);
    const curriculum = first(d.curriculum, d.seoIntro);
    const system = first(d.system, d.seoIntro);
    const language = first(d.instructionLanguages, d.officialLanguages);
    const authority = first(d.authority);
    const calendar = first(d.termCalendar, d.calendar);
    const teacher = first(d.qualificationRequirements);
    const level = first(d.educationStages, d.levels, d.structure);
    const examAnswer = exams.length
      ? country.name + " lists the following assessment or examination pathways in this profile: " + exams.join("; ") + ". Check the relevant examining body's current syllabus, registration rules, timetable and candidate notices. " + sourceSummary(d)
      : "A complete, verified list of national examinations is not yet available in this country profile. Examination names, grade levels and registration rules should be confirmed with the national examining body. " + sourceSummary(d);
    const faq = [
      {question:"How does the education system work in " + country.name + "?", answer:system ? system : "A verified overview of the national education structure is still being prepared for this country. Check the national Ministry of Education or responsible education authority for current school stages, compulsory-age rules and progression requirements. " + sourceSummary(d)},
      {question:"What curriculum is used in schools in " + country.name + "?", answer:curriculum ? curriculum : "The national curriculum framework has not yet been verified in this country profile. Confirm the curriculum name, current version, grade coverage and approved subject syllabuses with the national education authority. " + sourceSummary(d)},
      {question:"What language is used for teaching in " + country.name + " schools?", answer:language ? language : "The language of instruction can vary by school level, region and school type. This profile does not yet contain a verified country-wide language statement. Confirm the language policy with the education authority and the individual school. " + sourceSummary(d)},
      {question:"What are the national examinations in " + country.name + "?", answer:examAnswer},
      {question:"What are the school levels or grade stages in " + country.name + "?", answer:level ? level : (system ? system : "The exact school stages and grade names are not yet verified in this profile. Check the current national education structure and the relevant authority's progression guidance. " + sourceSummary(d))},
      {question:"Which authority is responsible for education in " + country.name + "?", answer:authority ? authority : "The lead national education authority has not yet been verified in this profile. Use the official government portal to identify the ministry or statutory body responsible for curriculum, school registration and national assessment. " + sourceSummary(d)},
      {question:"When does the school year start in " + country.name + "?", answer:calendar ? calendar : "A current, nationally verified school calendar is not yet available in this profile. Opening dates, term dates and holidays can differ by year, region and school type. Confirm dates with the education ministry and the individual school before making plans. " + sourceSummary(d)},
      {question:"What qualifications do teachers need in " + country.name + "?", answer:teacher ? teacher : "Teacher qualification, registration and licensing requirements have not yet been verified in this profile. Requirements may differ by school level, subject, public or private employer and teacher-training route. Confirm the current rules with the national teacher regulator or education ministry. " + sourceSummary(d)},
      {question:"Where can parents and learners find official school information in " + country.name + "?", answer:(schoolSources.length ? "This country profile currently links to: " + schoolSources.join("; ") + ". " : "") + "Use the official education ministry, school regulator or authorised school directory to verify registration, location, contacts, admissions and fees. " + sourceSummary(d)},
      {question:"Where can learners find curriculum-aligned study notes and revision resources for " + country.name + "?", answer:"Use the CBE Nexus country page to navigate to the available curriculum, grade or level, subject notes, revision materials and practice questions. Select resources that match the learner's actual school curriculum and examination syllabus. Availability can vary by country, level and subject; check the page for resources currently published rather than assuming every topic is available."}
    ];
    const existing = Array.isArray(d.seoFaqs) ? d.seoFaqs.slice() : [];
    const seen = new Set(existing.map(x => clean(x && x.question).toLowerCase()).filter(Boolean));
    faq.forEach(item => {
      if (existing.length >= 10) return;
      const key = item.question.toLowerCase();
      if (!seen.has(key)) { existing.push(item); seen.add(key); }
    });
    d.seoFaqs = existing;
    const topics = Array.isArray(d.seoTopics) ? d.seoTopics.slice() : [];
    [
      country.name + " education system",
      country.name + " national curriculum",
      country.name + " school grades and levels",
      country.name + " language of instruction",
      country.name + " national examinations",
      country.name + " school calendar",
      country.name + " teacher qualifications",
      country.name + " official schools directory",
      country.name + " curriculum notes and revision questions"
    ].forEach(term => { if (!topics.includes(term)) topics.push(term); });
    d.seoTopics = topics;
  });
  window.CBE_COUNTRY_FAQ_EXPANSION = { countriesProcessed: countries.filter(c => c && c.slug && data[c.slug]).length, minimumFaqTarget: 10 };
})();