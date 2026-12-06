/* United Kingdom country-page SEO and curriculum enrichment.
 * Separates the four devolved education systems; avoids presenting the UK as one curriculum.
 */
(function(){
"use strict";
const d=window.CBE_GLOBAL_COUNTRY_DATA;
if(!d || !d["united-kingdom"]) return;
Object.assign(d["united-kingdom"],{
 seoHeading:"United Kingdom Education System: England, Scotland, Wales and Northern Ireland",
 seoTitle:"UK Education System Explained | England, Scotland, Wales & Northern Ireland | CBE Nexus",
 seoDescription:"Compare education in the United Kingdom's four nations. Explore England's National Curriculum and GCSEs, Scotland's Curriculum for Excellence and Highers, Wales's Curriculum for Wales, and Northern Ireland's curriculum and qualifications.",
 seoIntro:"The United Kingdom does not have one unified school curriculum. Education is devolved, so England, Scotland, Wales and Northern Ireland set distinct curriculum, assessment and qualification arrangements. England uses the National Curriculum and Key Stages; Scotland uses Curriculum for Excellence and National Qualifications; Wales uses Curriculum for Wales; and Northern Ireland has its own statutory curriculum and Key Stages. This guide explains the differences and directs learners to the relevant national authorities.",
 seoTopics:[
 "United Kingdom education system explained",
 "UK education system England Scotland Wales Northern Ireland",
 "England National Curriculum Key Stages GCSE A levels",
 "Scotland Curriculum for Excellence National 5 Higher Advanced Higher",
 "Wales Curriculum for Wales progression steps GCSE",
 "Northern Ireland curriculum key stages GCSE A levels",
 "UK primary and secondary school stages",
 "UK school leaving age and compulsory education",
 "UK GCSE qualifications by country",
 "UK A levels vocational and further education",
 "UK school curriculum Mathematics Biology Chemistry Physics",
 "UK education authorities and curriculum websites",
 "Welsh medium Gaelic medium and Irish medium education"
 ],
 curriculum:"Education policy is devolved across the four UK nations. England uses the National Curriculum organised into Key Stages; Scotland uses Curriculum for Excellence (CfE), organised through broad general education and the senior phase; Wales uses Curriculum for Wales, built around six Areas of Learning and Experience and five Progression Steps; Northern Ireland uses its own statutory curriculum with Foundation Stage and Key Stages 1–4. Qualification names and assessment arrangements therefore differ by nation.",
 curriculumDescription:"England: Early Years Foundation Stage, Key Stage 1 (Years 1–2), Key Stage 2 (Years 3–6), Key Stage 3 (Years 7–9) and Key Stage 4 (Years 10–11). Scotland: Curriculum for Excellence from early learning through secondary, with broad general education followed by the senior phase and qualifications such as National 1–5, Higher and Advanced Higher. Wales: Curriculum for Wales applies to learners aged 3–16, organised through six Areas of Learning and Experience and five Progression Steps. Northern Ireland: Foundation Stage (P1–P2), Key Stage 1 (P3–P4), Key Stage 2 (P5–P7), Key Stage 3 (Years 8–10) and Key Stage 4 (Years 11–12).",
 curriculumAuthority:"Education policy is managed separately: Department for Education in England; Scottish Government and Education Scotland in Scotland; Welsh Government in Wales; and Department of Education Northern Ireland, with CCEA responsible for curriculum and qualifications advice and assessment services.",
 curriculumLanguages:"English is the principal language of instruction in most UK schools. Welsh-medium and bilingual education are provided in Wales; Gaelic-medium education is available in Scotland; and Irish-medium education is available in Northern Ireland. Provision and language rights differ by nation, locality and school.",
 instructionLanguages:"The teaching language depends on the nation and school. Most schools teach through English, while Welsh-medium, Gaelic-medium and Irish-medium pathways are available in their respective nations. Check the school and national education authority for admissions, language provision and curriculum details.",
 curriculumExamination:"There is no single UK-wide school-leaving examination. England, Wales and Northern Ireland commonly offer GCSE qualifications around age 16, followed by A levels and vocational routes. Scotland uses National Qualifications including National 4, National 5, Higher and Advanced Higher. Awarding bodies, qualification structures and assessment rules vary; learners should use the relevant national authority and awarding organisation.",
 curriculumSource:"https://www.gov.uk/national-curriculum ; https://www.gov.scot/policies/schools/school-curriculum/ ; https://education.wales/curriculum ; https://www.education-ni.gov.uk/articles/statutory-curriculum ; https://explore-education-statistics.service.gov.uk/methodology/education-and-training-statistics-for-the-uk",
 curriculumAuditStatus:"Four-nation curriculum distinction confirmed against national government sources. Year-group structures, assessment and qualification details must be selected by nation; do not apply England's Key Stages or GCSE assumptions to Scotland.",
 system:"The UK has four distinct school education systems rather than one national curriculum. Early years, primary, secondary, further education and higher education are broad shared stages, but curriculum policy and qualifications are devolved. Compulsory education generally begins at age five in England, Scotland and Wales, and age four in Northern Ireland. In England, young people must remain in education or training until age 18, which may include an apprenticeship or part-time education alongside work or volunteering.",
 exams:[
  {name:"GCSEs",level:"Usually age 14–16 in England, Wales and Northern Ireland",body:"General Certificate of Secondary Education qualifications are offered by different awarding organisations. Subject specifications, grading and qualification reforms can differ by nation; check the relevant regulator and awarding body.",url:"https://www.gov.uk/national-curriculum"},
  {name:"A levels and vocational qualifications",level:"Post-16 in England, Wales and Northern Ireland",body:"Learners may progress to A levels, T Levels where available, BTECs and other technical or vocational qualifications. The offer depends on nation, institution and current qualification policy.",url:"https://www.gov.uk/further-education-courses"},
  {name:"Scottish National Qualifications",level:"Senior phase in Scotland",body:"Scotland offers National 1 to National 5, Higher and Advanced Higher qualifications, alongside vocational and technical awards. The qualification route is distinct from GCSE and A level pathways.",url:"https://www.gov.scot/policies/schools/school-curriculum/"},
  {name:"Northern Ireland statutory curriculum and qualifications",level:"Primary and post-primary",body:"Northern Ireland's statutory curriculum has its own Foundation Stage and Key Stages 1–4. GCSEs and A levels are among the qualifications available; consult CCEA and the Department of Education for current arrangements.",url:"https://www.education-ni.gov.uk/articles/statutory-curriculum"}
 ],
 curriculumLinks:[
  {name:"England — National Curriculum (GOV.UK)",url:"https://www.gov.uk/national-curriculum"},
  {name:"Scotland — School curriculum and qualifications",url:"https://www.gov.scot/policies/schools/school-curriculum/"},
  {name:"Wales — Curriculum for Wales",url:"https://education.wales/curriculum"},
  {name:"Northern Ireland — Statutory curriculum",url:"https://www.education-ni.gov.uk/articles/statutory-curriculum"},
  {name:"UK education statistics — four-nation overview",url:"https://explore-education-statistics.service.gov.uk/methodology/education-and-training-statistics-for-the-uk"}
 ],
 papers:[
  {name:"England — National Curriculum and assessment guidance",url:"https://www.gov.uk/national-curriculum"},
  {name:"Scotland — National Qualifications information",url:"https://www.gov.scot/policies/schools/school-curriculum/"},
  {name:"Wales — Curriculum for Wales teaching platform",url:"https://education.wales/curriculum"},
  {name:"Northern Ireland — statutory curriculum and assessment",url:"https://www.education-ni.gov.uk/articles/statutory-curriculum"}
 ],
 sources:[
  {name:"GOV.UK — National Curriculum, Key Stages and assessment",url:"https://www.gov.uk/national-curriculum"},
  {name:"Scottish Government — school curriculum and qualifications",url:"https://www.gov.scot/policies/schools/school-curriculum/"},
  {name:"Welsh Government — Curriculum for Wales 2026–2027",url:"https://education.wales/curriculum"},
  {name:"Department of Education Northern Ireland — statutory curriculum",url:"https://www.education-ni.gov.uk/articles/statutory-curriculum"},
  {name:"UK education and training statistics — education systems in the four nations",url:"https://explore-education-statistics.service.gov.uk/methodology/education-and-training-statistics-for-the-uk"},
  {name:"House of Commons Library — comparing the school curriculum across the UK",url:"https://commonslibrary.parliament.uk/research-briefings/cbp-9834/"},
  {name:"Qualifications Wales — GCSE qualifications",url:"https://www.qualifications.wales/information-support/learners-parents-carers/qualifications/pre-16-qualifications/gcses/"}
 ],
 seoFaqs:[
  {question:"Does the United Kingdom have one national education curriculum?",answer:"No. The UK has four education systems because education policy is devolved. England has the National Curriculum, Scotland has Curriculum for Excellence, Wales has Curriculum for Wales, and Northern Ireland has its own statutory curriculum. Their school stages, assessments and qualifications are not identical."},
  {question:"What are the four education systems in the UK?",answer:"The four systems are the English education system, Scottish education system, Welsh education system and Northern Ireland education system. Each has its own education authority, curriculum framework and qualifications arrangements. Always identify the nation when looking for school admissions, curriculum notes or examination information."},
  {question:"What is the National Curriculum in England?",answer:"The National Curriculum in England sets subjects and expected standards for maintained schools and is organised into Key Stages: KS1 (Years 1–2), KS2 (Years 3–6), KS3 (Years 7–9) and KS4 (Years 10–11). Academies and some other school types have different curriculum freedoms but must provide a broad and balanced education and meet applicable statutory requirements."},
  {question:"What curriculum does Scotland use?",answer:"Scotland uses Curriculum for Excellence (CfE), which covers learning from early years through secondary education. It has a broad general education followed by a senior phase in which learners work towards qualifications such as National 1–5, Higher and Advanced Higher, as well as vocational and technical awards. Scotland does not use the English GCSE and A-level structure as its standard national pathway."},
  {question:"What is Curriculum for Wales?",answer:"Curriculum for Wales is the national framework for learners aged 3–16. It is organised around six Areas of Learning and Experience, four purposes and five Progression Steps rather than a single fixed list of year-by-year subject content. From September 2026, the framework applies to learners through Year 11. Schools design their curriculum within the statutory framework."},
  {question:"How does the Northern Ireland school curriculum work?",answer:"Northern Ireland's statutory curriculum covers 12 years of compulsory education. Primary education includes Foundation Stage (P1–P2), Key Stage 1 (P3–P4) and Key Stage 2 (P5–P7). Post-primary education includes Key Stage 3 (Years 8–10) and Key Stage 4 (Years 11–12). The curriculum includes areas such as language and literacy, mathematics and numeracy, science and technology, arts and personal development."},
  {question:"Are GCSEs the same across all four UK nations?",answer:"No. GCSEs are commonly taken in England, Wales and Northern Ireland, but specifications, assessment arrangements and grading can vary. Scotland's main national school qualifications are National 4, National 5, Higher and Advanced Higher. Learners should check the relevant national regulator and awarding organisation before choosing or comparing qualifications."},
  {question:"What examinations do students take after GCSEs in the UK?",answer:"In England, Wales and Northern Ireland, many learners progress to A levels, technical or vocational qualifications, or apprenticeships. Scotland's senior phase offers Highers and Advanced Highers alongside vocational routes. The exact options depend on the nation, school or college, subject and current qualification framework."},
  {question:"At what age does compulsory education start and finish in the UK?",answer:"Compulsory school-age rules differ. Children generally start compulsory education at age five in England, Scotland and Wales, and age four in Northern Ireland. Compulsory school education normally continues to age 16. In England, young people must participate in education or training until age 18, which can include an apprenticeship or work combined with part-time education or training."},
  {question:"Where can I find official UK curriculum documents and revision resources?",answer:"Use GOV.UK for England (https://www.gov.uk/national-curriculum), the Scottish Government (https://www.gov.scot/policies/schools/school-curriculum/), the Welsh Government (https://education.wales/curriculum) and the Northern Ireland Department of Education (https://www.education-ni.gov.uk/articles/statutory-curriculum). CBE Nexus notes and practice questions are supplementary learning resources, not official government textbooks or examination papers unless a specific item is explicitly identified as such."}
 ]
});
})();