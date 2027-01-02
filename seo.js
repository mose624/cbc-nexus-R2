const { supabase, supabaseConfigured } = require("./supabase");
const fs = require("fs/promises");
const path = require("path");
const globalSchools = require("./global-schools-data.js");
const countryExamSeoIndex = require("./global-country-examination-index.json");
const GRADES=Array.from({length:12},(_,i)=>String(i+1));
const PRIMARY_SUBJECTS=["English","Kiswahili","Mathematics","Environmental Activities","Science and Technology","Social Studies","Agriculture","Home Science","Creative Arts","Physical Education","Christian Religious Education","Islamic Religious Education"];
const JUNIOR_SUBJECTS=["Mathematics","English","Kiswahili","Integrated Science","Social Studies","Agriculture","Creative Arts","Pre-Technical Studies"];
const SUBJECTS={
"7":["Mathematics","Integrated Science","English","Kiswahili","Social Studies","Agriculture","Creative Arts","Pre-Technical Studies"],
"8":["Mathematics","Integrated Science","English","Kiswahili","Social Studies","Agriculture","Creative Arts","Pre-Technical Studies"],
"9":["Mathematics","Integrated Science","English","Kiswahili","Social Studies","Agriculture","Creative Arts","Pre-Technical Studies"],
"10":["Core Mathematics","English","Kiswahili","Biology","Chemistry","Physics","Business Studies","Geography","History and Citizenship","Agriculture","Computer Studies","Community Service Learning","General Science","Home Science","Aviation","Building and Construction","Power Mechanics","Metal Work","Electricity","Woodwork","Marine and Fisheries","Media Technology","English Literature","Fasihi ya Kiswahili","French","German","Mandarin","Arabic","Christian Religious Education","Islamic Religious Education","Hindu Religious Education","Sports and Recreation","Music and Dance","Theatre and Film","Fine Arts"],
"11":["Core Mathematics","English","Kiswahili","Biology","Chemistry","Physics","Business Studies","Geography","History and Citizenship","Agriculture","Computer Studies","Community Service Learning","General Science","Home Science","Aviation","Building and Construction","Power Mechanics","Metal Work","Electricity","Woodwork","Marine and Fisheries","Media Technology","English Literature","Fasihi ya Kiswahili","French","German","Mandarin","Arabic","Christian Religious Education","Islamic Religious Education","Hindu Religious Education","Sports and Recreation","Music and Dance","Theatre and Film","Fine Arts"],
"12":["Core Mathematics","English","Kiswahili","Biology","Chemistry","Physics","Business Studies","Geography","History and Citizenship","Agriculture","Computer Studies","Community Service Learning","General Science","Home Science","Aviation","Building and Construction","Power Mechanics","Metal Work","Electricity","Woodwork","Marine and Fisheries","Media Technology","English Literature","Fasihi ya Kiswahili","French","German","Mandarin","Arabic","Christian Religious Education","Islamic Religious Education","Hindu Religious Education","Sports and Recreation","Music and Dance","Theatre and Film","Fine Arts"]};
for(const g of ["1","2","3","4","5","6"]) SUBJECTS[g]=PRIMARY_SUBJECTS;
for(const g of ["7","8","9"]) SUBJECTS[g]=JUNIOR_SUBJECTS;
const KENYA_COUNTIES=["Baringo","Bomet","Bungoma","Busia","Elgeyo Marakwet","Embu","Garissa","Homa Bay","Isiolo","Kajiado","Kakamega","Kericho","Kiambu","Kilifi","Kirinyaga","Kisii","Kisumu","Kitui","Kwale","Laikipia","Lamu","Machakos","Makueni","Mandera","Marsabit","Meru","Migori","Mombasa","Murang'a","Nairobi","Nakuru","Nandi","Narok","Nyamira","Nyandarua","Nyeri","Samburu","Siaya","Taita Taveta","Tana River","Tharaka Nithi","Trans Nzoia","Turkana","Uasin Gishu","Vihiga","Wajir","West Pokot"];
const LANDINGS={
"/cbc-notes-kenya":["CBC Notes Kenya: Online Learning Resources, Study Notes & Revision | CBE Nexus","Explore online learning resources, CBC and CBE study notes, subject guides, revision materials and learning support for Kenyan learners and teachers. Study Mathematics, Science, English and more with CBE Nexus."],
"/kenya-cbc-cbe-resources":["Kenya CBC & CBE Teaching Resources by Grade, Subject and Term | CBE Nexus","Browse Kenyan CBC and CBE learning resources for PP1 to Grade 12. Find available lesson plans, schemes of work, study notes, records of work, assessment papers, marking schemes, KJSEA revision and free or discounted PDF and Word downloads. Filter resources by grade, subject and material type, then check each listing for its current price and file details."],
"/cbc-exams-kenya":["CBC Exams, Practice Tests & Marking Schemes Kenya | CBE Nexus","Prepare with CBC and CBE exam practice, online test questions, revision materials and marking schemes for Kenyan Grade 7–12 learners and teachers."],
"/kjsea-revision":["KJSEA Revision Materials & Grade 9 Questions","Grade 9 KJSEA revision materials, questions, exams and marking schemes for learners and teachers in Kenya."],
"/free-interactive-questions":["Free Online Quizzes, Practice Questions & Tests for Students | CBE Nexus","Practise with free online quizzes, interactive questions, school practice tests and instant feedback across grades and subjects. Explore CBC and CBE learning resources, Grade 1–12 revision and KJSEA preparation."],
"/grade-9-kjsea-revision-questions":["Grade 9 KJSEA Revision Questions and Answers | CBE Nexus","Prepare for KJSEA with Grade 9 revision questions, answers, practice quizzes and CBC/CBE learning resources for Kenyan learners. Check the portal for currently available questions."],
"/grade-10-cbe-practice-questions":["Grade 10 CBE Practice Questions with Instant Feedback | CBE Nexus","Practise Grade 10 CBE questions online, review answers and build confidence with interactive quizzes and curriculum-linked learning resources on CBE Nexus."],
"/free-cbc-online-quizzes":["Free CBC Online Quizzes for Primary and Junior School | CBE Nexus","Explore free CBC online quizzes and practice questions for primary and junior school learners in Kenya. Availability depends on published quizzes and questions."],
"/mashujaa-day-kenyan-heroes-quiz":["Mashujaa Day: Kenyan Heroes Quiz for Learners | CBE Nexus","Celebrate Mashujaa Day with educational quiz practice about Kenyan heroes, history, citizenship and national heritage for learners."],
"/free-ai-training":["Free Online AI Courses, Artificial Intelligence Training & Digital Skills | CBE Nexus","Explore online AI courses, artificial intelligence training, ChatGPT lessons and digital skills learning for teachers, students and lifelong learners. Check each course page for access, fees and certificate details."],
"/free-cv-writing":["Free CV Writing and CV Builder Support | CBE Nexus","Find CV writing guidance, professional CV tips and CV-building support for job seekers. Check CBE Nexus service details for any fees or eligibility conditions."],
"/free-international-jobs":["International Jobs and Teaching Vacancies | CBE Nexus","Explore international job and teaching vacancy information, application guidance and CV support on CBE Nexus. Verify each vacancy with the official employer."],
"/all-schools-in-kenya":["School Directory: Schools in Kenya | CBE Nexus","Explore the CBE Nexus school directory and school information for Kenya. Confirm school details and current status with the relevant school or official authority."]};
function esc(v){return String(v||"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));}
function slug(v){return String(v||"").toLowerCase().trim().replace(/&/g,"and").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");}
function base(req){return "https://cbenexus.com";}
function page(req,title,description,canonical,h1,intro,links,seoOptions={}){
 const b=base(req);
 const json=JSON.stringify({"@context":"https://schema.org","@type":"WebPage","name":title,"description":description,"url":b+canonical,"isPartOf":{"@type":"WebSite","name":"CBE Nexus","url":b},"about":{"@type":"EducationalOrganization","name":"CBE Nexus","url":"https://cbenexus.com/","logo":"https://cbenexus.com/CBC%20Nexus%20Education%20Emblem.png","areaServed":["Kenya","International"]}});
 const resourceSchema=seoOptions.learningResource?JSON.stringify({"@context":"https://schema.org","@type":"LearningResource","name":title,"description":description,"url":b+canonical,"educationalLevel":seoOptions.educationalLevel||"Secondary education","learningResourceType":"Study notes and mathematics practice questions","inLanguage":"en","about":{"@type":"Thing","name":"Mathematics"},"provider":{"@type":"Organization","name":"CBE Nexus","url":b}}):"";
 const keywordTag=seoOptions.keywords?'<meta name="keywords" content="'+esc(seoOptions.keywords)+'">':"";
 const resourceSchemaTag=resourceSchema?'<script type="application/ld+json">'+resourceSchema+'</script>':"";
 const ls=links.map(x=>'<li><a href="'+esc(x.url)+'">'+esc(x.label)+'</a></li>').join("");
 return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" type="image/svg+xml" href="/favicon-cbe.svg?v=2"><title>'+esc(title)+'</title><meta name="description" content="'+esc(description)+'">'+keywordTag+'<meta name="robots" content="index,follow"><link rel="canonical" href="'+esc(b+canonical)+'"><meta property="og:type" content="website"><meta property="og:title" content="'+esc(title)+'"><meta property="og:description" content="'+esc(description)+'"><meta property="og:url" content="'+esc(b+canonical)+'"><script type="application/ld+json">'+json+'</script>'+resourceSchemaTag+'<style>body{font-family:system-ui,-apple-system,Segoe UI,sans-serif;max-width:1000px;margin:auto;padding:24px;line-height:1.6;color:#172033}header{padding:18px 0;border-bottom:1px solid #ddd}a{color:#075985}.hero{padding:40px 0}.cta{display:inline-block;background:#075985;color:white;padding:12px 18px;border-radius:8px;text-decoration:none;margin:6px 6px 6px 0}</style></head><body><header><strong>CBE Nexus</strong> — Connecting learners to excellence | Kenya</header><main><section class="hero"><p>Kenyan CBC/CBE learning resources</p><h1>'+esc(h1)+'</h1><p>'+esc(intro)+'</p><a class="cta" href="/#resources">Browse Resource Library</a><a class="cta" href="/free-resources.html">Explore Free Resources</a></section><section><h2>Explore CBE Nexus</h2><ul>'+ls+'</ul></section><section><h2>For Kenyan learners and teachers</h2><p>CBE Nexus provides notes, exams, revision questions, marking schemes and teacher resources for CBC/CBE learning in Kenya.</p></section><section><h2>Plan effective subject practice</h2><p>For the subject on this page, begin by identifying the topic or learning outcome you need to strengthen. Read the relevant notes, write down unfamiliar terms, and explain the main idea in your own words. Then attempt a small set of questions without looking at the answers. Mark your work, correct errors and revisit the explanation for any concept you could not apply confidently.</p><p>Teachers and parents can use the grade and subject links to compare available materials, plan revision and identify gaps. Choose resources that match the learner’s current grade and curriculum, and adapt the pace to the learner’s progress rather than completing questions for their own sake.</p></section><section><h2>What to focus on when studying</h2><p>Start with the grade and subject shown in the page heading. Review the topic objectives, build a clear understanding of key vocabulary and concepts, and practise applying what you have learned to unfamiliar examples. For calculation-based subjects, show each step and check units and working. For language and humanities subjects, support explanations with accurate evidence and clear reasoning.</p><h2>How to choose suitable learning materials</h2><p>Check that each resource matches the learner’s grade and curriculum. Look at the publication or examination year where available, follow the current syllabus and use marking guidance to understand mistakes rather than memorising answers. CBE Nexus pages help learners discover available materials; official education authorities remain the source for current curriculum and assessment requirements.</p></section></main></body></html>';
}
function gradePage(req,g,sub){
 const subjects=SUBJECTS[g]||[], links=subjects.map(s=>({url:"/grade-"+g+"/"+slug(s),label:"Grade "+g+" "+s+" Resources"}));
 if(sub){
  const name=sub.replace(/-/g," ").replace(/\b\w/g,c=>c.toUpperCase());
  const mathSubject=(["7","8","9"].includes(g)&&sub==="mathematics")||(["10","11","12"].includes(g)&&sub==="core-mathematics");
  if(mathSubject){
   const senior=["10","11","12"].includes(g), subjectName=senior?"Core Mathematics":"Mathematics";
   const title="Grade "+g+" "+subjectName+" Notes & Questions | CBE Nexus";
   const juniorDescriptions={
    "7":"Grade 7 Mathematics notes, worked examples and CBC/CBE revision questions for number, fractions, decimals, algebra, geometry, measurement and data handling.",
    "8":"Grade 8 Mathematics notes and revision questions for rational numbers, percentages, rates, algebraic expressions, equations, geometry and statistics.",
    "9":"Grade 9 Mathematics revision with worked examples and practice in algebra, equations, graphs, geometry, trigonometry, statistics and KJSEA preparation."
   };
   const seniorDescriptions={
    "10":"Grade 10 Core Mathematics study support with topic guidance, worked calculations and curriculum-focused revision questions for senior school learners.",
    "11":"Grade 11 Core Mathematics revision with topic guidance, worked calculations and practice questions for Kenya senior school learners.",
    "12":"Grade 12 Core Mathematics revision support with worked calculations, topic practice and questions to strengthen senior school mathematics skills."
   };
   const description=senior?seniorDescriptions[g]:juniorDescriptions[g];
   const juniorKeywords={
    "7":"Grade 7 Mathematics, Grade 7 maths notes, Grade 7 maths questions, CBC Mathematics, KICD mathematics, integers, fractions, decimals, ratio, basic algebra, geometry, measurement, data handling, worked examples",
    "8":"Grade 8 Mathematics, Grade 8 maths notes, Grade 8 maths questions, rational numbers, percentages, rates, algebraic expressions, equations, geometry, transformations, statistics, CBC revision, worked examples",
    "9":"Grade 9 Mathematics, Grade 9 maths notes, Grade 9 maths questions, KJSEA Mathematics revision, indices, algebra, linear equations, graphs, geometry, trigonometry, statistics, probability, worked examples"
   };
   const seniorKeywords={
    "10":"Grade 10 Core Mathematics, Grade 10 maths notes, Grade 10 mathematics questions, Kenya senior school CBE, number, algebra, functions, geometry, measurement, statistics, probability, worked calculations, revision practice",
    "11":"Grade 11 Core Mathematics, Grade 11 maths notes, Grade 11 mathematics questions, Kenya senior school CBE, algebra, functions, mathematical reasoning, geometry, trigonometry, statistics, probability, worked calculations, revision",
    "12":"Grade 12 Core Mathematics, Grade 12 maths notes, Grade 12 mathematics questions, Kenya senior school CBE, mathematics revision, algebra, functions, geometry, data analysis, probability, mathematical reasoning, worked calculations"
   };
   const keywords=senior?seniorKeywords[g]:juniorKeywords[g];
   const extra=[
    {url:"/global-mathematics.html",label:"Global Mathematics Learning Hub"},
    {url:"/international-mathematics-practice.html",label:"International Mathematics Practice"},
    {url:"/free-interactive-questions/grade-"+g,label:"Grade "+g+" Interactive Mathematics Practice"}
   ];
   if(g==="7")extra.push({url:"/free-learning/grade-7-mathematics-topical-questions.html",label:"Grade 7 Mathematics Topical Questions"});
   return page(req,title,description,"/grade-"+g+"/"+sub,"Grade "+g+" "+subjectName+" Notes, Worked Examples and Questions","Explore Grade "+g+" "+subjectName+" learning support on CBE Nexus. Review topic explanations, practise calculations step by step, attempt revision questions and use feedback to identify areas for further study. Select resources that match the current curriculum and your learning needs.",links.concat(extra),{keywords,learningResource:true,educationalLevel:senior?"Senior school":"Junior secondary"});
  }
  return page(req,"Grade "+g+" "+name+" | CBE Nexus","Find "+name+" Grade "+g+" CBC/CBE notes, exams, revision questions and marking schemes for Kenyan learners and teachers.","/grade-"+g+"/"+sub,"Grade "+g+" "+name+" Resources","Explore "+name+" learning and revision resources for Grade "+g+" in Kenya, including notes, practice questions, exams and marking schemes.",links);
 }
 return page(req,"Grade "+g+" CBC Resources Kenya | CBE Nexus","Grade "+g+" CBC/CBE notes, exams, revision questions, marking schemes and teacher resources for Kenya.","/grade-"+g,"Grade "+g+" CBC Resources Kenya","Browse Grade "+g+" subjects and discover CBC/CBE notes, exams, revision questions, marking schemes and teacher resources.",links);
}
function countyPage(req,county){
 const label=county.replace(/-/g," ").replace(/\b\w/g,c=>c.toUpperCase());
 const links=[
  {url:"/kenya-universities-colleges.html?county="+encodeURIComponent(label),label:label+" universities and colleges"},
  {url:"/tvet-colleges.html?county="+encodeURIComponent(label),label:label+" TVET colleges"},
  {url:"/teacher-training-colleges.html?county="+encodeURIComponent(label),label:label+" teacher training colleges"},
  {url:"/kmtc.html?county="+encodeURIComponent(label),label:label+" KMTC campuses"},
  {url:"/technical-institutions.html?county="+encodeURIComponent(label),label:label+" technical institutions"},
  {url:"/scholarships-opportunities.html",label:"Scholarships and opportunities in Kenya"},
  {url:"/higher-education-jobs.html",label:"Higher education jobs in Kenya"}
 ];
 return page(req,label+" County Education Guide | Universities, TVET & Opportunities | CBE Nexus",
 "Education guide for "+label+" County, Kenya: universities, colleges, TVET institutions, KMTC, technical training, scholarships, courses and education opportunities.",
 "/kenya-education-county/"+slug(label),label+" County Education Guide",
 "Explore education opportunities in "+label+" County, Kenya. Find higher-education institutions, TVET and technical training options, teacher training, KMTC and related opportunities. Confirm current programmes and admissions with the official institution or regulator.",links);
}
async function interactiveQuestionGradePage(req,raw,grade,label,desc,links){
 let rows=[];
 if(supabaseConfigured){
  try{
   const {data,error}=await supabase.from("interactive_questions").select("id,grade,subject,strand,question,options,correct_index,explanation,image_url,image_alt").eq("published",true).eq("grade",grade).order("created_at",{ascending:false}).limit(8);
   if(error) throw error;
   rows=Array.isArray(data)?data:[];
  }catch(e){console.warn("Interactive question SEO sample load failed:",e.message||e);}
 }
 const cards=rows.map((q,i)=>{
  const opts=Array.isArray(q.options)?q.options:[];
  const choices=opts.map((v,j)=>'<li>'+String.fromCharCode(65+j)+'. '+esc(v)+'</li>').join("");
  const answer=Number(q.correct_index);
  const answerText=Number.isInteger(answer)&&opts[answer]!==undefined?String.fromCharCode(65+answer)+'. '+String(opts[answer]):"";
  return '<article class="iq-question"><p class="iq-meta">'+esc(q.subject||"Practice")+(q.strand?' · '+esc(q.strand):"")+'</p><h3>Practice question '+(i+1)+'</h3><p>'+esc(q.question)+'</p>'+(choices?'<ol class="iq-options" type="A">'+opts.map(v=>'<li>'+esc(v)+'</li>').join("")+'</ol>':"")+'<details><summary>Show answer and explanation</summary><p><strong>Answer:</strong> '+esc(answerText)+'</p><p>'+esc(q.explanation||"Review the topic notes and check your reasoning.")+'</p></details></article>';
 }).join("");
 const fallback=rows.length?"":'<p>Questions for this grade are being added to the online practice bank. Open the learner portal to see the latest published question sets.</p>';
 const section='<section class="iq-bank"><h2>'+esc(grade)+' sample practice questions</h2><p>These original CBE Nexus practice questions are selected from the published learner question bank. Attempt each question, then reveal the answer and explanation to check your understanding. The live quiz centre may contain additional questions.</p>'+cards+fallback+'<p><a href="/interactive-questions.html">Open all interactive questions</a> · <a href="/quizzes.html">Start a marked quiz</a></p></section>';
 const html=page(req,grade+" CBC/CBE Interactive Practice Questions & Answers | CBE Nexus Kenya",desc,"/free-interactive-questions/"+slug(grade),label,"Practise and review "+grade+" questions online with CBE Nexus. Choose a subject and use the sample questions below before continuing to the learner portal.",links);
 return html.replace("</head>","<style>.iq-bank{margin:24px 0}.iq-question{border:1px solid #dbe3ec;border-radius:12px;padding:18px;margin:14px 0}.iq-question h3{margin:6px 0}.iq-meta{font-size:.9rem;color:#52606d;font-weight:700}.iq-options{line-height:1.8}.iq-question details{background:#f1f5f9;padding:10px 14px;border-radius:8px}.iq-question summary{cursor:pointer;font-weight:700}</style></head>").replace("</main>",section+"</main>");
}
async function resourceCategoryPage(req){
 if(!supabaseConfigured)return null;
 try{
  const file=await fs.readFile(path.join(__dirname,"resource-category.html"),"utf8");
  const params=new URL(req.url,"http://localhost").searchParams;
  const grade=String(params.get("grade")||"").trim();
  const subject=String(params.get("subject")||"").trim();
  const type=String(params.get("type")||"").trim();
  const country=String(params.get("country")||"").trim();
  // Select the complete resource row rather than naming optional legacy columns.
  // Upload records have used both `type`/`resource_type`, `discount`/`discount_price`
  // and `country`/`country_name`; selecting one variant can make PostgREST reject
  // the entire page and silently fall back to the JavaScript-only listing.
  const {data,error}=await supabase.from("resources").select("*").eq("status","approved").order("created_at",{ascending:false}).limit(1000);
  if(error)throw error;
  const allRows=(data||[]).filter(r=>r&&r.id);
  const norm=v=>String(v??"").trim().toLowerCase().replace(/\s+/g," ");
  const rows=allRows.filter(r=>{
   if(grade&&grade!=="All Grades"&&norm(r.grade)!==norm(grade))return false;
   if(subject&&subject!=="All Subjects"&&norm(r.subject)!==norm(subject))return false;
   const rowType=r.type||r.resource_type||"";
   if(type&&type!=="All Materials"&&type!=="All Resources"&&norm(rowType)!==norm(type))return false;
   if(country.toLowerCase()==="kenya"){
    const rowCountry=norm(r.country||r.country_name||r.countryName);
    const rowGrade=norm(r.grade);
    const kenyaGrade=/^(?:pp[12]|grade\s*(?:[1-9]|1[0-2]))$/.test(rowGrade);
    if(!rowCountry.includes("kenya")&&!kenyaGrade)return false;
   }
   return true;
  }).slice(0,100);
  const escHtml=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const label=[grade,subject,type].filter(Boolean).join(" ");
  const heading=label?label+" Resources | CBE Nexus":"Kenya CBC & CBE Learning Resources | CBE Nexus";
  const description=("Browse approved "+(label||"Kenyan CBC and CBE")+" learning resources on CBE Nexus. Compare notes, lesson plans, schemes of work, assignments, holiday workbooks and examination materials by grade, subject and resource type.").slice(0,160);
  const canonicalParams=new URLSearchParams();
  if(country)canonicalParams.set("country",country);
  if(grade)canonicalParams.set("grade",grade);
  if(subject)canonicalParams.set("subject",subject);
  if(type)canonicalParams.set("type",type);
  const canonical="https://cbenexus.com/resource-category.html"+(canonicalParams.toString()?"?"+canonicalParams.toString():"");
  const cards=rows.map(r=>{
   const title=String(r.title||"Learning resource");
   const gradeLabel=String(r.grade||"");
   const subjectLabel=String(r.subject||"");
   const kind=String(r.type||r.resource_type||"Learning Resource");
   const currency=String(r.currency||"KES").toUpperCase();
   const basePrice=Math.max(0,Number(r.price||0));
   const discountPct=Math.max(0,Math.min(100,Number(r.discount??r.discount_price??0)));
   const current=Math.max(0,Math.round(basePrice*(1-discountPct/100)));
   const discounted=discountPct>0&&current<basePrice;
   const price=current<=0?"Free resource":currency+" "+current.toLocaleString();
   const raw=String(r.description||"").split(/\r?\n/).filter(line=>!/^[ \t]*(?:CBE Nexus package:|Package ID:|Academic year:|Term:|Assessment type:|Package mode:|Original filename:)/i.test(line)).join(" ").replace(/\s+/g," ").trim();
   const short=raw.slice(0,180);
   const href="/resource/"+encodeURIComponent(String(r.id));
   return '<article class="card" data-resource-id="'+escHtml(r.id)+'"><div class="tags"><span class="tag">'+escHtml(gradeLabel)+'</span><span class="tag">'+escHtml(subjectLabel)+'</span><span class="tag">'+escHtml(kind)+'</span></div><h2><a href="'+href+'">'+escHtml(title)+'</a></h2><p>'+escHtml(short||("Approved "+gradeLabel+" "+subjectLabel+" "+kind+" available on CBE Nexus."))+'</p><p><strong>'+escHtml(price)+'</strong>'+(discounted?' <span>Discounted from '+escHtml(currency+" "+basePrice.toLocaleString())+'</span>':"")+'</p><p><a href="'+href+'">View resource details</a></p></article>';
  }).join("");
  const resultHtml=rows.length?cards:'<div class="empty">No approved resources currently match these filters. Try another grade, subject or resource type.</div>';
  const section=/<section id="results"[^>]*>[\s\S]*?<\/section>/i;
  if(!section.test(file))throw new Error("Resource listing section was not found in resource-category.html");
  let html=file.replace(section,match=>match.replace(/>[\s\S]*<\/section>$/,">"+resultHtml+"</section>"));
  html=html.replace(/<title>[\s\S]*?<\/title>/i,"<title>"+escHtml(heading)+"</title>");
  html=html.replace(/<meta name="description" content="[^"]*">/i,'<meta name="description" content="'+escHtml(description)+'">');
  html=html.replace(/<link rel="canonical" href="[^"]*">/i,'<link rel="canonical" href="'+escHtml(canonical)+'">');
  html=html.replace("</head>",'<meta name="robots" content="index,follow,max-image-preview:large"><meta property="og:title" content="'+escHtml(heading)+'"><meta property="og:description" content="'+escHtml(description)+'"><meta property="og:url" content="'+escHtml(canonical)+'"></head>');
  return html;
 }catch(error){
  console.warn("Server-rendered resource category unavailable:",error.message||error);
  return null;
 }
}

async function resourcePage(req,id){
 try{
  let r=null;
  if(supabaseConfigured){
   const {data,error}=await supabase.from("resources").select("id,title,description,grade,subject,resource_type,price,discount_price,status,created_at,filename,currency,country").eq("id",id).eq("status","approved").maybeSingle();
   if(error)throw error;
   r=data||null;
  }
  if(!r){
   try{
    const local=JSON.parse(await fs.readFile(path.join(__dirname,"backend-data","resources.json"),"utf8"));
    r=(Array.isArray(local)?local:[]).find(x=>String(x.id)===String(id)&&String(x.status||"approved").toLowerCase()==="approved")||null;
   }catch{}
  }
  const canonical="/resource/"+encodeURIComponent(String(id));
  if(!r)return page(req,"Resource Not Found | CBE Nexus","The requested CBE Nexus resource could not be found or is not currently approved.",canonical,"Resource not found","This resource is unavailable or has not been approved for publication yet.",[{url:"/",label:"CBE Nexus Home"},{url:"/cbc-notes-kenya",label:"CBC Notes Kenya"},{url:"/cbc-exams-kenya",label:"CBC Exams Kenya"}]);
  const type=r.resource_type||"Learning Resource",grade=r.grade||"CBC/CBE",subject=r.subject||"General";
  const title=String(r.title||"").trim()||type+" for "+grade+" "+subject;
  const country=String(r.country||((/CBC|CBE/i.test(grade)||/^(?:PP1|PP2|Grade\s*(?:[1-9]|1[0-2])|Form\s*[1-4])$/i.test(grade))?"Kenya":"")).trim();
  const currency=String(r.currency||"KES").toUpperCase();
  const basePrice=Math.max(0,Number(r.price||0));
  const salePrice=Math.max(0,Number(r.discount_price||0));
  const discounted=salePrice>0&&salePrice<basePrice;
  const currentPrice=discounted?salePrice:basePrice;
  const isFree=currentPrice<=0;
  const rawDescription=String(r.description||"");
  const metaField=label=>{const match=rawDescription.match(new RegExp("^\\s*"+label+":\\s*(.+)$","im"));return match?String(match[1]).trim():"";};
  const academicYear=metaField("Academic year"),term=metaField("Term"),assessmentType=metaField("Assessment type"),packageName=metaField("CBE Nexus package");
  const cleanDescription=rawDescription.split(/\r?\n/).filter(line=>!/^[ \t]*(?:CBE Nexus package:|Package ID:|Academic year:|Term:|Assessment type:|Package mode:|Original filename:)/i.test(line)).join(" ").replace(/\s+/g," ").trim();
  const fileName=String(r.filename||"");
  const format=/\.pdf$/i.test(fileName)?"PDF":/\.(?:doc|docx)$/i.test(fileName)?"Word document":"Digital resource";
  const description=(cleanDescription||("Explore this "+grade+" "+subject+" "+type+" on CBE Nexus. Check the file format, curriculum details and current price before ordering.")).slice(0,165);
  const yearTerm=[academicYear,term].filter(Boolean).join(" ");
  const keywords=[title,packageName,grade+" "+subject+" resources",grade+" "+subject+" "+type,grade+" "+subject+" "+type+" "+yearTerm,subject+" learning materials",type+" download",format+" learning resources",country+" CBC resources",country+" CBE learning materials","CBE Nexus resource library",assessmentType?grade+" "+subject+" "+assessmentType+" assessment":""].filter(Boolean);
  if(/lesson plan|scheme of work/i.test(type))keywords.push("editable teacher lesson plans","CBC teacher planning resources");
  if(/grade\s*9/i.test(grade))keywords.push("KJSEA Grade 9 revision resources");
  if(/past paper|assessment|exam/i.test(type))keywords.push("CBC assessment questions","Kenya school exam revision");
  const pageTitle=(title+" | "+grade+" "+subject+" | CBE Nexus").slice(0,70);
  const b=base(req),absolute=b+canonical;
  const graph={"@context":"https://schema.org","@type":"LearningResource","name":title,"description":description,"url":absolute,"learningResourceType":type,"educationalLevel":grade,"encodingFormat":format==="PDF"?"application/pdf":format==="Word document"?"application/vnd.openxmlformats-officedocument.wordprocessingml.document":"application/octet-stream","temporalCoverage":yearTerm||undefined,"inLanguage":country==="Kenya"?"en-KE":"en","keywords":[...new Set(keywords.filter(Boolean))],"isAccessibleForFree":isFree,"provider":{"@type":"Organization","name":"CBE Nexus","url":"https://cbenexus.com/"},"about":[{"@type":"Thing","name":subject},{"@type":"Thing","name":grade}],"offers":{"@type":"Offer","url":absolute,"price":String(currentPrice),"priceCurrency":currency,"availability":"https://schema.org/InStock"}};
  if(country)graph.spatialCoverage={"@type":"Country","name":country};
  const json=JSON.stringify(graph).replace(/</g,"\\u003c");
  let related=[];
  if(supabaseConfigured){
   const q=await supabase.from("resources").select("id,title,subject,resource_type").eq("status","approved").eq("grade",grade).eq("subject",subject).neq("id",r.id).order("created_at",{ascending:false}).limit(8);
   if(!q.error)related=q.data||[];
  }
  const relatedHtml=related.map(x=>'<li><a href="/resource/'+encodeURIComponent(String(x.id))+'">'+esc(String(x.title||"Resource"))+'</a> — '+esc(String(x.resource_type||"Learning Resource"))+'</li>').join("")||"<li>No related resources yet.</li>";
  const gradeUrl="/grade-"+slug(grade),subjectUrl=gradeUrl+"/"+slug(subject);
  const libraryUrl="/resource-category.html?grade="+encodeURIComponent(grade)+"&subject="+encodeURIComponent(subject)+"&type="+encodeURIComponent(type);
  const priceHtml=isFree?"<strong>Free resource</strong>":discounted?'<strong>'+esc(currency)+" "+currentPrice.toLocaleString()+'</strong> <del>'+esc(currency)+" "+basePrice.toLocaleString()+'</del> <span>Discounted price</span>':'<strong>'+esc(currency)+" "+currentPrice.toLocaleString()+'</strong>';
  return '<!doctype html><html lang="'+(country==="Kenya"?"en-KE":"en")+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(pageTitle)+'</title><meta name="description" content="'+esc(description)+'"><meta name="keywords" content="'+esc([...new Set(keywords)].join(", "))+'"><meta name="robots" content="index,follow,max-image-preview:large"><link rel="canonical" href="'+esc(absolute)+'"><meta property="og:type" content="article"><meta property="og:site_name" content="CBE Nexus"><meta property="og:title" content="'+esc(pageTitle)+'"><meta property="og:description" content="'+esc(description)+'"><meta property="og:url" content="'+esc(absolute)+'"><meta property="og:locale" content="'+(country==="Kenya"?"en_KE":"en_US")+'"><meta name="twitter:card" content="summary"><meta name="twitter:title" content="'+esc(pageTitle)+'"><meta name="twitter:description" content="'+esc(description)+'"><script type="application/ld+json">'+json+'</script><style>body{font-family:system-ui,-apple-system,Segoe UI,sans-serif;max-width:1000px;margin:auto;padding:24px;line-height:1.6;color:#172033}a{color:#075985}.crumbs{font-size:.95rem;color:#52606d}.hero{padding:30px 0}.card{border:1px solid #ddd;border-radius:12px;padding:20px;margin:18px 0}.cta{display:inline-block;background:#075985;color:white;padding:12px 18px;border-radius:8px;text-decoration:none;margin:6px 6px 6px 0}.price{background:#f0fdf4;border:1px solid #bbf7d0;border-radius:10px;padding:14px;margin:16px 0}.price strong{font-size:1.4rem;color:#166534}.muted{color:#64748b}</style></head><body><header><strong>CBE Nexus</strong> — Connecting learners to excellence</header><main><p class="crumbs"><a href="/">CBE Nexus</a> / <a href="/resource-category.html">Resource Library</a> / '+esc(grade)+' / '+esc(subject)+'</p><section class="hero"><p>'+(country==="Kenya"?"Kenyan CBC/CBE learning resource":"Learning resource")+'</p><h1>'+esc(title)+'</h1><p>'+esc(description)+'</p><div class="card"><strong>Grade / level:</strong> '+esc(grade)+'<br><strong>Subject:</strong> '+esc(subject)+'<br><strong>Resource type:</strong> '+esc(type)+'<br><strong>File format:</strong> '+esc(format)+(country?'<br><strong>Country:</strong> '+esc(country):"")+(academicYear?'<br><strong>Academic year:</strong> '+esc(academicYear):"")+(term?'<br><strong>Term:</strong> '+esc(term):"")+(assessmentType&&assessmentType!=="Not applicable"?'<br><strong>Assessment:</strong> '+esc(assessmentType):"")+'</div><div class="price">'+priceHtml+'<p class="muted">Current listed price. Discounted offers are displayed before checkout.</p></div><a class="cta" href="'+esc(libraryUrl)+'">View, preview and get this resource</a><a class="cta" href="/free-resources.html">Explore free resources</a></section><section><h2>About this resource</h2><p>'+esc(cleanDescription||("Explore this "+subject+" "+type+" for "+grade+" on CBE Nexus."))+'</p><p>Check the grade, subject, material type and curriculum before using the material for classroom teaching, revision or assessment preparation.</p></section><section><h2>Related '+esc(subject)+' resources</h2><ul>'+relatedHtml+'</ul></section></main></body></html>';
 }catch(e){console.warn("SEO resource page lookup failed:",e.message||e);return null;}
}

let countryRegistryPromise=null;
async function getCountryRegistry(){
 if(!countryRegistryPromise){
  countryRegistryPromise=(async()=>{
   const registry=new Map((Array.isArray(globalSchools.countries)?globalSchools.countries:[])
    .filter(country=>country&&country.slug)
    .map(country=>[String(country.slug).toLowerCase(),country]));
   try{
    const source=await fs.readFile(path.join(__dirname,"global-schools-registry-fallback.js"),"utf8");
    const match=source.match(/const rows="([\\s\\S]*?)";\\s*const entries=/);
    if(match){
     for(const line of match[1].split("\\n")){
      const [name,code,countrySlug]=line.split("|");
      if(name&&code&&countrySlug&&!registry.has(countrySlug)){
       registry.set(countrySlug,{name,code,slug:countrySlug,url:"/global-schools/"+countrySlug});
      }
     }
    }
    if(!registry.has("kosovo"))registry.set("kosovo",{name:"Kosovo",code:"XK",slug:"kosovo",url:"/global-schools/kosovo"});
   }catch(error){console.warn("SEO country registry fallback failed:",error.message||error);}
   return [...registry.values()];
  })();
 }
 return countryRegistryPromise;
}

async function countryOpportunityPage(req,countrySlug,kind){
 const countries=await getCountryRegistry();\n const country=countries.find(c=>String(c.slug||\"\").toLowerCase()===countrySlug);
 if(!country)return null;
 const name=country.name, jobs=kind==="jobs";
 const canonical=(jobs?"/global-teaching-jobs/":"/online-teaching/")+countrySlug;
 const title=jobs
  ? "Teaching Jobs in "+name+" | International & Local Teacher Vacancies | CBE Nexus"
  : "Online Teaching Jobs in "+name+" | Remote Teaching & Tutoring | CBE Nexus";
 const description=jobs
  ? "Explore teaching job search resources for "+name+", including international school recruitment, local vacancies and application guidance. Verify every vacancy, licence, visa and eligibility requirement with the employer and relevant authority."
  : "Explore online teaching and remote tutoring opportunities for teachers in "+name+". Compare online tutoring platforms, check country availability and verify payment, tax and eligibility requirements before applying.";
 const links=jobs?[
  {url:"https://www.tes.com/jobs/search?keywords="+encodeURIComponent("teacher "+name),label:"Search teacher vacancies mentioning "+name+" on TES"},
  {url:"https://www.schrole.com/jobs/",label:"Search international school jobs on Schrole"},
  {url:"https://www.iss.edu/services/teacher-recruitment",label:"International Schools Services recruitment"},
  {url:"https://www.teachaway.com/teaching-jobs-abroad",label:"Teach Away international teaching jobs"},
  {url:"/global-schools/"+countrySlug,label:name+" education and school directory"}
 ]:[
  {url:"https://preply.com/en/teach",label:"Apply to teach online with Preply"},
  {url:"https://www.italki.com/en/teach",label:"Explore language teaching on italki"},
  {url:"https://www.classgap.com/en/become-an-online-tutor",label:"Become an online tutor with Classgap"},
  {url:"https://www.cambly.com/tutors",label:"Explore Cambly tutor opportunities"},
  {url:"/global-schools/"+countrySlug,label:name+" education and school directory"}
 ];
 const intro=jobs
  ? "This country guide helps teachers research local and international school recruitment connected with "+name+". Use the employer and recruitment links below to find current openings, then confirm the job location, closing date, teaching licence, qualifications, work permit and visa rules directly with the hiring organisation."
  : "This guide collects online tutoring and remote teaching platforms that teachers in "+name+" can investigate. Platform access, subject demand, language requirements, identity checks, payout methods and country eligibility can change; confirm the latest terms directly before applying.";
 return page(req,title,description,canonical,jobs?"Teaching Jobs in "+name:"Online Teaching Opportunities in "+name,intro,links);
}

async function match(req){
 const p=new URL(req.url,"http://localhost").pathname.replace(/\/$/,"")||"/";
 if(p==="/resource-category.html"){const categoryPage=await resourceCategoryPage(req);if(categoryPage)return categoryPage;}
 const countryJobs=p.match(/^\/global-teaching-jobs\/([a-z0-9-]+)$/);
 if(countryJobs)return await countryOpportunityPage(req,countryJobs[1],"jobs");
 const countryOnline=p.match(/^\/online-teaching\/([a-z0-9-]+)$/);
 if(countryOnline)return await countryOpportunityPage(req,countryOnline[1],"online");
 if(p==="/daily-quiz"){
  const b=base(req), title="Free Daily CBC & CBE Quiz | CBE Nexus", description="Try the free daily CBC/CBE practice question on CBE Nexus. Get instant feedback, review the explanation and share the challenge with classmates.";
  const json=JSON.stringify({"@context":"https://schema.org","@type":"WebPage","name":title,"description":description,"url":b+"/daily-quiz","isPartOf":{"@type":"WebSite","name":"CBE Nexus","url":b}});
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><meta name="description" content="${esc(description)}"><meta name="robots" content="index,follow"><link rel="canonical" href="${esc(b+"/daily-quiz")}"><meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${esc(b+"/daily-quiz")}"><script type="application/ld+json">${json}</script><style>body{font-family:system-ui,-apple-system,Segoe UI,sans-serif;max-width:920px;margin:auto;padding:20px;line-height:1.6;color:#172033}header{padding:14px 0;border-bottom:1px solid #ddd}a{color:#075985}.wrap{padding:26px 0}.panel{border:1px solid #dbe3ec;border-radius:14px;padding:20px;margin:18px 0}.eyebrow{color:#047857;font-weight:700}.choice{display:block;width:100%;text-align:left;padding:12px;margin:9px 0;border:1px solid #cbd5e1;border-radius:9px;background:white;color:#172033;cursor:pointer}.choice:focus{outline:3px solid #93c5fd}.primary{display:inline-block;border:0;border-radius:8px;background:#075985;color:white;padding:11px 16px;text-decoration:none;cursor:pointer;margin:6px 6px 6px 0}.secondary{background:#047857}.muted{color:#64748b;font-size:.95rem}#feedback{font-weight:600;margin-top:14px}.actions{margin-top:18px}</style></head><body><header><strong><a href="/" style="text-decoration:none;color:inherit">CBE Nexus</a></strong> — CBC/CBE learning resources</header><main class="wrap"><p class="eyebrow">FREE DAILY CHALLENGE</p><h1>Daily CBC & CBE Quiz</h1><p>Answer today’s question, check your result instantly and share the challenge with a classmate.</p><section class="panel" aria-live="polite"><p id="status" class="muted">Loading a published practice question…</p><h2 id="question"></h2><div id="choices"></div><p id="feedback" role="status"></p><p id="explanation"></p><button class="primary" id="share" type="button">Share on WhatsApp</button><a class="primary secondary" href="/interactive-questions.html">More interactive questions</a></section><p class="muted">Questions are selected from the published learner question bank. If no published questions are available, please try the full interactive questions portal.</p><p><a href="/free-interactive-questions">Browse free questions by grade</a> · <a href="/grade-10-cbe-practice-questions">Grade 10 practice</a> · <a href="/kjsea-revision">Grade 9 KJSEA revision</a></p></main><script>
(function(){
 const $=id=>document.getElementById(id); let selected=null,answered=false;
 const today=new Date(),dayKey=today.getUTCFullYear()+"-"+String(today.getUTCMonth()+1).padStart(2,"0")+"-"+String(today.getUTCDate()).padStart(2,"0");
 function safeText(value){return String(value==null?"":value);}
 function render(q){
  selected=q; $("status").textContent=(q.grade?"Grade "+q.grade+" · ":"")+(q.subject||"Daily practice")+(q.strand?" · "+q.strand:"");
  $("question").textContent=safeText(q.question); $("choices").replaceChildren(); $("feedback").textContent=""; $("explanation").textContent=""; answered=false;
  let opts=Array.isArray(q.options)?q.options:[];
  if(opts.length<2){$("status").textContent="This question does not have enough answer choices. Open the full question bank below.";return;}
  opts.forEach((opt,i)=>{const label=typeof opt==="string"?opt:safeText(opt.label||opt.text||opt.value);const btn=document.createElement("button");btn.type="button";btn.className="choice";btn.textContent=String.fromCharCode(65+i)+". "+label;btn.addEventListener("click",()=>answer(i,btn));$("choices").appendChild(btn);});
 }
 function answer(index,button){
  if(answered)return; answered=true;
  const opts=selected.options||[],raw=opts[index], correct=Number(selected.correctIndex);
  const isCorrect=index===correct; $("feedback").textContent=isCorrect?"Correct — well done!":"Not quite. Review the correct answer and explanation below.";
  const right=opts[correct],rightLabel=typeof right==="string"?right:safeText(right&& (right.label||right.text||right.value));
  $("explanation").textContent="Answer: "+rightLabel+(selected.explanation?" — "+safeText(selected.explanation):"");
  Array.from($("choices").children).forEach((el,i)=>{el.disabled=true;if(i===correct)el.style.borderColor="#16a34a";else if(i===index)el.style.borderColor="#dc2626";});
 }
 $("share").addEventListener("click",()=>{const text="Try the free CBC/CBE Daily Quiz on CBE Nexus: "+location.origin+"/daily-quiz";window.open("https://wa.me/?text="+encodeURIComponent(text),"_blank","noopener,noreferrer");});
 fetch("/api/interactive-questions",{headers:{"Accept":"application/json"}}).then(r=>{if(!r.ok)throw new Error("Question bank unavailable");return r.json();}).then(data=>{
  const qs=Array.isArray(data.questions)?data.questions.filter(q=>q&&q.question&&Array.isArray(q.options)&&q.options.length>=2):[];
  if(!qs.length){$("status").textContent="No published questions are available right now.";return;}
  let hash=0;for(let i=0;i<dayKey.length;i++)hash=(hash*31+dayKey.charCodeAt(i))>>>0;
  render(qs[hash%qs.length]);
 }).catch(()=>{$("status").textContent="The daily question could not load just now. Please use the full interactive questions portal below.";});
})();
</script></body></html>`;
 }
 if(p==="/traffic-dashboard.html"){
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Traffic Growth Dashboard | CBE Nexus</title><meta name="robots" content="noindex,nofollow"><meta name="description" content="Private traffic monitoring dashboard for CBE Nexus."><link rel="canonical" href="${esc(base(req)+"/traffic-dashboard.html")}"><style>body{font-family:system-ui,-apple-system,Segoe UI,sans-serif;max-width:1000px;margin:auto;padding:22px;line-height:1.6;color:#172033}header{padding:14px 0;border-bottom:1px solid #ddd}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:14px}.card{border:1px solid #dbe3ec;border-radius:12px;padding:18px}.num{font-size:1.8rem;font-weight:750}.muted{color:#64748b}.btn{display:inline-block;background:#075985;color:white;border:0;border-radius:8px;padding:10px 15px;cursor:pointer;text-decoration:none;margin:5px 5px 5px 0}</style></head><body><header><strong><a href="/" style="color:inherit;text-decoration:none">CBE Nexus</a></strong> — Private traffic dashboard</header><main><h1>Traffic Growth Dashboard</h1><p>Track progress toward 1,000,000 monthly visitors. Actual analytics require the existing GA4 reporting integration to be configured and an administrator session.</p><p><button class="btn" id="refresh">Refresh metrics</button> <a class="btn" href="https://search.google.com/search-console?resource_id=sc-domain%3Acbenexus.co.ke" target="_blank" rel="noopener noreferrer">Open Search Console</a> <a class="btn" href="https://analytics.google.com/" target="_blank" rel="noopener noreferrer">Open Google Analytics</a></p><section class="grid"><div class="card"><div class="muted">Page views (report period)</div><div class="num" id="views">—</div></div><div class="card"><div class="muted">Sessions (report period)</div><div class="num" id="sessions">—</div></div><div class="card"><div class="muted">Pages per session</div><div class="num" id="pps">—</div></div><div class="card"><div class="muted">Sessions vs 1M goal (proxy)</div><div class="num" id="progress">—</div></div></section><p id="notice" class="muted" role="status">Loading analytics…</p><h2>Weekly growth routine</h2><ul><li>Check Google Search Console clicks and impressions.</li><li>Improve pages with impressions but few clicks.</li><li>Expand pages that attract engaged learners.</li><li>Review mobile speed and broken links.</li></ul><p class="muted">This dashboard does not fabricate visitor counts. If metrics are unavailable, use the linked analytics tools to verify setup.</p></main><script>
(function(){const $=id=>document.getElementById(id);const fmt=n=>Number(n||0).toLocaleString();async function load(){ $("notice").textContent="Checking the existing analytics report…";try{const r=await fetch("/api/admin/ad-revenue",{headers:{"Accept":"application/json"},credentials:"same-origin"});const d=await r.json();if(!r.ok||!d.ok)throw new Error(d.error||(r.status===401?"Please sign in to the admin dashboard first.":"Analytics report unavailable."));const m=d.metrics||{};$("views").textContent=fmt(m.pageviews);$("sessions").textContent=fmt(m.sessions);$("pps").textContent=Number(m.pagesPerSession||0).toFixed(2);$("progress").textContent=(Math.min(100,Number(m.sessions||0)/1000000*100)).toFixed(3)+"%";$("notice").textContent="Report period: "+safe(d.periodDays||"available")+" days. Source: "+safe(d.source||"GA4 Data API")+". These are measured report values, not estimates. Sessions are a proxy only and are not the same as unique visitors.";}catch(e){$("notice").textContent=e.message+" Open the existing admin login, then refresh. If the GA4 service account is not configured, analytics integration needs setup.";} }function safe(v){return String(v==null?"":v).replace(/[<>]/g,"");} $("refresh").addEventListener("click",load);load();})();
</script></body></html>`;
 }
 if(p==="/free-interactive-questions"){
  const gradeLinks=[{url:"/interactive-questions.html",label:"Start free interactive questions"},{url:"/quizzes.html",label:"Automated marked quizzes and learner progress"},...["PP1","PP2",...Array.from({length:12},(_,i)=>"Grade "+(i+1))].map(g=>({url:"/free-interactive-questions/"+slug(g),label:"Free interactive questions for "+g}))];
  return page(req,"Free Interactive Questions for All Grades | CBE Nexus","Practise free interactive questions online for all grades and subjects. CBC and CBE practice quizzes, instant feedback and curriculum-linked questions for Kenyan learners from PP1 and PP2 through Grade 12.","/free-interactive-questions","Free Interactive Questions for All Grades","Build confidence with free online interactive questions and practice quizzes for learners across grades and subjects. Choose a grade to explore practice, or open the Interactive Questions portal to begin.",gradeLinks);
 }
 const iqGrade=p.match(/^\/free-interactive-questions\/(pp1|pp2|grade-(?:[1-9]|1[0-2]))$/i);
 if(iqGrade){
  const raw=iqGrade[1].toUpperCase(), grade=/^PP/.test(raw)?raw:"Grade "+raw.replace(/^GRADE-/i,"");
  const label="Free Interactive Questions for "+grade;
  const desc="Practise free online interactive questions for "+grade+" learners on CBE Nexus. Explore curriculum-linked CBC/CBE questions, subject practice, quizzes and instant feedback. Availability depends on the questions currently published in the learner portal.";
  const links=[{url:"/interactive-questions.html",label:"Open the Interactive Questions portal"},{url:"/quizzes.html",label:"Try automated marked quizzes"},{url:"/free-interactive-questions",label:"Browse interactive questions for all grades"},{url:"/resources.html",label:"Browse learning resources"}];
  return await interactiveQuestionGradePage(req,raw,grade,label,desc,links);
 }
 const rm=p.match(/^\/resource\/([^/]+)$/);
 if(rm){return await resourcePage(req,decodeURIComponent(rm[1]));}
 const countyMatch=p.match(/^\/kenya-education-county\/([^/]+)$/);
 if(countyMatch){return countyPage(req,countyMatch[1]);}
 if(p==="/blog-article.html"){const q=new URL(req.url,"http://localhost").searchParams.get("slug");if(q)return await blogArticlePage(req,q);}
 if(p!=="/cbc-exam-generator" && LANDINGS[p]){const x=LANDINGS[p];const links=p==="/kenya-cbc-cbe-resources"?[{url:"/resource-category.html?type=Lesson%20Plan",label:"Browse uploaded CBC/CBE lesson plans"},{url:"/resource-category.html?type=Schemes%20of%20Work",label:"Browse schemes of work by grade and term"},{url:"/resource-category.html?type=Notes",label:"Browse CBC/CBE study notes"},{url:"/resource-category.html?type=Assessment%20Test",label:"Browse assessment tests and practice papers"},{url:"/resource-category.html?type=Records%20of%20Work",label:"Browse records of work"},{url:"/resource-category.html?type=Marking%20Schemes",label:"Browse marking schemes"},{url:"/free-resources.html",label:"Explore free learning resources"},{url:"/kjsea-revision",label:"Grade 9 KJSEA revision"},{url:"/cbc-exams-kenya",label:"Kenyan CBC and CBE exam practice"},...GRADES.map(g=>({url:"/grade-"+g,label:"Grade "+g+" CBC/CBE resources"}))]:GRADES.map(g=>({url:"/grade-"+g,label:"Grade "+g+" CBC Resources"}));return page(req,x[0],x[1],p,x[0],x[1],links);}
 const m=p.match(/^\/grade-(1|2|3|4|5|6|7|8|9|10|11|12)(?:\/([^/]+))?$/);return m?gradePage(req,m[1],m[2]):null;
}
async function blogArticlePage(req,slugValue){
 const slugValueClean=String(slugValue||"").trim();
 let r=null;
 try{
  if(supabaseConfigured){
   const {data,error}=await supabase.from("blog_posts").select("*").eq("slug",slugValueClean).eq("status","published").maybeSingle();
   if(error)throw error;
   r=data||null;
  }
  if(!r){
   try{
    const local=JSON.parse(await fs.readFile(path.join(__dirname,"backend-data","blog-posts.json"),"utf8"));
    r=(Array.isArray(local)?local:[]).find(x=>String(x.slug)===slugValueClean&&String(x.status)==="published")||null;
   }catch{}
  }
 }catch(e){console.warn("SEO blog article lookup failed:",e.message||e);}
 if(!r)return null;
 const b=base(req),title=String(r.seo_title||r.seoTitle||r.title||"CBE Nexus Article").trim();
 const description=String(r.meta_description||r.metaDescription||r.excerpt||"").trim().slice(0,320);
 const canonical="/blog-article.html?slug="+encodeURIComponent(slugValueClean);
 const image=String(r.featured_image||r.featuredImage||"").trim();
 const published=r.published_at||r.publishedAt||r.created_at||r.createdAt||new Date().toISOString();
 const modified=r.updated_at||r.updatedAt||published;
 const author=String(r.author||"CBE Nexus").trim();
 const json={"@context":"https://schema.org","@type":"NewsArticle","headline":String(r.title||title),"description":description,"datePublished":published,"dateModified":modified,"author":{"@type":"Person","name":author},"publisher":{"@type":"Organization","name":"CBE Nexus","url":b},"mainEntityOfPage":{"@type":"WebPage","@id":b+canonical},"url":b+canonical,"articleSection":String(r.category||"Education")};
 if(image)json.image=[image.startsWith("http")?image:b+"/"+image.replace(/^\//,"")];
 const body=String(r.content||"");
 return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(title)+'</title><meta name="description" content="'+esc(description)+'"><meta name="robots" content="index,follow"><link rel="canonical" href="'+esc(b+canonical)+'"><meta property="og:type" content="article"><meta property="og:title" content="'+esc(String(r.title||title))+'"><meta property="og:description" content="'+esc(description)+'"><meta property="og:url" content="'+esc(b+canonical)+'">'+(image?'<meta property="og:image" content="'+esc(json.image[0])+'">':"")+'<meta property="article:published_time" content="'+esc(published)+'"><meta property="article:modified_time" content="'+esc(modified)+'"><script type="application/ld+json">'+JSON.stringify(json).replace(/</g,"\\u003c")+'</script><link rel="alternate" type="application/rss+xml" title="CBE Nexus Education Hub RSS" href="/rss.xml"><style>body{font-family:system-ui,-apple-system,Segoe UI,sans-serif;max-width:900px;margin:auto;padding:24px;line-height:1.7;color:#172033}header{padding:18px 0;border-bottom:1px solid #ddd}.meta{color:#5b6770;font-size:.9rem}.hero{padding:30px 0 15px}article img{max-width:100%;height:auto;border-radius:12px}article{font-size:1.05rem}a{color:#075985}</style></head><body><header><strong>CBE Nexus</strong> — Connecting learners to excellence | Kenya</header><main><section class="hero"><p class="meta">'+esc(String(r.category||"Education"))+' · '+esc(author)+' · '+esc(new Date(published).toLocaleDateString("en-KE"))+'</p><h1>'+esc(String(r.title||title))+'</h1><p>'+esc(description)+'</p>'+(image?'<img src="'+esc(json.image[0])+'" alt="'+esc(String(r.title||title))+'">':"")+'</section><article>'+body+'</article><p><a href="/blog.html">← More CBE Nexus articles</a> · <a href="/rss.xml">Subscribe to RSS</a></p></main></body></html>';
}
function xml(v){return String(v).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&apos;");}
let sitemapCache = { expiresAt: 0, body: "" };
const SITEMAP_CACHE_TTL_MS = 15 * 60 * 1000;

async function sitemap(req){
 if (sitemapCache.body && sitemapCache.expiresAt > Date.now()) return sitemapCache.body;
 const b=base(req);
 // Keep sitemap country coverage aligned with the server-side country route registry.
 // The fallback registry contains the complete public route list even when the
 // optional primary country-data module is empty or incomplete.
 const countryMap=new Map((Array.isArray(globalSchools.countries)?globalSchools.countries:[])
  .filter(c=>c&&c.slug).map(c=>[String(c.slug).toLowerCase(),c]));
 try{
  const registrySource=await fs.readFile(path.join(__dirname,"global-schools-registry-fallback.js"),"utf8");
  const rowsMatch=registrySource.match(/const rows="([\s\S]*?)";\s*const entries=/);
  if(rowsMatch){
   for(const line of rowsMatch[1].split("\n")){
    const [name,code,countrySlug]=line.split("|");
    if(name&&code&&countrySlug&&!countryMap.has(countrySlug)){
     countryMap.set(countrySlug,{name,code,slug:countrySlug,url:"/global-schools/"+countrySlug});
    }
   }
  }
  if(!countryMap.has("kosovo"))countryMap.set("kosovo",{name:"Kosovo",code:"XK",slug:"kosovo",url:"/global-schools/kosovo"});
 }catch(e){console.warn("SEO sitemap country registry fallback failed:",e.message||e);}
 const sitemapCountries=[...countryMap.values()];
 const urls=[
  "/","/resources.html","/free-resources.html","/quizzes.html","/projects.html","/tuition.html",
  "/blog.html","/learning-hub.html","/answer-hub.html","/grade-10-school-finder.html","/contact.html",
  "/privacy-policy.html","/terms-and-conditions.html","/copyright.html",
  "/kenya-universities-colleges.html","/public-universities.html","/private-universities.html",
  "/specialized-universities.html","/university-constituent-colleges.html","/interim-universities.html",
  "/university-course-catalogue.html","/technical-vocational-catalogue.html","/tvet-colleges.html",
  "/teacher-training-colleges.html","/kmtc.html","/technical-institutions.html","/higher-education-jobs.html",
  "/scholarships-opportunities.html","/international-teaching-jobs.html","/professional-cv-writing.html",
  "/ai-training.html","/school-directory.html","/international-curriculum.html","/international-subjects/igcse-chemistry.html","/international-subjects/igcse-physics.html","/cambridge-study-notes.html","/pearson-study-notes.html","/ib-comprehensive-study-guides.html","/ib-study-notes.html","/ib-myp-study-notes.html","/country-online-notes.html","/international-subjects/pearson-biology.html","/international-subjects/pearson-chemistry.html","/international-subjects/pearson-physics.html","/international-subjects/pearson-mathematics.html","/igcse.html",
  "/cambridge-international.html","/ib.html","/pearson-edexcel.html","/a-levels.html","/o-levels.html",
  "/cbc-notes-kenya","/cbc-exams-kenya","/kjsea-revision","/kenya-cbc-cbe-resources",
  "/free-interactive-questions","/daily-quiz","/grade-9-kjsea-revision-questions","/grade-10-cbe-practice-questions",
  "/free-cbc-online-quizzes","/mashujaa-day-kenyan-heroes-quiz","/free-ai-training",
  "/free-cv-writing","/free-international-jobs","/all-schools-in-kenya","/global-schools",
  "/articles/grade-9-integrated-science-electric-circuits.html",
  "/articles/grade-10-chemistry-mole-concept-worked-examples.html",
  "/articles/biology-cell-structure-functions-notes.html",
  "/articles/grade-8-integrated-science-simple-machines.html",
  "/articles/grade-9-mathematics-linear-equations.html",
  "/articles/grade-10-biology-photosynthesis.html"
 ];
 try{sitemapCountries.forEach(c=>{urls.push(c.url||("/global-schools/"+c.slug));urls.push("/global-teaching-jobs/"+c.slug);urls.push("/online-teaching/"+c.slug);});}catch(e){console.warn("Global schools sitemap lookup failed:",e.message||e);}
 try{
  const examSlug=value=>String(value||"").normalize("NFD").replace(/[\\u0300-\\u036f]/g,"").toLowerCase().replace(/&/g,"and").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
  sitemapCountries.forEach(country=>{
   const names=Array.isArray(countryExamSeoIndex[country.slug])?countryExamSeoIndex[country.slug]:[];
   names.forEach(name=>{const slug=examSlug(name);if(slug)urls.push("/global-exams/"+country.slug+"/"+slug);});
   const profile=globalSchools.countryData&&globalSchools.countryData[country.slug]||{};
   (Array.isArray(profile.exams)?profile.exams:[]).forEach(item=>{const slug=examSlug(item&&item.name);if(slug)urls.push("/global-exams/"+country.slug+"/"+slug);});
  });
 }catch(e){console.warn("Country examination sitemap lookup failed:",e.message||e);}

 try{
  if(Array.isArray(KENYA_COUNTIES)) KENYA_COUNTIES.forEach(c=>urls.push("/kenya-education-county/"+slug(c)));
 }catch(e){console.warn("SEO sitemap county lookup failed:",e.message||e);}
 try{
  if(Array.isArray(GRADES)) GRADES.forEach(g=>{
   urls.push("/grade-"+g);
   (SUBJECTS[g]||[]).forEach(s=>urls.push("/grade-"+g+"/"+slug(s)));
  });
 }catch(e){console.warn("SEO sitemap grade lookup failed:",e.message||e);}
 if(supabaseConfigured){
  try{
   const pageSize=1000;
   for(let offset=0,page=0;page<1000;offset+=pageSize,page++){
    const {data,error}=await supabase.from("resources").select("id").eq("status","approved").order("id",{ascending:true}).range(offset,offset+pageSize-1);
    if(error)throw error;
    const rows=data||[];
    rows.forEach(r=>{if(r&&r.id)urls.push("/resource/"+encodeURIComponent(String(r.id)));});
    if(rows.length<pageSize)break;
   }
  }catch(e){console.warn("SEO sitemap paginated resource lookup failed:",e.message||e);}
  try{
   const {data,error}=await supabase.from("blog_posts").select("slug").eq("status","published").limit(5000);
   if(!error) (data||[]).forEach(p=>{if(p&&p.slug) urls.push("/blog-article.html?slug="+encodeURIComponent(String(p.slug)));});
  }catch(e){console.warn("SEO sitemap blog lookup failed:",e.message||e);}
 }
 // Discover public, indexable root-level HTML pages automatically so new pages are not
 // forgotten when the sitemap is updated. Exclude templates and sensitive/admin pages.
 try{
  const entries=await fs.readdir(__dirname,{withFileTypes:true});
  for(const entry of entries){
   if(!entry.isFile() || !/^[a-z0-9][a-z0-9._-]*\.html$/i.test(entry.name)) continue;
   const filename=entry.name.toLowerCase();
   // Do not publish error, account, payment, upload, or administration pages.
   if(filename==="404.html" || filename==="resource-category.html" ||
      ["blog-article.html","upload.html","admin.html","admin-login.html","login.html"].includes(filename) ||
      /(^|[-_.])(admin|login|upload|dashboard|checkout|payment|account|reset-password)([-_.]|$)/i.test(filename)) continue;
   let html="";
   try{html=await fs.readFile(path.join(__dirname,entry.name),"utf8");}catch{continue;}
   // Respect robots noindex even when name/content attributes appear in either order.
   const metaTags=html.match(/<meta\b[^>]*>/gi)||[];
   const hasNoindex=metaTags.some(tag=>{
    const nameMatch=tag.match(/\bname\s*=\s*["']?([^"'\s/>]+)/i);
    const contentMatch=tag.match(/\bcontent\s*=\s*["']([^"']*)["']/i);
    return nameMatch && nameMatch[1].toLowerCase()==="robots" &&
      contentMatch && /(?:^|[\s,])noindex(?:$|[\s,])/i.test(contentMatch[1]);
   });
   if(hasNoindex) continue;
   urls.push("/"+entry.name);
  }
 }catch(e){console.warn("SEO sitemap static-page discovery failed:",e.message||e);}
 const unique=[...new Set(urls)].filter(u=>typeof u==="string"&&u.startsWith("/"));
 const sitemapEntries=[];
 for(const u of unique){
  let lastmod="";
  // Add a real last-modified date for physical public pages. Do not invent
  // dates for virtual routes or dynamic database records.
  if(!u.includes("?")){
   try{
    const pathname=decodeURIComponent(u.split("#")[0]);
    const relative=pathname.replace(/^\/+/, "");
    const candidate=path.resolve(__dirname,relative||"index.html");
    if(candidate.startsWith(path.resolve(__dirname)+path.sep)){
     const stat=await fs.stat(candidate);
     if(stat.isFile()) lastmod=stat.mtime.toISOString().slice(0,10);
    }
   }catch{}
  }
  sitemapEntries.push("<url><loc>"+xml(b+u)+"</loc>"+(lastmod?"<lastmod>"+lastmod+"</lastmod>":"")+"</url>");
 }
 const body=sitemapEntries.join("");
 const output = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+body+"\n</urlset>";
 sitemapCache = { expiresAt: Date.now() + SITEMAP_CACHE_TTL_MS, body: output };
 return output;
}

module.exports={match,sitemap,base};
