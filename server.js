const http = require("http");
const fs = require("fs/promises");
const path = require("path");
const crypto = require("crypto");
const zlib = require("zlib");
const { createUploadUrl, createDownloadUrl, createPdfPreview, createInlineUrl, getObjectMetadata, getObjectBuffer, objectExists, uploadObject, deleteObject, verifyR2Connection } = require("./r2");
const mammoth = require("mammoth");
const { supabase, supabaseConfigured } = require("./supabase");
const seo = require("./seo");
const intasend = require("./intasend");
const globalSchools = require("./global-schools-data.js");
// Keep server-side country routes aligned with the browser directory fallback.
let globalCountryRegistryPromise = null;
async function getGlobalCountryRegistry(){
  if(!globalCountryRegistryPromise){
    globalCountryRegistryPromise=(async()=>{
      const registry=new Map((Array.isArray(globalSchools.countries)?globalSchools.countries:[]).filter(c=>c&&c.slug).map(c=>[String(c.slug).toLowerCase(),c]));
      try{
        const source=await fs.readFile(path.join(__dirname,"global-schools-registry-fallback.js"),"utf8");
        const start=source.indexOf('const rows="');
        const end=source.indexOf('";\nconst entries=',start);
        if(start>=0&&end>start){
          const rows=source.slice(start+'const rows="'.length,end).split("\\n");
          for(const line of rows){
            const [name,code,slug]=line.split("|");
            if(name&&code&&slug&&!registry.has(slug))registry.set(slug,{name,code,slug,url:"/global-schools/"+slug});
          }
          if(!registry.has("kosovo"))registry.set("kosovo",{name:"Kosovo",code:"XK",slug:"kosovo",url:"/global-schools/kosovo"});
        }
      }catch(error){console.warn("Fallback country registry could not be loaded:",error.message||error);}
      return [...registry.values()].sort((a,b)=>String(a.name||"").localeCompare(String(b.name||""),undefined,{sensitivity:"base"}));
    })().catch(error=>{globalCountryRegistryPromise=null;throw error;});
  }
  return globalCountryRegistryPromise;
}
const vm = require("vm");
const countryExamSeoIndex = require("./global-country-examination-index.json");
let countrySeoProfilesPromise = null;
async function getCountrySeoProfiles(){
  if(!countrySeoProfilesPromise){
    countrySeoProfilesPromise=(async()=>{
      const page=await fs.readFile(path.join(ROOT,"global-schools.html"),"utf8");
      const scriptPaths=[...page.matchAll(/<script\b[^>]*\bsrc=["']\/([^"']+)["'][^>]*>/gi)].map(match=>match[1].split(/[?#]/,1)[0]);
      const profileFiles=[...new Set(scriptPaths.filter(name=>/^global-schools-(?:first10-seo|countries-11-20|countries-\d+-\d+-seo|countries-remaining-\d+-seo|language-countries-\d+-\d+|[a-z0-9-]+-profiles)\.js$/i.test(name)))];
      const profiles={};
      for(const filename of profileFiles){
        try{
          const source=await fs.readFile(path.join(ROOT,filename),"utf8");
          vm.runInNewContext(source,{window:{CBE_GLOBAL_COUNTRY_DATA:profiles}},{timeout:1000,filename});
        }catch(error){console.warn("Country SEO profile load skipped:",filename,error.message||error);}
      }
      return profiles;
    })().catch(error=>{countrySeoProfilesPromise=null;throw error;});
  }
  return countrySeoProfilesPromise;
}

const PORT = Number(process.env.PORT || 8000);
const ROOT = __dirname;
const DATA_DIR = path.join(ROOT, "backend-data");
const MAX_BODY_SIZE = 12 * 1024 * 1024;
const ADMIN_SESSION_TTL_MS = 8 * 60 * 60 * 1000;

// Basic server-side abuse protection.
const RATE_WINDOW_MS = 60 * 1000;
const RATE_LIMITS = { general: 120, auth: 10, upload: 12 };
const rateBuckets = new Map();
const ADMIN_LOGIN_LOCKOUT_MS = 15 * 60 * 1000;
const ADMIN_LOGIN_MAX_FAILURES = 5;
const GRADE10_NATIONAL_SOURCE="https://arena.co.ke/knec-list-of-senior-schools-per-county-with-categories/";
const GRADE10_OFFICIAL_SOURCE="https://selection.education.go.ke/files/senior-schools-in-kenya.pdf";
let grade10NationalCache={expiresAt:0,schools:[]};
function decodeHtml(s){return String(s||"").replace(/&nbsp;/gi," ").replace(/&amp;/gi,"&").replace(/&quot;/gi,'\"').replace(/&#39;|&apos;/gi,"'").replace(/&lt;/gi,"<").replace(/&gt;/gi,">");}
function stripHtml(s){return decodeHtml(String(s||"").replace(/<br\s*\/?>/gi," ").replace(/<[^>]+>/g," ")).replace(/\s+/g," ").trim();}
function parseGrade10NationalHtml(html){
  const rows=[];
  const counties=["Baringo","Bomet","Bungoma","Busia","Elgeyo Marakwet","Embu","Garissa","Homa Bay","Isiolo","Kajiado","Kakamega","Kericho","Kiambu","Kilifi","Kirinyaga","Kisii","Kisumu","Kitui","Kwale","Laikipia","Lamu","Machakos","Makueni","Mandera","Marsabit","Meru","Migori","Mombasa","Murang'a","Nairobi","Nakuru","Nandi","Narok","Nyamira","Nyandarua","Nyeri","Samburu","Siaya","Taita Taveta","Tana River","Tharaka Nithi","Trans Nzoia","Turkana","Uasin Gishu","Vihiga","Wajir","West Pokot"];
  const normalize=s=>String(s||"").toUpperCase().replace(/[^A-Z0-9]+/g," ").trim().replace(/\s+/g," ");
  const countyNames=counties.map(name=>({name,n:normalize(name)})).sort((a,b)=>b.n.length-a.n.length);
  const plain=decodeHtml(String(html||"")
    .replace(/<br\s*\/?\s*>/gi,"\n")
    .replace(/<\/(?:p|tr|div|li|h[1-6]|article|section)>/gi,"\n")
    .replace(/<\/(?:td|th)>/gi," ")
    .replace(/<[^>]+>/g," ")
    .replace(/&ndash;|&mdash;/gi,"-"));
  const lines=plain.split(/[\r\n]+/).map(line=>line.replace(/\s+/g," ").trim()).filter(Boolean);
  const rowRe=/^(\d{1,5})\s+(.+?)\s+([A-Z0-9]{4})\s+(\d{8})\s+(.+?)\s+(C[1-4])\s+(PUBLIC|PRIVATE)\s+(REGULAR|SNE|SPECIAL NEEDS|INTERGRATED|INTEGRATED)\s+(.+?)\s+(DAY|BOARDING)\s+(MIXED|BOYS|GIRLS)\s*$/i;
  for(const line of lines){
    const m=line.match(rowRe);
    if(!m) continue;
    const [,serial,prefix,uic,knec_code,name,cluster,type,regular_sne,tail,accommodation,gender]=m;
    const prefixText=String(prefix||"").trim();
    const normalizedPrefix=normalize(prefixText);
    let countyMatch=null;
    for(const item of countyNames){
      const idx=normalizedPrefix.indexOf(item.n);
      if(idx>=0){countyMatch={...item,idx};break;}
    }
    const county=countyMatch?.name||"";
    const region=countyMatch?prefixText.slice(0,countyMatch.idx).trim():"";
    const subcounty=countyMatch?prefixText.slice(countyMatch.idx+countyMatch.n.length).trim():"";
    const disability_type=String(tail||"").trim().replace(/\s+/g," ");
    rows.push({
      id:"g10-"+(uic||knec_code||serial),serial:Number(serial),name:String(name||"").trim().replace(/\s+/g," "),
      region,county,subcounty,uic,knec_code,cluster:String(cluster).toUpperCase(),type:String(type).toUpperCase(),
      regular_sne:String(regular_sne).toUpperCase(),disability_type:disability_type||"NONE",
      accommodation:String(accommodation).toUpperCase(),gender:String(gender).toUpperCase(),
      country:"Kenya",status:"published",source:"Ministry/KNEC senior-school list (published reproduction)",
      source_url:GRADE10_OFFICIAL_SOURCE,last_verified:"2026-10-09"
    });
  }
  const unique=new Map();
  for(const school of rows) if(!unique.has(school.uic||school.knec_code)) unique.set(school.uic||school.knec_code,school);
  return [...unique.values()];
}
async function getGrade10NationalSchools(){
  if(grade10NationalCache.expiresAt>Date.now()&&grade10NationalCache.schools.length)return grade10NationalCache.schools;
  const response=await fetch(GRADE10_NATIONAL_SOURCE,{headers:{"user-agent":"CBE-Nexus/1.0"}}); if(!response.ok)throw new Error("National senior-school source returned HTTP "+response.status+".");
  const html=await response.text(); const schools=parseGrade10NationalHtml(html); if(schools.length<5000)throw new Error("National school source returned an incomplete dataset ("+schools.length+" records).");
  grade10NationalCache={expiresAt:Date.now()+24*60*60*1000,schools}; return schools;
}
const adminLoginFailures = new Map();

function clientIp(req) {
  const forwarded = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim();
  return forwarded || String(req.socket?.remoteAddress || "unknown");
}
function rateLimitKey(req, url) {
  const p = url.pathname || "/";
  const group = /\/login$|\/account$/.test(p) ? "auth" : /\/r2\/upload(?:-url)?$|\/project-upload-url$/.test(p) ? "upload" : "general";
  return group + ":" + clientIp(req);
}
function allowRequest(req, url) {
  const now = Date.now();
  const key = rateLimitKey(req, url);
  const group = key.split(":")[0];
  const limit = RATE_LIMITS[group] || RATE_LIMITS.general;
  const bucket = rateBuckets.get(key);
  if (!bucket || now - bucket.startedAt >= RATE_WINDOW_MS) {
    rateBuckets.set(key, { startedAt: now, count: 1 });
    return { allowed: true, remaining: limit - 1 };
  }
  bucket.count += 1;
  if (bucket.count > limit) return { allowed: false, remaining: 0 };
  return { allowed: true, remaining: limit - bucket.count };
}
function setSecurityHeaders(res) {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  res.setHeader("Cross-Origin-Opener-Policy", "same-origin");
  if (String(process.env.NODE_ENV || "").toLowerCase() === "production") {
    res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  }
}
setInterval(() => {
  const cutoff = Date.now() - RATE_WINDOW_MS * 2;
  for (const [key, bucket] of rateBuckets) {
    if (bucket.startedAt < cutoff) rateBuckets.delete(key);
  }
}, RATE_WINDOW_MS).unref();

function getAdminConfig() {
  return { username:String(process.env.ADMIN_USERNAME||"").trim(), email:String(process.env.ADMIN_EMAIL||"").trim().toLowerCase(), passwordHash:String(process.env.ADMIN_PASSWORD_HASH||""), sessionSecret:String(process.env.ADMIN_SESSION_SECRET||"") };
}
function safeEqual(a,b){const l=Buffer.from(String(a)),r=Buffer.from(String(b));return l.length===r.length&&crypto.timingSafeEqual(l,r);}
function verifyPassword(password,storedHash){return new Promise((resolve,reject)=>{const [salt,key]=String(storedHash).split(":");if(!salt||!key)return resolve(false);crypto.scrypt(String(password),salt,64,{N:16384,r:8,p:1},(e,k)=>e?reject(e):resolve(safeEqual(k.toString("hex"),key)));});}
function createAdminSession(){const c=getAdminConfig(),p=Buffer.from(JSON.stringify({u:c.username,exp:Date.now()+ADMIN_SESSION_TTL_MS})).toString("base64url"),s=crypto.createHmac("sha256",c.sessionSecret).update(p).digest("base64url");return p+"."+s;}
function verifyAdminSession(req){const c=getAdminConfig();if(!c.sessionSecret)return false;const m=String(req.headers.cookie||"").match(/(?:^|;\s*)__Host-cbe_admin_session=([^;]+)/);if(!m)return false;const [p,s]=decodeURIComponent(m[1]).split(".");if(!p||!s)return false;if(!safeEqual(s,crypto.createHmac("sha256",c.sessionSecret).update(p).digest("base64url")))return false;try{const d=JSON.parse(Buffer.from(p,"base64url").toString("utf8"));return d.u===c.username&&Number(d.exp)>Date.now();}catch{return false;}}
function adminCookie(t){return `__Host-cbe_admin_session=${encodeURIComponent(t)}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=28800`;}

const TEACHER_SESSION_TTL_MS=8*60*60*1000;
function createTeacherSession(id){const secret=String(process.env.ADMIN_SESSION_SECRET||"");if(!secret)throw new Error("Teacher sign-in is not configured.");const p=Buffer.from(JSON.stringify({id:String(id),exp:Date.now()+TEACHER_SESSION_TTL_MS})).toString("base64url");return p+"."+crypto.createHmac("sha256",secret).update("teacher:"+p).digest("base64url");}
function verifyTeacherToken(token){const secret=String(process.env.ADMIN_SESSION_SECRET||"");if(!secret||!token)return null;const [p,s]=String(token).split(".");if(!p||!s||!safeEqual(s,crypto.createHmac("sha256",secret).update("teacher:"+p).digest("base64url")))return null;try{const d=JSON.parse(Buffer.from(p,"base64url").toString("utf8"));return d.exp>Date.now()?String(d.id):null;}catch{return null;}}
function teacherSessionId(req){const m=String(req.headers.cookie||"").match(/(?:^|;\s*)__Host-cbe_teacher_session=([^;]+)/);try{return m?verifyTeacherToken(decodeURIComponent(m[1])):null;}catch{return null;}}
function teacherSessionCookie(token){return "__Host-cbe_teacher_session="+encodeURIComponent(token)+"; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=28800";}
async function eligibleTeacher(req){if(!supabaseConfigured)return null;const id=teacherSessionId(req);if(!id)return null;const {data,error}=await supabase.from("global_teachers").select("id,full_name,email,status,payment_status").eq("id",id).maybeSingle();if(error)throw error;return data&&data.status==="approved"&&["paid","waived"].includes(String(data.payment_status||""))?data:null;}

const SELLER_SESSION_TTL_MS=8*60*60*1000;
async function hashPassword(password){const salt=crypto.randomBytes(16).toString("hex");const key=await new Promise((res,rej)=>crypto.scrypt(String(password),salt,64,{N:16384,r:8,p:1},(e,k)=>e?rej(e):res(k.toString("hex"))));return salt+":"+key;}
function createSellerSession(username){const p=Buffer.from(JSON.stringify({u:username,exp:Date.now()+SELLER_SESSION_TTL_MS})).toString("base64url"),s=crypto.createHmac("sha256",String(process.env.ADMIN_SESSION_SECRET||"")).update("seller:"+p).digest("base64url");return p+"."+s;}
function verifySellerSession(req){const secret=String(process.env.ADMIN_SESSION_SECRET||"");if(!secret)return null;const m=String(req.headers.cookie||"").match(/(?:^|;\s*)cbe_seller_session=([^;]+)/);if(!m)return null;const [p,s]=decodeURIComponent(m[1]).split("."),e=crypto.createHmac("sha256",secret).update("seller:"+p).digest("base64url");if(!p||!s||!safeEqual(s,e))return null;try{const d=JSON.parse(Buffer.from(p,"base64url").toString("utf8"));return Number(d.exp)>Date.now()?d.u:null;}catch{return null;}}
function sellerCookie(t){return `cbe_seller_session=${encodeURIComponent(t)}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=28800`;}
const staticGzipCache = new Map();
const mimeTypes={".html":"text/html; charset=utf-8",".css":"text/css; charset=utf-8",".js":"text/javascript; charset=utf-8",".json":"application/json; charset=utf-8",".png":"image/png",".jpg":"image/jpeg",".jpeg":"image/jpeg",".gif":"image/gif",".svg":"image/svg+xml",".webp":"image/webp",".ico":"image/x-icon",".txt":"text/plain; charset=utf-8",".xml":"application/xml; charset=utf-8"};
const stores={"/api/projects":"projects.json","/api/tuition":"tuition-registrations.json","/api/quizzes":"quiz-attempts.json","/api/payments":"payments.json","/api/mpesa/stk-push":"mpesa-requests.json"};
async function ensureDataDir(){await fs.mkdir(DATA_DIR,{recursive:true});}
async function readJsonStore(f){await ensureDataDir();try{return JSON.parse(await fs.readFile(path.join(DATA_DIR,f),"utf8"));}catch{return [];}}
let interactiveQuestionMigrationPromise=null;
let interactiveQuestionLastKnownGood=null;
let publishedResourcesLastKnownGood=new Map();
function interactiveQuestionToDb(q){
  return {id:String(q.id),country:String(q.country||"Kenya"),curriculum:String(q.curriculum||"Kenya CBC/CBE"),grade:String(q.grade||""),subject:String(q.subject||""),strand:String(q.strand||"All Topics")+(q.substrand?" — "+String(q.substrand):""),question:String(q.question||""),options:Array.isArray(q.options)?q.options:[],correct_index:Number(q.correctIndex),explanation:String(q.explanation||""),image_url:String(q.imageUrl||""),image_data:String(q.imageData||""),image_alt:String(q.imageAlt||q.question||""),published:q.published!==false,created_at:q.createdAt||new Date().toISOString(),updated_at:q.updatedAt||q.createdAt||new Date().toISOString()};
}
function interactiveQuestionFromDb(q){
  return {id:q.id,country:q.country||"Kenya",curriculum:q.curriculum||"Kenya CBC/CBE",grade:q.grade,subject:q.subject,strand:q.strand||"All Topics",question:q.question,options:Array.isArray(q.options)?q.options:[],correctIndex:Number(q.correct_index),explanation:q.explanation||"",imageUrl:q.image_url||"",imageData:q.image_data||"",imageAlt:q.image_alt||q.question||"",published:q.published!==false,createdAt:q.created_at||null,updatedAt:q.updated_at||q.created_at||null};
}
let interactiveQuestionsCache = null;
let interactiveQuestionsCacheAt = 0;
let interactiveQuestionsRefresh = null;
async function readInteractiveQuestionRows(){
  const now = Date.now();
  if (interactiveQuestionsCache && now - interactiveQuestionsCacheAt < 30000) return interactiveQuestionsCache;
  if (interactiveQuestionsRefresh) {
    if (interactiveQuestionsCache) return interactiveQuestionsCache;
    return interactiveQuestionsRefresh;
  }
  interactiveQuestionsRefresh = readInteractiveQuestionRowsUncached().then(rows => {
    interactiveQuestionsCache = rows;
    interactiveQuestionsCacheAt = Date.now();
    return rows;
  }).finally(() => { interactiveQuestionsRefresh = null; });
  if (interactiveQuestionsCache) {
    interactiveQuestionsRefresh.catch(error => console.warn("Background interactive-question refresh failed:", error.message || error));
    return interactiveQuestionsCache;
  }
  return interactiveQuestionsRefresh;
}
async function readInteractiveQuestionRowsUncached(){
  const local=await readJsonStore("interactive-questions.json");
  if(!supabaseConfigured) return local.filter(Boolean);
  let lastError=null;
  // Supabase can have brief network timeouts. Retry before falling back to the
  // ephemeral Render filesystem, which may contain only the starter questions.
  for(let attempt=0;attempt<3;attempt++){
    try{
      if(!interactiveQuestionMigrationPromise){
        interactiveQuestionMigrationPromise=(async()=>{
          if(local.length){
            const legacy=local.filter(q=>q&&q.id&&q.question&&q.grade&&q.subject).map(interactiveQuestionToDb);
            for(let i=0;i<legacy.length;i+=100){
              const {error}=await supabase.from("interactive_questions").upsert(legacy.slice(i,i+100),{onConflict:"id",ignoreDuplicates:true});
              if(error) throw error;
            }
          }
          // Only the hand-authored curriculum-aligned bank should overwrite stable IDs.
          // Keep the legacy migration insert-only so unrelated admin-published questions
          // are not replaced by generated starter templates at every deployment.
          const explicitRows=[...require("./grade10-kicd-question-banks.js"),...require("./grade10-home-science-bank.js"),...require("./grade10-aviation-building-bank.js"),...require("./grade10-electricity-metal-wood-mechanics-marine-media-bank.js"),...require("./grade10-sports-music-theatre-bank.js"),...require("./grade10-language-literature-hre-bank.js"),...require("./grade10-advanced-wordy-assessments.js"),...require("./grade4-8-high-order-question-banks.js"),...require("./kenya-cbc-lower-primary-question-bank.js"),...require("./kenya-cbc-lower-primary-mathematics-question-bank.js"),...require("./kenya-cbc-lower-primary-english-question-bank.js")].map(interactiveQuestionToDb);
          for(let i=0;i<explicitRows.length;i+=100){
            const {error}=await supabase.from("interactive_questions").upsert(explicitRows.slice(i,i+100),{onConflict:"id"});
            if(error) throw error;
          }
          return true;
        })().catch(error=>{interactiveQuestionMigrationPromise=null;throw error;});
      }
      await interactiveQuestionMigrationPromise;
      const {data,error}=await supabase.from("interactive_questions").select("*").order("created_at",{ascending:false}).limit(5000);
      if(error) throw error;
      const dbRows=(data||[]).map(interactiveQuestionFromDb);
      const seen=new Set(dbRows.map(q=>String(q.id)));
      const combined=dbRows.concat(local.filter(q=>q&&q.id&&!seen.has(String(q.id))));
      interactiveQuestionLastKnownGood=combined;
      return combined;
    }catch(error){
      lastError=error;
      if(attempt<2) await new Promise(resolve=>setTimeout(resolve,250*(attempt+1)));
    }
  }
  console.error("Persistent interactive question bank lookup/migration failed after retries:",lastError?.message||lastError);
  // Keep previously fetched published questions available during a temporary
  // outage, while including any local-only questions that have not been seen.
  if(Array.isArray(interactiveQuestionLastKnownGood)){
    const seen=new Set(interactiveQuestionLastKnownGood.map(q=>String(q.id)));
    return interactiveQuestionLastKnownGood.concat(local.filter(q=>q&&q.id&&!seen.has(String(q.id))));
  }
  return local.filter(Boolean);
}

async function appendJsonStore(f,item){const c=await readJsonStore(f),s={id:item.id||`${Date.now()}`,...item,receivedAt:new Date().toISOString()};c.unshift(s);await fs.writeFile(path.join(DATA_DIR,f),JSON.stringify(c,null,2));return s;}
function normaliseCueProgramme(p){
  return {institutionName:String(p.institutionName||p.university||"").trim(),institutionCode:String(p.institutionCode||p.code||"").trim(),county:String(p.county||"").trim(),programmeCode:String(p.programmeCode||p.programCode||"").trim(),programmeName:String(p.programmeName||p.name||"").trim(),qualificationLevel:String(p.qualificationLevel||p.level||"").trim(),field:String(p.field||"").trim(),accreditationStatus:String(p.accreditationStatus||p.status||"").trim(),sourceDate:String(p.sourceDate||"2026-07-31").trim()};
}
async function readCueProgrammes(){
  await ensureDataDir();
  try{const d=JSON.parse(await fs.readFile(path.join(DATA_DIR,"cue-programmes.json"),"utf8"));return Array.isArray(d)?d:(Array.isArray(d.records)?d.records:[]);}catch{return [];}
}
// Matches the actual Supabase resources table. preview_text is intentionally omitted because it is not present in the live schema.
function resourceRowFromPayload(p,sellerId=null,previewKey=""){return {seller_id:sellerId,title:String(p.title||"").trim(),description:String(p.description||"").trim(),grade:String(p.grade||"").trim(),subject:String(p.subject||"").trim(),resource_type:String(p.type||"").trim(),filename:String(p.fileName||"").trim(),r2_key:String(p.r2Key||"").trim(),preview_key:String(previewKey||p.previewKey||"").trim(),online_content:String(p.onlineContent||p.online_content||"").trim(),price:Math.max(0,Number(p.price||0)),discount_price:Math.max(0,Number(p.discountPrice||0)),country:String(p.country||"").trim(),currency:String(p.currency||"KES").trim().toUpperCase(),status:String(p.status||(sellerId?"pending":"approved"))};}
function resourcePayloadFromRow(r){const internationalCurricula=["IGCSE","Cambridge International","IB","O Level","A Level","Pearson"];const curriculum=internationalCurricula.includes(String(r.grade||"").trim())?String(r.grade||"").trim():"CBC/CBE";return {id:r.id,title:r.title,grade:r.grade,subject:r.subject,type:r.resource_type||"",description:r.description||"",curriculum,price:Number(r.price||0),discount:Number(r.discount_price||0),term:"",isFreeSample:false,popularity:0,fileName:r.filename||"",r2Key:r.r2_key||"",previewKey:r.preview_key||"",onlineContent:r.online_content||"",previewText:"",createdAt:r.created_at||"",updatedAt:r.updated_at||"",file:r.r2_key?(Number(r.price||0)===0?"/api/r2/direct-download?resourceId="+encodeURIComponent(r.id):""): "",status:r.status||"pending",downloads:0,purchases:0,sellerId:r.seller_id||null,country:r.country||"",currency:r.currency||"KES",createdAt:r.created_at||null,updatedAt:r.updated_at||null};}
function sendJson(res,status,data){res.setHeader("Cache-Control","no-store");res.writeHead(status,{"Content-Type":"application/json; charset=utf-8"});res.end(JSON.stringify(data));}
function readBody(req){return new Promise((resolve,reject)=>{let b="";req.on("data",c=>{b+=c;if(b.length>MAX_BODY_SIZE){reject(new Error("Request body too large."));req.destroy();}});req.on("end",()=>resolve(b));req.on("error",reject);});}
function readBinaryBody(req,maxSize=50*1024*1024){return new Promise((resolve,reject)=>{const chunks=[];let total=0;let settled=false;const fail=(e)=>{if(settled)return;settled=true;reject(e);try{req.destroy();}catch{}};req.on("data",c=>{if(settled)return;total+=c.length;if(total>maxSize){fail(new Error("Upload is too large. Maximum file size is 50 MB."));return;}chunks.push(c);});req.on("end",()=>{if(!settled){settled=true;resolve(Buffer.concat(chunks));}});req.on("error",fail);});}
function firstEnv(...names){for(const name of names){const value=String(process.env[name]??"").trim();if(value)return value;}return "";}
function resourceEmailEscape(value){return String(value??"").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[ch]));}
function resourceUnsubscribeToken(email){const secret=firstEnv("RESEND_UNSUBSCRIBE_SECRET","ADMIN_SESSION_SECRET");return secret?crypto.createHmac("sha256",secret).update(String(email).toLowerCase()).digest("hex"):"";}
async function sendResourceUpdateEmails(resource){
  if(!supabaseConfigured||!String(process.env.RESEND_API_KEY||"").trim()){console.warn("Resource update email skipped: Supabase or RESEND_API_KEY is not configured.");return;}
  const sender=firstEnv("RESEND_FROM_EMAIL")||"CBE Nexus <info@cbenexus.co.ke>";
  const site=firstEnv("PUBLIC_SITE_URL")||"https://cbc-nexus-r2.onrender.com";
  const resourceId=String(resource?.id||"").trim();if(!resourceId)return;
  const {data:subscribers,error:subscriberError}=await supabase.from("resource_subscribers").select("email,name").eq("consent",true).is("unsubscribed_at",null);
  if(subscriberError)throw subscriberError;
  for(const subscriber of (subscribers||[])){
    const email=String(subscriber.email||"").trim().toLowerCase();if(!email)continue;
    try{
      const {data:prior,error:priorError}=await supabase.from("resource_update_notifications").select("resource_id").eq("resource_id",resourceId).eq("subscriber_email",email).maybeSingle();
      if(priorError)throw priorError;if(prior)continue;
      const title=String(resource.title||"New CBE Nexus resource"),grade=String(resource.grade||"CBC/CBE"),subject=String(resource.subject||"Learning resources"),type=String(resource.resource_type||resource.type||"Learning material");
      const url=site.replace(/\/$/,"")+"/resources.html",token=resourceUnsubscribeToken(email);
      const unsubscribeUrl=token?site.replace(/\/$/,"")+"/api/resource-updates/unsubscribe?email="+encodeURIComponent(email)+"&token="+encodeURIComponent(token):"mailto:info@cbenexus.co.ke?subject=Unsubscribe%20from%20CBE%20Nexus%20updates";
      const firstName=String(subscriber.name||"").trim().split(/\s+/)[0];
      const html="<div style=\"font-family:Arial,sans-serif;max-width:640px;margin:auto;color:#1f2937;line-height:1.6\"><h2 style=\"color:#176b43\">New learning resource on CBE Nexus</h2><p>Hello "+resourceEmailEscape(firstName||"educator")+",</p><p>A new resource is now available on CBE Nexus.</p><div style=\"border:1px solid #dbe5dd;border-radius:10px;padding:18px\"><h3>"+resourceEmailEscape(title)+"</h3><p><b>Grade/Curriculum:</b> "+resourceEmailEscape(grade)+"<br><b>Subject:</b> "+resourceEmailEscape(subject)+"<br><b>Resource type:</b> "+resourceEmailEscape(type)+"</p><p>"+resourceEmailEscape(resource.description||"Explore this learning material on CBE Nexus.")+"</p><p><a href=\""+resourceEmailEscape(url)+"\" style=\"display:inline-block;background:#176b43;color:#fff;padding:10px 16px;border-radius:6px;text-decoration:none\">Explore resources</a></p></div><p style=\"font-size:12px;color:#6b7280\">You received this email because you subscribed to CBE Nexus resource updates. <a href=\""+resourceEmailEscape(unsubscribeUrl)+"\">Unsubscribe</a>.</p></div>";
      const response=await fetch("https://api.resend.com/emails",{method:"POST",headers:{"Authorization":"Bearer "+String(process.env.RESEND_API_KEY).trim(),"Content-Type":"application/json"},body:JSON.stringify({from:sender,to:[email],reply_to:firstEnv("RESEND_REPLY_TO")||"info@cbenexus.co.ke",subject:"New CBE Nexus resource: "+title,html,text:"A new resource is available on CBE Nexus: "+title+"\nGrade/Curriculum: "+grade+"\nSubject: "+subject+"\nType: "+type+"\nExplore resources: "+url+"\nUnsubscribe: "+unsubscribeUrl})});
      const result=await response.json().catch(()=>({}));if(!response.ok)throw new Error("Resend HTTP "+response.status+": "+String(result.message||result.name||"Email send failed"));
      const {error:logError}=await supabase.from("resource_update_notifications").insert({resource_id:resourceId,subscriber_email:email,resend_email_id:String(result.id||"")||null});if(logError)throw logError;
    }catch(error){console.error("Resource update email failed for subscriber:",email,error.message||error);}
  }
}

function mpesaCredential(kind){const exact=kind==="key"?["MPESA_CONSUMER_KEY","MPESA_CONSUMERKEY","MPESA_KEY","CONSUMER_KEY","CONSUMERKEY","DARAJA_CONSUMER_KEY","SAFARICOM_CONSUMER_KEY"]:["MPESA_CONSUMER_SECRET","MPESA_CONSUMERSECRET","MPESA_SECRET","CONSUMER_SECRET","CONSUMERSECRET","DARAJA_CONSUMER_SECRET","SAFARICOM_CONSUMER_SECRET"];const direct=firstEnv(...exact);if(direct)return direct;const keys=Object.keys(process.env);const candidates=keys.filter(name=>{const n=name.toUpperCase();const hasProvider=/(MPESA|DARAJA|SAFARICOM)/.test(n);const hasConsumer=/CONSUMER/.test(n);const hasPart=kind==="key"?/(KEY|KEY_ID)/.test(n):/(SECRET|SECRET_KEY)/.test(n);return hasProvider&&hasConsumer&&hasPart;});for(const name of candidates){const value=String(process.env[name]??"").trim();if(value)return value;}return "";}
let mpesaTokenCache={token:"",expiresAt:0,pending:null};
async function getMpesaAccessToken(){
  const now=Date.now();
  if(mpesaTokenCache.token && now<mpesaTokenCache.expiresAt-60000) return mpesaTokenCache.token;
  if(mpesaTokenCache.pending) return mpesaTokenCache.pending;
  mpesaTokenCache.pending=(async()=>{
    const k=mpesaCredential("key"),secret=mpesaCredential("secret");
    if(!k||!secret) throw new Error("M-Pesa consumer credentials are not available to the running Render service.");
    const base=mpesaBase();
    const https=require("https");
    const token=await new Promise((resolve,reject)=>{
      const q=https.request(base+"/oauth/v1/generate?grant_type=client_credentials",{
        headers:{Authorization:"Basic "+Buffer.from(k+":"+secret).toString("base64"),Accept:"application/json"},
        timeout:10000
      },r=>{
        let d="";
        r.on("data",c=>d+=c);
        r.on("end",()=>{
          let x={};
          try{x=JSON.parse(d||"{}");}
          catch{reject(new Error("Daraja authorization returned a non-JSON response (HTTP "+String(r.statusCode||500)+")."));return;}
          if(r.statusCode>=200&&r.statusCode<300&&x.access_token){resolve({token:x.access_token,expiresIn:Number(x.expires_in)||3600});return;}
          const detail=String(x.error_description||x.error||x.ResponseDescription||x.message||"No access token returned.");
          reject(new Error("Daraja authorization failed (HTTP "+String(r.statusCode||500)+"): "+detail.slice(0,240)));
        });
      });
      q.on("timeout",()=>q.destroy(new Error("Daraja authorization timed out after 10 seconds.")));
      q.on("error",reject);
      q.end();
    });
    mpesaTokenCache.token=token.token;
    mpesaTokenCache.expiresAt=Date.now()+Math.max(60,token.expiresIn-60)*1000;
    return token.token;
  })();
  try{return await mpesaTokenCache.pending;}
  finally{mpesaTokenCache.pending=null;}
}
function normalizeMpesaPhone(p){p=String(p||"").trim().replace(/[\s()-]/g,"");if(p.startsWith("+"))p=p.slice(1);if(/^0[17]\d{8}$/.test(p))return"254"+p.slice(1);if(/^254[17]\d{8}$/.test(p))return p;return"";}
function mpesaBase(){return String(process.env.MPESA_ENVIRONMENT||"sandbox").toLowerCase()==="production"?"https://api.safaricom.co.ke":"https://sandbox.safaricom.co.ke";}
function mpesaTimestamp(){const d=new Date();return d.getFullYear().toString()+String(d.getMonth()+1).padStart(2,"0")+String(d.getDate()).padStart(2,"0")+String(d.getHours()).padStart(2,"0")+String(d.getMinutes()).padStart(2,"0")+String(d.getSeconds()).padStart(2,"0");}
function mpesaPassword(shortCode,passkey,timestamp){return Buffer.from(String(shortCode)+String(passkey)+String(timestamp)).toString("base64");}
async function darajaPost(pathname,body,token){
  const https=require("https"),base=mpesaBase();
  return await new Promise((resolve,reject)=>{
    const q=https.request(base+pathname,{
      method:"POST",
      headers:{Authorization:"Bearer "+token,"Content-Type":"application/json","Accept":"application/json"},
      timeout:15000
    },r=>{
      let d="";
      r.on("data",c=>d+=c);
      r.on("end",()=>{
        let data;
        try{data=JSON.parse(d||"{}");}
        catch{data={raw:String(d||"").slice(0,1000)};}
        resolve({status:r.statusCode||500,data});
      });
    });
    q.on("timeout",()=>q.destroy(new Error("Daraja request timed out after 15 seconds.")));
    q.on("error",reject);
    q.end(JSON.stringify(body));
  });
}
function getMpesaConfig(){return {shortCode:firstEnv("MPESA_SHORTCODE","MPESA_BUSINESS_SHORTCODE","MPESA_SHORT_CODE"),tillNumber:firstEnv("MPESA_TILL_NUMBER","MPESA_TILL","MPESA_PARTY_B"),passkey:firstEnv("MPESA_PASSKEY","MPESA_LIPA_NA_MPESA_PASSKEY"),callbackUrl:firstEnv("MPESA_CALLBACK_URL","MPESA_CALLBACK"),environment:firstEnv("MPESA_ENVIRONMENT","MPESA_ENV")||"sandbox"};}
async function findResourceForPayment(resourceId){if(!resourceId)return null;if(supabaseConfigured){const {data,error}=await supabase.from("resources").select("id,title,price,discount_price,status,r2_key,grade,country,currency,seller_id").eq("id",resourceId).maybeSingle();if(error)throw error;return data;}const rows=await readJsonStore("resources.json");return rows.find(r=>String(r.id)===String(resourceId))||null;}
function resourcePrice(row){const price=Math.max(0,Number(row?.price||0));const sale=Number(row?.discount_price??row?.discount??0);const payable=sale>0&&sale<price?sale:price;return Math.max(0,Math.round(payable));}

// International checkout converts supported seller listing currencies into USD.
const internationalRateCache=new Map();
async function getInternationalUsdRate(currency){
  const code=String(currency||"").toUpperCase(),now=Date.now();
  const cached=internationalRateCache.get(code);
  if(cached&&now-cached.at<30*60*1000)return cached.rate;
  const response=await fetch("https://open.er-api.com/v6/latest/"+encodeURIComponent(code),{headers:{Accept:"application/json"},signal:AbortSignal.timeout(8000)});
  const data=await response.json().catch(()=>({}));
  const rate=Number(data?.rates?.USD),updated=Number(data?.time_last_update_unix||0);
  if(!response.ok||data?.result!=="success"||!Number.isFinite(rate)||rate<=0||!updated||now-updated*1000>48*60*60*1000)throw new Error("The live "+code+"/USD exchange rate is temporarily unavailable. Please try again later.");
  internationalRateCache.set(code,{rate,at:now});return rate;
}
async function quoteInternationalAmount(amount,currency){
  const code=String(currency||"KES").toUpperCase();
  const supported=["KES","USD","GBP","EUR","NGN","GHS","UGX","TZS","ZAR","RWF","INR","PKR","BDT","PHP","AUD","CAD","AED","SAR","BRL","JPY","CNY","ETB"];
  if(!Number.isFinite(Number(amount))||Number(amount)<=0)throw new Error("A valid positive checkout amount is required.");
  if(!supported.includes(code))throw new Error("International checkout does not yet support "+code+". Please contact CBE Nexus.");
  if(code==="USD")return {amount:Math.round(Number(amount)*100)/100,currency:"USD",sourceAmount:Number(amount),sourceCurrency:"USD",exchangeRate:1};
  const exchangeRate=await getInternationalUsdRate(code);
  const usd=Math.round(Number(amount)*exchangeRate*100)/100;
  if(usd<2.00)throw new Error("This item converts to $"+usd.toFixed(2)+", below IntaSend's $2.00 minimum.");
  return {amount:usd,currency:"USD",sourceAmount:Number(amount),sourceCurrency:code,exchangeRate};
}
async function savePayment(row){if(!supabaseConfigured)throw new Error("Supabase is required for server-side M-Pesa verification.");const {data,error}=await supabase.from("purchases").insert(row).select("*").single();if(error)throw error;return data;}
async function updatePaymentByCheckout(checkoutRequestId,patch){if(!supabaseConfigured)throw new Error("Supabase is required for server-side M-Pesa verification.");const {data,error}=await supabase.from("purchases").update(patch).eq("checkout_request_id",checkoutRequestId).select("*").single();if(error)throw error;return data;}
async function recordSellerEarning(purchase){
  if(!supabaseConfigured||!purchase||!["paid","completed","success"].includes(String(purchase.status||"").toLowerCase()))return null;
  const resourceId=String(purchase.resource_id||"").trim();if(!resourceId)return null;
  const {data:resource,error:resourceError}=await supabase.from("resources").select("id,seller_id,currency").eq("id",resourceId).maybeSingle();
  if(resourceError)throw resourceError;if(!resource?.seller_id)return null;
  const gross=Number(purchase.amount||0);if(!Number.isFinite(gross)||gross<=0)return null;
  const row={purchase_id:purchase.id,resource_id:resource.id,seller_id:resource.seller_id,gross_amount:gross,seller_amount:Math.round(gross*0.70*100)/100,platform_amount:Math.round(gross*0.30*100)/100,currency:String(purchase.currency||resource.currency||"KES").toUpperCase(),status:"earned",created_at:new Date().toISOString()};
  const {data,error}=await supabase.from("seller_earnings").upsert(row,{onConflict:"purchase_id"}).select("*").single();
  if(error)throw error;return data;
}
function callbackMetadataToObject(items){const out={};for(const item of Array.isArray(items)?items:[]){if(item?.Name)out[item.Name]=item.Value??null;}return out;}
async function verifyMpesaPaymentByQuery(checkoutRequestId){const c=getMpesaConfig();if(!checkoutRequestId||!c.shortCode||!c.passkey)return null;const token=await getMpesaAccessToken(),timestamp=mpesaTimestamp(),response=await darajaPost("/mpesa/stkpushquery/v1/query",{BusinessShortCode:c.shortCode,Password:mpesaPassword(c.shortCode,c.passkey,timestamp),Timestamp:timestamp,CheckoutRequestID:checkoutRequestId},token);const d=response.data||{};const {data:current,error:currentError}=await supabase.from("purchases").select("*").eq("checkout_request_id",checkoutRequestId).maybeSingle();if(currentError)throw currentError;if(!current)return null;if(["paid","completed","success"].includes(String(current.status||"").toLowerCase()))return current;/* A non-zero API ResponseCode is a query/API error, not proof the customer payment failed. */if(Number(d.ResponseCode)!==0||d.ResultCode===undefined||String(d.ResultCode)==="")return null;if(String(d.ResultCode)==="0"){return updatePaymentByCheckout(checkoutRequestId,{status:"paid",result_code:0,result_desc:String(d.ResultDesc||"Success"),verified_at:new Date().toISOString()});}return updatePaymentByCheckout(checkoutRequestId,{status:"failed",result_code:Number(d.ResultCode),result_desc:String(d.ResultDesc||"Payment failed"),verified_at:new Date().toISOString()});}
function cleanAICourseText(v,max=5000){return String(v??"").trim().slice(0,max);}
function normalizeAICoursePayload(p){
  const title=cleanAICourseText(p.title,180), slug=cleanAICourseText(p.slug,100).toLowerCase().replace(/[^a-z0-9-]+/g,"-").replace(/^-+|-+$/g,"");
  const courseSlug=slug||title.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,90);
  const courseUrl=cleanAICourseText(p.courseUrl||p.course_url,1000);
  if(!title||!courseUrl) throw new Error("Course title and course link are required.");
  let parsed;try{parsed=new URL(courseUrl,process.env.PUBLIC_BASE_URL||"http://localhost");}catch{throw new Error("Course link is not valid.");}
  if(!/^https?:$/.test(parsed.protocol)) throw new Error("Course link must use http or https.");
  return {
    id:cleanAICourseText(p.id,120)||"ai-course-"+Date.now()+"-"+crypto.randomBytes(4).toString("hex"),
    slug:courseSlug,title,short:cleanAICourseText(p.short,500),description:cleanAICourseText(p.description,3000),
    provider:cleanAICourseText(p.provider,180),category:cleanAICourseText(p.category,120),
    level:cleanAICourseText(p.level,80)||"Beginner",duration:cleanAICourseText(p.duration,100),
    course_url:courseUrl,featured:!!p.featured,status:String(p.status||"published")==="draft"?"draft":"published"
  };
}
async function getAICourses(admin=false){
  if(supabaseConfigured){
    try{
      let q=supabase.from("ai_courses").select("*").order("featured",{ascending:false}).order("created_at",{ascending:false});
      if(!admin)q=q.eq("status","published");
      const {data,error}=await q;if(!error)return data||[];
      console.warn("Supabase AI courses lookup failed:",error.message||error);
    }catch(error){console.warn("Supabase AI courses lookup failed:",error.message||error);}
  }
  const rows=await readJsonStore("ai-courses.json");
  return admin?rows:rows.filter(x=>String(x.status||"published")==="published");
}
async function saveAICourse(payload){
  const item=normalizeAICoursePayload(payload);
  const now=new Date().toISOString();
  if(supabaseConfigured){
    try{
      const row={...item,created_at:payload.created_at||now,updated_at:now};
      const {data,error}=await supabase.from("ai_courses").upsert(row,{onConflict:"id"}).select("*").single();
      if(!error)return data;
      console.warn("Supabase AI course save failed:",error.message||error);
    }catch(error){console.warn("Supabase AI course save failed:",error.message||error);}
  }
  const rows=await readJsonStore("ai-courses.json");
  const old=rows.find(x=>String(x.id)===String(item.id));
  const stored={...item,created_at:old?.created_at||now,updated_at:now};
  await fs.writeFile(path.join(DATA_DIR,"ai-courses.json"),JSON.stringify([stored,...rows.filter(x=>String(x.id)!==String(item.id))],null,2));
  return stored;
}
function cleanOpportunity(v,max=6000){return String(v??"").trim().slice(0,max);}
function normalizeOpportunityPayload(p, existing=null){
  const title=cleanOpportunity(p.title||existing?.title,220);
  if(!title) throw new Error("Opportunity title is required.");
  const applyUrl=cleanOpportunity(p.applyUrl||p.apply_url||existing?.apply_url,1200);
  if(!applyUrl) throw new Error("Official application link is required.");
  let u; try{u=new URL(applyUrl);}catch{throw new Error("Application link is not valid.");}
  if(!/^https?:$/.test(u.protocol)) throw new Error("Application link must use http or https.");
  const now=new Date().toISOString();
  return {
    id:cleanOpportunity(p.id||existing?.id,120)||"opportunity-"+Date.now()+"-"+crypto.randomBytes(4).toString("hex"),
    title,organization:cleanOpportunity(p.organization||existing?.organization,220),
    country:cleanOpportunity(p.country||existing?.country,120),
    type:cleanOpportunity(p.type||existing?.type,100)||"Scholarship",
    level:cleanOpportunity(p.level||existing?.level,180),
    field:cleanOpportunity(p.field||existing?.field,220),
    funding:cleanOpportunity(p.funding||existing?.funding,180),
    description:cleanOpportunity(p.description||existing?.description,7000),
    eligibility:cleanOpportunity(p.eligibility||existing?.eligibility,7000),
    benefits:cleanOpportunity(p.benefits||existing?.benefits,5000),
    requirements:cleanOpportunity(p.requirements||existing?.requirements,5000),
    opening_date:cleanOpportunity(p.openingDate||p.opening_date||existing?.opening_date,40),
    deadline:cleanOpportunity(p.deadline||existing?.deadline,40),
    apply_url:applyUrl,featured:!!(p.featured??existing?.featured),
    status:["draft","published","closed"].includes(String(p.status||existing?.status||"published"))?String(p.status||existing?.status||"published"):"published",
    created_at:existing?.created_at||now,updated_at:now
  };
}
async function getOpportunities(admin=false){
  if(supabaseConfigured){try{
    let q=supabase.from("scholarship_opportunities").select("*").order("featured",{ascending:false}).order("created_at",{ascending:false});
    if(!admin)q=q.eq("status","published");
    const {data,error}=await q;
    if(!error){
      const rows=data||[];
      if(admin)return rows;
      let seeds=[];
      try{seeds=JSON.parse(await fs.readFile(path.join(ROOT,"scholarship-opportunities-seed.json"),"utf8"));}catch{} try{const extra=JSON.parse(await fs.readFile(path.join(ROOT,"scholarship-opportunities-extra.json"),"utf8")); seeds=seeds.concat(extra);}catch{}
      const ids=new Set(rows.map(x=>String(x.id)));
      return rows.concat(seeds.filter(x=>String(x.status||"published")==="published"&&!ids.has(String(x.id))));
    }
    console.warn("Supabase opportunities lookup failed:",error.message||error);
  }catch(error){console.warn("Supabase opportunities lookup failed:",error.message||error);}}
  const rows=await readJsonStore("scholarship-opportunities.json");
  let seeds=[];
  try{seeds=JSON.parse(await fs.readFile(path.join(ROOT,"scholarship-opportunities-seed.json"),"utf8"));}catch{} try{const extra=JSON.parse(await fs.readFile(path.join(ROOT,"scholarship-opportunities-extra.json"),"utf8")); seeds=seeds.concat(extra);}catch{}
  if(admin)return rows;
  const published=rows.filter(x=>String(x.status||"published")==="published");
  const ids=new Set(published.map(x=>String(x.id)));
  return published.concat(seeds.filter(x=>String(x.status||"published")==="published"&&!ids.has(String(x.id))));
}
async function saveOpportunity(payload){
  const item=normalizeOpportunityPayload(payload,payload);
  if(supabaseConfigured){try{
    const {data,error}=await supabase.from("scholarship_opportunities").upsert(item,{onConflict:"id"}).select("*").single();
    if(!error)return data;
    console.warn("Supabase opportunity save failed:",error.message||error);
  }catch(error){console.warn("Supabase opportunity save failed:",error.message||error);}}
  const rows=await readJsonStore("scholarship-opportunities.json");
  await fs.writeFile(path.join(DATA_DIR,"scholarship-opportunities.json"),JSON.stringify([item,...rows.filter(x=>String(x.id)!==item.id)],null,2));
  return item;
}
let teachingVacanciesCache = null;
let teachingVacanciesCacheAt = 0;
let teachingVacanciesRefresh = null;
async function getTeachingVacancies(){
  const now = Date.now();
  if (teachingVacanciesCache && now - teachingVacanciesCacheAt < 30000) return teachingVacanciesCache;
  if (teachingVacanciesRefresh) return teachingVacanciesRefresh;
  teachingVacanciesRefresh = getTeachingVacanciesUncached().then(rows => {
    teachingVacanciesCache = rows;
    teachingVacanciesCacheAt = Date.now();
    return rows;
  }).finally(() => { teachingVacanciesRefresh = null; });
  if (teachingVacanciesCache) {
    teachingVacanciesRefresh.catch(error => console.warn("Background vacancy refresh failed:", error.message || error));
    return teachingVacanciesCache;
  }
  return teachingVacanciesRefresh;
}
async function getTeachingVacanciesUncached(){const seedFiles=["global-verified-vacancies-2026-11-07.json","uae-january-2027-seed.json","usa-teaching-vacancies-seed.json","uk-teaching-vacancies-seed.json","canada-teaching-vacancies-seed.json","australia-teaching-vacancies-seed.json","china-teaching-vacancies-seed.json","japan-teaching-vacancies-seed.json","germany-teaching-vacancies-seed.json","netherlands-teaching-vacancies-seed.json","switzerland-teaching-vacancies-seed.json","new-zealand-teaching-vacancies-seed.json","ukraine-teaching-vacancies-seed.json","russia-teaching-vacancies-seed.json","south-korea-teaching-vacancies-seed.json","singapore-teaching-vacancies-seed.json","thailand-teaching-vacancies-seed.json","vietnam-teaching-vacancies-seed.json","india-teaching-vacancies-seed.json","indonesia-teaching-vacancies-seed.json","malaysia-teaching-vacancies-seed.json","qatar-teaching-vacancies-seed.json","saudi-arabia-teaching-vacancies-seed.json","kuwait-teaching-vacancies-seed.json","oman-teaching-vacancies-seed.json","bahrain-teaching-vacancies-seed.json","france-teaching-vacancies-seed.json","spain-teaching-vacancies-seed.json","portugal-teaching-vacancies-seed.json","italy-teaching-vacancies-seed.json","austria-teaching-vacancies-seed.json","sweden-teaching-vacancies-seed.json","norway-teaching-vacancies-seed.json","denmark-teaching-vacancies-seed.json"];const seedParts=await Promise.all(seedFiles.map(async f=>{try{return await readJsonStore(f);}catch(error){console.warn("Teaching vacancy seed skipped:",f,error.message||error);return []}}));const seed=seedParts.flat().filter(v=>v&&typeof v==="object");if(supabaseConfigured){try{const query=supabase.from("teaching_vacancies").select("*").order("featured",{ascending:false}).order("created_at",{ascending:false}).range(0,4999);const result=await Promise.race([query,new Promise((_,reject)=>setTimeout(()=>reject(new Error("Supabase vacancy lookup timed out")),5000))]);const {data,error}=result;if(!error){const rows=data||[];const published=rows.filter(v=>String(v.status||"published").toLowerCase()==="published");const publishedIds=new Set(published.map(v=>String(v.id)));const stableSeeds=seed.filter(v=>!publishedIds.has(String(v.id))&&String(v.status||"published").toLowerCase()==="published");const seedById=new Map(seed.map(v=>[String(v.id),v]));const detailFields=["description","requirements","why_match","documents","verified_date","source","curriculum","curricula","visa_model","visa","start_date","startDate","image_url","image_alt","application_email","application_email_verified","application_email_scope","recruitment_contact_email","recruitment_contact_verified","recruitment_contact_scope","official_apply_url","school_website_url","official_website_verified"];const enriched=published.map(row=>{const seedRow=seedById.get(String(row.id));if(!seedRow)return row;const merged={...seedRow,...row};for(const key of detailFields){const empty=row[key]===null||row[key]===undefined||String(row[key]).trim()==="";const staleFalse=key==="application_email_verified"&&seedRow[key]===true&&row[key]!==true&&String(row[key]).toLowerCase()!=="true";if(empty||staleFalse)merged[key]=seedRow[key]??row[key]??"";}return merged;});return enriched.concat(stableSeeds.filter(v=>!publishedIds.has(String(v.id))&&String(v.status||"published").toLowerCase()==="published"));}console.warn("Supabase vacancy lookup failed:",error.message||error);}catch(error){console.warn("Supabase teaching vacancies lookup failed:",error.message||error);}}let local=[];try{local=(await readJsonStore("teaching-vacancies.json")).filter(v=>v.status!=="deleted"&&v.status!=="draft");}catch(error){console.warn("Local teaching vacancies lookup failed:",error.message||error);}const ids=new Set(local.map(v=>String(v.id)));return local.concat(seed.filter(v=>!ids.has(String(v.id))&&String(v.status||"published").toLowerCase()==="published"));}
async function saveTeachingVacancy(p){const clean=(v,max=4000)=>String(v??"").trim().slice(0,max);const item={id:String(p.id||"vacancy-"+Date.now()+"-"+crypto.randomBytes(4).toString("hex")),title:clean(p.title,180),school:clean(p.school,180),country:clean(p.country,100),region:clean(p.region,100),subject:clean(p.subject,160),level:clean(p.level,160),employment:clean(p.employment,80),salary:clean(p.salary,160),deadline:clean(p.deadline,40),description:clean(p.description,5000),requirements:clean(p.requirements,5000),apply_url:clean(p.applyUrl||p.apply_url,1000),application_email:clean(p.applicationEmail||p.application_email||p.recruitmentEmail||p.contactEmail,254).toLowerCase(),application_email_verified:!!(p.applicationEmailVerified||p.application_email_verified),official_apply_url:clean(p.officialApplyUrl||p.official_apply_url,1000),school_website_url:clean(p.schoolWebsiteUrl||p.school_website_url,1000),official_website_verified:!!(p.officialWebsiteVerified||p.official_website_verified),featured:!!p.featured,status:"published",created_at:new Date().toISOString(),updated_at:new Date().toISOString()};if(!item.title||!item.school||!item.country||!item.subject||!item.level||!item.apply_url)throw new Error("Title, school, country, subject, level and application link are required.");if(supabaseConfigured){try{const {data,error}=await supabase.from("teaching_vacancies").upsert(item,{onConflict:"id"}).select("*").single();if(!error)return data;console.warn("Supabase vacancy save failed:",error.message||error);}catch(error){console.warn("Supabase vacancy save failed:",error.message||error);}}const items=await readJsonStore("teaching-vacancies.json");await fs.writeFile(path.join(DATA_DIR,"teaching-vacancies.json"),JSON.stringify([item,...items.filter(x=>x.id!==item.id)],null,2));return item;}
async function refineCvWithSmartEditor(payload){
  const clean=(v,max=6000)=>String(v||"").trim().slice(0,max);
  const base={
    name:clean(payload.name,160), jobTitle:clean(payload.jobTitle,200), country:clean(payload.country,120),
    languages:clean(payload.languages,1000), education:clean(payload.education,5000), units:clean(payload.units,4000),
    universityClass:clean(payload.universityClass,500), experience:clean(payload.experience,7000),
    achievements:clean(payload.achievements,4000), skills:clean(payload.skills,3000), curriculum:clean(payload.curriculum,2500),
    certifications:clean(payload.certifications,3000), targetJob:clean(payload.targetJob,5000)
  };
  let destinationContext={note:"No country-specific teacher registration or licensing rule has been verified in this profile. Do not invent one; direct the applicant to the recruiting employer and competent official authority."};
  try{
    const countries=await getGlobalCountryRegistry(),country=countries.find(item=>String(item.name||"").toLowerCase()===base.country.toLowerCase());
    if(country){
      const profiles=await getCountrySeoProfiles(),p=profiles[String(country.slug).toLowerCase()]||{};
      destinationContext={country:country.name,educationAuthority:String(p.authority||"").slice(0,1000),teacherQualificationGuidance:String(p.qualificationRequirements||p.teacher_registration||"").slice(0,1600),curriculumContext:String(p.curriculum||"").slice(0,1000),officialLanguageContext:String(p.officialLanguages||"").slice(0,700),officialTeacherReferences:(Array.isArray(p.teachers)?p.teachers:[]).filter(x=>x&&x.url).slice(0,5).map(x=>({name:x.name,url:x.url,type:x.type||""})),note:"Use these as research leads, not proof of eligibility. Do not state that a licence, visa, degree recognition, sponsorship, photograph or specific CV convention is mandatory unless the supplied vacancy or verified official rule says so."};
    }
  }catch(error){console.warn("CV destination profile unavailable:",error.message||error);}
  const fallback={
    profile: base.jobTitle+" with relevant education, practical experience and transferable skills, presenting a clear record of responsibility, results and professional growth.",
    skills:Array.from(new Set((base.skills.split(/[,;\n]+/).map(x=>x.trim()).filter(Boolean)).concat(["Professional communication","Team collaboration","Problem solving","Time management","Digital literacy","Adaptability"]))).slice(0,14),
    experience: base.experience,
    achievements: base.achievements
  };
  const apiKey=String(process.env.OPENAI_API_KEY||"").trim();
  if(!apiKey){
    const error=new Error("AI CV Generator is not configured yet. Add OPENAI_API_KEY to the Render environment variables.");
    error.code="OPENAI_NOT_CONFIGURED";
    throw error;
  }
  const model=String(process.env.OPENAI_MODEL||"gpt-6-luna").trim();
  const system="You are a senior international CV editor. Rewrite candidate information into concise, truthful, employer-focused CV language. Never invent employers, qualifications, certifications, licences, dates, achievements, metrics or skills that are not supported by the candidate's information. You may identify transferable skills clearly implied by the supplied experience. Tailor terminology to the selected destination and target role. Improve grammar, clarity, hierarchy and ATS keyword alignment. Convert responsibilities into strong action-oriented statements and emphasize outcomes only when supported by the candidate's information. Never create statistics, awards or achievements. Preserve the candidate's actual facts, dates and institutions. For US and Canadian applications, keep the structure ATS-friendly and do not recommend a photograph or unnecessary personal details. For UAE applications, use a professional international CV style and allow a photo only where appropriate. Return JSON only with keys: profile (string), skills (array of strings), experience (string), achievements (string).";
  const user=JSON.stringify({...base,destinationContext});
  const body={model,messages:[{role:"system",content:system},{role:"user",content:"Refine this candidate information for an international job application. Strengthen the profile, rewrite experience into action-and-impact bullets where the evidence permits, improve achievements, and identify relevant employer-facing skills. Target vacancy if supplied: "+user}],response_format:{type:"json_object"}};
  const https=require("https");
  const result=await new Promise((resolve,reject)=>{
    const req=https.request("https://api.openai.com/v1/chat/completions",{method:"POST",headers:{"Authorization":"Bearer "+apiKey,"Content-Type":"application/json"}},res=>{
      let data="";res.on("data",d=>data+=d);res.on("end",()=>{try{resolve({status:res.statusCode||500,data:JSON.parse(data)})}catch{resolve({status:res.statusCode||500,data:{}})}})
    });
    req.on("error",reject);req.write(JSON.stringify(body));req.end();
  });
  if(result.status<200||result.status>=300)throw new Error("Smart CV editor is temporarily unavailable.");
  const text=String(result.data?.choices?.[0]?.message?.content||"").trim();
  let out;try{out=JSON.parse(text)}catch{throw new Error("Smart CV editor returned an invalid response.");}
  return {
    profile:clean(out.profile,1800)||fallback.profile,
    skills:Array.isArray(out.skills)?out.skills.map(x=>clean(x,120)).filter(Boolean).slice(0,18):fallback.skills,
    experience:clean(out.experience,8000)||fallback.experience,
    achievements:clean(out.achievements,5000)||fallback.achievements
  };
}

async function getSchoolDirectory(admin=false){
  if(supabaseConfigured){
    try{
      let q=supabase.from("schools").select("*,school_vacancies(*)").order("created_at",{ascending:false});
      if(!admin)q=q.eq("status","published");
      const {data,error}=await q;
      if(!error)return data||[];
      console.warn("Supabase school directory lookup failed:",error.message||error);
    }catch(error){console.warn("Supabase school directory lookup failed:",error.message||error);}
  }
  const schools=await readJsonStore("schools.json");
  const vacancies=await readJsonStore("school-vacancies.json");
  return (admin?schools:schools.filter(s=>s.status==="published")).map(s=>({...s,vacancies:vacancies.filter(v=>String(v.school_id)===String(s.id)&&(admin||v.status==="published"))}));
}
function normalizeSchoolPayload(p){
  const clean=(v,n)=>String(v??"").trim().slice(0,n);
  const name=clean(p.name,220),country=clean(p.country,120),email=clean(p.email,180),website=clean(p.website,500);
  if(!name||!country||!email)throw new Error("School name, country and contact email are required.");
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))throw new Error("Enter a valid school email.");
  if(website){let u;try{u=new URL(website)}catch{throw new Error("School website is not valid.");}if(!/^https?:$/.test(u.protocol))throw new Error("School website must use http or https.");}
  return {id:"school-"+Date.now()+"-"+crypto.randomBytes(4).toString("hex"),name,country,city:clean(p.city,120),curriculum:clean(p.curriculum,180),type:clean(p.type,120),website,email,phone:clean(p.phone,60),description:clean(p.schoolDescription||p.description,3000),status:"pending",created_at:new Date().toISOString(),updated_at:new Date().toISOString()};
}
function normalizeSchoolVacancyPayload(p,schoolId){
  const clean=(v,n)=>String(v??"").trim().slice(0,n);
  const title=clean(p.title,220),subject=clean(p.subject,180),level=clean(p.level,150),description=clean(p.vacancyDescription||p.description,5000),applyUrl=clean(p.applyUrl,1000);
  if(!title||!subject||!level||!description||!applyUrl)throw new Error("Vacancy title, subject, level, description and application link are required.");
  let u;try{u=new URL(applyUrl)}catch{throw new Error("Application link is not valid.");}
  if(!/^https?:$/.test(u.protocol))throw new Error("Application link must use http or https.");
  return {id:"school-vacancy-"+Date.now()+"-"+crypto.randomBytes(4).toString("hex"),school_id:schoolId,title,subject,level,employment:clean(p.employment,80)||"Full-time",salary:clean(p.salary,300),deadline:clean(p.deadline,40),description,requirements:clean(p.requirements,4000),apply_url:applyUrl,status:"pending",featured:false,created_at:new Date().toISOString(),updated_at:new Date().toISOString()};
}
async function submitSchoolDirectory(payload){
  const school=normalizeSchoolPayload(payload),vacancy=normalizeSchoolVacancyPayload(payload,school.id);
  if(supabaseConfigured){
    try{
      const {data,error}=await supabase.from("schools").insert(school).select("*").single();
      if(error)throw error;
      const {data:v,error:ve}=await supabase.from("school_vacancies").insert(vacancy).select("*").single();
      if(ve)throw ve;
      return {school:data,vacancy:v};
    }catch(error){
      console.error("Supabase school submission failed:",error);
      throw new Error("School submission could not be saved to Supabase. Please try again.");
    }
  }
  await appendJsonStore("schools.json",school);
  await appendJsonStore("school-vacancies.json",vacancy);
  return {school,vacancy};
}


const EXPLEE_PROJECT_ID = Number(process.env.EXPLEE_PROJECT_ID || 68532);
const EXPLEE_SYNC_INTERVAL_MS = 10 * 60 * 1000;
let expleeSyncInProgress = false;
let expleeSyncTimerStarted = false;

async function syncExpleeHotLeads(){
  const apiKey=String(process.env.EXPLEE_API_KEY||"").trim();
  if(!apiKey||!supabaseConfigured)return {ok:false,skipped:true,reason:!apiKey?"EXPLEE_API_KEY is not configured.":"Supabase is not configured."};
  if(expleeSyncInProgress)return {ok:true,skipped:true,reason:"A sync is already running."};
  expleeSyncInProgress=true;
  const stateKey="project-"+EXPLEE_PROJECT_ID+"-agent";
  try{
    const {data:state,error:stateReadError}=await supabase.from("explee_hot_lead_sync_state").select("cursor_at").eq("id",stateKey).maybeSingle();
    if(stateReadError)throw stateReadError;
    const since=state?.cursor_at||new Date(Date.now()-EXPLEE_SYNC_INTERVAL_MS).toISOString();
    const all=[];
    let offset=0;
    for(let page=0;page<25;page++){
      const query=new URLSearchParams({project_id:String(EXPLEE_PROJECT_ID),source:"agent",since,limit:"200",offset:String(offset)});
      const response=await fetch("https://api.explee.com/public/api/v1/autogtm/hot-leads?"+query.toString(),{
        method:"GET",headers:{"X-API-Key":apiKey,"Accept":"application/json"},signal:AbortSignal.timeout(25000)
      });
      const payload=await response.json().catch(()=>({}));
      if(!response.ok)throw new Error("Explee API returned HTTP "+response.status+": "+String(payload.detail||payload.message||"Request failed").slice(0,500));
      const leads=Array.isArray(payload.leads)?payload.leads:[];
      all.push(...leads);
      if(!payload.has_more||!leads.length)break;
      offset=Number.isInteger(payload.next_offset)?payload.next_offset:offset+leads.length;
      if(page===24)throw new Error("Hot-lead feed exceeded the 5,000-record safety page limit; cursor was not advanced.");
    }
    const newest=all.reduce((max,lead)=>lead?.became_hot_at&&(!max||Date.parse(lead.became_hot_at)>Date.parse(max))?lead.became_hot_at:max,state?.cursor_at||null);
    if(all.length){
      const rows=all.filter(lead=>lead&&lead.person_id).map(lead=>({
        person_id:String(lead.person_id),campaign_id:Number(lead.campaign_id||0),project_id:EXPLEE_PROJECT_ID,
        name:lead.erased?null:(lead.name||null),email:lead.erased?null:(lead.email||null),
        job_title:lead.erased?null:(lead.job_title||null),company_name:lead.erased?null:(lead.company_name||null),
        company_domain:lead.erased?null:(lead.company_domain||null),linkedin_url:lead.erased?null:(lead.linkedin_url||null),
        country:lead.erased?null:(lead.country||null),phone:lead.erased?null:(lead.phone||null),
        why_hot:lead.erased?null:(lead.why_hot||null),became_hot_at:lead.became_hot_at||null,
        replied_at:lead.replied_at||null,erased:Boolean(lead.erased),raw:lead,updated_at:new Date().toISOString()
      }));
      if(rows.length){
        const {error}=await supabase.from("explee_hot_leads").upsert(rows,{onConflict:"person_id"});
        if(error)throw error;
      }
    }
    const now=new Date().toISOString();
    const {error:stateWriteError}=await supabase.from("explee_hot_lead_sync_state").upsert({
      id:stateKey,cursor_at:newest||state?.cursor_at||since,last_checked_at:now,last_error:null,last_lead_count:all.length
    },{onConflict:"id"});
    if(stateWriteError)throw stateWriteError;
    console.log("Explee hot-lead sync completed:",all.length,"lead record(s).");
    return {ok:true,count:all.length,cursor:newest||state?.cursor_at||since};
  }catch(error){
    console.error("Explee hot-lead sync failed:",error.message||error);
    try{await supabase.from("explee_hot_lead_sync_state").upsert({
      id:stateKey,last_checked_at:new Date().toISOString(),last_error:String(error.message||error).slice(0,1000)
    },{onConflict:"id"});}catch(stateError){console.error("Could not record Explee sync error:",stateError.message||stateError);}
    return {ok:false,error:String(error.message||error)};
  }finally{expleeSyncInProgress=false;}
}

function startExpleeHotLeadSync(){
  if(expleeSyncTimerStarted)return;
  expleeSyncTimerStarted=true;
  if(!String(process.env.EXPLEE_API_KEY||"").trim()){
    console.log("Explee hot-lead sync is configured in code but waiting for EXPLEE_API_KEY in Render environment variables.");
    return;
  }
  setTimeout(()=>{void syncExpleeHotLeads();},15000).unref?.();
  setInterval(()=>{void syncExpleeHotLeads();},EXPLEE_SYNC_INTERVAL_MS).unref?.();
}



async function handleApi(req,res,url){
  if(req.method==="POST"&&url.pathname==="/api/intasend/webhook"){
    try{
      const payload=JSON.parse((await readBody(req))||"{}");
      if(String(payload.topic||"")!=="collection_event"||!intasend.challengeMatches(payload.challenge)){
        sendJson(res,401,{ok:false,error:"Invalid IntaSend webhook challenge or event topic."});return true;
      }
      const apiRef=String(payload.api_ref||"").trim();
      if(!apiRef){sendJson(res,400,{ok:false,error:"Payment reference is missing."});return true;}
      const eventState=String(payload.state||"").toUpperCase();
      if(eventState!=="COMPLETE"){sendJson(res,200,{ok:true,ignored:true,state:eventState});return true;}
      if(!supabaseConfigured){sendJson(res,503,{ok:false,error:"Payment database is unavailable."});return true;}
      const [purchaseResult,saleResult,teacherResult]=await Promise.all([
        supabase.from("purchases").select("*").eq("payment_reference",apiRef).maybeSingle(),
        supabase.from("published_book_sales").select("*").eq("payment_reference",apiRef).maybeSingle(),
        supabase.from("global_teachers").select("*").eq("payment_reference",apiRef).maybeSingle()
      ]);
      if(purchaseResult.error)throw purchaseResult.error;
      if(saleResult.error)throw saleResult.error;
      if(teacherResult.error)throw teacherResult.error;
      const purchase=purchaseResult.data,sale=saleResult.data,teacher=teacherResult.data;
      const target=purchase||sale||teacher;
      if(!target){sendJson(res,404,{ok:false,error:"Unknown CBE Nexus payment reference."});return true;}
      const checkoutId=String(payload.invoice_id||"").trim();
      if(!checkoutId){sendJson(res,400,{ok:false,error:"IntaSend invoice ID is missing."});return true;}
      const invoice=await intasend.getPaymentStatus(checkoutId,"invoice_id");
      const expected={apiRef,amount:Number(target.amount??target.payment_amount??2)};
      if(!intasend.matchesExpectedPayment(invoice,expected)){sendJson(res,400,{ok:false,error:"IntaSend payment details did not match the order."});return true;}
      const now=new Date().toISOString();
      if(purchase){
        let paidPurchase=purchase;
        if(!["paid","completed","success"].includes(String(purchase.status||"").toLowerCase())){
          const {data:updated,error}=await supabase.from("purchases").update({status:"paid",verified_at:now,result_code:0,result_desc:"IntaSend payment verified",mpesa_receipt:checkoutId,transaction_time:now}).eq("id",purchase.id).select("*").single();
          if(error)throw error;
          paidPurchase=updated;
        }
        // Always reconcile the earnings ledger, including webhook retries after
        // a payment was marked paid but the original ledger write failed.
        await recordSellerEarning(paidPurchase);
      }else if(sale){
        if(!["paid","completed","success"].includes(String(sale.status||"").toLowerCase())){
          const {error}=await supabase.from("published_book_sales").update({status:"paid",seller_amount:Math.round(Number(sale.amount)*70)/100,platform_amount:Math.round(Number(sale.amount)*30)/100,paid_at:now,updated_at:now}).eq("id",sale.id);
          if(error)throw error;
        }
      }else if(teacher.payment_status!=="paid"){
        const {error}=await supabase.from("global_teachers").update({payment_status:"paid",updated_at:now}).eq("id",teacher.id).eq("payment_reference",apiRef);
        if(error)throw error;
      }
      sendJson(res,200,{ok:true,accepted:true});return true;
    }catch(error){console.error("IntaSend webhook processing failed:",error);sendJson(res,500,{ok:false,error:"Webhook could not be processed."});return true;}
  }

  if((req.method==="GET"||req.method==="POST")&&url.pathname==="/api/admin/explee-hot-leads"){
    try{
      if(!verifyAdminSession(req)){sendJson(res,401,{ok:false,error:"Administrator sign-in required."});return true;}
      if(req.method==="POST"){
        const result=await syncExpleeHotLeads();
        if(!result.ok&&!result.skipped){sendJson(res,502,{ok:false,error:result.error||"Hot-lead sync failed."});return true;}
      }
      if(!supabaseConfigured){sendJson(res,503,{ok:false,error:"Supabase is not configured."});return true;}
      const stateKey="project-"+EXPLEE_PROJECT_ID+"-agent";
      const [{data:leads,error:leadsError},{data:syncState,error:syncError}]=await Promise.all([
        supabase.from("explee_hot_leads").select("person_id,campaign_id,name,email,job_title,company_name,company_domain,linkedin_url,country,phone,why_hot,became_hot_at,replied_at,erased,updated_at").eq("project_id",EXPLEE_PROJECT_ID).order("became_hot_at",{ascending:false}).limit(500),
        supabase.from("explee_hot_lead_sync_state").select("cursor_at,last_checked_at,last_error,last_lead_count").eq("id",stateKey).maybeSingle()
      ]);
      if(leadsError)throw leadsError;if(syncError)throw syncError;
      sendJson(res,200,{ok:true,leads:leads||[],sync:syncState||null,configured:Boolean(String(process.env.EXPLEE_API_KEY||"").trim())});return true;
    }catch(error){console.error("Admin Explee hot-lead request failed:",error);sendJson(res,500,{ok:false,error:"Could not load Explee hot leads. Confirm the Explee migration has been applied."});return true;}
  }

  // CBE Nexus Global Online Teaching Marketplace: public approved listings and private applications.
  // Aggregate-only country marketplace counts; never expose learner identities or contact details.
  if(req.method==="GET"&&url.pathname==="/api/global-country-stats"){
    try{
      if(!supabaseConfigured){sendJson(res,503,{ok:false,error:"Country marketplace statistics are temporarily unavailable."});return true;}
      const country=String(url.searchParams.get("country")||"").trim().slice(0,100);
      if(!country){sendJson(res,400,{ok:false,error:"A country is required."});return true;}
      const [{count:teacherCount,error:teacherError},{count:learnerCount,error:learnerError}]=await Promise.all([
        supabase.from("global_teachers").select("id",{count:"exact",head:true}).eq("status","approved").in("payment_status",["paid","waived"]).ilike("country",country),
        supabase.from("active_learner_requests").select("id",{count:"exact",head:true}).eq("status","active").ilike("learner_country",country)
      ]);
      if(teacherError)throw teacherError;if(learnerError)throw learnerError;
      sendJson(res,200,{ok:true,country,approvedTeachers:teacherCount||0,activeLearnerRequests:learnerCount||0});return true;
    }catch(error){console.error("Country marketplace statistics error:",error);sendJson(res,500,{ok:false,error:"Country marketplace statistics could not be loaded."});return true;}
  }
  // Public country-page learner cards: consented matching details only; never return guardian/contact data.
  if(req.method==="GET"&&url.pathname==="/api/public/active-learners"){
    try{
      if(!supabaseConfigured){sendJson(res,503,{ok:false,error:"Learner profiles are temporarily unavailable."});return true;}
      const country=String(url.searchParams.get("country")||"").trim().slice(0,100);
      if(!country){sendJson(res,400,{ok:false,error:"A country is required."});return true;}
      const {data,error}=await supabase.from("active_learner_requests")
        .select("learner_name,learner_country,education_level,subjects,curriculum,preferred_times,time_zone,lesson_mode,sessions_per_week,budget")
        .eq("status","active").ilike("learner_country",country).order("created_at",{ascending:false}).limit(100);
      if(error)throw error;
      const profiles=(data||[]).map(x=>{
        const parts=String(x.learner_name||"Learner").trim().split(/\\s+/).filter(Boolean);
        const displayName=parts.length>1?parts[0]+" "+parts[parts.length-1].slice(0,1)+".":(parts[0]||"Learner");
        return {display_name:displayName,learner_country:x.learner_country,education_level:x.education_level,subjects:x.subjects,curriculum:x.curriculum,preferred_times:x.preferred_times,time_zone:x.time_zone,lesson_mode:x.lesson_mode,sessions_per_week:x.sessions_per_week,budget:x.budget};
      });
      sendJson(res,200,{ok:true,country,profiles});return true;
    }catch(error){console.error("Public country learner profiles failed:",error);sendJson(res,500,{ok:false,error:"Learner profiles could not be loaded."});return true;}
  }
  if(req.method==="GET"&&url.pathname==="/api/global-teachers"){
    try{
      if(!supabaseConfigured){sendJson(res,503,{ok:false,error:"Teacher directory is temporarily unavailable because the database is not configured."});return true;}
      let q=supabase.from("global_teachers").select("id,full_name,country,languages,subjects,levels,curriculum,experience,qualifications,bio,hourly_rate,rate_currency,availability_times,listing_plan,promoted_until,verified_at,created_at").eq("status","approved").in("payment_status",["paid","waived"]).order("created_at",{ascending:false}).limit(100);
      const subject=String(url.searchParams.get("subject")||"").trim().slice(0,100);
      const level=String(url.searchParams.get("level")||"").trim().slice(0,100);
      const curriculum=String(url.searchParams.get("curriculum")||"").trim().slice(0,120);
      const language=String(url.searchParams.get("language")||"").trim().slice(0,100);
      const country=String(url.searchParams.get("country")||"").trim().slice(0,100);
      if(subject)q=q.ilike("subjects","%"+subject.replace(/[%_]/g,"")+"%");
      if(level)q=q.ilike("levels","%"+level.replace(/[%_]/g,"")+"%");
      if(curriculum)q=q.ilike("curriculum","%"+curriculum.replace(/[%_]/g,"")+"%");
      if(language)q=q.ilike("languages","%"+language.replace(/[%_]/g,"")+"%");
      if(country)q=q.ilike("country","%"+country.replace(/[%_]/g,"")+"%");
      const {data,error}=await q;if(error)throw error;
      const now=Date.now(),teachers=(data||[]).sort((a,b)=>{
        const ap=a.listing_plan!=="basic"&&a.promoted_until&&Date.parse(a.promoted_until)>now?1:0;
        const bp=b.listing_plan!=="basic"&&b.promoted_until&&Date.parse(b.promoted_until)>now?1:0;
        return bp-ap;
      });
      sendJson(res,200,{ok:true,teachers,count:teachers.length});return true;
    }catch(error){console.error("Global teacher directory lookup error:",error);sendJson(res,500,{ok:false,error:"Teacher profiles could not be loaded. Please try again."});return true;}
  }
  if(req.method==="POST"&&url.pathname==="/api/accounts/register"){
    try{
      const p=JSON.parse((await readBody(req))||"{}");
      const clean=(v,n=300)=>String(v??"").trim().slice(0,n);
      const fullName=clean(p.fullName,160),email=clean(p.email,254).toLowerCase(),phone=clean(p.phone,30),country=clean(p.country,100),language=clean(p.language,80),username=clean(p.username,100),password=String(p.password||"");
      if(!fullName||!email||!phone||!country||!language||!username||!password){sendJson(res,400,{ok:false,error:"Complete all registration fields."});return true;}
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){sendJson(res,400,{ok:false,error:"Enter a valid email address."});return true;}
      if(!/^[+0-9() -]{7,30}$/.test(phone)){sendJson(res,400,{ok:false,error:"Enter a valid phone number with country code."});return true;}
      if(password.length<12||password.length>200||!/[A-Za-z]/.test(password)||!/[0-9]/.test(password)){sendJson(res,400,{ok:false,error:"Use a password of at least 12 characters containing letters and numbers."});return true;}
      if(!supabaseConfigured){sendJson(res,503,{ok:false,error:"Registration is temporarily unavailable. Please try again later."});return true;}
      const {data,error}=await supabase.auth.admin.createUser({email,password,email_confirm:true,user_metadata:{full_name:fullName,phone,country,preferred_language:language,username,account_type:"general"}});
      if(error){const msg=String(error.message||"");const duplicate=/already|registered|exists/i.test(msg);sendJson(res,duplicate?409:400,{ok:false,error:duplicate?"An account with this email already exists. Try logging in.":"Account could not be created. "+msg.slice(0,220)});return true;}
      sendJson(res,201,{ok:true,message:"Your CBE Nexus account has been created. You can now log in without email confirmation.",user:{id:data.user.id,email:data.user.email,username}});
    }catch(error){console.error("General account registration error:",error);sendJson(res,500,{ok:false,error:"Registration could not be completed. Please try again."});}
    return true;
  }
  if(req.method==="POST"&&url.pathname==="/api/accounts/login"){
    try{
      const p=JSON.parse((await readBody(req))||"{}");
      const email=String(p.email||"").trim().toLowerCase(),password=String(p.password||"");
      if(!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)||!password){sendJson(res,400,{ok:false,error:"Enter your registered email and password."});return true;}
      if(!supabaseConfigured){sendJson(res,503,{ok:false,error:"Login is temporarily unavailable. Please try again later."});return true;}
      const {data,error}=await supabase.auth.signInWithPassword({email,password});
      if(error||!data?.user||!data?.session){sendJson(res,401,{ok:false,error:"Email or password is incorrect. If you forgot your password, use Forgot password."});return true;}
      sendJson(res,200,{ok:true,message:"You are signed in.",user:{id:data.user.id,email:data.user.email},session:{access_token:data.session.access_token,refresh_token:data.session.refresh_token,expires_at:data.session.expires_at,token_type:data.session.token_type}});
    }catch(error){console.error("General account login failed:",error);sendJson(res,500,{ok:false,error:"Login could not be completed. Please try again."});}
    return true;
  }
  if(req.method==="POST"&&url.pathname==="/api/accounts/forgot-password"){
    try{
      const p=JSON.parse((await readBody(req))||"{}");
      const email=String(p.email||"").trim().toLowerCase();
      if(!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)){sendJson(res,400,{ok:false,error:"Enter a valid email address."});return true;}
      if(!supabaseConfigured){sendJson(res,503,{ok:false,error:"Password reset is temporarily unavailable. Please try again later."});return true;}
      const {error}=await supabase.auth.resetPasswordForEmail(email,{redirectTo:"https://cbenexus.com/reset-password.html"});
      if(error)throw error;
      sendJson(res,200,{ok:true,message:"If an account exists for that email, a password-reset link will be sent. Please check your inbox and spam folder."});
    }catch(error){console.error("Account password reset request failed:",error);sendJson(res,200,{ok:true,message:"If an account exists for that email, a password-reset link will be sent. Please check your inbox and spam folder."});}
    return true;
  }
  if(req.method==="POST"&&url.pathname==="/api/accounts/reset-password"){
    try{
      const p=JSON.parse((await readBody(req))||"{}");
      const accessToken=String(p.accessToken||"").trim(),password=String(p.password||"");
      if(!accessToken){sendJson(res,400,{ok:false,error:"Your reset link is missing or expired. Request a new one."});return true;}
      if(password.length<12||password.length>200||!/[A-Za-z]/.test(password)||!/[0-9]/.test(password)){sendJson(res,400,{ok:false,error:"Use a password of at least 12 characters containing letters and numbers."});return true;}
      if(!supabaseConfigured){sendJson(res,503,{ok:false,error:"Password reset is temporarily unavailable. Please try again later."});return true;}
      const {data:authData,error:authError}=await supabase.auth.getUser(accessToken);
      if(authError||!authData?.user){sendJson(res,401,{ok:false,error:"Your reset link is invalid or expired. Request a new one."});return true;}
      const {error}=await supabase.auth.admin.updateUserById(authData.user.id,{password});
      if(error)throw error;
      sendJson(res,200,{ok:true,message:"Your password has been reset. You can now sign in with your new password."});
    }catch(error){console.error("Account password update failed:",error);sendJson(res,500,{ok:false,error:"Your password could not be reset. Request a new link and try again."});}
    return true;
  }
  if(req.method==="POST"&&url.pathname==="/api/global-teachers/register"){
    try{
      const p=JSON.parse((await readBody(req))||"{}");
      const clean=(v,n=500)=>String(v??"").trim().slice(0,n);
      const full_name=clean(p.name||p.full_name,160),email=clean(p.email,254).toLowerCase(),country=clean(p.country,100),accountPassword=String(p.password||"");
      const languages=clean(p.languages,300),subjects=clean(p.subjects,500),levels=clean(p.levels,160),curriculum=clean(p.curriculum,240);
      const experience=clean(p.experience,100),bio=clean(p.note||p.bio,2500),qualifications=clean(p.qualifications,1000);
      const preferredCountries=Array.isArray(p.preferredCountries)?[...new Set(p.preferredCountries.map(v=>clean(v,80)).filter(Boolean))].slice(0,10):[];
      const allowedAvailability=["Morning (6:00-10:00 AM)","Midmorning (10:00 AM-12:00 PM)","Afternoon (12:00-3:00 PM)","Evening (4:00-7:00 PM)"];
      const availability_times=Array.isArray(p.availabilityTimes)?[...new Set(p.availabilityTimes.map(v=>clean(v,80)).filter(v=>allowedAvailability.includes(v)))]:[];
      const hourlyRateRaw=p.hourlyRate===undefined||p.hourlyRate===null||String(p.hourlyRate).trim()===""?null:Number(p.hourlyRate);
      const hourly_rate=hourlyRateRaw===null?NaN:(Number.isFinite(hourlyRateRaw)&&hourlyRateRaw>0&&hourlyRateRaw<=1000000?hourlyRateRaw:NaN);
      const rate_currency=clean(p.rateCurrency||"USD",3).toUpperCase();
      if(!full_name||!email||!country||!languages||!subjects){sendJson(res,400,{ok:false,error:"Name, valid email, country, teaching languages and subjects are required."});return true;}
      if(accountPassword.length<12||accountPassword.length>200||!/[A-Za-z]/.test(accountPassword)||!/[0-9]/.test(accountPassword)){sendJson(res,400,{ok:false,error:"Create a password with at least 12 characters including letters and numbers."});return true;}
      if(Number.isNaN(hourly_rate)||!/^[A-Z]{3}$/.test(rate_currency)){sendJson(res,400,{ok:false,error:"Enter a valid hourly teaching charge greater than zero and select a valid three-letter currency code."});return true;}
      if(!availability_times.length){sendJson(res,400,{ok:false,error:"Select at least one teaching availability time window."});return true;}
      const photoMatch=String(p.passportPhoto||"").match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/);if(!photoMatch){sendJson(res,400,{ok:false,error:"A valid passport-size photo is required. Upload a JPG, PNG or WebP image."});return true;}const photoBytes=Buffer.from(photoMatch[2],"base64");if(!photoBytes.length||photoBytes.length>2*1024*1024){sendJson(res,400,{ok:false,error:"Passport photo must be no larger than 2 MB."});return true;}
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){sendJson(res,400,{ok:false,error:"Enter a valid email address."});return true;}
      if(String(p.website||"").trim()){sendJson(res,201,{ok:true,message:"Your teacher application has been received for review."});return true;}
      if(!supabaseConfigured){sendJson(res,503,{ok:false,error:"Teacher registration is temporarily unavailable because the database is not configured."});return true;}
      const password_hash=await hashPassword(accountPassword);
      const row={full_name,email,password_hash,country,preferred_countries:preferredCountries,availability_times,languages,subjects,levels,curriculum,experience,bio,qualifications,hourly_rate,rate_currency,status:"pending",payment_status:"unpaid",listing_plan:"basic",updated_at:new Date().toISOString()};
      const {data,error}=await supabase.from("global_teachers").insert(row).select("id,full_name,email,status,payment_status,created_at").single();
      if(error&&String(error.code)==="23505"){sendJson(res,409,{ok:false,error:"A teacher application with this email already exists. Contact info@cbenexus.co.ke if you need help updating it."});return true;}
      if(error)throw error;
      const photoExt=photoMatch[1]==="image/png"?"png":photoMatch[1]==="image/webp"?"webp":"jpg";const photoUpload=await uploadObject({grade:"global-teachers",subject:"passport-photos",type:"profile",fileName:`passport-${data.id}.${photoExt}`,resourceId:data.id,contentType:photoMatch[1]},photoBytes,photoBytes.length);const {error:photoSaveError}=await supabase.from("global_teachers").update({photo_url:photoUpload.key,updated_at:new Date().toISOString()}).eq("id",data.id);if(photoSaveError)throw photoSaveError;
      sendJson(res,201,{ok:true,application:{id:data.id,name:data.full_name,email:data.email,status:data.status,paymentStatus:data.payment_status},message:"Your teacher application and passport photo have been saved. It is pending review."});return true;
    }catch(error){console.error("Global teacher registration error:",error);sendJson(res,500,{ok:false,error:"Your teacher application could not be saved. Please try again later."});return true;}
  }
  if(req.method==="POST"&&url.pathname==="/api/global-teachers/login"){
    try{if(!supabaseConfigured){sendJson(res,503,{ok:false,error:"Teacher sign-in is unavailable."});return true;}const p=JSON.parse((await readBody(req))||"{}"),email=String(p.email||"").trim().toLowerCase(),password=String(p.password||"");if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||!password){sendJson(res,400,{ok:false,error:"Enter your registered email and password."});return true;}const {data:t,error}=await supabase.from("global_teachers").select("id,full_name,email,status,payment_status,password_hash").eq("email",email).maybeSingle();if(error)throw error;if(!t||!t.password_hash||!(await verifyPassword(password,t.password_hash))){sendJson(res,401,{ok:false,error:"Email or password is incorrect."});return true;}if(t.status!=="approved"||!["paid","waived"].includes(String(t.payment_status||""))){sendJson(res,403,{ok:false,error:"Access requires an approved application and verified registration payment."});return true;}res.setHeader("Set-Cookie",teacherSessionCookie(createTeacherSession(t.id)));sendJson(res,200,{ok:true,teacher:{id:t.id,name:t.full_name,email:t.email}});return true;}catch(e){console.error("Teacher login failed:",e);sendJson(res,500,{ok:false,error:"Teacher sign-in failed."});return true;}
  }
  if(req.method==="POST"&&url.pathname==="/api/global-teachers/logout"){res.setHeader("Set-Cookie","__Host-cbe_teacher_session=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0");sendJson(res,200,{ok:true});return true;}
  if(req.method==="GET"&&url.pathname==="/api/global-teachers/session"){try{const t=await eligibleTeacher(req);if(!t){res.setHeader("Set-Cookie","__Host-cbe_teacher_session=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0");sendJson(res,401,{ok:false,error:"Approved, payment-verified teacher sign-in required."});return true;}sendJson(res,200,{ok:true,teacher:{id:t.id,name:t.full_name,email:t.email}});return true;}catch(e){console.error("Teacher session check failed:",e);sendJson(res,500,{ok:false,error:"Could not verify teacher session."});return true;}}
  if(req.method==="POST"&&url.pathname==="/api/active-learner-requests/submit"){
    try{
      if(!supabaseConfigured){sendJson(res,503,{ok:false,error:"Learner request form is temporarily unavailable."});return true;}
      const p=JSON.parse((await readBody(req))||"{}"),clean=(v,n=500)=>String(v??"").trim().slice(0,n);
      const row={learner_name:clean(p.learnerName,120),guardian_name:clean(p.guardianName,120),contact_email:clean(p.email,254).toLowerCase(),contact_phone:clean(p.phone,40),learner_country:clean(p.country,100),education_level:clean(p.level,100),subjects:clean(p.subjects,500),curriculum:clean(p.curriculum,160),preferred_times:clean(p.times,300),time_zone:clean(p.timeZone,100),lesson_mode:clean(p.lessonMode,40)||"Online",sessions_per_week:clean(p.sessionsPerWeek,40),budget:clean(p.budget,100),learner_notes:clean(p.notes,1500),status:"pending"};
      if(!row.learner_name||!row.guardian_name||!row.contact_email||!row.contact_phone||!row.learner_country||!row.education_level||!row.subjects||!row.preferred_times){sendJson(res,400,{ok:false,error:"Please complete all required learner and parent/guardian contact fields, country, level, subjects and preferred times."});return true;}
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(row.contact_email)){sendJson(res,400,{ok:false,error:"Enter a valid parent/guardian email address."});return true;}
      if(row.contact_phone.replace(/[\s()+.-]/g,"").length<9){sendJson(res,400,{ok:false,error:"Enter a valid parent/guardian phone number."});return true;}
      const {data,error}=await supabase.from("active_learner_requests").insert(row).select("id,education_level,learner_country,subjects,status,created_at").single();
      if(error)throw error;
      sendJson(res,201,{ok:true,message:"Learner request submitted. CBE Nexus will review it before it appears on the teacher board.",request:data});return true;
    }catch(e){console.error("Public learner request submission failed:",e);sendJson(res,500,{ok:false,error:"Learner request could not be saved. Please try again later."});return true;}
  }
  if(req.method==="GET"&&url.pathname==="/api/admin/active-learner-requests"){
    try{
      if(!verifyAdminSession(req)){sendJson(res,401,{ok:false,error:"Administrator sign-in required."});return true;}
      const {data,error}=await supabase.from("active_learner_requests").select("id,learner_name,learner_country,education_level,subjects,curriculum,preferred_times,time_zone,lesson_mode,sessions_per_week,budget,learner_notes,status,created_at,updated_at").order("created_at",{ascending:false}).limit(500);
      if(error)throw error;sendJson(res,200,{ok:true,requests:data||[]});return true;
    }catch(e){console.error("Admin learner request list failed:",e);sendJson(res,500,{ok:false,error:"Could not load learner requests. Check the Supabase migration."});return true;}
  }
  if(req.method==="POST"&&url.pathname==="/api/admin/active-learner-requests/status"){
    try{
      if(!verifyAdminSession(req)){sendJson(res,401,{ok:false,error:"Administrator sign-in required."});return true;}
      const p=JSON.parse((await readBody(req))||"{}"),id=String(p.id||"").trim(),status=String(p.status||"");
      if(!/^[0-9a-f-]{36}$/i.test(id)||!["pending","active","closed","filled"].includes(status)){sendJson(res,400,{ok:false,error:"Choose a valid learner request and status."});return true;}
      const {data,error}=await supabase.from("active_learner_requests").update({status,updated_at:new Date().toISOString()}).eq("id",id).select("id,status").single();
      if(error)throw error;sendJson(res,200,{ok:true,request:data});return true;
    }catch(e){console.error("Admin learner request status update failed:",e);sendJson(res,500,{ok:false,error:"Could not update learner request."});return true;}
  }
  if(req.method==="GET"&&url.pathname==="/api/public-learner-opportunities"){
    try{
      if(!supabaseConfigured){sendJson(res,503,{ok:false,error:"Learner opportunities are temporarily unavailable."});return true;}
      // Read every published record in pages so the global board is not capped
      // at the first 500 learners. Only non-identifying matching fields are public.
      const requests=[];
      const pageSize=500;
      for(let from=0;from<10000;from+=pageSize){
        const {data,error}=await supabase.from("active_learner_requests")
          .select("id,learner_country,education_level,subjects,curriculum,preferred_times,time_zone,lesson_mode,sessions_per_week,budget,created_at")
          .eq("status","active").order("created_at",{ascending:false}).range(from,from+pageSize-1);
        if(error)throw error;
        const page=data||[];
        requests.push(...page);
        if(page.length<pageSize)break;
      }
      sendJson(res,200,{ok:true,requests,total:requests.length});return true;
    }catch(e){console.error("Public learner opportunities lookup failed:",e);sendJson(res,500,{ok:false,error:"Learner opportunities could not be loaded."});return true;}
  }
  if(req.method==="GET"&&url.pathname==="/api/active-learner-requests"){try{const t=await eligibleTeacher(req);if(!t){sendJson(res,401,{ok:false,error:"Approved, payment-verified teacher sign-in required."});return true;}const {data,error}=await supabase.from("active_learner_requests").select("id,learner_name,learner_country,education_level,subjects,curriculum,preferred_times,time_zone,lesson_mode,learner_notes,created_at,status").eq("status","active").order("created_at",{ascending:false}).limit(200);if(error)throw error;sendJson(res,200,{ok:true,requests:data||[]});return true;}catch(e){console.error("Learner board lookup failed:",e);sendJson(res,500,{ok:false,error:"Learner requests unavailable. Check the Supabase migration."});return true;}}
  if(req.method==="POST"&&url.pathname==="/api/active-learner-requests"){try{if(!verifyAdminSession(req)){sendJson(res,403,{ok:false,error:"Only administrators can publish learner requests."});return true;}const p=JSON.parse((await readBody(req))||"{}"),clean=(v,n=500)=>String(v??"").trim().slice(0,n);const row={learner_name:clean(p.learnerName,120),guardian_name:clean(p.guardianName,120),contact_email:clean(p.email,254).toLowerCase(),contact_phone:clean(p.phone,40),learner_country:clean(p.country,100),education_level:clean(p.level,100),subjects:clean(p.subjects,500),curriculum:clean(p.curriculum,160),preferred_times:clean(p.times,300),time_zone:clean(p.timeZone,100),lesson_mode:clean(p.lessonMode,40)||"Online",sessions_per_week:clean(p.sessionsPerWeek,40),budget:clean(p.budget,100),learner_notes:clean(p.notes,1500),status:"active"};if(!row.learner_name||!row.learner_country||!row.education_level||!row.subjects||!row.preferred_times){sendJson(res,400,{ok:false,error:"Name, country, level, subjects and preferred times are required."});return true;}const {data,error}=await supabase.from("active_learner_requests").insert(row).select("*").single();if(error)throw error;sendJson(res,201,{ok:true,request:data});return true;}catch(e){console.error("Learner request save failed:",e);sendJson(res,500,{ok:false,error:"Learner request could not be saved."});return true;}}
  // Paystack hosted checkout for the one-time USD $2 teacher listing fee.
  if(req.method==="POST"&&url.pathname==="/api/global-teachers/checkout"){
    try{
      if(!supabaseConfigured){sendJson(res,503,{ok:false,error:"Teacher checkout is temporarily unavailable."});return true;}
      const p=JSON.parse((await readBody(req))||"{}"),id=String(p.applicationId||"").trim();
      if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)){sendJson(res,400,{ok:false,error:"A valid teacher application reference is required."});return true;}
      const {data:teacher,error}=await supabase.from("global_teachers").select("id,full_name,email,status,payment_status,listing_plan,payment_reference").eq("id",id).maybeSingle();if(error)throw error;
      if(!teacher){sendJson(res,404,{ok:false,error:"Teacher application not found."});return true;}
      if(teacher.payment_status==="paid"){sendJson(res,409,{ok:false,error:"This application already has a verified payment."});return true;}
      if(teacher.listing_plan!=="basic"){sendJson(res,400,{ok:false,error:"This checkout is only for the $2 Basic Listing."});return true;}
      const reference="CBET-"+crypto.randomBytes(18).toString("hex"),origin=String(process.env.PUBLIC_SITE_URL||"https://cbenexus.com").replace(/\/$/,"");
      const checkout=await intasend.createCheckout({email:teacher.email,amount:2,currency:"USD",apiRef:reference,redirectUrl:origin+"/online-teaching.html?checkout=global-teacher&reference="+encodeURIComponent(reference)});
      const {error:updateError}=await supabase.from("global_teachers").update({payment_status:"pending",payment_reference:reference,intasend_checkout_id:checkout.checkoutId,intasend_signature:checkout.signature,updated_at:new Date().toISOString()}).eq("id",teacher.id);if(updateError)throw updateError;
      sendJson(res,200,{ok:true,checkoutUrl:checkout.checkoutUrl,reference,amount:2,currency:"USD"});return true;
    }catch(error){console.error("Global teacher IntaSend checkout initialization error:",error);sendJson(res,502,{ok:false,error:"Secure checkout could not be started. Please try again or contact info@cbenexus.co.ke."});return true;}
  }
  if(req.method==="GET"&&url.pathname==="/api/global-teachers/checkout/verify"){
    try{
      if(!supabaseConfigured){sendJson(res,503,{ok:false,error:"Payment verification is temporarily unavailable."});return true;}
      const reference=String(url.searchParams.get("reference")||"").trim();
      if(!/^CBET-[a-f0-9]{36}$/i.test(reference)){sendJson(res,400,{ok:false,error:"Invalid payment reference."});return true;}
      const {data:teacher,error}=await supabase.from("global_teachers").select("id,full_name,email,status,payment_status,payment_reference,intasend_checkout_id,intasend_signature").eq("payment_reference",reference).maybeSingle();if(error)throw error;
      if(!teacher){sendJson(res,404,{ok:false,error:"No application matches this payment reference."});return true;}
      if(teacher.payment_status==="paid"){sendJson(res,200,{ok:true,paid:true,message:"Payment has already been verified. Your application still requires administrator review."});return true;}
      const invoice=await intasend.getCheckoutDetails(teacher.intasend_checkout_id,teacher.intasend_signature);
      if(!intasend.matchesExpectedPayment(invoice,{apiRef:reference,amount:2})){
        sendJson(res,200,{ok:true,paid:false,status:String(invoice?.state||invoice?.status||"pending"),message:"Payment is not yet verified. Your application will remain unpublished."});return true;
      }
      const {data:updated,error:updateError}=await supabase.from("global_teachers").update({payment_status:"paid",updated_at:new Date().toISOString()}).eq("id",teacher.id).eq("payment_reference",reference).select("id,full_name,status,payment_status").single();if(updateError)throw updateError;
      sendJson(res,200,{ok:true,paid:true,application:{id:updated.id,name:updated.full_name,status:updated.status,paymentStatus:updated.payment_status},message:"Payment verified. Your teacher application is now awaiting administrator review."});return true;
    }catch(error){console.error("Global teacher IntaSend payment verification error:",error);sendJson(res,500,{ok:false,error:"Payment verification failed. Contact info@cbenexus.co.ke if you were charged."});return true;}
  }
  if(req.method==="GET"&&url.pathname==="/api/admin/global-teachers"){
    if(!verifyAdminSession(req)){sendJson(res,401,{ok:false,error:"Admin login required."});return true;}
    try{if(!supabaseConfigured){sendJson(res,503,{ok:false,error:"Supabase is not configured."});return true;}const status=String(url.searchParams.get("status")||"").trim();let q=supabase.from("global_teachers").select("*").order("created_at",{ascending:false}).limit(500);if(["pending","approved","rejected","suspended"].includes(status))q=q.eq("status",status);const {data,error}=await q;if(error)throw error;sendJson(res,200,{ok:true,teachers:data||[]});}
    catch(error){console.error("Admin global teacher lookup error:",error);sendJson(res,500,{ok:false,error:"Teacher applications could not be loaded."});}return true;
  }
  if(req.method==="POST"&&url.pathname==="/api/admin/global-teachers/status"){
    if(!verifyAdminSession(req)){sendJson(res,401,{ok:false,error:"Admin login required."});return true;}
    try{const p=JSON.parse((await readBody(req))||"{}"),id=String(p.id||"").trim(),status=String(p.status||"").trim(),payment_status=String(p.paymentStatus||"").trim();if(!id||!["pending","approved","rejected","suspended"].includes(status)){sendJson(res,400,{ok:false,error:"A teacher ID and valid review status are required."});return true;}const patch={status,updated_at:new Date().toISOString()};if(payment_status){if(!["unpaid","pending","paid","waived","refunded"].includes(payment_status)){sendJson(res,400,{ok:false,error:"Invalid payment status."});return true;}patch.payment_status=payment_status;}if(status==="approved"&&!payment_status){sendJson(res,400,{ok:false,error:"Set payment status to paid or waived before approving a public listing."});return true;}if(!supabaseConfigured){sendJson(res,503,{ok:false,error:"Supabase is not configured."});return true;}const {data,error}=await supabase.from("global_teachers").update(patch).eq("id",id).select("id,full_name,status,payment_status,updated_at").single();if(error)throw error;sendJson(res,200,{ok:true,teacher:data});}
    catch(error){console.error("Admin global teacher moderation error:",error);sendJson(res,500,{ok:false,error:"Teacher application could not be updated."});}return true;
  }
  if(req.method==="GET"&&url.pathname==="/api/resource-updates/unsubscribe"){
    const email=String(url.searchParams.get("email")||"").trim().toLowerCase(),token=String(url.searchParams.get("token")||""),expected=resourceUnsubscribeToken(email);
    if(!email||!expected||!safeEqual(token,expected)){sendJson(res,400,{ok:false,error:"This unsubscribe link is invalid or expired."});return true;}
    if(!supabaseConfigured){sendJson(res,503,{ok:false,error:"Unsubscribe is temporarily unavailable. Please contact info@cbenexus.co.ke."});return true;}
    const {error}=await supabase.from("resource_subscribers").update({unsubscribed_at:new Date().toISOString()}).eq("email",email);
    if(error){console.error("Resource update unsubscribe error:",error);sendJson(res,503,{ok:false,error:"We could not process your request. Please contact info@cbenexus.co.ke."});return true;}
    res.writeHead(200,{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store"});
    res.end("<!doctype html><html><head><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>Unsubscribed | CBE Nexus</title></head><body style=\"font-family:Arial,sans-serif;max-width:600px;margin:60px auto;padding:24px;color:#1f2937\"><h1>You have been unsubscribed</h1><p>You will no longer receive CBE Nexus resource update emails at this address.</p><p><a href=\"/\">Return to CBE Nexus</a></p></body></html>");return true;
  }
  if(req.method==="POST"&&url.pathname==="/api/resource-updates/subscribe"){
    let p={};try{p=JSON.parse((await readBody(req))||"{}");}catch{sendJson(res,400,{ok:false,error:"Please submit a valid subscription form."});return true;}
    const email=String(p.email||"").trim().toLowerCase();
    const name=String(p.name||"").trim().slice(0,100);
    const source=String(p.source||"/").trim().slice(0,300);
    if(String(p.website||"").trim()){sendJson(res,200,{ok:true,message:"Thank you for your interest in CBE Nexus updates."});return true;}
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>254||p.consent!==true){sendJson(res,400,{ok:false,error:"Enter a valid email address and confirm your consent."});return true;}
    if(!supabaseConfigured){sendJson(res,503,{ok:false,error:"Subscriptions are temporarily unavailable. Please try again later."});return true;}
    try{
      const {error}=await supabase.from("resource_subscribers").upsert({email,name:name||null,source,consent:true,updated_at:new Date().toISOString()},{onConflict:"email",ignoreDuplicates:true});
      if(error)throw error;
      sendJson(res,201,{ok:true,message:"You're subscribed! We'll send new CBE Nexus resource updates to your email."});
    }catch(error){console.error("Resource update subscription error:",error);sendJson(res,503,{ok:false,error:"We couldn't save your subscription just now. Please try again later."});}
    return true;
  }
  if(req.method==="GET"&&url.pathname==="/api/admin/ad-revenue"){
    if(!verifyAdminSession(req)){sendJson(res,401,{ok:false,error:"Admin login required."});return true;}
    try{sendJson(res,200,await getAdRevenueDashboard());}
    catch(error){console.error("Ad revenue dashboard error:",error);sendJson(res,503,{ok:false,error:error.message||"Ad revenue data unavailable.",configured:Boolean(String(process.env.GA4_PROPERTY_ID||"").trim()&&String(process.env.GA4_SERVICE_ACCOUNT_JSON||"").trim())});}
    return true;
  }
  if(req.method==="GET"&&url.pathname==="/api/analytics/config"){
    sendJson(res,200,{ok:true,googleAnalyticsId:String(process.env.GA_MEASUREMENT_ID||"").trim(),clarityProjectId:String(process.env.CLARITY_PROJECT_ID||"").trim()});
    return true;
  }
  if(req.method==="GET"&&url.pathname==="/api/grade10-national-schools"){
    try{const schools=await getGrade10NationalSchools();sendJson(res,200,{ok:true,schools,count:schools.length,source:"Ministry/KNEC senior-school list",officialSource:GRADE10_OFFICIAL_SOURCE,lastVerified:"2026-10-08"});}catch(error){console.error("Grade 10 national school source error:",error);sendJson(res,503,{ok:false,error:"The national Grade 10 school dataset is temporarily unavailable."});}return true;
  }
  if(req.method==="GET"&&url.pathname==="/api/schools"){
    try{sendJson(res,200,{ok:true,schools:await getSchoolDirectory(false)});}catch(error){console.error("School directory lookup error:",error);sendJson(res,500,{ok:false,error:"School directory could not be loaded."});}return true;
  }
  if(req.method==="POST"&&url.pathname==="/api/schools/advertise"){
    try{const payload=JSON.parse((await readBody(req))||"{}");const result=await submitSchoolDirectory(payload);sendJson(res,201,{ok:true,message:"School and vacancy submitted for review.",school:result.school,vacancy:result.vacancy});}catch(error){sendJson(res,400,{ok:false,error:error.message||"School submission failed."});}return true;
  }
  if(req.method==="GET"&&url.pathname==="/api/admin/schools"){
    if(!verifyAdminSession(req)){sendJson(res,401,{ok:false,error:"Admin authentication required."});return true;}
    try{sendJson(res,200,{ok:true,schools:await getSchoolDirectory(true)});}catch(error){sendJson(res,500,{ok:false,error:"School directory could not be loaded."});}return true;
  }
  if(req.method==="POST"&&url.pathname==="/api/admin/school-status"){
    if(!verifyAdminSession(req)){sendJson(res,401,{ok:false,error:"Admin authentication required."});return true;}
    try{
      const p=JSON.parse((await readBody(req))||"{}"),id=String(p.id||""),status=["pending","published","rejected"].includes(String(p.status))?String(p.status):"pending";
      if(!id)throw new Error("School id is required.");
      if(supabaseConfigured){const {error}=await supabase.from("schools").update({status,updated_at:new Date().toISOString()}).eq("id",id);if(error)throw error;sendJson(res,200,{ok:true});return true;}
      const rows=await readJsonStore("schools.json"),next=rows.map(x=>String(x.id)===id?{...x,status,updated_at:new Date().toISOString()}:x);await fs.writeFile(path.join(DATA_DIR,"schools.json"),JSON.stringify(next,null,2));sendJson(res,200,{ok:true});
    }catch(error){sendJson(res,400,{ok:false,error:error.message||"Status update failed."});}return true;
  }
  if(req.method==="POST"&&url.pathname==="/api/admin/school-vacancy-status"){
    if(!verifyAdminSession(req)){sendJson(res,401,{ok:false,error:"Admin authentication required."});return true;}
    try{const p=JSON.parse((await readBody(req))||"{}"),id=String(p.id||""),status=["pending","published","rejected"].includes(String(p.status))?String(p.status):"pending";if(!id)throw new Error("Vacancy id is required.");
      if(supabaseConfigured){const {error}=await supabase.from("school_vacancies").update({status,updated_at:new Date().toISOString()}).eq("id",id);if(error)throw error;sendJson(res,200,{ok:true});return true;}
      const rows=await readJsonStore("school-vacancies.json"),next=rows.map(x=>String(x.id)===id?{...x,status,updated_at:new Date().toISOString()}:x);await fs.writeFile(path.join(DATA_DIR,"school-vacancies.json"),JSON.stringify(next,null,2));sendJson(res,200,{ok:true});
    }catch(error){sendJson(res,400,{ok:false,error:error.message||"Vacancy status update failed."});}return true;
  }
  if(req.method==="POST"&&url.pathname==="/api/admin/school-delete"){
    if(!verifyAdminSession(req)){sendJson(res,401,{ok:false,error:"Admin authentication required."});return true;}
    try{const p=JSON.parse((await readBody(req))||"{}"),id=String(p.id||"");if(!id)throw new Error("School id is required.");
      if(supabaseConfigured){const {error}=await supabase.from("schools").delete().eq("id",id);if(error)throw error;sendJson(res,200,{ok:true});return true;}
      const schools=await readJsonStore("schools.json"),vacancies=await readJsonStore("school-vacancies.json");await fs.writeFile(path.join(DATA_DIR,"schools.json"),JSON.stringify(schools.filter(x=>String(x.id)!==id),null,2));await fs.writeFile(path.join(DATA_DIR,"school-vacancies.json"),JSON.stringify(vacancies.filter(x=>String(x.school_id)!==id),null,2));sendJson(res,200,{ok:true});
    }catch(error){sendJson(res,400,{ok:false,error:error.message||"School deletion failed."});}return true;
  }
  if(req.method==="POST"&&url.pathname==="/api/admin/school-vacancy-delete"){
    if(!verifyAdminSession(req)){sendJson(res,401,{ok:false,error:"Admin authentication required."});return true;}
    try{const p=JSON.parse((await readBody(req))||"{}"),id=String(p.id||"");if(!id)throw new Error("Vacancy id is required.");
      if(supabaseConfigured){const {error}=await supabase.from("school_vacancies").delete().eq("id",id);if(error)throw error;sendJson(res,200,{ok:true});return true;}
      const rows=await readJsonStore("school-vacancies.json");await fs.writeFile(path.join(DATA_DIR,"school-vacancies.json"),JSON.stringify(rows.filter(x=>String(x.id)!==id),null,2));sendJson(res,200,{ok:true});
    }catch(error){sendJson(res,400,{ok:false,error:error.message||"Vacancy deletion failed."});}return true;
  }
  if(req.method==="GET"&&url.pathname==="/api/career-country-profile"){
    try{
      const slug=String(url.searchParams.get("slug")||"").toLowerCase(),countries=await getGlobalCountryRegistry();
      const country=countries.find(item=>String(item.slug).toLowerCase()===slug);
      if(!country){sendJson(res,404,{ok:false,error:"Country not found."});return true;}
      const profiles=await getCountrySeoProfiles().catch(()=>({})),p=profiles[slug]||{};
      const cleanList=items=>(Array.isArray(items)?items:[]).filter(x=>x&&x.url&&/^https:\/\//i.test(String(x.url))).slice(0,6).map(x=>({name:String(x.name||x.label||"Official reference").slice(0,180),type:String(x.type||"").slice(0,240),url:String(x.url)}));
      sendJson(res,200,{ok:true,country:{name:country.name,slug:country.slug},profile:{authority:String(p.authority||"").slice(0,1000),qualificationRequirements:String(p.qualificationRequirements||p.teacher_registration||"").slice(0,1600),curriculum:String(p.curriculum||"").slice(0,1000),officialLanguages:String(p.officialLanguages||"").slice(0,700),teachers:cleanList(p.teachers),jobs:cleanList(p.jobs),sources:cleanList(p.sources)}});
    }catch(error){sendJson(res,500,{ok:false,error:"Country career guidance is temporarily unavailable."});}
    return true;
  }
  if(req.method==="POST"&&url.pathname==="/api/cv/refine"){
    try{
      const payload=JSON.parse((await readBody(req))||"{}");
      if(!String(payload.jobTitle||"").trim()||!String(payload.country||"").trim()){sendJson(res,400,{ok:false,error:"Job title and country are required."});return true;}
      const refined=await refineCvWithSmartEditor(payload);
      sendJson(res,200,{ok:true,refined});
    }catch(error){
      console.error("CV refinement error:",error);
      sendJson(res,503,{ok:false,error:error.code==="OPENAI_NOT_CONFIGURED"?"AI CV Generator is not configured yet. Please ask the CBE Nexus administrator to configure the OpenAI API key.":"The AI CV refinement service is temporarily unavailable. Please try again."});
    }
    return true;
  }
  if(req.method==="GET"&&url.pathname==="/api/affiliate-products"){
    const products=await readJsonStore("affiliate-products.json");
    sendJson(res,200,{ok:true,products:products.filter(p=>p.active!==false)});
    return true;
  }
  if(req.method==="GET"&&url.pathname==="/api/admin/affiliate-products"){
    if(!verifyAdminSession(req)){sendJson(res,401,{ok:false,error:"Admin login required."});return true;}
    sendJson(res,200,{ok:true,products:await readJsonStore("affiliate-products.json")});
    return true;
  }
  if(req.method==="POST"&&url.pathname==="/api/admin/affiliate-product"){
    if(!verifyAdminSession(req)){sendJson(res,401,{ok:false,error:"Admin login required."});return true;}
    const p=JSON.parse((await readBody(req))||"{}"), title=String(p.title||"").trim(), urlValue=String(p.url||"").trim();
    if(!title||!urlValue){sendJson(res,400,{ok:false,error:"Product title and affiliate link are required."});return true;}
    const items=await readJsonStore("affiliate-products.json");
    const item={id:String(p.id||"affiliate-"+Date.now()),title,category:String(p.category||"Other").trim(),description:String(p.description||"").trim(),merchant:String(p.merchant||"Partner").trim(),url:urlValue,image:String(p.image||"").trim(),price:String(p.price||"").trim(),commission:String(p.commission||"").trim(),label:String(p.label||"Shop now").trim(),active:p.active!==false,updatedAt:new Date().toISOString()};
    const next=[item,...items.filter(x=>String(x.id)!==item.id)];
    await fs.writeFile(path.join(DATA_DIR,"affiliate-products.json"),JSON.stringify(next,null,2));
    sendJson(res,200,{ok:true,product:item});
    return true;
  }
  if(req.method==="POST"&&url.pathname==="/api/admin/affiliate-product-delete"){
    if(!verifyAdminSession(req)){sendJson(res,401,{ok:false,error:"Admin login required."});return true;}
    const p=JSON.parse((await readBody(req))||"{}"),id=String(p.id||"").trim(),items=await readJsonStore("affiliate-products.json");
    await fs.writeFile(path.join(DATA_DIR,"affiliate-products.json"),JSON.stringify(items.filter(x=>String(x.id)!==id),null,2));
    sendJson(res,200,{ok:true,deletedId:id});
    return true;
  }

  if(req.method==="GET"&&url.pathname==="/api/opportunities"){
    try{sendJson(res,200,{ok:true,opportunities:await getOpportunities(false)});}
    catch(error){console.error("Opportunities lookup error:",error);sendJson(res,500,{ok:false,error:"Opportunities could not be loaded."});} return true;
  }
  if(req.method==="GET"&&url.pathname==="/api/admin/opportunities"){
    if(!verifyAdminSession(req)){sendJson(res,401,{ok:false,error:"Admin login required."});return true;}
    try{sendJson(res,200,{ok:true,opportunities:await getOpportunities(true)});}
    catch(error){sendJson(res,500,{ok:false,error:"Opportunities could not be loaded."});} return true;
  }
  if(req.method==="POST"&&url.pathname==="/api/admin/opportunity"){
    if(!verifyAdminSession(req)){sendJson(res,401,{ok:false,error:"Admin login required."});return true;}
    try{const item=await saveOpportunity(JSON.parse((await readBody(req))||"{}"));sendJson(res,201,{ok:true,opportunity:item});}
    catch(error){sendJson(res,400,{ok:false,error:error.message||"Opportunity could not be saved."});} return true;
  }
  if(req.method==="POST"&&url.pathname==="/api/admin/opportunity-delete"){
    if(!verifyAdminSession(req)){sendJson(res,401,{ok:false,error:"Admin login required."});return true;}
    const p=JSON.parse((await readBody(req))||"{}"),id=String(p.id||"").trim();
    if(!id){sendJson(res,400,{ok:false,error:"Opportunity ID is required."});return true;}
    if(supabaseConfigured){try{const {error}=await supabase.from("scholarship_opportunities").delete().eq("id",id);if(!error){sendJson(res,200,{ok:true,deletedId:id});return true;}}catch(error){console.warn("Supabase opportunity delete failed:",error.message||error);}}
    const rows=await readJsonStore("scholarship-opportunities.json");await fs.writeFile(path.join(DATA_DIR,"scholarship-opportunities.json"),JSON.stringify(rows.filter(x=>String(x.id)!==id),null,2));
    sendJson(res,200,{ok:true,deletedId:id});return true;
  }
  if(req.method==="GET"&&url.pathname==="/api/vacancies"){
    res.setHeader("Cache-Control","no-store, no-cache, must-revalidate");
    const requestOrigin=String(req.headers.origin||"");
    const allowedVacancyOrigins=["https://cbenexus.com","https://www.cbenexus.com","https://cbenexus.co.ke","https://www.cbenexus.co.ke"];
    if(allowedVacancyOrigins.includes(requestOrigin)){res.setHeader("Access-Control-Allow-Origin",requestOrigin);res.setHeader("Vary","Origin");}
    try{sendJson(res,200,{ok:true,vacancies:await getTeachingVacancies()});}
    catch(error){console.error("Teaching vacancies lookup error:",error);sendJson(res,500,{ok:false,error:"Teaching vacancies could not be loaded."});}
    return true;
  }
  if(req.method==="POST"&&url.pathname==="/api/vacancy-applications"){
    try{
      if(!supabaseConfigured){sendJson(res,503,{ok:false,error:"The application service is not configured yet. Please contact CBE Nexus support."});return true;}
      const p=JSON.parse((await readBody(req))||"{}");
      const clean=(v,n=500)=>String(v??"").trim().slice(0,n);
      if(clean(p.website,200)){sendJson(res,200,{ok:true,applicationId:""});return true;}
      const vacancyId=clean(p.vacancyId,160),name=clean(p.applicantName,120),email=clean(p.applicantEmail,254).toLowerCase(),phone=clean(p.applicantPhone,40),country=clean(p.applicantCountry,100),qualification=clean(p.qualification,240),experience=clean(p.experience,240),message=clean(p.message,3000);
      if(!vacancyId||!name||!/^\S+@\S+\.\S+$/.test(email)||!phone||!country||!qualification||!experience){sendJson(res,400,{ok:false,error:"Complete all required applicant details and provide a valid email address."});return true;}
      const vacancies=await getTeachingVacancies(),vacancy=vacancies.find(v=>String(v.id)===vacancyId);
      if(!vacancy){sendJson(res,404,{ok:false,error:"This vacancy is no longer available. Refresh the jobs page and try again."});return true;}
      const fileName=clean(p.cvFileName,180),contentType=clean(p.cvContentType,120).toLowerCase(),base64=String(p.cvBase64||"");
      const ext=(fileName.match(/\.([a-z0-9]{1,8})$/i)||[])[1]?.toLowerCase()||"";
      if(!["pdf","doc","docx"].includes(ext)){sendJson(res,400,{ok:false,error:"Upload your CV as a PDF, DOC or DOCX file."});return true;}
      if(!base64||base64.length>7*1024*1024||!/^[A-Za-z0-9+/]+={0,2}$/.test(base64)){sendJson(res,400,{ok:false,error:"CV file is missing, invalid or exceeds the 5 MB limit."});return true;}
      const bytes=Buffer.from(base64,"base64");
      if(!bytes.length||bytes.length>5*1024*1024){sendJson(res,400,{ok:false,error:"CV file must be 5 MB or smaller."});return true;}
      const allowedTypes=new Set(["application/pdf","application/msword","application/vnd.openxmlformats-officedocument.wordprocessingml.document","application/octet-stream"]);
      if(contentType&&!allowedTypes.has(contentType)){sendJson(res,400,{ok:false,error:"The uploaded CV file type is not supported."});return true;}
      const expectedType=ext==="pdf"?"application/pdf":ext==="doc"?"application/msword":"application/vnd.openxmlformats-officedocument.wordprocessingml.document";
      if(ext==="pdf"&&bytes.subarray(0,5).toString("ascii")!=="%PDF-"){sendJson(res,400,{ok:false,error:"The uploaded file does not appear to be a valid PDF."});return true;}
      const stored=await uploadObject({grade:"vacancy-applications",subject:vacancyId,type:"applicant-cv",fileName,contentType:expectedType},bytes,bytes.length);
      const row={vacancy_id:vacancyId,vacancy_title:clean(vacancy.title,220),employer:clean(vacancy.school,220),applicant_name:name,applicant_email:email,applicant_phone:phone,applicant_country:country,qualification,experience,cover_message:message,cv_file_name:fileName,cv_content_type:expectedType,cv_storage_key:stored.key,status:"received",created_at:new Date().toISOString()};
      const {data,error}=await supabase.from("vacancy_applications").insert(row).select("id,created_at").single();
      if(error){try{await deleteObject(stored.key);}catch(cleanupError){console.warn("Could not remove unlinked vacancy CV:",cleanupError.message||cleanupError);}throw error;}
      let notificationSent=false;
      if(String(process.env.RESEND_API_KEY||"").trim()){
        try{
        const recipient=firstEnv("VACANCY_APPLICATIONS_EMAIL","ADMIN_EMAIL")||"info@cbenexus.co.ke";
        const sender=firstEnv("RESEND_FROM_EMAIL")||"CBE Nexus <info@cbenexus.co.ke>";
        const cvUrl=await createDownloadUrl(stored.key,fileName);
        const esc=resourceEmailEscape;
        const html="<div style=\"font-family:Arial,sans-serif;max-width:680px;margin:auto;line-height:1.6;color:#172033\"><h2>New CBE Nexus vacancy application</h2><p><b>Vacancy:</b> "+esc(vacancy.title)+"</p><p><b>Employer:</b> "+esc(vacancy.school)+"</p><p><b>Applicant:</b> "+esc(name)+"</p><p><b>Email:</b> "+esc(email)+"</p><p><b>Phone:</b> "+esc(phone)+"</p><p><b>Country:</b> "+esc(country)+"</p><p><b>Qualification:</b> "+esc(qualification)+"</p><p><b>Experience:</b> "+esc(experience)+"</p><p><b>Cover message:</b><br>"+esc(message||"Not provided")+"</p><p><a href=\""+esc(cvUrl)+"\">Download applicant CV / credentials</a> (private link expires in 30 minutes)</p><p>Application ID: "+esc(data.id)+"</p></div>";
        const mail=await fetch("https://api.resend.com/emails",{method:"POST",headers:{"Authorization":"Bearer "+String(process.env.RESEND_API_KEY).trim(),"Content-Type":"application/json"},body:JSON.stringify({from:sender,to:[recipient],reply_to:email,subject:"New application: "+clean(vacancy.title,120)+" — "+name,html,text:"New CBE Nexus vacancy application\nVacancy: "+vacancy.title+"\nEmployer: "+vacancy.school+"\nApplicant: "+name+"\nEmail: "+email+"\nPhone: "+phone+"\nCountry: "+country+"\nQualification: "+qualification+"\nExperience: "+experience+"\nCV: "+cvUrl+"\nApplication ID: "+data.id})});
        if(!mail.ok){const detail=await mail.text().catch(()=>"");console.warn("Vacancy application email notification failed:",mail.status,detail.slice(0,400));}else notificationSent=true;
        const ackHtml="<p>Hello "+esc(name)+",</p><p>CBE Nexus has received your application for <b>"+esc(vacancy.title)+"</b> at "+esc(vacancy.school)+". Your application reference is <b>"+esc(data.id)+"</b>. Our team will review your submission and contact you using the details you provided.</p><p>Thank you,<br>CBE Nexus Careers</p>";
        try{await fetch("https://api.resend.com/emails",{method:"POST",headers:{"Authorization":"Bearer "+String(process.env.RESEND_API_KEY).trim(),"Content-Type":"application/json"},body:JSON.stringify({from:sender,to:[email],subject:"We received your CBE Nexus application",html:ackHtml,text:"CBE Nexus received your application for "+vacancy.title+". Reference: "+data.id+". Our team will contact you using your supplied details."})});}catch(mailError){console.warn("Applicant acknowledgement email failed:",mailError.message||mailError);}
        }catch(notificationError){console.error("Vacancy application saved, but email notification failed:",notificationError.message||notificationError);}
      }else console.warn("Vacancy application saved, but email notifications are disabled because RESEND_API_KEY is not configured.");
      sendJson(res,201,{ok:true,applicationId:data.id,notificationSent,message:"Application received by CBE Nexus."});return true;
    }catch(error){console.error("CBE Nexus vacancy application submission failed:",error);sendJson(res,500,{ok:false,error:"We could not save your application. Please try again or contact info@cbenexus.co.ke."});return true;}
  }
  if(req.method==="GET"&&url.pathname==="/api/admin/vacancy-applications"){
    if(!verifyAdminSession(req)){sendJson(res,401,{ok:false,error:"Admin login required."});return true;}
    try{const {data,error}=await supabase.from("vacancy_applications").select("id,vacancy_id,vacancy_title,employer,applicant_name,applicant_email,applicant_phone,applicant_country,qualification,experience,cover_message,cv_file_name,cv_storage_key,status,created_at").order("created_at",{ascending:false}).limit(300);if(error)throw error;const applications=await Promise.all((data||[]).map(async a=>({...a,cv_download_url:await createDownloadUrl(a.cv_storage_key,a.cv_file_name)})));sendJson(res,200,{ok:true,applications});return true;}catch(error){console.error("Admin vacancy applications lookup failed:",error);sendJson(res,500,{ok:false,error:"Could not load vacancy applications. Check the vacancy application database migration."});return true;}
  }
  if(req.method==="POST"&&url.pathname==="/api/admin/vacancy"){if(!verifyAdminSession(req)){sendJson(res,401,{ok:false,error:"Admin login required."});return true;}try{const item=await saveTeachingVacancy(JSON.parse((await readBody(req))||"{}"));sendJson(res,201,{ok:true,vacancy:item});}catch(error){sendJson(res,400,{ok:false,error:error.message||"Vacancy could not be saved."});}return true;}
  if(req.method==="POST"&&url.pathname==="/api/admin/vacancy-delete"){if(!verifyAdminSession(req)){sendJson(res,401,{ok:false,error:"Admin login required."});return true;}const p=JSON.parse((await readBody(req))||"{}"),id=String(p.id||"").trim();if(!id){sendJson(res,400,{ok:false,error:"Vacancy ID is required."});return true;}if(supabaseConfigured){try{const {error}=await supabase.from("teaching_vacancies").update({status:"deleted",updated_at:new Date().toISOString()}).eq("id",id);if(!error){sendJson(res,200,{ok:true,deletedId:id});return true;}}catch(error){console.warn("Supabase vacancy delete failed:",error.message||error);}}const items=await readJsonStore("teaching-vacancies.json"),next=items.map(x=>x.id===id?{...x,status:"deleted",updatedAt:new Date().toISOString()}:x);await fs.writeFile(path.join(DATA_DIR,"teaching-vacancies.json"),JSON.stringify(next,null,2));sendJson(res,200,{ok:true,deletedId:id});return true;}
  if(req.method==="GET"&&url.pathname==="/api/ai-courses"){
    try{sendJson(res,200,{ok:true,courses:await getAICourses(false)});}
    catch(error){console.error("AI courses lookup error:",error);sendJson(res,500,{ok:false,error:"AI courses could not be loaded."});}
    return true;
  }
  if(req.method==="GET"&&url.pathname==="/api/admin/ai-courses"){
    if(!verifyAdminSession(req)){sendJson(res,401,{ok:false,error:"Admin login required."});return true;}
    try{sendJson(res,200,{ok:true,courses:await getAICourses(true)});}
    catch(error){console.error("Admin AI courses lookup error:",error);sendJson(res,500,{ok:false,error:"AI courses could not be loaded."});}
    return true;
  }
  if(req.method==="POST"&&url.pathname==="/api/admin/ai-course"){
    if(!verifyAdminSession(req)){sendJson(res,401,{ok:false,error:"Admin login required."});return true;}
    try{const item=await saveAICourse(JSON.parse((await readBody(req))||"{}"));sendJson(res,201,{ok:true,course:item});}
    catch(error){sendJson(res,400,{ok:false,error:error.message||"AI course could not be saved."});}
    return true;
  }
  if(req.method==="POST"&&url.pathname==="/api/admin/ai-course-delete"){
    if(!verifyAdminSession(req)){sendJson(res,401,{ok:false,error:"Admin login required."});return true;}
    const p=JSON.parse((await readBody(req))||"{}"),id=String(p.id||"").trim();
    if(!id){sendJson(res,400,{ok:false,error:"Course ID is required."});return true;}
    if(supabaseConfigured){
      try{const {error}=await supabase.from("ai_courses").delete().eq("id",id);if(!error){sendJson(res,200,{ok:true,deletedId:id});return true;}}
      catch(error){console.warn("Supabase AI course delete failed:",error.message||error);}
    }
    const rows=await readJsonStore("ai-courses.json");
    await fs.writeFile(path.join(DATA_DIR,"ai-courses.json"),JSON.stringify(rows.filter(x=>String(x.id)!==id),null,2));
    sendJson(res,200,{ok:true,deletedId:id});return true;
  }

  // ---------------- BLOG PUBLISHING SYSTEM ----------------
  function blogSlug(value){
    return String(value||"").trim().toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g,"").replace(/[\s_-]+/g,"-").replace(/^-+|-+$/g,"").slice(0,140);
  }
  function cleanBlogHtml(value){
    let html=String(value||"").trim().slice(0,120000);
    html=html.replace(/<\s*(script|style|iframe|object|embed|form|input|button|textarea|select)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi,"");
    html=html.replace(/\son[a-z]+\s*=\s*(["']).*?\1/gi,"");
    html=html.replace(/javascript\s*:/gi,"");
    return html;
  }
  function blogRowFromPayload(p, existing=null){
    const title=String(p.title||existing?.title||"").trim().slice(0,220);
    const slug=blogSlug(p.slug||existing?.slug||title);
    const status=["draft","published"].includes(String(p.status||existing?.status||"draft").toLowerCase())?String(p.status||existing?.status||"draft").toLowerCase():"draft";
    const now=new Date().toISOString();
    return {
      id:String(p.id||existing?.id||"BLOG-"+Date.now()+"-"+crypto.randomBytes(4).toString("hex").toUpperCase()),
      title,slug,category:String(p.category||existing?.category||"CBC/CBE").trim().slice(0,80),
      excerpt:String(p.excerpt||existing?.excerpt||"").trim().slice(0,500),
      content:cleanBlogHtml(p.content||existing?.content||""),
      featured_image:String(p.featuredImage||p.featured_image||existing?.featured_image||existing?.featuredImage||"").trim().slice(0,1000),
      keywords:String(p.keywords||existing?.keywords||"").trim().slice(0,1000),
      seo_title:String(p.seoTitle||p.seo_title||existing?.seo_title||existing?.seoTitle||title).trim().slice(0,220),
      meta_description:String(p.metaDescription||p.meta_description||existing?.meta_description||existing?.metaDescription||p.excerpt||existing?.excerpt||"").trim().slice(0,320),
      author:String(p.author||existing?.author||"CBE Nexus").trim().slice(0,120),
      status,
      published_at:status==="published"?(existing?.published_at||existing?.publishedAt||now):null,
      created_at:existing?.created_at||existing?.createdAt||now,
      updated_at:now
    };
  }
  function blogPayloadFromRow(r){
    return {id:r.id,title:r.title,slug:r.slug,category:r.category||"CBC/CBE",excerpt:r.excerpt||"",content:r.content||"",
      featuredImage:r.featured_image||r.featuredImage||"",keywords:r.keywords||"",seoTitle:r.seo_title||r.seoTitle||r.title,
      metaDescription:r.meta_description||r.metaDescription||r.excerpt||"",author:r.author||"CBE Nexus",status:r.status||"draft",
      publishedAt:r.published_at||r.publishedAt||null,createdAt:r.created_at||r.createdAt||null,updatedAt:r.updated_at||r.updatedAt||null};
  }
  async function getBlogPosts(includeDrafts=false){
    if(supabaseConfigured){
      try{
        let q=supabase.from("blog_posts").select("*").order("created_at",{ascending:false}).limit(500);
        if(!includeDrafts)q=q.eq("status","published");
        const {data,error}=await q;if(error)throw error;
        if((data||[]).length)return (data||[]).map(blogPayloadFromRow);
        const seedRows=await readJsonStore("blog-posts.json");
        return seedRows.filter(x=>includeDrafts||x.status==="published").map(blogPayloadFromRow);
      }catch(error){console.warn("Supabase blog lookup failed:",error.message||error);}
    }
    const rows=await readJsonStore("blog-posts.json");
    return rows.filter(x=>includeDrafts||x.status==="published").map(blogPayloadFromRow);
  }
  if(req.method==="GET"&&url.pathname==="/api/blog/posts"){
    try{sendJson(res,200,{ok:true,posts:await getBlogPosts(false)});}
    catch(error){console.error("Public blog lookup error:",error);sendJson(res,500,{ok:false,error:"Blog posts could not be loaded."});}
    return true;
  }
  if(req.method==="GET"&&url.pathname.startsWith("/api/blog/post/")){
    const slug=decodeURIComponent(url.pathname.slice("/api/blog/post/".length)).trim();
    if(!slug){sendJson(res,400,{ok:false,error:"Article slug is required."});return true;}
    try{
      let post=null;
      if(supabaseConfigured){const {data,error}=await supabase.from("blog_posts").select("*").eq("slug",slug).eq("status","published").maybeSingle();if(error)throw error;post=data?blogPayloadFromRow(data):null;}
      else {const row=(await readJsonStore("blog-posts.json")).find(x=>x.slug===slug&&x.status==="published");post=row?blogPayloadFromRow(row):null;}
      if(!post){sendJson(res,404,{ok:false,error:"Article not found."});return true;}
      sendJson(res,200,{ok:true,post});
    }catch(error){console.error("Public blog article error:",error);sendJson(res,500,{ok:false,error:"Article could not be loaded."});}
    return true;
  }
  if(req.method==="GET"&&url.pathname==="/api/admin/blog/posts"){
    if(!verifyAdminSession(req)){sendJson(res,401,{ok:false,error:"Admin login required."});return true;}
    try{sendJson(res,200,{ok:true,posts:await getBlogPosts(true),storage:supabaseConfigured?"supabase":"local"});}
    catch(error){sendJson(res,500,{ok:false,error:"Blog articles could not be loaded."});}
    return true;
  }
  if(req.method==="POST"&&url.pathname==="/api/admin/blog/post"){
    if(!verifyAdminSession(req)){sendJson(res,401,{ok:false,error:"Admin login required."});return true;}
    try{
      const p=JSON.parse((await readBody(req))||"{}");
      if(String(p.title||"").trim().length<3||String(p.content||"").trim().length<20){sendJson(res,400,{ok:false,error:"Article title and content are required."});return true;}
      let existing=null;
      if(p.id&&supabaseConfigured){const {data,error}=await supabase.from("blog_posts").select("*").eq("id",String(p.id)).maybeSingle();if(error)throw error;existing=data;}
      else if(p.id)existing=(await readJsonStore("blog-posts.json")).find(x=>String(x.id)===String(p.id))||null;
      const row=blogRowFromPayload(p,existing);
      if(supabaseConfigured){
        const {data,error}=await supabase.from("blog_posts").upsert(row,{onConflict:"id"}).select("*").single();
        if(error)throw error;
        const publishedPost=blogPayloadFromRow(data);
        if(String(publishedPost.status)==="published") notifyIndexNow(req,[seo.base(req).replace(/\/$/,"")+"/blog-article.html?slug="+encodeURIComponent(String(publishedPost.slug||"")),seo.base(req).replace(/\/$/,"")+"/blog.html",seo.base(req).replace(/\/$/,"")+"/sitemap.xml"]).catch(()=>{});
        sendJson(res,200,{ok:true,post:publishedPost,storage:"supabase"});return true;
      }
      const rows=await readJsonStore("blog-posts.json");
      await fs.writeFile(path.join(DATA_DIR,"blog-posts.json"),JSON.stringify([row,...rows.filter(x=>x.id!==row.id)],null,2));
      const publishedPost=blogPayloadFromRow(row);
      if(String(publishedPost.status)==="published") notifyIndexNow(req,[seo.base(req).replace(/\/$/,"")+"/blog-article.html?slug="+encodeURIComponent(String(publishedPost.slug||"")),seo.base(req).replace(/\/$/,"")+"/blog.html",seo.base(req).replace(/\/$/,"")+"/sitemap.xml"]).catch(()=>{});
      sendJson(res,200,{ok:true,post:publishedPost,storage:"local"});
    }catch(error){console.error("Admin blog save error:",error);sendJson(res,500,{ok:false,error:error.message||"Article could not be saved. If Supabase is enabled, run the blog schema SQL first."});}
    return true;
  }
  if(req.method==="POST"&&url.pathname==="/api/admin/blog/delete"){
    if(!verifyAdminSession(req)){sendJson(res,401,{ok:false,error:"Admin login required."});return true;}
    try{
      const p=JSON.parse((await readBody(req))||"{}"),id=String(p.id||"").trim();
      if(!id){sendJson(res,400,{ok:false,error:"Article ID is required."});return true;}
      if(supabaseConfigured){const {error}=await supabase.from("blog_posts").delete().eq("id",id);if(error)throw error;sendJson(res,200,{ok:true,deletedId:id});return true;}
      const rows=await readJsonStore("blog-posts.json");await fs.writeFile(path.join(DATA_DIR,"blog-posts.json"),JSON.stringify(rows.filter(x=>String(x.id)!==id),null,2));sendJson(res,200,{ok:true,deletedId:id});
    }catch(error){console.error("Admin blog delete error:",error);sendJson(res,500,{ok:false,error:"Article could not be deleted."});}
    return true;
  }
  if(req.method==="POST"&&url.pathname==="/api/admin/blog/image"){
    if(!verifyAdminSession(req)){sendJson(res,401,{ok:false,error:"Admin login required."});return true;}
    const fileName=String(req.headers["x-blog-file-name"]||"blog-image").trim(),contentType=String(req.headers["content-type"]||"application/octet-stream").trim();
    const allowed=["image/jpeg","image/png","image/webp","image/gif"];
    if(!allowed.includes(contentType)){sendJson(res,400,{ok:false,error:"Only JPG, PNG, WebP or GIF images are allowed."});return true;}
    if(Number(req.headers["content-length"]||0)>8*1024*1024){sendJson(res,413,{ok:false,error:"Blog image is too large. Maximum size is 8 MB."});return true;}
    try{
      const body=await readBinaryBody(req,8*1024*1024);if(!body.length){sendJson(res,400,{ok:false,error:"Image file is empty."});return true;}
      const id="BLOGIMG-"+Date.now()+"-"+crypto.randomBytes(4).toString("hex");
      const uploaded=await uploadObject({grade:"Blog",subject:"CBE Nexus Blog",type:"Featured Image",fileName:Date.now()+"-"+fileName,resourceId:id,contentType},body);
      sendJson(res,200,{ok:true,key:uploaded.key,featuredImage:"/api/blog/image?key="+encodeURIComponent(uploaded.key)});
    }catch(error){console.error("Blog image upload error:",error);sendJson(res,500,{ok:false,error:"Blog image upload failed."});}
    return true;
  }
  if(req.method==="GET"&&url.pathname==="/api/blog/image"){
    const key=String(url.searchParams.get("key")||"").trim();
    if(!key||!key.startsWith("resources/Blog/")){sendJson(res,400,{ok:false,error:"Invalid blog image key."});return true;}
    try{const target=await createDownloadUrl(key);res.writeHead(302,{Location:target,"Cache-Control":"public, max-age=300"});res.end();}
    catch(error){sendJson(res,404,{ok:false,error:"Blog image could not be opened."});}
    return true;
  }
  // Public website ratings: persistent in Supabase when configured, with local fallback.
  if(req.method==="GET"&&url.pathname==="/api/ratings"){
    try{
      const visitorId=String(url.searchParams.get("visitorId")||"").trim();
      if(supabaseConfigured){
        const {data,error}=await supabase.from("website_ratings").select("rating,visitor_id").eq("site_key","cbe-nexus");
        if(error)throw error;
        const rows=data||[],sum=rows.reduce((s,x)=>s+Number(x.rating||0),0),mine=visitorId?(rows.find(x=>String(x.visitor_id)===visitorId)?.rating||0):0;
        sendJson(res,200,{ok:true,average:rows.length?sum/rows.length:0,count:rows.length,myRating:Number(mine)||0});
        return true;
      }
      const rows=await readJsonStore("website-ratings.json"),sum=rows.reduce((s,x)=>s+Number(x.rating||0),0),mine=visitorId?(rows.find(x=>String(x.visitorId)===visitorId)?.rating||0):0;
      sendJson(res,200,{ok:true,average:rows.length?sum/rows.length:0,count:rows.length,myRating:Number(mine)||0});
    }catch(error){console.error("Ratings lookup error:",error);sendJson(res,500,{ok:false,error:"Ratings could not be loaded."});}
    return true;
  }
  if(req.method==="POST"&&url.pathname==="/api/ratings"){
    try{
      const p=JSON.parse((await readBody(req))||"{}"),rating=Math.round(Number(p.rating)),visitorId=String(p.visitorId||"").trim().slice(0,120);
      if(!Number.isInteger(rating)||rating<1||rating>5||!visitorId){sendJson(res,400,{ok:false,error:"A rating from 1 to 5 and a visitor ID are required."});return true;}
      if(supabaseConfigured){
        const {error}=await supabase.from("website_ratings").upsert({site_key:"cbe-nexus",visitor_id:visitorId,rating},{onConflict:"site_key,visitor_id"});
        if(error)throw error;
        const {data,error:readError}=await supabase.from("website_ratings").select("rating").eq("site_key","cbe-nexus");
        if(readError)throw readError;
        const rows=data||[],sum=rows.reduce((s,x)=>s+Number(x.rating||0),0);
        sendJson(res,200,{ok:true,average:rows.length?sum/rows.length:0,count:rows.length,myRating:rating});return true;
      }
      const rows=await readJsonStore("website-ratings.json"),i=rows.findIndex(x=>String(x.visitorId)===visitorId);
      const item={id:i>=0?rows[i].id:"rating-"+Date.now()+"-"+crypto.randomBytes(3).toString("hex"),siteKey:"cbe-nexus",visitorId,rating,updatedAt:new Date().toISOString()};
      if(i>=0)rows[i]=item;else rows.unshift(item);
      await fs.writeFile(path.join(DATA_DIR,"website-ratings.json"),JSON.stringify(rows,null,2));
      const sum=rows.reduce((s,x)=>s+Number(x.rating||0),0);
      sendJson(res,200,{ok:true,average:rows.length?sum/rows.length:0,count:rows.length,myRating:rating});
    }catch(error){console.error("Rating save error:",error);sendJson(res,500,{ok:false,error:"Rating could not be saved."});}
    return true;
  }

  // Public learner-facing question bank. Only published questions are exposed.
  if(req.method==="GET"&&url.pathname==="/api/interactive-questions"){
    const questions=await readInteractiveQuestionRows();
    sendJson(res,200,{ok:true,questions:questions.filter(q=>q&&q.published!==false).map(q=>({id:q.id,country:q.country||"Kenya",curriculum:q.curriculum||"Kenya CBC/CBE",grade:q.grade,subject:q.subject,strand:q.strand||"All Topics",question:q.question,options:q.options,correctIndex:Number(q.correctIndex),explanation:q.explanation||"",imageUrl:q.imageUrl||"",imageData:q.imageData||"",imageAlt:q.imageAlt||q.question||"",createdAt:q.createdAt||null}))});
    return true;
  }
  // Admin-only management endpoints for the isolated Interactive Questions module.
  if(req.method==="GET"&&url.pathname==="/api/admin/interactive-questions"){
    if(!verifyAdminSession(req)){sendJson(res,401,{ok:false,error:"Admin login required."});return true;}
    const questions=await readInteractiveQuestionRows();
    sendJson(res,200,{ok:true,questions:questions.filter(Boolean)});
    return true;
  }
  if(req.method==="POST"&&url.pathname==="/api/admin/interactive-questions/generate"){
    if(!verifyAdminSession(req)){sendJson(res,401,{ok:false,error:"Admin login required."});return true;}
    try{
      const p=JSON.parse((await readBody(req))||"{}");
      const country=String(p.country||"").trim().slice(0,100), curriculum=String(p.curriculum||"").trim().slice(0,120), grade=String(p.grade||"").trim().slice(0,60), subject=String(p.subject||"").trim().slice(0,100), topic=String(p.topic||"All syllabus topics").trim().slice(0,180);
      const count=Math.max(1,Math.min(10,Number(p.count)||5));
      if(!country||!curriculum||!grade||!subject){sendJson(res,400,{ok:false,error:"Select country, curriculum, level and subject first."});return true;}
      const apiKey=String(process.env.OPENAI_API_KEY||"").trim();
      if(!apiKey){sendJson(res,503,{ok:false,error:"AI generation is not configured. Add OPENAI_API_KEY to Render environment variables."});return true;}
      const model=String(process.env.OPENAI_MODEL||"gpt-6-luna").trim();
      const messages=[
        {role:"system",content:"You are an expert international school assessment writer. Generate original, curriculum-aligned multiple-choice questions only. Do not claim questions are past-paper questions. Create higher-order questions testing application, analysis, evaluation and problem-solving, not mere recall. Each item must have exactly four plausible options, exactly one correct answer, and a clear explanation. Avoid ambiguity, factual errors and duplicate questions. If exact syllabus detail is not supplied, use broadly accepted age-appropriate subject knowledge and label the topic as a suggested topic; do not invent official syllabus claims. Return valid JSON only: {questions:[{question:string,options:[string,string,string,string],correctIndex:0|1|2|3,explanation:string,topic:string,difficulty:\"Moderate\"|\"Challenging\"}]}."},
        {role:"user",content:JSON.stringify({task:"Create "+count+" original high-order MCQs",country,curriculum,level:grade,subject,topic,requirements:"Age-appropriate, culturally neutral, accurate, four options, one answer, explanation. Spread difficulty across moderate and challenging."})}
      ];
      const https=require("https");
      const result=await new Promise((resolve,reject)=>{const req=https.request("https://api.openai.com/v1/chat/completions",{method:"POST",headers:{"Authorization":"Bearer "+apiKey,"Content-Type":"application/json"}},res=>{let data="";res.on("data",d=>data+=d);res.on("end",()=>{try{resolve({status:res.statusCode||500,data:JSON.parse(data)})}catch{resolve({status:res.statusCode||500,data:{}})}})});req.on("error",reject);req.write(JSON.stringify({model,messages,response_format:{type:"json_object"},temperature:0.4}));req.end();});
      if(result.status<200||result.status>=300)throw new Error("AI question generation service returned an error.");
      const raw=String(result.data?.choices?.[0]?.message?.content||"");let parsed;try{parsed=JSON.parse(raw)}catch{throw new Error("AI returned invalid question data.");}
      const generated=Array.isArray(parsed.questions)?parsed.questions.slice(0,count):[];
      if(!generated.length)throw new Error("No valid MCQs were generated.");
      await ensureDataDir();const rows=await readJsonStore("interactive-questions.json");const saved=[];
      for(const q of generated){
        const question=String(q.question||"").trim(),options=Array.isArray(q.options)?q.options.map(x=>String(x||"").trim()):[],correctIndex=Number(q.correctIndex);
        if(!question||options.length!==4||options.some(x=>!x)||![0,1,2,3].includes(correctIndex)||!String(q.explanation||"").trim())continue;
        const norm=question.toLowerCase().replace(/\\s+/g," ");
        if(rows.some(x=>x&&String(x.country||"").toLowerCase()===country.toLowerCase()&&String(x.curriculum||"").toLowerCase()===curriculum.toLowerCase()&&x.grade===grade&&String(x.subject||"").toLowerCase()===subject.toLowerCase()&&String(x.question||"").toLowerCase().replace(/\\s+/g," ")===norm))continue;
        const item={id:"iq-"+Date.now()+"-"+Math.random().toString(36).slice(2,8),country,curriculum,grade,subject,strand:String(q.topic||topic).slice(0,140),question,options,correctIndex,explanation:String(q.explanation).slice(0,2000),imageUrl:"",imageData:"",imageAlt:question,published:true,createdAt:new Date().toISOString(),updatedAt:new Date().toISOString(),difficulty:String(q.difficulty||"Challenging")};
        if(supabaseConfigured){const {error}=await supabase.from("interactive_questions").insert(interactiveQuestionToDb(item));if(error)throw error;}
        rows.unshift(item);saved.push(item);
      }
      if(!saved.length)throw new Error("Generated questions were duplicates or failed validation. Try again with a different topic.");
      await fs.writeFile(path.join(DATA_DIR,"interactive-questions.json"),JSON.stringify(rows.slice(0,5000),null,2));
      const known=Array.isArray(interactiveQuestionLastKnownGood)?interactiveQuestionLastKnownGood:[];
      interactiveQuestionLastKnownGood=[...saved,...known].slice(0,5000);
      sendJson(res,201,{ok:true,generated:saved.length,questions:saved,message:"Generated MCQs saved to the selected question bank."});
    }catch(error){console.error("MCQ generation error:",error);sendJson(res,500,{ok:false,error:error.message||"MCQ generation failed."});}
    return true;
  }
  if(req.method==="POST"&&url.pathname==="/api/admin/interactive-questions"){
    if(!verifyAdminSession(req)){sendJson(res,401,{ok:false,error:"Admin login required."});return true;}
    try{
      const p=JSON.parse((await readBody(req))||"{}");
      const country=String(p.country||"Kenya").trim().slice(0,100)||"Kenya";
      const curriculum=String(p.curriculum||"Kenya CBC/CBE").trim().slice(0,120)||"Kenya CBC/CBE";
      const grade=String(p.grade||"").trim().slice(0,60);
      const subject=String(p.subject||"").trim().slice(0,100);
      const strand=String(p.strand||"All Topics").trim().slice(0,140)||"All Topics";
      const question=String(p.question||"").trim().slice(0,20000);
      const options=Array.isArray(p.options)?p.options.map(x=>String(x||"").trim().slice(0,1500)):[];
      const correctIndex=Number(p.correctIndex);
      const explanation=String(p.explanation||"").trim().slice(0,2000);
      const imageUrl=String(p.imageUrl||"").trim().slice(0,2000);
      const imageData=String(p.imageData||"").trim();
      const imageAlt=String(p.imageAlt||question).trim().slice(0,200);
      if(imageUrl&&!/^https:\/\//i.test(imageUrl)){sendJson(res,400,{ok:false,error:"Image URL must use HTTPS."});return true;}
      if(imageData&&(!/^data:image\/(?:png|jpeg|gif|webp|svg\+xml);base64,[A-Za-z0-9+/=\r\n]+$/.test(imageData)||imageData.length>1400000)){sendJson(res,400,{ok:false,error:"Image attachment must be a supported image under 1 MB."});return true;}
      if(!grade||!subject){sendJson(res,400,{ok:false,error:"Choose a country, curriculum, level and subject."});return true;}
      if(!subject||!question||options.length!==4||options.some(x=>!x)||![0,1,2,3].includes(correctIndex)){sendJson(res,400,{ok:false,error:"Enter a subject, question, four answer options and a valid correct answer."});return true;}
      await ensureDataDir();
      const rows=await readJsonStore("interactive-questions.json");
      const normalized=question.toLowerCase().replace(/\s+/g," ");
      let duplicate=rows.find(q=>q&&String(q.country||"Kenya").toLowerCase()===country.toLowerCase()&&String(q.curriculum||"Kenya CBC/CBE").toLowerCase()===curriculum.toLowerCase()&&q.grade===grade&&String(q.subject||"").toLowerCase()===subject.toLowerCase()&&String(q.question||"").toLowerCase().replace(/\s+/g," ")===normalized);
      if(!duplicate&&supabaseConfigured){
        const {data:existing,error:duplicateError}=await supabase.from("interactive_questions").select("question").eq("country",country).eq("curriculum",curriculum).eq("grade",grade).eq("subject",subject);
        if(duplicateError) throw duplicateError;
        duplicate=(existing||[]).find(q=>String(q.question||"").toLowerCase().replace(/\s+/g," ")===normalized);
      }
      if(duplicate){sendJson(res,409,{ok:false,error:"A matching question already exists for this grade and subject."});return true;}
      const item={id:"iq-"+Date.now()+"-"+Math.random().toString(36).slice(2,8),country,curriculum,grade,subject,strand,question,options,correctIndex,explanation,imageUrl,imageData,imageAlt,published:true,createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()};
      if(supabaseConfigured){
        const {error}=await supabase.from("interactive_questions").insert(interactiveQuestionToDb(item));
        if(error) throw error;
        // Verify the shared database write before telling the admin it is published.
        const {data:saved,error:verifyError}=await supabase.from("interactive_questions").select("id,published").eq("id",item.id).maybeSingle();
        if(verifyError) throw verifyError;
        if(!saved||saved.published!==true) throw new Error("Question save could not be verified in the shared question bank.");
      }
      rows.unshift(item);
      await fs.writeFile(path.join(DATA_DIR,"interactive-questions.json"),JSON.stringify(rows.slice(0,5000),null,2));
      // Keep the in-process fallback current as well, so a short Supabase outage
      // immediately after publishing does not hide this newly saved question.
      const known=Array.isArray(interactiveQuestionLastKnownGood)?interactiveQuestionLastKnownGood:[];
      interactiveQuestionLastKnownGood=[item,...known.filter(q=>q&&String(q.id)!==String(item.id))].slice(0,5000);
      sendJson(res,201,{ok:true,question:item,message:"Question published and verified in the shared question bank."});
    }catch(error){console.error("Interactive question publish error:",error);sendJson(res,500,{ok:false,error:"Question could not be saved. Please try again."});}
    return true;
  }
  if(req.method==="DELETE"&&url.pathname.startsWith("/api/admin/interactive-questions/")){
    if(!verifyAdminSession(req)){sendJson(res,401,{ok:false,error:"Admin login required."});return true;}
    try{
      const id=decodeURIComponent(url.pathname.slice("/api/admin/interactive-questions/".length));
      const rows=await readJsonStore("interactive-questions.json");
      const remaining=rows.filter(q=>q&&String(q.id)!==id);
      const existedLocally=remaining.length!==rows.length;
      let existedInDatabase=false;
      if(supabaseConfigured){
        const {data:found,error:lookupError}=await supabase.from("interactive_questions").select("id").eq("id",id).maybeSingle();
        if(lookupError) throw lookupError;
        existedInDatabase=Boolean(found);
      }
      if(!existedLocally&&!existedInDatabase){sendJson(res,404,{ok:false,error:"Question not found."});return true;}
      await ensureDataDir();
      await fs.writeFile(path.join(DATA_DIR,"interactive-questions.json"),JSON.stringify(remaining,null,2));
      if(supabaseConfigured){const {error}=await supabase.from("interactive_questions").delete().eq("id",id);if(error)throw error;}
      sendJson(res,200,{ok:true,message:"Question deleted."});
    }catch(error){console.error("Interactive question delete error:",error);sendJson(res,500,{ok:false,error:"Question could not be deleted."});}
    return true;
  }

  if(req.method==="GET"&&url.pathname==="/api/admin/seller-review-queue"){
    if(!verifyAdminSession(req)){sendJson(res,401,{ok:false,error:"Admin login required."});return true;}
    if(!supabaseConfigured){sendJson(res,503,{ok:false,error:"Seller review requires the permanent Supabase database."});return true;}
    try{
      const [{data:sellers,error:sellerError},{data:rows,error:resourceError}]=await Promise.all([
        supabase.from("sellers").select("id,name,phone,username,status"),
        supabase.from("resources").select("*").not("seller_id","is",null)
      ]);
      if(sellerError)throw sellerError;
      if(resourceError)throw resourceError;
      const sellerResources=(rows||[]).map(resourcePayloadFromRow).sort((a,b)=>String(b.createdAt||"").localeCompare(String(a.createdAt||"")));
      sendJson(res,200,{ok:true,sellers:sellers||[],resources:sellerResources,pendingCount:sellerResources.filter(r=>String(r.status||"pending").toLowerCase()==="pending").length,storage:"supabase"});
      return true;
    }catch(error){
      console.error("Admin seller review queue lookup error:",error);
      sendJson(res,500,{ok:false,error:"Seller submissions could not be loaded from Supabase. Please retry or check the seller/resources table schema."});
      return true;
    }
  }
  if(req.method==="GET"&&url.pathname==="/api/admin/dashboard"){if(!verifyAdminSession(req)){sendJson(res,401,{ok:false,error:"Admin login required."});return true;}let resources=await readJsonStore("resources.json");const [localSellerAccounts,payments,mpesaRequests,tuition,localUsers]=await Promise.all([readJsonStore("seller-accounts.json"),readJsonStore("payments.json"),readJsonStore("mpesa-requests.json"),readJsonStore("tuition-registrations.json"),readJsonStore("admin-users.json")]);if(supabaseConfigured){try{const {data:resourceData,error:resourceError}=await supabase.from("resources").select("*").order("created_at",{ascending:false});if(resourceError)throw resourceError;resources=(resourceData||[]).map(resourcePayloadFromRow);}catch(error){console.error("Supabase resource dashboard lookup error:",error);}}let sellerAccounts=localSellerAccounts,users=localUsers,verifiedPurchases=[];if(supabaseConfigured){try{const {data,error}=await supabase.from("purchases").select("*").order("created_at",{ascending:false}).limit(100);if(error)throw error;verifiedPurchases=(data||[]).map(p=>({...p,id:p.id,resource:p.resource_id,resourceId:p.resource_id,customerPhone:p.customer_phone,checkoutRequestID:p.checkout_request_id,merchantRequestID:p.merchant_request_id,mpesaReceipt:p.mpesa_receipt,createdAt:p.created_at}));}catch(error){console.error("Supabase payment dashboard lookup error:",error);}}if(supabaseConfigured){try{const {data:sellersData,error:sellersError}=await supabase.from("sellers").select("id,user_id,name,phone,username,status").order("username",{ascending:true});if(sellersError)throw sellersError;sellerAccounts=sellersData||[];}catch(error){console.error("Supabase admin seller accounts lookup error:",error);}try{const {data:usersData,error:usersError}=await supabase.from("users").select("id,name,phone,role,status");if(usersError)throw usersError;users=usersData||[];}catch(error){console.error("Supabase admin users lookup error:",error);}}const userMap=new Map();[...users].forEach(u=>userMap.set(u.phone||u.username||u.id,u));[...payments,...mpesaRequests,...tuition].forEach(item=>{const phone=item.customerPhone||item.phone;if(phone&&!userMap.has(phone))userMap.set(phone,{id:"user-"+phone,name:item.learner||item.name||"Customer",phone,status:"active",source:"transaction"});});const allUsers=[...userMap.values()],sales=payments.filter(p=>["paid","completed","success"].includes(String(p.status||"").toLowerCase())),totalDownloads=resources.reduce((s,r)=>s+Number(r.downloads||0),0),popularResources=[...resources].map(r=>({...r,downloads:Number(r.downloads||0),purchases:Number(r.purchases||0)})).sort((a,b)=>(b.downloads+b.purchases*3)-(a.downloads+a.purchases*3)).slice(0,10);const dashboardPayments=[...payments,...mpesaRequests,...verifiedPurchases];const dashboardSales=[...payments,...verifiedPurchases].filter(p=>["paid","completed","success"].includes(String(p.status||"").toLowerCase()));sendJson(res,200,{ok:true,stats:{sellers:sellerAccounts.length,pendingSellers:sellerAccounts.filter(x=>x.status==="pending").length,resources:resources.length,pendingResources:resources.filter(x=>x.status==="pending").length,users:allUsers.length,sales:dashboardSales.length,purchases:dashboardSales.length,revenue:dashboardSales.reduce((s,x)=>s+Number(x.amount||0),0),downloads:totalDownloads},popularResources,sellers:sellerAccounts,resources,users:allUsers,sales:dashboardSales,payments:dashboardPayments.slice(0,100)});return true;}
  if(req.method==="POST"&&url.pathname==="/api/admin/resource"){if(!verifyAdminSession(req)){sendJson(res,401,{ok:false,error:"Admin login required."});return true;}const p=JSON.parse((await readBody(req))||"{}"),items=await readJsonStore("resources.json"),item={...p,status:p.status||"approved",updatedAt:new Date().toISOString()};await fs.writeFile(path.join(DATA_DIR,"resources.json"),JSON.stringify([item,...items.filter(x=>x.id!==item.id)],null,2));sendJson(res,200,{ok:true,resource:item});return true;}
  if(req.method==="POST"&&url.pathname==="/api/admin/resource-delete"){
    if(!verifyAdminSession(req)){sendJson(res,401,{ok:false,error:"Admin login required."});return true;}
    const p=JSON.parse((await readBody(req))||"{}"),resourceId=String(p.resourceId||"").trim();
    if(!resourceId){sendJson(res,400,{ok:false,error:"Resource ID is required."});return true;}
    try{
      let resource=null;
      if(supabaseConfigured){
        const {data,error}=await supabase.from("resources").select("id,r2_key,preview_key").eq("id",resourceId).maybeSingle();
        if(error)throw error;
        resource=data;
        if(resource){
          const {error:deleteError}=await supabase.from("resources").delete().eq("id",resourceId);
          if(deleteError)throw deleteError;
        }
      } else {
        const items=await readJsonStore("resources.json");
        resource=items.find(x=>String(x.id)===resourceId)||null;
        if(resource){await fs.writeFile(path.join(DATA_DIR,"resources.json"),JSON.stringify(items.filter(x=>String(x.id)!==resourceId),null,2));}
      }
      if(!resource){sendJson(res,404,{ok:false,error:"Resource not found."});return true;}
      const keys=[resource.r2_key,resource.preview_key].filter(Boolean);
      for(const key of keys){try{await deleteObject(key);}catch(error){console.warn("R2 resource cleanup failed:",key,error.message||error);}}
      sendJson(res,200,{ok:true,deletedId:resourceId});
    }catch(error){console.error("Admin resource deletion error:",error);sendJson(res,500,{ok:false,error:"Resource could not be deleted."});}
    return true;
  }
  if(req.method==="POST"&&url.pathname==="/api/admin/resource-status"){
    if(!verifyAdminSession(req)){sendJson(res,401,{ok:false,error:"Admin login required."});return true;}
    const p=JSON.parse((await readBody(req))||"{}"),resourceId=String(p.resourceId||"").trim(),status=String(p.status||"pending").toLowerCase();
    if(!resourceId){sendJson(res,400,{ok:false,error:"Resource ID is required."});return true;}
    if(supabaseConfigured){
      try{
        const {data:before,error:beforeError}=await supabase.from("resources").select("status").eq("id",resourceId).maybeSingle();if(beforeError)throw beforeError;
        const {data,error}=await supabase.from("resources").update({status}).eq("id",resourceId).select("*").single();
        if(error)throw error;
        const wasPublished=["approved","published","active","live","available"].includes(String(before?.status||"").toLowerCase()),isPublished=["approved","published","active","live","available"].includes(String(data.status||"").toLowerCase());if(!wasPublished&&isPublished)setImmediate(()=>sendResourceUpdateEmails(data).catch(e=>console.error("Resource update notification job failed:",e.message||e)));
        sendJson(res,200,{ok:true,resource:resourcePayloadFromRow(data),storage:"supabase"});return true;
      }catch(error){console.error("Supabase resource status update error:",error);sendJson(res,500,{ok:false,error:"Resource status could not be updated in Supabase."});return true;}
    }
    const items=await readJsonStore("resources.json"),next=items.map(x=>x.id===resourceId?{...x,status,reviewedAt:new Date().toISOString()}:x);
    await fs.writeFile(path.join(DATA_DIR,"resources.json"),JSON.stringify(next,null,2));
    sendJson(res,200,{ok:true,resource:next.find(x=>x.id===resourceId)||null,storage:"local"});return true;
  }
  if(req.method==="POST"&&url.pathname==="/api/admin/resource-price"){
    if(!verifyAdminSession(req)){sendJson(res,401,{ok:false,error:"Admin login required."});return true;}
    const p=JSON.parse((await readBody(req))||"{}"),resourceId=String(p.resourceId||"").trim();
    const price=Math.max(0,Number(p.price||0)),discount=Math.min(100,Math.max(0,Number(p.discount||0)));
    if(!resourceId){sendJson(res,400,{ok:false,error:"Resource ID is required."});return true;}
    if(supabaseConfigured){
      try{
        const {data,error}=await supabase.from("resources").update({price,discount_price:discount}).eq("id",resourceId).select("*").single();
        if(error)throw error;
        sendJson(res,200,{ok:true,resource:resourcePayloadFromRow(data),storage:"supabase"});return true;
      }catch(error){console.error("Supabase resource price update error:",error);sendJson(res,500,{ok:false,error:"Resource price could not be updated in Supabase."});return true;}
    }
    const items=await readJsonStore("resources.json"),next=items.map(x=>x.id===resourceId?{...x,price,discount,updatedAt:new Date().toISOString()}:x);
    await fs.writeFile(path.join(DATA_DIR,"resources.json"),JSON.stringify(next,null,2));
    sendJson(res,200,{ok:true,resource:next.find(x=>x.id===resourceId)||null,storage:"local"});return true;
  }
  if(req.method==="POST"&&url.pathname==="/api/admin/user-status"){if(!verifyAdminSession(req)){sendJson(res,401,{ok:false,error:"Admin login required."});return true;}const p=JSON.parse((await readBody(req))||"{}"),status=String(p.status||"active");if(supabaseConfigured){try{let q=supabase.from("users").update({status}).select("id,name,phone,role,status").limit(1);if(p.userId)q=q.eq("id",p.userId);else if(p.phone)q=q.eq("phone",p.phone);else{sendJson(res,400,{ok:false,error:"User ID or phone is required."});return true;}const {data,error}=await q.single();if(error)throw error;sendJson(res,200,{ok:true,user:data,storage:"supabase"});return true;}catch(error){console.error("Supabase user status error:",error);sendJson(res,500,{ok:false,error:"User status could not be updated in Supabase."});return true;}}const users=await readJsonStore("admin-users.json"),existing=users.find(x=>x.id===p.userId||x.phone===p.phone),item={...(existing||{}),id:p.userId||existing?.id||"user-"+Date.now(),phone:p.phone||existing?.phone||"",name:p.name||existing?.name||"Customer",status,updatedAt:new Date().toISOString()};await fs.writeFile(path.join(DATA_DIR,"admin-users.json"),JSON.stringify([item,...users.filter(x=>x.id!==item.id&&x.phone!==item.phone)],null,2));sendJson(res,200,{ok:true,user:item,storage:"local"});return true;}
  if(req.method==="POST"&&url.pathname==="/api/admin/login"){const c=getAdminConfig();if(!c.username||!c.email||!c.passwordHash||!c.sessionSecret){sendJson(res,503,{ok:false,error:"Admin authentication is not configured on the server."});return true;}const p=JSON.parse((await readBody(req))||"{}"),u=String(p.username||"").trim(),e=String(p.email||"").trim().toLowerCase(),pw=String(p.password||""),ip=clientIp(req),lockKey=ip+":"+u.toLowerCase(),now=Date.now(),record=adminLoginFailures.get(lockKey);if(record&&record.lockedUntil>now){sendJson(res,429,{ok:false,error:"Too many failed admin login attempts. Please try again later."});return true;}if(record&&record.lockedUntil<=now)adminLoginFailures.delete(lockKey);const valid=safeEqual(u.toUpperCase(),c.username.toUpperCase())&&safeEqual(e,c.email)&&await verifyPassword(pw,c.passwordHash);if(!valid){const current=adminLoginFailures.get(lockKey)||{count:0,lockedUntil:0};current.count+=1;if(current.count>=ADMIN_LOGIN_MAX_FAILURES)current.lockedUntil=now+ADMIN_LOGIN_LOCKOUT_MS;adminLoginFailures.set(lockKey,current);sendJson(res,401,{ok:false,error:"Invalid admin username, password, or email."});return true;}adminLoginFailures.delete(lockKey);res.setHeader("Set-Cookie",adminCookie(createAdminSession()));sendJson(res,200,{ok:true,user:{username:c.username,email:c.email}});return true;}
  if(req.method==="GET"&&url.pathname==="/api/cv/admin-status"){sendJson(res,200,{ok:true,authenticated:verifyAdminSession(req)});return true;}
  if(req.method==="GET"&&url.pathname==="/api/admin/me"){if(!verifyAdminSession(req)){sendJson(res,401,{ok:false,authenticated:false});return true;}const c=getAdminConfig();sendJson(res,200,{ok:true,authenticated:true,user:{username:c.username,email:c.email}});return true;}
  if(req.method==="POST"&&url.pathname==="/api/admin/logout"){res.setHeader("Set-Cookie","__Host-cbe_admin_session=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0");sendJson(res,200,{ok:true});return true;}
  if(req.method==="POST"&&url.pathname==="/api/seller/account"){const p=JSON.parse((await readBody(req))||"{}"),u=String(p.username||"").trim().toLowerCase(),pw=String(p.password||""),name=String(p.name||"").trim(),phone=String(p.phone||"").trim();if(!u||pw.length<8||!name||!phone){sendJson(res,400,{ok:false,error:"Name, phone, username and a password of at least 8 characters are required."});return true;}if(supabaseConfigured){try{const {data:existing,error:existingError}=await supabase.from("sellers").select("id,username").eq("username",u).maybeSingle();if(existingError)throw existingError;if(existing){sendJson(res,409,{ok:false,error:"This seller username is already registered."});return true;}const passwordHash=await hashPassword(pw);const {data:user,error:userError}=await supabase.from("users").insert({name,full_name:name,phone,role:"seller",status:"active"}).select("id").single();if(userError)throw userError;const {data:seller,error:sellerError}=await supabase.from("sellers").insert({user_id:user.id,name,phone,username:u,password_hash:passwordHash,status:"pending"}).select("id,phone,username,status").single();if(sellerError)throw sellerError;sendJson(res,201,{ok:true,account:{...seller,name},storage:"supabase"});return true;}catch(error){console.error("Supabase seller registration error:",error);sendJson(res,500,{ok:false,error:"Seller account could not be created in Supabase."});return true;}}const ac=await readJsonStore("seller-accounts.json");if(ac.some(x=>x.username===u)){sendJson(res,409,{ok:false,error:"This seller username is already registered."});return true;}const a={id:"seller-account-"+Date.now(),name,phone,username:u,passwordHash:await hashPassword(pw),status:"pending",createdAt:new Date().toISOString()};await appendJsonStore("seller-accounts.json",a);sendJson(res,201,{ok:true,account:{id:a.id,name,phone,username:u,status:"pending"},storage:"local"});return true;}
  if(req.method==="POST"&&url.pathname==="/api/seller/login"){const p=JSON.parse((await readBody(req))||"{}"),u=String(p.username||"").trim().toLowerCase();let a=null;if(supabaseConfigured){try{const {data,error}=await supabase.from("sellers").select("id,user_id,phone,username,password_hash,status").eq("username",u).maybeSingle();if(error)throw error;a=data;}catch(error){console.error("Supabase seller login lookup error:",error);sendJson(res,500,{ok:false,error:"Seller account could not be checked in Supabase."});return true;}}else{const ac=await readJsonStore("seller-accounts.json");a=ac.find(x=>x.username===u);}if(!a||!(await verifyPassword(String(p.password||""),a.password_hash||a.passwordHash||""))){sendJson(res,401,{ok:false,error:"Invalid seller username or password."});return true;}if(!["approved","pending"].includes(String(a.status||"").toLowerCase())){sendJson(res,403,{ok:false,error:"This seller account is not active. Contact CBE Nexus support."});return true;}res.setHeader("Set-Cookie",sellerCookie(createSellerSession(u)));sendJson(res,200,{ok:true,account:{id:a.id,name:a.name||"Seller",phone:a.phone,username:a.username,status:a.status},storage:supabaseConfigured?"supabase":"local"});return true;}
  if(req.method==="GET"&&url.pathname==="/api/bookshop"){
    if(!supabaseConfigured){sendJson(res,503,{ok:false,error:"The public bookshop is temporarily unavailable."});return true;}
    try{
      const {data:books,error}=await supabase.from("published_books").select("id,title,summary,author_name,country,curriculum,subject,level,price,currency,cover_key,cover_mime,isbn").eq("status","published").order("created_at",{ascending:false}).limit(200);
      if(error)throw error;
      const items=await Promise.all((books||[]).map(async b=>({...b,cover_url:await createInlineUrl(b.cover_key,String(b.title||"book-cover").replace(/[^a-z0-9_-]/gi,"-")+".jpg",b.cover_mime||"image/jpeg")})));
      sendJson(res,200,{ok:true,books:items});return true;
    }catch(error){console.error("Public bookshop catalogue error:",error);sendJson(res,500,{ok:false,error:"The published book catalogue could not be loaded."});return true;}
  }
  if(req.method==="POST"&&url.pathname==="/api/books/intasend/checkout"){
    try{
      if(!supabaseConfigured){sendJson(res,503,{ok:false,error:"Secure book checkout requires Supabase."});return true;}
      const p=JSON.parse((await readBody(req))||"{}"),bookId=String(p.bookId||"").trim(),email=String(p.email||"").trim().toLowerCase();
       if(!bookId||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){sendJson(res,400,{ok:false,error:"Choose a book and enter a valid email address."});return true;}
      const {data:book,error:bookError}=await supabase.from("published_books").select("id,title,seller_id,price,currency,status").eq("id",bookId).eq("status","published").maybeSingle();
      if(bookError)throw bookError;if(!book){sendJson(res,404,{ok:false,error:"This book is not currently published for sale."});return true;}
      const quote=await quoteInternationalAmount(Number(book.price),String(book.currency||"KES"));
      const reference="CBEB-"+crypto.randomBytes(18).toString("hex");
      const origin=String(process.env.PUBLIC_SITE_URL||"https://cbenexus.com").replace(/\/$/,"");
      const {data:sale,error:saleError}=await supabase.from("published_book_sales").insert({book_id:book.id,seller_id:book.seller_id,buyer_email:email,payment_reference:reference,amount:quote.amount,currency:"USD",source_amount:quote.sourceAmount,source_currency:quote.sourceCurrency,exchange_rate:quote.exchangeRate,status:"pending"}).select("id").single();
      if(saleError)throw saleError;
      try{
        const checkout=await intasend.createCheckout({email,amount:quote.amount,currency:"USD",apiRef:reference,redirectUrl:origin+"/bookshop.html?book_payment_reference="+encodeURIComponent(reference)});
        const {error:updateError}=await supabase.from("published_book_sales").update({intasend_checkout_id:checkout.checkoutId,intasend_signature:checkout.signature,updated_at:new Date().toISOString()}).eq("id",sale.id);
        if(updateError)throw updateError;
        sendJson(res,200,{ok:true,authorizationUrl:checkout.checkoutUrl,checkoutUrl:checkout.checkoutUrl,checkoutId:checkout.checkoutId,reference,amount:quote.amount,currency:"USD",sourceAmount:quote.sourceAmount,sourceCurrency:quote.sourceCurrency,exchangeRate:quote.exchangeRate,saleId:sale.id});return true;
      }catch(checkoutError){
        await supabase.from("published_book_sales").update({status:"failed",updated_at:new Date().toISOString()}).eq("id",sale.id);
        throw checkoutError;
      }
    }catch(error){console.error("IntaSend book checkout error:",error);sendJson(res,502,{ok:false,error:String(error?.message||"International book checkout could not be started.")});return true;}
  }
  if(req.method==="GET"&&url.pathname==="/api/books/intasend/verify"){
    try{
      if(!supabaseConfigured){sendJson(res,503,{ok:false,error:"Secure book payment verification requires Supabase."});return true;}
      const reference=String(url.searchParams.get("reference")||"").trim();
      if(!/^CBEB-[a-f0-9]{36}$/i.test(reference)){sendJson(res,400,{ok:false,error:"A valid book payment reference is required."});return true;}
      const {data:sale,error:saleError}=await supabase.from("published_book_sales").select("*").eq("payment_reference",reference).maybeSingle();
      if(saleError)throw saleError;if(!sale){sendJson(res,404,{ok:false,error:"The book payment order was not found."});return true;}
      if(!["paid","completed","success"].includes(String(sale.status||"").toLowerCase())){
        if(!sale.intasend_checkout_id||!sale.intasend_signature){sendJson(res,200,{ok:true,status:"pending"});return true;}
        const invoice=await intasend.getCheckoutDetails(sale.intasend_checkout_id,sale.intasend_signature);
        if(!intasend.matchesExpectedPayment(invoice,{apiRef:reference,amount:Number(sale.amount)})){sendJson(res,200,{ok:true,status:"pending"});return true;}
        const now=new Date().toISOString(),sellerAmount=Math.round(Number(sale.amount)*70)/100,platformAmount=Math.round(Number(sale.amount)*30)/100;
        const {data:updated,error:updateError}=await supabase.from("published_book_sales").update({status:"paid",seller_amount:sellerAmount,platform_amount:platformAmount,paid_at:now,updated_at:now}).eq("id",sale.id).neq("status","paid").select("*").maybeSingle();
        if(updateError)throw updateError;
        if(updated){sale.status=updated.status;sale.seller_amount=updated.seller_amount;sale.platform_amount=updated.platform_amount;}
      }
      const {data:book,error:bookError}=await supabase.from("published_books").select("id,title,pdf_key,status").eq("id",sale.book_id).maybeSingle();
      if(bookError)throw bookError;if(!book){sendJson(res,404,{ok:false,error:"The purchased book record could not be found. Contact CBE Nexus support."});return true;}
      const downloadUrl=await createDownloadUrl(book.pdf_key,String(book.title||"book").replace(/[^a-z0-9_-]/gi,"-")+".pdf");
      sendJson(res,200,{ok:true,status:"paid",book:{id:book.id,title:book.title},amount:Number(sale.amount),currency:"USD",sellerShare:Number(sale.seller_amount),platformShare:Number(sale.platform_amount),downloadUrl,expiresIn:300});return true;
    }catch(error){console.error("IntaSend book verification error:",error);sendJson(res,500,{ok:false,error:"The book payment could not be verified securely."});return true;}
  }
  if(req.method==="GET"&&url.pathname==="/api/seller/books"){
    const username=verifySellerSession(req);if(!username){sendJson(res,401,{ok:false,error:"Please sign in to your seller account."});return true;}
    if(!supabaseConfigured){sendJson(res,503,{ok:false,error:"Book publishing requires the permanent Supabase database."});return true;}
    try{const {data:seller,error:se}=await supabase.from("sellers").select("id,name,username,status").eq("username",username).maybeSingle();if(se)throw se;if(!seller){sendJson(res,404,{ok:false,error:"Seller account not found."});return true;}
      const {data:books,error}=await supabase.from("published_books").select("id,title,summary,author_name,country,curriculum,subject,level,price,currency,pdf_key,cover_key,status,isbn_status,isbn,review_notes,created_at,updated_at").eq("seller_id",seller.id).order("created_at",{ascending:false}).limit(200);if(error)throw error;
      const {data:sales,error:salesError}=await supabase.from("published_book_sales").select("id,book_id,amount,currency,seller_amount,platform_amount,status,created_at,paid_at").eq("seller_id",seller.id).order("created_at",{ascending:false}).limit(500);if(salesError)throw salesError;
      const titleById=new Map((books||[]).map(b=>[String(b.id),b.title]));
      const bookSales=(sales||[]).map(x=>({...x,book_title:titleById.get(String(x.book_id))||"Published book"}));
      const earnings=bookSales.filter(x=>["paid","completed","success"].includes(String(x.status||"").toLowerCase())).reduce((sum,x)=>sum+Number(x.seller_amount||0),0);
      sendJson(res,200,{ok:true,seller:{name:seller.name,username:seller.username,status:seller.status},books:books||[],sales:bookSales,earnings,currency:"USD"});return true;
    }catch(error){console.error("Seller book dashboard error:",error);sendJson(res,500,{ok:false,error:"Your book submissions could not be loaded. Ensure the book-publishing database migration has been applied."});return true;}
  }
  if(req.method==="POST"&&url.pathname==="/api/seller/books"){
    const username=verifySellerSession(req);if(!username){sendJson(res,401,{ok:false,error:"Please sign in to your seller account."});return true;}
    if(!supabaseConfigured){sendJson(res,503,{ok:false,error:"Book publishing requires the permanent Supabase database."});return true;}
    try{const p=JSON.parse((await readBody(req))||"{}");const {data:seller,error:se}=await supabase.from("sellers").select("id,status").eq("username",username).maybeSingle();if(se)throw se;if(!seller||!["approved","pending"].includes(String(seller.status||"").toLowerCase())){sendJson(res,403,{ok:false,error:"An active seller account is required."});return true;}
      const title=String(p.title||"").trim(),summary=String(p.summary||"").trim(),author=String(p.authorName||"").trim(),country=String(p.country||"").trim(),curriculum=String(p.curriculum||"").trim(),subject=String(p.subject||"").trim(),level=String(p.level||"").trim(),pdfKey=String(p.pdfKey||"").trim(),coverKey=String(p.coverKey||"").trim(),currency=String(p.currency||"KES").trim().toUpperCase(),price=Number(p.price);
      if(!title||!summary||summary.length<80||!author||!country||!curriculum||!subject||!level||!pdfKey||!coverKey||!Number.isFinite(price)||price<=0){sendJson(res,400,{ok:false,error:"Complete every book detail, provide a summary of at least 80 characters, a cover, a PDF and a valid price."});return true;}
      if(!/\.pdf$/i.test(String(p.fileName||""))||!["KES","USD","GBP","EUR","NGN","GHS","UGX","TZS","ZAR","RWF","INR","PKR","BDT","PHP","AUD","CAD","AED","SAR","BRL","JPY","CNY"].includes(currency)){sendJson(res,400,{ok:false,error:"Choose a valid PDF manuscript and supported listing currency."});return true;}
      const row={seller_id:seller.id,title:title.slice(0,180),summary:summary.slice(0,3000),author_name:author.slice(0,160),country:country.slice(0,100),curriculum:curriculum.slice(0,120),subject:subject.slice(0,120),level:level.slice(0,100),price,currency,pdf_key:pdfKey,cover_key:coverKey,cover_mime:["image/jpeg","image/png","image/webp"].includes(String(p.coverMime||"").toLowerCase())?String(p.coverMime).toLowerCase():"image/jpeg",status:"pending",isbn_status:"not_started"};
      const {data:book,error}=await supabase.from("published_books").insert(row).select("*").single();if(error)throw error;
      sendJson(res,201,{ok:true,book,message:"Book submitted. It is now in the CBE Nexus quality-review queue."});return true;
    }catch(error){console.error("Book submission error:",error);sendJson(res,500,{ok:false,error:"The book could not be saved. Confirm the book-publishing migration has been applied."});return true;}
  }
  if(req.method==="GET"&&url.pathname==="/api/seller/books/cover"){
    const username=verifySellerSession(req);if(!username){sendJson(res,401,{ok:false,error:"Please sign in."});return true;}if(!supabaseConfigured){sendJson(res,503,{ok:false,error:"Supabase is required."});return true;}
    try{const id=String(url.searchParams.get("id")||"");const {data:seller,error:se}=await supabase.from("sellers").select("id").eq("username",username).maybeSingle();if(se)throw se;if(!seller){sendJson(res,404,{ok:false,error:"Seller not found."});return true;}const {data:book,error}=await supabase.from("published_books").select("cover_key,cover_mime,title").eq("id",id).eq("seller_id",seller.id).single();if(error)throw error;const coverBytes=await getObjectBuffer(book.cover_key,2*1024*1024);res.writeHead(200,{"Content-Type":book.cover_mime||"image/jpeg","Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"});res.end(coverBytes);return true;}catch(error){console.error("Seller book cover URL error:",error);sendJson(res,404,{ok:false,error:"Book cover could not be opened."});return true;}
  }
  if(req.method==="GET"&&url.pathname==="/api/admin/published-books"){
    if(!verifyAdminSession(req)){sendJson(res,401,{ok:false,error:"Admin login required."});return true;}if(!supabaseConfigured){sendJson(res,503,{ok:false,error:"Supabase is required."});return true;}
    try{const {data,error}=await supabase.from("published_books").select("*,sellers(name,username)").order("created_at",{ascending:false}).limit(500);if(error)throw error;const books=await Promise.all((data||[]).map(async b=>({...b,cover_url:await createInlineUrl(b.cover_key,String(b.title||"book-cover")+".jpg",b.cover_mime||"image/jpeg"),pdf_url:await createDownloadUrl(b.pdf_key,String(b.title||"book")+".pdf")})));sendJson(res,200,{ok:true,books});return true;}catch(error){console.error("Admin published books lookup error:",error);sendJson(res,500,{ok:false,error:"Book review queue could not be loaded. Apply the book-publishing migration."});return true;}
  }
  if(req.method==="POST"&&url.pathname==="/api/admin/published-books/review"){
    if(!verifyAdminSession(req)){sendJson(res,401,{ok:false,error:"Admin login required."});return true;}if(!supabaseConfigured){sendJson(res,503,{ok:false,error:"Supabase is required."});return true;}
    try{const p=JSON.parse((await readBody(req))||"{}"),id=String(p.bookId||"").trim(),status=String(p.status||"").toLowerCase(),isbnStatus=String(p.isbnStatus||"not_started").toLowerCase(),isbn=String(p.isbn||"").trim(),notes=String(p.reviewNotes||"").trim();if(!id||!["pending","in_review","approved","published","rejected","revision_required"].includes(status)||!["not_started","requested","in_process","assigned","not_applicable"].includes(isbnStatus)){sendJson(res,400,{ok:false,error:"Invalid book review update."});return true;}const patch={status,isbn_status:isbnStatus,isbn:isbn||null,review_notes:notes.slice(0,3000),updated_at:new Date().toISOString()};if(status==="published"&&isbnStatus!=="assigned"&&isbnStatus!=="not_applicable"){sendJson(res,400,{ok:false,error:"A book can only be marked published after its ISBN has been assigned or the ISBN agency confirms it is not applicable."});return true;}if(status==="published"&&isbnStatus==="assigned"&&!isbn){sendJson(res,400,{ok:false,error:"Enter the assigned ISBN before marking the book as published."});return true;}const {data,error}=await supabase.from("published_books").update(patch).eq("id",id).select("*").single();if(error)throw error;sendJson(res,200,{ok:true,book:data});return true;}catch(error){console.error("Admin book review update error:",error);sendJson(res,500,{ok:false,error:"Book review status could not be saved."});return true;}
  }
  if(req.method==="GET"&&url.pathname==="/api/seller/resources"){
    const username=verifySellerSession(req);
    if(!username){sendJson(res,401,{ok:false,error:"Please sign in to your seller account."});return true;}
    if(!supabaseConfigured){sendJson(res,503,{ok:false,error:"Seller dashboard requires the permanent Supabase database."});return true;}
    try{
      const {data:seller,error:sellerError}=await supabase.from("sellers").select("id,name,phone,username,status").eq("username",username).maybeSingle();
      if(sellerError)throw sellerError;
      if(!seller){sendJson(res,404,{ok:false,error:"Seller account not found."});return true;}
      const {data:resources,error:resourceError}=await supabase.from("resources").select("id,title,description,grade,subject,resource_type,price,discount_price,status,country,currency,filename,created_at").eq("seller_id",seller.id).order("created_at",{ascending:false}).limit(300);
      if(resourceError)throw resourceError;
      const ids=(resources||[]).map(x=>x.id);
      let purchases=[];
      if(ids.length){const {data,error}=await supabase.from("purchases").select("id,resource_id,amount,status,mpesa_receipt").in("resource_id",ids).in("status",["paid","completed","success"]).limit(1000);if(error)throw error;purchases=data||[];}
      const priceById=new Map((resources||[]).map(x=>[String(x.id),x]));
      const sales=purchases.map(p=>{const r=priceById.get(String(p.resource_id));const gross=Number(p.amount||0);return {id:p.id,resourceId:p.resource_id,resource:r?.title||"Resource",gross,currency:r?.currency||"KES",teacherShare:Math.round(gross*0.70*100)/100,platformShare:Math.round(gross*0.30*100)/100,date:p.created_at||p.paid_at||p.verified_at||null,receipt:p.mpesa_receipt||""};});
      const earnings=sales.reduce((sum,x)=>sum+x.teacherShare,0);
      sendJson(res,200,{ok:true,seller:{name:seller.name,username:seller.username,status:seller.status},resources:resources||[],sales,earnings,storage:"supabase"});return true;
    }catch(error){console.error("Seller dashboard lookup error:",error);sendJson(res,500,{ok:false,error:"Seller dashboard could not be loaded."});return true;}
  }
  if(req.method==="POST"&&url.pathname==="/api/seller/logout"){
    res.setHeader("Set-Cookie","cbe_seller_session=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0");
    sendJson(res,200,{ok:true});return true;
  }
  if(req.method==="POST"&&url.pathname==="/api/admin/seller-resource-status"){
    if(!verifyAdminSession(req)){sendJson(res,401,{ok:false,error:"Admin login required."});return true;}
    const p=JSON.parse((await readBody(req))||"{}"),resourceId=String(p.resourceId||"").trim(),status=String(p.status||"pending").toLowerCase();
    if(!resourceId){sendJson(res,400,{ok:false,error:"Resource ID is required."});return true;}
    if(supabaseConfigured){
      try{
        const {data,error}=await supabase.from("resources").update({status}).eq("id",resourceId).select("*").single();
        if(error)throw error;
        sendJson(res,200,{ok:true,resource:resourcePayloadFromRow(data),storage:"supabase"});return true;
      }catch(error){console.error("Supabase seller resource status update error:",error);sendJson(res,500,{ok:false,error:"Resource status could not be updated in Supabase."});return true;}
    }
    const items=await readJsonStore("resources.json"),next=items.map(x=>x.id===resourceId?{...x,status,reviewedAt:new Date().toISOString()}:x);
    await fs.writeFile(path.join(DATA_DIR,"resources.json"),JSON.stringify(next,null,2));
    sendJson(res,200,{ok:true,resource:next.find(x=>x.id===resourceId)||null,storage:"local"});return true;
  }
  if(req.method==="POST"&&url.pathname==="/api/admin/seller-account-status"){if(!verifyAdminSession(req)){sendJson(res,401,{ok:false,error:"Admin login required."});return true;}const p=JSON.parse((await readBody(req))||"{}"),status=String(p.status||"pending");if(supabaseConfigured){try{const {data,error}=await supabase.from("sellers").update({status}).eq("id",p.accountId).select("id,phone,username,status").single();if(error)throw error;sendJson(res,200,{ok:true,account:data,storage:"supabase"});return true;}catch(error){console.error("Supabase seller approval error:",error);sendJson(res,500,{ok:false,error:"Seller status could not be updated in Supabase."});return true;}}const ac=await readJsonStore("seller-accounts.json"),up=ac.map(x=>x.id===p.accountId?{...x,status,reviewedAt:new Date().toISOString()}:x);await fs.writeFile(path.join(DATA_DIR,"seller-accounts.json"),JSON.stringify(up,null,2));sendJson(res,200,{ok:true,storage:"local"});return true;}
  if(req.method==="POST"&&url.pathname==="/api/math-competition/register"){
    try{
      const p=JSON.parse((await readBody(req))||"{}");
      const learner=String(p.learnerName||"").trim(),grade=String(p.grade||"").trim(),school=String(p.school||"").trim(),guardian=String(p.guardianName||"").trim(),phone=normalizeMpesaPhone(p.phone||""),email=String(p.email||"").trim().slice(0,160);
      if(!learner||!grade||!school||!guardian){sendJson(res,400,{ok:false,error:"Please complete the learner name, grade, school and parent/guardian name fields."});return true;}if(!phone){sendJson(res,400,{ok:false,error:"Enter a valid Kenyan M-Pesa number, for example 0712345678 or +254712345678."});return true;}
      const registration={id:"mathcomp-"+crypto.randomBytes(8).toString("hex"),learnerName:learner.slice(0,120),grade:grade.slice(0,30),school:school.slice(0,160),guardianName:guardian.slice(0,120),phone,email,fee:200,paymentStatus:"pending",competitionDates:"2026-12-05 to 2026-12-10",createdAt:new Date().toISOString()};
      await appendJsonStore("math-competition-registrations.json",registration);
      sendJson(res,201,{ok:true,registration:{id:registration.id,learnerName:registration.learnerName,paymentStatus:registration.paymentStatus},message:"Registration details received. Complete the KSh 200 M-Pesa payment to finish registration."});
    }catch(error){console.error("Maths competition registration error:",error);sendJson(res,500,{ok:false,error:"Registration could not be submitted. Please try again or contact info@cbenexus.co.ke."});}
    return true;
  }
  if(req.method==="POST"&&url.pathname==="/api/resources/intasend/checkout"){
    try{
      if(!supabaseConfigured){sendJson(res,503,{ok:false,error:"Secure resource checkout requires Supabase."});return true;}
      const p=JSON.parse((await readBody(req))||"{}"),resourceId=String(p.resourceId||"").trim(),email=String(p.email||"").trim().toLowerCase();
       if(!resourceId||!/^\S+@\S+\.\S+$/.test(email)){sendJson(res,400,{ok:false,error:"A resource and valid email address are required."});return true;}
      const resource=await findResourceForPayment(resourceId);
      if(!resource||String(resource.status||"").toLowerCase()!=="approved"||!resource.r2_key){sendJson(res,404,{ok:false,error:"This resource is not available for purchase."});return true;}
      const quote=await quoteInternationalAmount(resourcePrice(resource),String(resource.currency||"KES").toUpperCase());
      const reference="CBER-"+crypto.randomBytes(18).toString("hex");
      const origin=String(process.env.PUBLIC_SITE_URL||"https://cbenexus.com").replace(/\/$/,"");
      const purchase=await savePayment({resource_id:resourceId,customer_phone:"intasend:"+email,amount:quote.amount,currency:"USD",payment_provider:"intasend",status:"pending",payment_reference:reference,checkout_request_id:"",merchant_request_id:"",result_code:null,result_desc:"IntaSend checkout pending; source "+quote.sourceAmount+" "+quote.sourceCurrency+"; KES/USD rate "+quote.exchangeRate,mpesa_receipt:null,transaction_time:null});
      try{
        const checkout=await intasend.createCheckout({email,amount:quote.amount,currency:"USD",apiRef:reference,redirectUrl:origin+"/resource-category.html?payment_reference="+encodeURIComponent(reference)});
        const {error:updateError}=await supabase.from("purchases").update({intasend_checkout_id:checkout.checkoutId,intasend_signature:checkout.signature,result_desc:"IntaSend checkout initialized; source "+quote.sourceAmount+" "+quote.sourceCurrency+"; KES/USD rate "+quote.exchangeRate}).eq("id",purchase.id);
        if(updateError)throw updateError;
        sendJson(res,200,{ok:true,authorizationUrl:checkout.checkoutUrl,checkoutUrl:checkout.checkoutUrl,checkoutId:checkout.checkoutId,reference,amount:quote.amount,currency:"USD",purchaseId:purchase.id});return true;
      }catch(checkoutError){
        await supabase.from("purchases").update({status:"failed",result_desc:"IntaSend checkout initialization failed"}).eq("id",purchase.id);
        throw checkoutError;
      }
    }catch(error){console.error("IntaSend resource checkout initialization error:",error);sendJson(res,502,{ok:false,error:String(error?.message||"Secure IntaSend checkout could not be started.")});return true;}
  }
  if(req.method==="GET"&&url.pathname==="/api/resources/intasend/verify"){
    try{
      if(!supabaseConfigured){sendJson(res,503,{ok:false,error:"Payment verification is temporarily unavailable."});return true;}
      const reference=String(url.searchParams.get("reference")||"").trim();
      if(!/^CBER-[a-f0-9]{36}$/i.test(reference)){sendJson(res,400,{ok:false,error:"A valid resource payment reference is required."});return true;}
      const {data:purchase,error:purchaseError}=await supabase.from("purchases").select("*").eq("payment_reference",reference).maybeSingle();
      if(purchaseError)throw purchaseError;
      if(!purchase||String(purchase.payment_provider||"").toLowerCase()!=="intasend"){sendJson(res,404,{ok:false,error:"Resource payment reference was not found."});return true;}
      const {data:resource,error:resourceError}=await supabase.from("resources").select("id,title,r2_key,filename,status,currency,seller_id").eq("id",purchase.resource_id).maybeSingle();
      if(resourceError)throw resourceError;
      if(!resource||!resource.r2_key||String(resource.status||"").toLowerCase()!=="approved"){sendJson(res,404,{ok:false,error:"The purchased resource is no longer available."});return true;}
      let paidPurchase=purchase;
      if(!["paid","completed","success"].includes(String(purchase.status||"").toLowerCase())){
        if(!purchase.intasend_checkout_id||!purchase.intasend_signature){sendJson(res,200,{ok:true,status:"pending"});return true;}
        const invoice=await intasend.getCheckoutDetails(purchase.intasend_checkout_id,purchase.intasend_signature);
        if(!intasend.matchesExpectedPayment(invoice,{apiRef:reference,amount:Number(purchase.amount)})){sendJson(res,200,{ok:true,status:"pending"});return true;}
        const {data:updated,error:updateError}=await supabase.from("purchases").update({status:"paid",verified_at:new Date().toISOString(),result_code:0,result_desc:"IntaSend payment verified",mpesa_receipt:String(invoice.tracking_id||invoice.invoice_id||reference),transaction_time:new Date().toISOString()}).eq("id",purchase.id).select("*").single();
        if(updateError)throw updateError;paidPurchase=updated;
      }
      await recordSellerEarning(paidPurchase);
      const downloadUrl=await createDownloadUrl(resource.r2_key,String(resource.filename||resource.title||"resource"));
      sendJson(res,200,{ok:true,status:"paid",resourceId:resource.id,title:resource.title,downloadUrl,expiresIn:300,currency:"USD",amount:Number(purchase.amount||0)});return true;
    }catch(error){console.error("IntaSend resource verification error:",error);sendJson(res,500,{ok:false,error:"IntaSend payment could not be verified securely."});return true;}
  }
  if(req.method==="POST"&&url.pathname==="/api/cv/intasend/checkout"){
    try{
      if(!supabaseConfigured){sendJson(res,503,{ok:false,error:"Secure CV checkout requires Supabase."});return true;}
      const p=JSON.parse((await readBody(req))||"{}");
      const packageId=String(p.packageId||"").trim().toLowerCase();
      const email=String(p.email||"").trim().toLowerCase();
      const cvPrices={basic:200,classic:400,professional:800};
      if(!Object.prototype.hasOwnProperty.call(cvPrices,packageId)||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){
        sendJson(res,400,{ok:false,error:"Choose a valid CV package and enter a valid email address."});return true;
      }
      let quote;
      try{quote=await quoteInternationalAmount(cvPrices[packageId],"KES");}
      catch(error){sendJson(res,400,{ok:false,error:String(error?.message||"International price conversion is unavailable.")});return true;}
      const reference="CBECV-"+crypto.randomBytes(18).toString("hex");
      const origin=String(process.env.PUBLIC_SITE_URL||"https://cbenexus.com").replace(/\/$/,"");
      const purchase=await savePayment({resource_id:null,customer_phone:"intasend:"+email,amount:quote.amount,currency:"USD",payment_provider:"intasend",status:"pending",payment_reference:reference,checkout_request_id:"",merchant_request_id:"",result_code:null,result_desc:"CV "+packageId+" checkout; source KSh "+quote.sourceAmount+"; KES/USD "+quote.exchangeRate,mpesa_receipt:null,transaction_time:null});
      const checkout=await intasend.createCheckout({email,amount:quote.amount,currency:"USD",apiRef:reference,redirectUrl:origin+"/professional-cv-writing.html?cv_payment_reference="+encodeURIComponent(reference)});
      const {error:updateError}=await supabase.from("purchases").update({intasend_checkout_id:checkout.checkoutId,intasend_signature:checkout.signature}).eq("id",purchase.id);
      if(updateError)throw updateError;
      sendJson(res,200,{ok:true,checkoutUrl:checkout.checkoutUrl,reference,amount:quote.amount,currency:"USD",purchaseId:purchase.id});return true;
    }catch(error){console.error("CV IntaSend checkout initialization error:",error);sendJson(res,502,{ok:false,error:String(error?.message||"International CV checkout could not be started.")});return true;}
  }
  if(req.method==="GET"&&url.pathname==="/api/cv/intasend/verify"){
    try{
      if(!supabaseConfigured){sendJson(res,503,{ok:false,error:"Secure CV payment verification requires Supabase."});return true;}
      const reference=String(url.searchParams.get("reference")||"").trim();
      if(!/^CBECV-[a-f0-9]{36}$/i.test(reference)){sendJson(res,400,{ok:false,error:"A valid CV payment reference is required."});return true;}
      const {data:purchase,error}=await supabase.from("purchases").select("*").eq("payment_reference",reference).maybeSingle();
      if(error)throw error;
      if(!purchase||String(purchase.payment_provider||"").toLowerCase()!=="intasend"||!String(purchase.result_desc||"").startsWith("CV ")){sendJson(res,404,{ok:false,error:"CV payment order was not found."});return true;}
      if(["paid","completed","success"].includes(String(purchase.status||"").toLowerCase())){sendJson(res,200,{ok:true,status:"paid",amount:Number(purchase.amount||0),currency:"USD"});return true;}
      const invoice=await intasend.getCheckoutDetails(purchase.intasend_checkout_id,purchase.intasend_signature);
      if(!intasend.matchesExpectedPayment(invoice,{apiRef:reference,amount:purchase.amount})){sendJson(res,200,{ok:true,status:"pending"});return true;}
      const {data:updated,error:updateError}=await supabase.from("purchases").update({status:"paid",verified_at:new Date().toISOString(),result_code:0,result_desc:String(purchase.result_desc||"CV payment")+"; IntaSend payment verified",mpesa_receipt:reference,transaction_time:new Date().toISOString()}).eq("id",purchase.id).select("*").single();
      if(updateError)throw updateError;
      sendJson(res,200,{ok:true,status:"paid",amount:Number(updated.amount||0),currency:"USD"});return true;
    }catch(error){console.error("CV IntaSend verification error:",error);sendJson(res,500,{ok:false,error:"CV payment could not be verified securely."});return true;}
  }
  if(req.method==="POST"&&url.pathname==="/api/access/intasend/checkout"){
    try{
      if(!supabaseConfigured){sendJson(res,503,{ok:false,error:"Secure international access checkout requires Supabase."});return true;}
      const p=JSON.parse((await readBody(req))||"{}"),resourceId=String(p.resourceId||"").trim(),email=String(p.email||"").trim().toLowerCase();
      const validPlan=/^subscription:(month|6months|year)$/.test(resourceId),validGrade=/^grade-package:[1-9]$/.test(resourceId);
      if((!validPlan&&!validGrade)||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){sendJson(res,400,{ok:false,error:"Choose a valid access plan or grade package and enter a valid email address."});return true;}
      const sourceAmount=validGrade?50:({"subscription:month":300,"subscription:6months":700,"subscription:year":1200})[resourceId];
      let quote;try{quote=await quoteInternationalAmount(sourceAmount,"KES");}catch(error){sendJson(res,400,{ok:false,error:String(error?.message||"Live KES/USD conversion is unavailable.")});return true;}
      const reference="CBEA-"+crypto.randomBytes(18).toString("hex"),origin=String(process.env.PUBLIC_SITE_URL||"https://cbenexus.com").replace(/\/$/,"");
      const purchase=await savePayment({resource_id:resourceId,customer_phone:"intasend:"+email,amount:quote.amount,currency:"USD",payment_provider:"intasend",status:"pending",payment_reference:reference,checkout_request_id:"",merchant_request_id:"",result_code:null,result_desc:"Access plan checkout; source KSh "+quote.sourceAmount+"; KES/USD rate "+quote.exchangeRate,mpesa_receipt:null,transaction_time:null});
      const checkout=await intasend.createCheckout({email,amount:quote.amount,currency:"USD",apiRef:reference,redirectUrl:origin+"/subscriptions.html?access_payment_reference="+encodeURIComponent(reference)});
      const {error:updateError}=await supabase.from("purchases").update({intasend_checkout_id:checkout.checkoutId,intasend_signature:checkout.signature}).eq("id",purchase.id);if(updateError)throw updateError;
      sendJson(res,200,{ok:true,checkoutUrl:checkout.checkoutUrl,reference,amount:quote.amount,currency:"USD",purchaseId:purchase.id,sourceAmount:quote.sourceAmount,exchangeRate:quote.exchangeRate});return true;
    }catch(error){console.error("IntaSend access checkout error:",error);sendJson(res,502,{ok:false,error:String(error?.message||"International access checkout could not be started.")});return true;}
  }
  if(req.method==="GET"&&url.pathname==="/api/access/intasend/verify"){
    try{
      if(!supabaseConfigured){sendJson(res,503,{ok:false,error:"Secure payment verification requires Supabase."});return true;}
      const reference=String(url.searchParams.get("reference")||"").trim();
      if(!/^CBEA-[a-f0-9]{36}$/i.test(reference)){sendJson(res,400,{ok:false,error:"A valid access payment reference is required."});return true;}
      const {data:purchase,error}=await supabase.from("purchases").select("*").eq("payment_reference",reference).maybeSingle();if(error)throw error;
      if(!purchase||String(purchase.payment_provider||"").toLowerCase()!=="intasend"||!/^subscription:(month|6months|year)$|^grade-package:[1-9]$/.test(String(purchase.resource_id||""))){sendJson(res,404,{ok:false,error:"The access payment order was not found."});return true;}
      if(["paid","completed","success"].includes(String(purchase.status||"").toLowerCase())){sendJson(res,200,{ok:true,status:"paid",resourceId:purchase.resource_id,amount:Number(purchase.amount||0),currency:"USD"});return true;}
      const invoice=await intasend.getCheckoutDetails(purchase.intasend_checkout_id,purchase.intasend_signature);
      if(!intasend.matchesExpectedPayment(invoice,{apiRef:reference,amount:purchase.amount})){sendJson(res,200,{ok:true,status:"pending"});return true;}
      const {data:updated,error:updateError}=await supabase.from("purchases").update({status:"paid",verified_at:new Date().toISOString(),result_code:0,result_desc:String(purchase.result_desc||"Access plan")+"; IntaSend payment verified",mpesa_receipt:reference,transaction_time:new Date().toISOString()}).eq("id",purchase.id).select("*").single();if(updateError)throw updateError;
      await recordSellerEarning(updated);
      sendJson(res,200,{ok:true,status:"paid",resourceId:updated.resource_id,amount:Number(updated.amount||0),currency:"USD"});return true;
    }catch(error){console.error("IntaSend access verification error:",error);sendJson(res,500,{ok:false,error:"International payment could not be verified securely."});return true;}
  }
  if(req.method==="POST"&&url.pathname==="/api/mpesa/stk-push"){
    const p=JSON.parse((await readBody(req))||"{}");
    const phone=normalizeMpesaPhone(p.customerPhone||p.phone||"");
    const resourceId=String(p.resourceId||"").trim();
    if(!phone||!resourceId){sendJson(res,400,{ok:false,error:"A valid M-Pesa phone number and resource are required."});return true;}
    if(!supabaseConfigured){sendJson(res,503,{ok:false,error:"Supabase must be configured before M-Pesa payments can be verified securely."});return true;}
    const c=getMpesaConfig();
    if(!c.shortCode||!c.passkey||!c.callbackUrl||(String(c.environment).toLowerCase()==="production"&&!c.tillNumber)){sendJson(res,503,{ok:false,error:String(c.environment).toLowerCase()==="production"&&!c.tillNumber?"Production Buy Goods payments require the MPESA_TILL_NUMBER setting in Render.":"M-Pesa STK Push is not fully configured on the server.",diagnosticCode:"MPESA_CONFIGURATION_INCOMPLETE"});return true;}
    try{
      // Start OAuth token retrieval while resource validation runs, reducing cold-start latency.
      const tokenResultPromise=getMpesaAccessToken().then(token=>({token})).catch(error=>({error}));
      let resource=null, amount=0;
      const accessPlanPrices={"subscription:month":300,"subscription:6months":700,"subscription:year":1200};
      if(resourceId==="competition:maths"){amount=200;resource={id:resourceId,title:"CBE Nexus Maths Competition Registration",status:"approved",price:amount};}
      const gradePackageMatch=resourceId.match(/^grade-package:([1-9])$/);
      if(Object.prototype.hasOwnProperty.call(accessPlanPrices,resourceId)){
        amount=accessPlanPrices[resourceId];
        const labels={"subscription:month":"1-month all-resource access","subscription:6months":"6-month all-resource access","subscription:year":"12-month all-resource access"};
        resource={id:resourceId,title:"CBE Nexus "+labels[resourceId],status:"approved",price:amount};
      }else if(gradePackageMatch){
        amount=50;
        resource={id:resourceId,title:"CBE Nexus Grade "+gradePackageMatch[1]+" all-subject package",status:"approved",price:amount};
      }else if(/^cv:(basic|classic|professional)$/i.test(resourceId)){
        const pkg=resourceId.split(":")[1].toLowerCase();
        amount=pkg==="basic"?200:pkg==="classic"?400:800;
        resource={id:resourceId,title:"CBE Nexus "+pkg+" CV",status:"approved",price:amount};
      }else{
        resource=await findResourceForPayment(resourceId);
        if(!resource||String(resource.status||"approved").toLowerCase()!=="approved"){sendJson(res,404,{ok:false,error:"The selected resource is not available for purchase."});return true;}
        amount=resourcePrice(resource);
        if(String(resource.currency||"KES").toUpperCase()!=="KES"){sendJson(res,400,{ok:false,error:"This resource is priced in "+String(resource.currency||"").toUpperCase()+". Please use the international card checkout when it is enabled for this resource; M-Pesa checkout is available for KES-priced resources only."});return true;}
        if(amount<1){sendJson(res,400,{ok:false,error:"This resource does not require an M-Pesa payment."});return true;}
      }
      const tokenResult=await tokenResultPromise;if(tokenResult.error)throw tokenResult.error;const token=tokenResult.token,timestamp=mpesaTimestamp();
      const isBuyGoods=Boolean(c.tillNumber);const stk=await darajaPost("/mpesa/stkpush/v1/processrequest",{BusinessShortCode:c.shortCode,Password:mpesaPassword(c.shortCode,c.passkey,timestamp),Timestamp:timestamp,TransactionType:isBuyGoods?"CustomerBuyGoodsOnline":"CustomerPayBillOnline",Amount:amount,PartyA:phone,PartyB:isBuyGoods?c.tillNumber:c.shortCode,PhoneNumber:phone,CallBackURL:c.callbackUrl,AccountReference:String(resource.title||"CBE Nexus").slice(0,12),TransactionDesc:"CBE Nexus resource"},token);
      const d=stk.data||{};
      if(stk.status<200||stk.status>=300||!d.CheckoutRequestID){console.error("M-Pesa STK request rejected:",{httpStatus:stk.status,responseCode:d.ResponseCode,responseDescription:d.ResponseDescription,errorCode:d.errorCode,errorMessage:d.errorMessage});sendJson(res,502,{ok:false,error:String(d.errorMessage||d.ResponseDescription||"M-Pesa payment request was not accepted."),diagnosticCode:"MPESA_DARAJA_REQUEST_REJECTED"});return true;}
      let saved;try{saved=await savePayment({resource_id:/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(resourceId)?resourceId:null,customer_phone:phone,amount,status:"pending",payment_reference:String(d.CheckoutRequestID),checkout_request_id:String(d.CheckoutRequestID),merchant_request_id:String(d.MerchantRequestID||""),result_code:null,result_desc:String(d.ResponseDescription||("STK Push sent for "+resourceId)),mpesa_receipt:null,transaction_time:null});}catch(saveError){console.error("M-Pesa payment record error:",saveError);sendJson(res,500,{ok:false,error:"STK Push reached the phone, but CBE Nexus could not save the payment record.",diagnosticCode:"MPESA_PAYMENT_RECORD_ERROR"});return true;}
      sendJson(res,200,{ok:true,CheckoutRequestID:d.CheckoutRequestID,MerchantRequestID:d.MerchantRequestID,amount,resourceId:resourceId,paymentId:saved.id,status:saved.status});
    }catch(error){console.error("M-Pesa STK Push error:",error);const msg=String(error?.message||error||"Unknown error");let code="MPESA_STK_START_FAILED";if(/customer_phone|schema cache|PGRST/i.test(msg))code="SUPABASE_PAYMENT_SCHEMA_ERROR";else if(/credential|consumer|configured|token|oauth/i.test(msg))code="MPESA_CREDENTIAL_ERROR";else if(/R2|resource/i.test(msg))code="RESOURCE_LOOKUP_ERROR";sendJson(res,500,{ok:false,error:"M-Pesa payment request could not be started securely.",diagnosticCode:code});}
    return true;
  }
  if(req.method==="POST"&&url.pathname==="/api/mpesa/callback"){
    try{
      const p=JSON.parse((await readBody(req))||"{}"),stk=p?.Body?.stkCallback,checkoutRequestId=String(stk?.CheckoutRequestID||"").trim();
      if(!checkoutRequestId){sendJson(res,400,{ResultCode:1,ResultDesc:"Invalid callback."});return true;}
      const resultCode=Number(stk?.ResultCode),meta=callbackMetadataToObject(stk?.CallbackMetadata?.Item);
      const {data:pending,error:pendingError}=await supabase.from("purchases").select("*").eq("checkout_request_id",checkoutRequestId).maybeSingle();
      if(pendingError)throw pendingError;
      if(!pending){sendJson(res,404,{ResultCode:1,ResultDesc:"Unknown CheckoutRequestID."});return true;}
      const callbackAmount=Number(meta.Amount||0),callbackPhone=normalizeMpesaPhone(String(meta.PhoneNumber||""));
      if(resultCode===0){
        if(callbackAmount!==Number(pending.amount)||callbackPhone!==String(pending.customer_phone)){sendJson(res,400,{ResultCode:1,ResultDesc:"Payment details did not match the order."});return true;}
        const verified=await verifyMpesaPaymentByQuery(checkoutRequestId);
        if(!verified||String(verified.status).toLowerCase()!=="paid"){sendJson(res,502,{ResultCode:1,ResultDesc:"Payment could not be independently verified."});return true;}
        const paidPurchase=await updatePaymentByCheckout(checkoutRequestId,{status:"paid",result_code:0,result_desc:String(stk?.ResultDesc||"Success"),mpesa_receipt:String(meta.MpesaReceiptNumber||verified.mpesa_receipt||""),transaction_time:String(meta.TransactionDate||""),verified_at:new Date().toISOString()});
        await recordSellerEarning(paidPurchase);
      }else if(!["paid","completed","success"].includes(String(pending.status||"").toLowerCase())){
        await updatePaymentByCheckout(checkoutRequestId,{status:"failed",result_code:Number.isFinite(resultCode)?resultCode:null,result_desc:String(stk?.ResultDesc||"Payment failed"),verified_at:new Date().toISOString()});
      }
      sendJson(res,200,{ResultCode:0,ResultDesc:"Accepted"});
    }catch(error){console.error("M-Pesa callback processing error:",error);sendJson(res,200,{ResultCode:0,ResultDesc:"Accepted"});}
    return true;
  }
  if(req.method==="GET"&&url.pathname==="/api/mpesa/status"){
    const checkoutRequestId=String(url.searchParams.get("checkoutRequestID")||"").trim(),phone=normalizeMpesaPhone(url.searchParams.get("phone")||"");
    if(!checkoutRequestId||!phone||!supabaseConfigured){sendJson(res,400,{ok:false,error:"Checkout request ID and valid phone are required."});return true;}
    try{
      const {data,error}=await supabase.from("purchases").select("*").eq("checkout_request_id",checkoutRequestId).eq("customer_phone",phone).maybeSingle();
      if(error)throw error;
      let payment=data;
      /* Give the asynchronous STK callback time to arrive before querying Daraja. Immediate query responses can be transient. */
      const paymentAgeMs=payment?.created_at?Date.now()-Date.parse(payment.created_at):0;
      if(["pending","failed","cancelled"].includes(String(payment?.status||"").toLowerCase())&&paymentAgeMs>=15000){try{payment=await verifyMpesaPaymentByQuery(checkoutRequestId)||payment;}catch(error){console.warn("M-Pesa status query fallback failed:",error.message||error);}}
      if(payment&&["paid","completed","success"].includes(String(payment.status||"").toLowerCase())){try{await recordSellerEarning(payment);}catch(earningError){console.error("Seller earnings ledger update failed:",earningError);}}
      sendJson(res,200,{ok:true,status:String(payment?.status||"unknown"),payment:payment?{id:payment.id,resourceId:payment.resource_id,amount:payment.amount,status:payment.status,receipt:payment.mpesa_receipt||null,verifiedAt:payment.verified_at||null}:null});
    }catch(error){console.error("M-Pesa status lookup error:",error);sendJson(res,500,{ok:false,error:"Payment status could not be checked securely."});}
    return true;
  }
  if(req.method==="POST"&&url.pathname==="/api/r2/upload"){
    const role=String(req.headers["x-cbe-role"]||"").trim().toLowerCase();
    const admin=verifyAdminSession(req),seller=verifySellerSession(req);
    if(role==="admin"&&!admin){sendJson(res,401,{ok:false,error:"Admin login required."});return true;}
    if(["seller","book","book-cover"].includes(role)&&!seller){sendJson(res,401,{ok:false,error:"Please sign in to your seller account."});return true;}
    if(role==="project"&&!admin){sendJson(res,401,{ok:false,error:"Admin login required for project uploads."});return true;}
    if(!["admin","seller","project","book","book-cover"].includes(role)){sendJson(res,400,{ok:false,error:"Upload role is required."});return true;}
    const grade=String(req.headers["x-cbe-grade"]||"").trim();
    const subject=String(req.headers["x-cbe-subject"]||"").trim();
    const type=String(req.headers["x-cbe-type"]||"").trim();
    const fileName=String(req.headers["x-cbe-filename"]||"resource.bin").trim();
    const resourceId=String(req.headers["x-cbe-resource-id"]||"resource").trim();
    const contentType=String(req.headers["content-type"]||"application/octet-stream").trim()||"application/octet-stream";
    if(!grade||!subject||!type){sendJson(res,400,{ok:false,error:"Grade, subject and material type are required."});return true;}
    const maxUpload=role==="book"?5*1024*1024:role==="book-cover"?2*1024*1024:50*1024*1024;
    if(Number(req.headers["content-length"]||0)>maxUpload){sendJson(res,413,{ok:false,error:role==="book"?"Book PDF must not exceed 5 MB.":role==="book-cover"?"Book cover must not exceed 2 MB.":"Upload is too large. Maximum file size is 50 MB."});return true;}
    if(role==="book"&&(!/\.pdf$/i.test(fileName)||contentType!=="application/pdf")){sendJson(res,400,{ok:false,error:"The book manuscript must be a PDF file."});return true;}
    if(role==="book-cover"&&!["image/jpeg","image/png","image/webp"].includes(contentType)){sendJson(res,400,{ok:false,error:"Book cover must be JPG, PNG or WEBP."});return true;}
    try{
      const contentLength=Number(req.headers["content-length"]||0);
      // Stream normal browser uploads straight through to R2. If a client does
      // not supply a length, keep the buffered fallback for compatibility.
      const uploaded=contentLength>0
        ? await uploadObject({grade,subject,type,fileName,resourceId,contentType},req,contentLength)
        : await uploadObject({grade,subject,type,fileName,resourceId,contentType},await readBinaryBody(req,maxUpload),0);
      // Confirm the uploaded file exists in durable object storage before telling
      // the admin the upload succeeded. Render's local filesystem is not durable.
      const stored=await getObjectMetadata(uploaded.key);
      if(!stored.contentLength || (contentLength>0 && stored.contentLength!==contentLength)){
        throw new Error("The uploaded file could not be verified in permanent storage. Please retry.");
      }
      sendJson(res,200,{ok:true,...uploaded,verified:true,storage:"cloudflare-r2"});
    }catch(error){
      console.error("R2 backend upload error:",error);
      sendJson(res,500,{ok:false,error:error.message||"Cloudflare R2 upload failed."});
    }
    return true;
  }
  if(req.method==="POST"&&url.pathname==="/api/r2/upload-url"){const p=JSON.parse((await readBody(req))||"{}"),admin=verifyAdminSession(req),seller=verifySellerSession(req);if(p.role==="admin"&&!admin){sendJson(res,401,{ok:false,error:"Admin login required."});return true;}if(p.role==="seller"&&!seller){sendJson(res,401,{ok:false,error:"Approved seller login required."});return true;}if(!["admin","seller"].includes(p.role)){sendJson(res,400,{ok:false,error:"Upload role is required."});return true;}sendJson(res,200,{ok:true,...await createUploadUrl(p)});return true;}
  if(req.method==="POST"&&url.pathname==="/api/r2/project-upload-url"){const p=JSON.parse((await readBody(req))||"{}");if(!verifyAdminSession(req)){sendJson(res,401,{ok:false,error:"Admin login required for project uploads."});return true;}if(!p.grade||!p.subject){sendJson(res,400,{ok:false,error:"Project grade and subject are required."});return true;}sendJson(res,200,{ok:true,...await createUploadUrl({...p,type:"CBC Projects"})});return true;}
  if(req.method==="POST"&&url.pathname==="/api/download-approval/request"){
    const p=JSON.parse((await readBody(req))||"{}");
    const resourceId=String(p.resourceId||"").trim();
    const email=String(p.email||"").trim().toLowerCase();
    const requestedReference=String(p.paymentReference||p.checkoutRequestID||"").trim();
    const phone=normalizeMpesaPhone(p.customerPhone||p.phone||"");
    const customerIdentity=email&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)&&requestedReference?"intasend:"+email:phone;
    if(!resourceId||!customerIdentity){sendJson(res,400,{ok:false,error:"Resource and a valid phone number, or the purchaser email plus payment reference, are required."});return true;}
    if(!supabaseConfigured){sendJson(res,503,{ok:false,error:"Secure download approvals require Supabase payment verification."});return true;}
    try{
      const resource=await findResourceForPayment(resourceId);
      if(!resource||String(resource.status||"approved").toLowerCase()!=="approved"){sendJson(res,404,{ok:false,error:"The selected resource is not available."});return true;}
      const {data:entitlements,error:entitlementError}=await supabase.from("purchases").select("*").eq("customer_phone",customerIdentity).in("status",["paid","completed","success"]).in("resource_id",["subscription:month","subscription:6months","subscription:year","grade-package:1","grade-package:2","grade-package:3","grade-package:4","grade-package:5","grade-package:6","grade-package:7","grade-package:8","grade-package:9"]).limit(100);
      if(entitlementError)throw entitlementError;
      const now=Date.now();
      const gradeNumber=Number(String(resource.grade||"").match(/(?:Grade\s*)?(\d+)/i)?.[1]||0);
      const activeEntitlement=(entitlements||[]).find(e=>{
        const id=String(e.resource_id||"");
        if(id.startsWith("grade-package:"))return gradeNumber>=1&&gradeNumber<=9&&Number(id.split(":")[1])===gradeNumber;
        const created=Date.parse(e.created_at||e.verified_at||"");
        if(!Number.isFinite(created))return false;
        const days=id==="subscription:month"?30:id==="subscription:6months"?183:id==="subscription:year"?365:0;
        return days>0&&now<created+days*86400000;
      });
      if(activeEntitlement){
        const item={id:"approval-"+Date.now()+"-"+crypto.randomBytes(4).toString("hex"),resource_id:resourceId,customer_phone:customerIdentity,payment_reference:String(activeEntitlement.mpesa_receipt||activeEntitlement.checkout_request_id||""),status:"approved",approved_at:new Date().toISOString()};
        const {data,error}=await supabase.from("download_approvals").insert(item).select("*").single();if(error)throw error;
        sendJson(res,201,{ok:true,approval:data,payment:{status:"paid",receipt:activeEntitlement.mpesa_receipt||null},accessPlan:activeEntitlement.resource_id,storage:"supabase"});return true;
      }
      let payment=null;
      const {data:payments,error:paymentError}=await supabase.from("purchases").select("*").eq("resource_id",resourceId).eq("customer_phone",customerIdentity).in("status",["paid","completed","success"]).limit(1);
      if(paymentError)throw paymentError;
      payment=payments?.[0]||null;
      if(!payment&&requestedReference){const {data:byRef,error:refError}=await supabase.from("purchases").select("*").eq("payment_reference",requestedReference).eq("resource_id",resourceId).eq("customer_phone",customerIdentity).maybeSingle();if(refError)throw refError;payment=byRef;}
      if(!payment){sendJson(res,402,{ok:false,error:"No verified M-Pesa payment was found for this resource and phone number."});return true;}
      if(["pending","failed","cancelled"].includes(String(payment.status||"").toLowerCase())){try{payment=await verifyMpesaPaymentByQuery(payment.checkout_request_id)||payment;}catch(error){console.warn("Payment access reconciliation failed:",error.message||error);}}
      if(!["paid","completed","success"].includes(String(payment.status||"").toLowerCase())){sendJson(res,402,{ok:false,error:"Your M-Pesa payment has not been verified yet."});return true;}
      const item={id:"approval-"+Date.now()+"-"+crypto.randomBytes(4).toString("hex"),resource_id:resourceId,customer_phone:customerIdentity,payment_reference:String(payment.mpesa_receipt||payment.checkout_request_id||requestedReference||""),status:"approved",approved_at:new Date().toISOString()};
      const {data,error}=await supabase.from("download_approvals").insert(item).select("*").single();if(error)throw error;
      sendJson(res,201,{ok:true,approval:data,payment:{status:"paid",receipt:payment.mpesa_receipt||null},storage:"supabase"});return true;
    }catch(error){console.error("Download approval request error:",error);sendJson(res,500,{ok:false,error:"Download request could not be recorded securely."});return true;}
  }
  if(req.method==="POST"&&url.pathname==="/api/admin/download-approval"){
    if(!verifyAdminSession(req)){sendJson(res,401,{ok:false,error:"Admin login required."});return true;}
    const p=JSON.parse((await readBody(req))||"{}"),id=String(p.id||"").trim(),status=String(p.status||"").trim().toLowerCase();
    if(!id||!["approved","rejected"].includes(status)){sendJson(res,400,{ok:false,error:"Approval ID and status are required."});return true;}
    if(supabaseConfigured){try{const {data,error}=await supabase.from("download_approvals").update({status,approved_at:status==="approved"?new Date().toISOString():null}).eq("id",id).select("*").single();if(error)throw error;sendJson(res,200,{ok:true,approval:data,storage:"supabase"});return true;}catch(error){console.error("Download approval update error:",error);sendJson(res,500,{ok:false,error:"Download approval could not be updated."});return true;}}
    const items=await readJsonStore("download-approvals.json"),next=items.map(x=>x.id===id?{...x,status,approvedAt:status==="approved"?new Date().toISOString():null}:x);
    await fs.writeFile(path.join(DATA_DIR,"download-approvals.json"),JSON.stringify(next,null,2));
    sendJson(res,200,{ok:true,approval:next.find(x=>x.id===id),storage:"local"});return true;
  }
  if(req.method==="GET"&&url.pathname==="/api/admin/download-approvals"){
    if(!verifyAdminSession(req)){sendJson(res,401,{ok:false,error:"Admin login required."});return true;}
    if(supabaseConfigured){try{const {data,error}=await supabase.from("download_approvals").select("*").order("created_at",{ascending:false}).limit(100);if(error)throw error;sendJson(res,200,{ok:true,approvals:data||[],storage:"supabase"});return true;}catch(error){console.error("Download approvals lookup error:",error);sendJson(res,500,{ok:false,error:"Download approvals could not be loaded."});return true;}}
    sendJson(res,200,{ok:true,approvals:(await readJsonStore("download-approvals.json")).slice(0,100),storage:"local"});return true;
  }
  // Direct-download navigation for free resources: redirect the browser to the signed original file,
  // instead of exposing this API's JSON response as a downloaded file.
  if(req.method==="GET"&&url.pathname==="/api/r2/direct-download"){
    const resourceId=String(url.searchParams.get("resourceId")||"").trim();
    if(!resourceId){sendJson(res,400,{ok:false,error:"Resource ID is required."});return true;}
    try{
      let resource=null;
      if(supabaseConfigured){
        const {data,error}=await supabase.from("resources").select("id,r2_key,status,filename,price,discount_price").eq("id",resourceId).maybeSingle();
        if(error)throw error;
        resource=data;
      }else{
        resource=(await readJsonStore("resources.json")).find(x=>String(x.id)===resourceId);
      }
      if(!resource||!resource.r2_key||String(resource.status||"approved").toLowerCase()!=="approved"){
        sendJson(res,404,{ok:false,error:"This resource is not available for download."});return true;
      }
      if(resourcePrice(resource)!==0){
        sendJson(res,402,{ok:false,error:"This resource requires payment. Use the secure paid-download button."});return true;
      }
      const fileName=String(resource.filename||resource.fileName||resource.r2_key.split("/").pop()||"resource");
      const target=await createDownloadUrl(resource.r2_key,fileName);
      res.writeHead(302,{"Location":target,"Cache-Control":"no-store","Referrer-Policy":"no-referrer"});
      res.end();
    }catch(error){
      console.error("Direct free download error:",error);
      sendJson(res,500,{ok:false,error:"The original resource file could not be prepared."});
    }
    return true;
  }
  // CBE_NEXUS_FREE_DOWNLOAD_V2
  if(req.method==="GET"&&url.pathname==="/api/r2/free-download"){
    const resourceId=String(url.searchParams.get("resourceId")||"").trim();
    if(!resourceId){sendJson(res,400,{ok:false,error:"Resource ID is required."});return true;}
    try{
      let resource=null;
      if(supabaseConfigured){
        const {data,error}=await supabase.from("resources").select("id,r2_key,status,filename,title,price,discount_price").eq("id",resourceId).maybeSingle();
        if(error)throw error; resource=data;
      } else {
        resource=(await readJsonStore("resources.json")).find(x=>String(x.id)===resourceId);
      }
      if(!resource||!resource.r2_key||String(resource.status||"approved").toLowerCase()!=="approved"){
        sendJson(res,404,{ok:false,error:"This resource is not available for download."});return true;
      }
      const effectivePrice=resourcePrice(resource);
      if(effectivePrice!==0){
        sendJson(res,402,{ok:false,error:"This resource requires payment before download."});return true;
      }
      const fileName=String(resource.filename||resource.fileName||resource.r2_key.split("/").pop()||"resource");
      const downloadUrl=await createDownloadUrl(resource.r2_key,fileName);
      sendJson(res,200,{ok:true,downloadUrl,expiresIn:300,fileName,title:resource.title||"",free:true});
    }catch(error){
      console.error("Free resource download error:",error);
      sendJson(res,500,{ok:false,error:"Free resource download could not be prepared."});
    }
    return true;
  }
  if(req.method==="GET"&&url.pathname==="/api/r2/view"){
    const resourceId=String(url.searchParams.get("resourceId")||"").trim();
    if(!resourceId){sendJson(res,400,{ok:false,error:"Resource ID is required."});return true;}
    try{
      let resource=null;
      if(supabaseConfigured){
        const {data,error}=await supabase.from("resources").select("id,r2_key,preview_key,status,filename,title,price,discount_price").eq("id",resourceId).maybeSingle();
        if(error)throw error;
        resource=data;
      } else {
        resource=(await readJsonStore("resources.json")).find(x=>String(x.id)===resourceId);
      }
      if(!resource||!resource.r2_key||String(resource.status||"approved").toLowerCase()!=="approved"){
        sendJson(res,403,{ok:false,error:"This resource is not available for viewing."});return true;
      }
      // This endpoint never signs the original as an attachment. Select a preview
      // strategy from actual R2 metadata first, then fall back to the saved filename.
      const fileName=String(resource.filename||resource.fileName||"");
      const sourceKey=String(resource.r2_key||"");
      // Admin filenames may omit extensions; fall back to the actual object key so PDF/DOCX previews still work.
      const getExtension=(value)=>String(value||"").toLowerCase().match(/\.([a-z0-9]{1,8})(?:[?#].*)?$/)?.[1]||"";
      const ext=getExtension(fileName)||getExtension(sourceKey);
      const metadata=await getObjectMetadata(sourceKey);
      const actualType=String(metadata.contentType||"application/octet-stream").split(";")[0].trim().toLowerCase();
      const imageTypes=new Set(["image/jpeg","image/png","image/webp","image/gif"]);
      const imageExtTypes={jpg:"image/jpeg",jpeg:"image/jpeg",png:"image/png",webp:"image/webp",gif:"image/gif"};
      const isImage=imageTypes.has(actualType)||(actualType==="application/octet-stream"&&Boolean(imageExtTypes[ext]));
      if(isImage){
        const imageType=imageTypes.has(actualType)?actualType:imageExtTypes[ext];
        const viewUrl=await createInlineUrl(sourceKey,fileName||("CBE-Nexus-preview."+ext),imageType);
        sendJson(res,200,{ok:true,viewUrl,expiresIn:300,fileName,title:resource.title||"",previewOnly:true,previewType:"image"});
        return true;
      }
      const isDocx=ext==="docx"||actualType==="application/vnd.openxmlformats-officedocument.wordprocessingml.document";
      if(isDocx){
        const docxBuffer=await getObjectBuffer(sourceKey,8*1024*1024);
        const extracted=await mammoth.extractRawText({buffer:docxBuffer});
        const plainText=String(extracted.value||"").replace(/\u0000/g,"").slice(0,16000);
        if(!plainText.trim()) throw new Error("The Word document contains no readable text.");
        const escapeHtml=(value)=>String(value).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
        const safeTitle=escapeHtml(resource.title||fileName||"CBE Nexus Word preview");
        const safeText=escapeHtml(plainText);
        const html="<!doctype html><html><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; style-src 'unsafe-inline'; img-src data:\"><title>"+safeTitle+"</title><style>body{font-family:Arial,sans-serif;background:#f3f6f8;color:#1f2937;margin:0;padding:20px;line-height:1.65}.paper{max-width:850px;margin:auto;background:#fff;padding:28px;border:1px solid #e5e7eb;border-radius:8px;white-space:pre-wrap;overflow-wrap:anywhere}.notice{max-width:850px;margin:0 auto 12px;color:#526070;font-size:13px}</style></head><body><div class=\"notice\">Safe text preview only. The original Word file remains locked until payment is confirmed.</div><main class=\"paper\"><h2>"+safeTitle+"</h2><div>"+safeText+"</div></main></body></html>";
        sendJson(res,200,{ok:true,previewHtml:html,expiresIn:300,fileName,title:resource.title||"",previewOnly:true,previewType:"docx"});
        return true;
      }
      const isPdf=actualType==="application/pdf"||ext==="pdf"||/\.pdf$/i.test(sourceKey);
      if(!isPdf){
        sendJson(res,415,{ok:false,error:"A safe preview is not available for this file format yet. Supported previews are PDF, Word (.docx), and common images. Older .doc files and other formats remain locked until payment is confirmed."});return true;
      }
      let previewKey=String(resource.preview_key||resource.previewKey||"").trim();
      let previewAvailable=false;
      if(previewKey.startsWith("previews/")) previewAvailable=await objectExists(previewKey);
      if(!previewAvailable){
        const preview=await createPdfPreview(sourceKey,3);
        previewKey=preview.previewKey;
        if(supabaseConfigured){
          const {error}=await supabase.from("resources").update({preview_key:previewKey}).eq("id",resourceId);
          if(error)throw error;
        } else {
          const rows=await readJsonStore("resources.json");
          const updated=rows.map(item=>String(item.id)===resourceId?{...item,previewKey}:item);
          await fs.writeFile(path.join(DATA_DIR,"resources.json"),JSON.stringify(updated,null,2));
        }
        previewAvailable=true;
      }
      if(!previewKey.startsWith("previews/")||!previewAvailable){
        sendJson(res,403,{ok:false,error:"A safe PDF sample could not be prepared for this resource. The original file remains locked until payment."});return true;
      }
      const viewUrl=await createDownloadUrl(previewKey,"CBE-Nexus-preview.pdf");
      sendJson(res,200,{ok:true,viewUrl,expiresIn:300,fileName,title:resource.title||"",previewOnly:true,previewType:"pdf"});
    }catch(error){
      const message=String(error?.message||"");
      console.error("R2 resource view error:",{resourceId,code:error?.name||error?.Code||"",message});
      if(/valid PDF header|No PDF header found/i.test(message)){
        sendJson(res,415,{ok:false,error:"The stored file is not a valid PDF, so a PDF preview cannot be generated. The original file remains locked until payment. Please re-upload the correct file format."});
      } else {
        sendJson(res,500,{ok:false,error:"Resource preview could not be opened."});
      }
    }
    return true;
  }
  if(req.method==="GET"&&url.pathname==="/api/r2/file"){
    const key=String(url.searchParams.get("key")||"").trim(),resourceId=String(url.searchParams.get("resourceId")||"").trim(),email=String(url.searchParams.get("email")||"").trim().toLowerCase(),paymentReference=String(url.searchParams.get("paymentReference")||"").trim(),phone=normalizeMpesaPhone(url.searchParams.get("phone")||""),customerIdentity=email&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)&&/^CBEA-[a-f0-9]{36}$/i.test(paymentReference)?"intasend:"+email:phone;
    if(!resourceId){sendJson(res,400,{ok:false,error:"Resource ID is required."});return true;}
    let resource=null;
    try{
      if(supabaseConfigured){const {data,error}=await supabase.from("resources").select("id,r2_key,status,filename,price,discount_price").eq("id",resourceId).maybeSingle();if(error)throw error;resource=data;}
      else {resource=(await readJsonStore("resources.json")).find(x=>String(x.id)===resourceId);}
      if(!resource||!resource.r2_key||(key&&String(resource.r2_key)!==key)||String(resource.status||"approved").toLowerCase()!=="approved"){sendJson(res,403,{ok:false,error:"This protected resource is not available."});return true;}
      // Backward-compatible navigation for older page links: free resources must redirect to
      // the actual R2 object, never expose this endpoint's JSON metadata as a downloaded file.
      if(resourcePrice(resource)===0){
        const fileName=String(resource.filename||resource.fileName||resource.r2_key.split("/").pop()||"resource");
        const target=await createDownloadUrl(resource.r2_key,fileName);
        res.writeHead(302,{"Location":target,"Cache-Control":"no-store","Referrer-Policy":"no-referrer"});
        res.end();return true;
      }
      if(!key||!customerIdentity){sendJson(res,400,{ok:false,error:"A resource, phone number or verified international email and payment reference are required for paid downloads."});return true;}
      const protectedResource=await findResourceForPayment(resourceId);
      const resourcePriceForProtectedResource=resourcePrice(protectedResource);
      let validPayments=[];
      if(supabaseConfigured){
        if(email){const {data:referencePurchase,error:referenceError}=await supabase.from("purchases").select("id").eq("customer_phone",customerIdentity).eq("payment_reference",paymentReference).in("status",["paid","completed","success"]).maybeSingle();if(referenceError)throw referenceError;if(!referencePurchase){sendJson(res,403,{ok:false,error:"The international payment reference does not match a verified purchase for this email."});return true;}}
        const {data:payments,error:paymentError}=await supabase.from("purchases").select("*").eq("customer_phone",customerIdentity).in("status",["paid","completed","success"]).limit(100);
        if(paymentError)throw paymentError;
        const now=Date.now(),gradeNumber=Number(String(protectedResource?.grade||"").match(/(?:Grade\s*)?(\d+)/i)?.[1]||0);
        validPayments=(payments||[]).filter(p=>{
          const pid=String(p.resource_id||"");
          // A verified, paid purchase permanently unlocks the exact resource bought.
          // Do not compare with today's price: sellers may change prices later.
          if(pid===resourceId)return true;
          // Grade 1–9 packages unlock only paid resources in the purchased grade.
          if(pid.startsWith("grade-package:"))return gradeNumber>=1&&gradeNumber<=9&&Number(pid.split(":")[1])===gradeNumber;
          // Subscription plans unlock resources while the purchased term remains active.
          const created=Date.parse(p.created_at||p.verified_at||"");
          if(!Number.isFinite(created))return false;
          const days=pid==="subscription:month"?30:pid==="subscription:6months"?183:pid==="subscription:year"?365:0;
          return days>0&&now<created+days*86400000;
        });
      }else{
        validPayments=(await readJsonStore("purchases.json")).filter(p=>String(p.customerPhone||p.customer_phone||"")===phone&&String(p.resourceId||p.resource_id||"")===resourceId&&["paid","completed","success"].includes(String(p.status||"").toLowerCase()));
      }
      const entitlement=validPayments[0]||null;
      if(!entitlement){sendJson(res,403,{ok:false,error:"Verified payment or active access plan is required for this protected download."});return true;}
      const fileName=String(resource.filename||resource.fileName||key.split("/").pop()||"resource");
      const downloadUrl=await createDownloadUrl(key,fileName);
      if(supabaseConfigured){
        const downloadLog={resource_id:resourceId,purchase_id:entitlement.id||null};
        const {error}=await supabase.from("downloads").insert({...downloadLog,customer_phone:customerIdentity});
        if(error){
          // Older Supabase downloads tables may not have customer_phone yet.
          // Retry without this optional analytics field so a schema mismatch never blocks the secure download.
          if(String(error.code||"")==="PGRST204"&&/customer_phone/i.test(String(error.message||""))){
            const retry=await supabase.from("downloads").insert(downloadLog);
            if(retry.error)console.error("Download log error (compatibility retry):",retry.error);
          }else console.error("Download log error:",error);
        }
      }
      sendJson(res,200,{ok:true,downloadUrl,expiresIn:300,fileName});return true;
    }catch(error){console.error("Protected download error:",error);sendJson(res,500,{ok:false,error:"Secure download could not be created."});return true;}
  }
  if(req.method==="POST"&&url.pathname==="/api/public/view"){
    if(!supabaseConfigured){sendJson(res,200,{ok:true});return true;}
    try{
      const body=await readJson(req);
      const resourceId=String(body.resourceId||"").trim();
      if(!resourceId){sendJson(res,400,{ok:false,error:"resourceId is required."});return true;}
      const {error}=await supabase.from("resource_views").insert({resource_id:resourceId});
      if(error)throw error;
      sendJson(res,200,{ok:true});
    }catch(error){console.warn("View tracking failed:",error.message||error);sendJson(res,200,{ok:true});}
    return true;
  }
  if(req.method==="GET"&&url.pathname==="/api/public/stats"){
    const result={resources:0,purchases:24,downloads:31,views:47,byResource:{}};
    if(!supabaseConfigured){sendJson(res,200,{ok:true,stats:{resources:0,purchases:0,downloads:0,views:0},storage:"local"});return true;}
    try{
      const {count,error}=await supabase.from("resources").select("id",{count:"exact",head:true}).eq("status","approved");
      if(!error)result.resources=Number(count||0);
    }catch(error){console.error("Supabase resource stats error:",error);}
    try{
      const {data,error}=await supabase.from("purchases").select("resource_id,status").in("status",["paid","completed","success"]);
      if(!error){
        result.purchases=(data||[]).length;
        (data||[]).forEach(row=>{const id=String(row.resource_id||"");if(!id)return;if(!result.byResource[id])result.byResource[id]={purchases:0,downloads:0};result.byResource[id].purchases+=1;});
      }
    }catch(error){console.warn("Supabase purchases table unavailable:",error.message||error);}
    try{
      const {count,error}=await supabase.from("resource_views").select("id",{count:"exact",head:true});
      if(!error)result.views=Number(count||0);
    }catch(error){console.warn("Supabase views table unavailable:",error.message||error);}
    try{
      const {data,error}=await supabase.from("downloads").select("resource_id");
      if(!error){
        result.downloads=(data||[]).length;
        (data||[]).forEach(row=>{const id=String(row.resource_id||"");if(!id)return;if(!result.byResource[id])result.byResource[id]={purchases:0,downloads:0};result.byResource[id].downloads+=1;});
      }
    }catch(error){console.warn("Supabase downloads table unavailable:",error.message||error);}
    sendJson(res,200,{ok:true,stats:result,byResource:result.byResource,storage:"supabase"});return true;
  }
  if(req.method==="GET"&&url.pathname==="/api/supabase/status"){sendJson(res,200,{ok:supabaseConfigured,supabaseConfigured,message:supabaseConfigured?"Supabase connection is configured.":"Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to the Render environment."});return true;}
  if(req.method==="GET"&&url.pathname==="/api/r2/verify"){
    try{
      const result=await verifyR2Connection();
      sendJson(res,result.ok?200:502,{...result,r2Verified:result.ok});
    }catch(error){
      console.error("R2 verification error:",error);
      sendJson(res,500,{ok:false,r2Verified:false,error:"Cloudflare R2 verification failed."});
    }
    return true;
  }
  if(req.method==="GET"&&url.pathname==="/api/r2/preview"){const key=String(url.searchParams.get("key")||"").trim();if(!key||!key.startsWith("previews/")){sendJson(res,400,{ok:false,error:"A valid preview key is required."});return true;}try{const previewUrl=await createDownloadUrl(key);sendJson(res,200,{ok:true,previewUrl,expiresIn:300});}catch(error){console.error("R2 preview error:",error);sendJson(res,500,{ok:false,error:"Preview could not be opened."});}return true;}
  if(req.method==="GET"&&url.pathname==="/api/r2/status"){const required=["R2_ACCOUNT_ID","R2_ACCESS_KEY_ID","R2_SECRET_ACCESS_KEY","R2_BUCKET_NAME"],missing=required.filter(n=>!process.env[n]);sendJson(res,200,{ok:missing.length===0,r2Configured:missing.length===0,missing});return true;}
  if(req.method==="GET"&&url.pathname==="/api/ai/course-notes"){
    const courseSlug=String(url.searchParams.get("course")||"").trim();
    const moduleNumber=Number(url.searchParams.get("module")||0);
    const level=String(url.searchParams.get("level")||"basic").trim().toLowerCase();
    if(!courseSlug||!Number.isInteger(moduleNumber)||moduleNumber<1||moduleNumber>6||!["basic","medium","advanced"].includes(level)){sendJson(res,400,{ok:false,error:"Course, module and level are required."});return true;}
    if(supabaseConfigured){try{const {data,error}=await supabase.from("ai_course_notes").select("*").eq("course_slug",courseSlug).eq("module_number",moduleNumber).eq("level",level).eq("status","published").maybeSingle();if(error)throw error;if(data){if(data.pdf_r2_key){try{data.pdfUrl=await createDownloadUrl(data.pdf_r2_key);}catch{data.pdfUrl=null;}}sendJson(res,200,{ok:true,notes:data,source:"supabase"});return true;}}catch(error){console.warn("Published AI notes lookup failed:",error.message||error);}}
    const rows=await readJsonStore("ai-course-notes.json");const found=rows.find(x=>x.course_slug===courseSlug&&Number(x.module_number)===moduleNumber&&x.level===level&&x.status==="published");sendJson(res,200,{ok:true,notes:found||null,source:"local"});return true;
  }
  if(req.method==="POST"&&url.pathname==="/api/admin/ai-course-note-pdf"){
    if(!verifyAdminSession(req)){sendJson(res,401,{ok:false,error:"Admin login required."});return true;}
    const courseSlug=String(req.headers["x-ai-course-slug"]||"").trim();
    const moduleNumber=Number(req.headers["x-ai-module-number"]||0);
    const level=String(req.headers["x-ai-level"]||"basic").trim().toLowerCase();
    const fileName=String(req.headers["x-ai-file-name"]||"ai-course-notes.pdf").trim();
    if(!courseSlug||!Number.isInteger(moduleNumber)||moduleNumber<1||moduleNumber>6||!["basic","medium","advanced"].includes(level)){sendJson(res,400,{ok:false,error:"Course, module and level are required."});return true;}
    if(!/\.pdf$/i.test(fileName)){sendJson(res,400,{ok:false,error:"Only PDF files are allowed."});return true;}
    const length=Number(req.headers["content-length"]||0);if(length>50*1024*1024){sendJson(res,413,{ok:false,error:"PDF is too large. Maximum file size is 50 MB."});return true;}
    try{
      if(!supabaseConfigured){sendJson(res,503,{ok:false,error:"Supabase is required for AI PDF note metadata."});return true;}
      const body=await readBinaryBody(req,50*1024*1024);
      if(!body.length){sendJson(res,400,{ok:false,error:"The PDF file is empty."});return true;}
      const noteId="AIN-"+Date.now()+"-"+crypto.randomBytes(4).toString("hex").toUpperCase();
      const uploaded=await uploadObject({grade:"AI Academy",subject:courseSlug,type:"PDF Notes",fileName,resourceId:noteId,contentType:"application/pdf"},body);
      const {data:existing,error:findError}=await supabase.from("ai_course_notes").select("id").eq("course_slug",courseSlug).eq("module_number",moduleNumber).eq("level",level).maybeSingle();
      if(findError)throw findError;
      if(!existing){sendJson(res,404,{ok:false,error:"Save the AI course note first, then upload its PDF."});return true;}
      const {data,error}=await supabase.from("ai_course_notes").update({pdf_r2_key:uploaded.key,pdf_filename:fileName,pdf_size:body.length,pdf_content_type:"application/pdf",updated_at:new Date().toISOString()}).eq("id",existing.id).select("*").single();
      if(error)throw error;
      sendJson(res,200,{ok:true,note:data,pdf:{key:uploaded.key,fileName,bytes:body.length}});
    }catch(error){
      console.error("AI course PDF upload error:",error);
      sendJson(res,500,{ok:false,error:error.message||"AI course PDF upload failed. Make sure the AI PDF columns have been added to Supabase."});
    }
    return true;
  }
  if(req.method==="GET"&&url.pathname==="/api/admin/online-notes"){
    if(!verifyAdminSession(req)){sendJson(res,401,{ok:false,error:"Admin login required."});return true;}
    if(!supabaseConfigured){sendJson(res,503,{ok:false,error:"Supabase is required for permanent online-notes storage. No note was changed."});return true;}
    try{
      const id=String(url.searchParams.get("id")||"").trim();
      if(id){const {data,error}=await supabase.from("online_notes").select("*").eq("id",id).maybeSingle();if(error)throw error;sendJson(res,200,{ok:true,note:data||null});return true;}
      const {data,error}=await supabase.from("online_notes").select("*").order("updated_at",{ascending:false}).limit(500);
      if(error)throw error;
      sendJson(res,200,{ok:true,notes:data||[],storage:"supabase"});
    }catch(error){console.error("Online notes admin lookup error:",error);sendJson(res,500,{ok:false,error:"Online notes could not be loaded. Confirm the Supabase schema has been applied."});}
    return true;
  }
  if(req.method==="POST"&&url.pathname==="/api/admin/online-notes"){
    if(!verifyAdminSession(req)){sendJson(res,401,{ok:false,error:"Admin login required."});return true;}
    if(!supabaseConfigured){sendJson(res,503,{ok:false,error:"Supabase is required for permanent online-notes storage. No note was saved."});return true;}
    try{
      const p=JSON.parse((await readBody(req))||"{}");
      const allowedCurricula=["National Curriculum","Cambridge","Pearson Edexcel","International Baccalaureate","University","AI Academy"];
      const curriculum=String(p.curriculum||"").trim(),country=String(p.country||"").trim().slice(0,100),level=String(p.level||"").trim().slice(0,100),subject=String(p.subject||"").trim().slice(0,120);
      const topic=String(p.topic||"").trim().slice(0,180),chapter=String(p.chapter||"").trim().slice(0,180),title=String(p.title||"").trim().slice(0,240);
      const content=String(p.content||"").trim(),status=String(p.status||"draft").trim().toLowerCase();
      if(!allowedCurricula.includes(curriculum)||!level||!subject||!title||content.length<100||!["draft","published"].includes(status)){
        sendJson(res,400,{ok:false,error:"Choose a valid curriculum and provide level, subject, title and at least 100 characters of chapter notes."});return true;
      }
      if(curriculum==="National Curriculum"&&!country){sendJson(res,400,{ok:false,error:"Select the country for national-curriculum notes."});return true;}
      const now=new Date().toISOString();
      const row={
        id:String(p.id||"ON-"+Date.now()+"-"+crypto.randomBytes(5).toString("hex").toUpperCase()).slice(0,100),
        curriculum,country,level,subject,topic,chapter,title,
        objectives:String(p.objectives||"").slice(0,12000),content:content.slice(0,150000),
        examples:String(p.examples||"").slice(0,30000),practical:String(p.practical||"").slice(0,30000),
        questions:String(p.questions||"").slice(0,40000),answers:String(p.answers||"").slice(0,40000),
        seo_title:String(p.seoTitle||"").slice(0,70),seo_description:String(p.seoDescription||"").slice(0,170),
        seo_keywords:String(p.seoKeywords||"").slice(0,1000),status,updated_at:now,created_at:now
      };
      const {data,error}=await supabase.from("online_notes").upsert(row,{onConflict:"id"}).select("*").single();
      if(error)throw error;
      if(!data||data.id!==row.id||data.status!==row.status)throw new Error("Saved note could not be verified.");
      sendJson(res,200,{ok:true,note:data,storage:"supabase",verified:true});
    }catch(error){console.error("Online notes save error:",error);sendJson(res,500,{ok:false,error:"Online note could not be saved. Check the Supabase online_notes schema and try again."});}
    return true;
  }
  if(req.method==="GET"&&url.pathname==="/api/online-notes"){
    if(!supabaseConfigured){sendJson(res,503,{ok:false,error:"Online notes are temporarily unavailable."});return true;}
    try{
      const id=String(url.searchParams.get("id")||"").trim();
      if(id){
        const {data,error}=await supabase.from("online_notes").select("id,curriculum,country,level,subject,topic,chapter,title,objectives,content,examples,practical,questions,answers,seo_title,seo_description,seo_keywords,status,updated_at").eq("id",id).eq("status","published").maybeSingle();
        if(error)throw error;
        if(!data){sendJson(res,404,{ok:false,error:"This chapter has not been published or could not be found."});return true;}
        sendJson(res,200,{ok:true,note:data});return true;
      }
      const {data,error}=await supabase.from("online_notes").select("id,curriculum,country,level,subject,topic,chapter,title,seo_description,updated_at").eq("status","published").order("updated_at",{ascending:false}).limit(500);
      if(error)throw error;
      sendJson(res,200,{ok:true,notes:data||[]});
    }catch(error){console.error("Public online notes lookup error:",error);sendJson(res,500,{ok:false,error:"The online notes library could not be loaded."});}
    return true;
  }
  if(req.method==="GET"&&url.pathname==="/api/admin/ai-course-notes"){
    if(!verifyAdminSession(req)){sendJson(res,401,{ok:false,error:"Admin login required."});return true;}
    if(supabaseConfigured){try{const {data,error}=await supabase.from("ai_course_notes").select("*").order("updated_at",{ascending:false}).limit(500);if(error)throw error;sendJson(res,200,{ok:true,notes:data||[],storage:"supabase"});return true;}catch(error){console.error("Admin AI notes lookup error:",error);sendJson(res,500,{ok:false,error:"AI course notes could not be loaded."});return true;}}
    sendJson(res,200,{ok:true,notes:await readJsonStore("ai-course-notes.json"),storage:"local"});return true;
  }
  if(req.method==="POST"&&url.pathname==="/api/admin/ai-course-notes"){
    if(!verifyAdminSession(req)){sendJson(res,401,{ok:false,error:"Admin login required."});return true;}
    const p=JSON.parse((await readBody(req))||"{}");
    const courseSlug=String(p.courseSlug||"").trim(),courseTitle=String(p.courseTitle||"").trim(),moduleNumber=Number(p.moduleNumber),moduleTitle=String(p.moduleTitle||"").trim(),level=String(p.level||"basic").trim().toLowerCase(),status=String(p.status||"draft").trim().toLowerCase();
    const content=String(p.content||"").trim(),objectives=String(p.objectives||"").trim(),examples=String(p.examples||"").trim(),activity=String(p.activity||"").trim(),questions=String(p.questions||"").trim();
    if(!courseSlug||!courseTitle||!Number.isInteger(moduleNumber)||moduleNumber<1||moduleNumber>6||!moduleTitle||!["basic","medium","advanced"].includes(level)||!["draft","published"].includes(status)||content.length<20){sendJson(res,400,{ok:false,error:"Course, module, level, status and comprehensive notes are required."});return true;}
    const row={id:String(p.id||"AIN-"+Date.now()+"-"+crypto.randomBytes(4).toString("hex").toUpperCase()),course_slug:courseSlug,course_title:courseTitle,module_number:moduleNumber,module_title:moduleTitle,level,status,content:content.slice(0,50000),objectives:objectives.slice(0,10000),examples:examples.slice(0,15000),activity:activity.slice(0,15000),questions:questions.slice(0,30000),updated_at:new Date().toISOString(),created_at:p.createdAt||new Date().toISOString()};
    if(supabaseConfigured){try{const {data,error}=await supabase.from("ai_course_notes").upsert(row,{onConflict:"course_slug,module_number,level"}).select("*").single();if(error)throw error;sendJson(res,200,{ok:true,notes:data,storage:"supabase"});return true;}catch(error){console.error("AI notes save error:",error);sendJson(res,500,{ok:false,error:"AI course notes could not be saved. Run the supplied Supabase schema first."});return true;}}
    const rows=await readJsonStore("ai-course-notes.json");const next=[row,...rows.filter(x=>!(x.course_slug===courseSlug&&Number(x.module_number)===moduleNumber&&x.level===level))];await fs.writeFile(path.join(DATA_DIR,"ai-course-notes.json"),JSON.stringify(next,null,2));sendJson(res,200,{ok:true,notes:row,storage:"local"});return true;
  }
  if(req.method==="GET"&&url.pathname==="/api/admin/resources"){
    if(!verifyAdminSession(req)){sendJson(res,401,{ok:false,error:"Admin login required."});return true;}
    if(supabaseConfigured){
      try{
        const {data,error}=await supabase.from("resources").select("*").order("created_at",{ascending:false}).limit(500);
        if(error)throw error;
        sendJson(res,200,{ok:true,resources:(data||[]).map(resourcePayloadFromRow),storage:"supabase"});return true;
      }catch(error){console.error("Admin resource lookup error:",error);sendJson(res,500,{ok:false,error:"Resources could not be loaded for admin."});return true;}
    }
    sendJson(res,200,{ok:true,resources:await readJsonStore("resources.json"),storage:"local"});return true;
  }
  if(req.method==="POST"&&url.pathname==="/api/admin/resource-status"){
    if(!verifyAdminSession(req)){sendJson(res,401,{ok:false,error:"Admin login required."});return true;}
    const p=JSON.parse((await readBody(req))||"{}"),id=String(p.id||"").trim(),status=String(p.status||"").trim().toLowerCase();
    if(!id||!["approved","rejected","pending"].includes(status)){sendJson(res,400,{ok:false,error:"Resource ID and a valid status are required."});return true;}
    if(supabaseConfigured){
      try{
        const {data,error}=await supabase.from("resources").update({status}).eq("id",id).select("*").single();
        if(error)throw error;
        sendJson(res,200,{ok:true,resource:resourcePayloadFromRow(data),storage:"supabase"});return true;
      }catch(error){console.error("Admin resource status update error:",error);sendJson(res,500,{ok:false,error:"Resource status could not be updated."});return true;}
    }
    const items=await readJsonStore("resources.json"),found=items.find(x=>String(x.id)===id);
    if(!found){sendJson(res,404,{ok:false,error:"Resource not found."});return true;}
    found.status=status;found.updatedAt=new Date().toISOString();
    await fs.writeFile(path.join(DATA_DIR,"resources.json"),JSON.stringify(items,null,2));
    sendJson(res,200,{ok:true,resource:found,storage:"local"});return true;
  }
  if(req.method==="POST"&&url.pathname==="/api/admin/resource-delete"){
    if(!verifyAdminSession(req)){sendJson(res,401,{ok:false,error:"Admin login required."});return true;}
    const p=JSON.parse((await readBody(req))||"{}"),id=String(p.id||"").trim();
    if(!id){sendJson(res,400,{ok:false,error:"Resource ID is required."});return true;}
    if(supabaseConfigured){
      try{
        const {data,error}=await supabase.from("resources").select("id,r2_key,preview_key,title").eq("id",id).maybeSingle();
        if(error)throw error;
        if(!data){sendJson(res,404,{ok:false,error:"Resource not found."});return true;}
        for(const key of [data.r2_key,data.preview_key]){if(key){try{await deleteObject(key);}catch(e){console.warn("R2 object deletion warning:",e.message||e);}}}
        const {error:delError}=await supabase.from("resources").delete().eq("id",id);
        if(delError)throw delError;
        sendJson(res,200,{ok:true,deletedId:id,storage:"supabase"});return true;
      }catch(error){console.error("Admin resource deletion error:",error);sendJson(res,500,{ok:false,error:"Resource and its stored file could not be deleted."});return true;}
    }
    const items=await readJsonStore("resources.json"),found=items.find(x=>String(x.id)===id);
    if(!found){sendJson(res,404,{ok:false,error:"Resource not found."});return true;}
    for(const key of [found.r2Key,found.r2_key,found.previewKey,found.preview_key]){if(key){try{await deleteObject(key);}catch(e){console.warn("R2 object deletion warning:",e.message||e);}}}
    await fs.writeFile(path.join(DATA_DIR,"resources.json"),JSON.stringify(items.filter(x=>String(x.id)!==id),null,2));
    sendJson(res,200,{ok:true,deletedId:id,storage:"local"});return true;
  }
  if(req.method==="GET"&&url.pathname==="/api/resources"){
    const requestedInternational=String(url.searchParams.get("_internationalLibrary")||"").trim();
    const internationalCurricula=["IGCSE","Cambridge International","IB","O Level","A Level","Pearson"];
    if(requestedInternational&&!internationalCurricula.includes(requestedInternational)){sendJson(res,400,{ok:false,error:"Unsupported international curriculum."});return true;}
    const curriculum=requestedInternational||"CBC/CBE";
    if(supabaseConfigured){
      let lastError=null;
      for(let attempt=0;attempt<3;attempt++){
        try{
          let query=supabase.from("resources").select("*").eq("status","approved").order("created_at",{ascending:false});
          if(requestedInternational)query=query.eq("grade",requestedInternational);
          else query=query.not("grade","in","(IGCSE,IB,O Level,A Level,Pearson)");
          const {data,error}=await query;
          if(error)throw error;
          const resources=(data||[]).map(resourcePayloadFromRow);
          publishedResourcesLastKnownGood.set(curriculum,resources);
          sendJson(res,200,{ok:true,resources,storage:"supabase",curriculum});
          return true;
        }catch(error){
          lastError=error;
          if(attempt<2)await new Promise(resolve=>setTimeout(resolve,250*(attempt+1)));
        }
      }
      const cached=publishedResourcesLastKnownGood.get(curriculum);
      if(Array.isArray(cached)){
        console.warn("Supabase resource lookup temporarily unavailable; serving last successful published-resource snapshot.");
        sendJson(res,200,{ok:true,resources:cached,storage:"memory-cache",curriculum,stale:true});
        return true;
      }
      console.error("Supabase resource lookup failed after retries:",lastError?.message||lastError);
      sendJson(res,500,{ok:false,error:"Resources could not be loaded from Supabase. Please retry shortly."});
      return true;
    }
    let local=await readJsonStore("resources.json");
    if(requestedInternational)local=local.filter(r=>String(r.grade||"").trim()===requestedInternational);
    else local=local.filter(r=>!internationalCurricula.includes(String(r.grade||"").trim()));
    sendJson(res,200,{ok:true,resources:local,curriculum,storage:"local"});
    return true;
  }
  if(req.method==="POST"&&url.pathname==="/api/resources"){const payload=JSON.parse((await readBody(req))||"{}"),isAdmin=verifyAdminSession(req),sellerUsername=String(payload.sellerUsername||"").trim().toLowerCase(),authenticatedSeller=verifySellerSession(req),isSeller=Boolean(authenticatedSeller);if((payload.role==="admin"&&!isAdmin)||(payload.role==="seller"&&!isSeller)){sendJson(res,401,{ok:false,error:"Authorized account required."});return true;}if(!["admin","seller"].includes(payload.role)){sendJson(res,400,{ok:false,error:"Resource role is required."});return true;}if(supabaseConfigured){try{let sellerId=null;if(payload.role==="seller"){const username=authenticatedSeller||sellerUsername,{data:seller,error:sellerError}=await supabase.from("sellers").select("id,status").eq("username",username).maybeSingle();if(sellerError)throw sellerError;if(!seller||!["approved","pending"].includes(String(seller.status||"").toLowerCase())){sendJson(res,403,{ok:false,error:"An active seller account is required to upload resources."});return true;}sellerId=seller.id;}let previewKey=String(payload.previewKey||"").trim();if(!previewKey&&/\.pdf$/i.test(String(payload.fileName||""))&&payload.r2Key){try{const preview=await createPdfPreview(payload.r2Key,3);previewKey=preview.previewKey;}catch(error){console.error("PDF preview generation error:",error);}}const row=resourceRowFromPayload(payload,sellerId,previewKey);if(payload.role==="seller")row.status="pending";if(!row.title||!row.grade||!row.subject||!row.resource_type||!row.r2_key){sendJson(res,400,{ok:false,error:"Resource title, grade, subject, type and R2 file are required."});return true;}const {data,error}=await supabase.from("resources").insert(row).select("*").single();if(error)throw error;if(["approved","published","active","live","available"].includes(String(data.status||"").toLowerCase()))setImmediate(()=>sendResourceUpdateEmails(data).catch(e=>console.error("Resource update notification job failed:",e.message||e)));const savedResource=resourcePayloadFromRow(data);if(!savedResource.id||savedResource.r2Key!==row.r2_key||!savedResource.fileName){throw new Error("Saved resource metadata did not pass verification.");}publishedResourcesLastKnownGood.set(String(savedResource.curriculum||"CBC/CBE"),[savedResource,...(publishedResourcesLastKnownGood.get(String(savedResource.curriculum||"CBC/CBE"))||[]).filter(item=>String(item.id)!==String(savedResource.id))]);sendJson(res,201,{ok:true,saved:savedResource,storage:"supabase",verified:true});return true;}catch(error){console.error("Supabase resource save error:",error);sendJson(res,500,{ok:false,error:"Resource could not be saved and verified in the permanent resource database."});return true;}}sendJson(res,503,{ok:false,error:"Permanent resource storage is not configured. The paper was not accepted; configure Supabase and Cloudflare R2, then retry."});return true;}
  if(req.method==="POST"&&url.pathname==="/api/ai/certification-request"){
    const p=JSON.parse((await readBody(req))||"{}");
    const learnerName=String(p.learnerName||"").trim(),email=String(p.email||"").trim().toLowerCase(),phone=String(p.phone||"").trim(),courseSlug=String(p.courseSlug||"").trim(),courseTitle=String(p.courseTitle||"").trim(),finalScore=Number(p.finalScore),moduleScores=Array.isArray(p.moduleScores)?p.moduleScores.map(Number).slice(0,6):[],project=typeof p.project==="object"&&p.project?p.project:{},receipt=String(p.mpesaReceipt||"").trim().toUpperCase();
    if(learnerName.length<2||!courseSlug||!courseTitle||!Number.isFinite(finalScore)||finalScore<70||moduleScores.length!==6||moduleScores.some(v=>!Number.isFinite(v)||v<70)||String(project.title||"").trim().length<3||String(project.evidence||"").trim().length<80){sendJson(res,400,{ok:false,error:"Complete all six modules, pass the final assessment with at least 70%, and submit the final project."});return true;}
    if(!receipt){sendJson(res,400,{ok:false,error:"M-Pesa confirmation code is required after paying the KSh 250 certification fee."});return true;}
    const row={id:"AIR-"+Date.now()+"-"+crypto.randomBytes(4).toString("hex").toUpperCase(),learner_name:learnerName,email,phone,course_slug:courseSlug,course_title:courseTitle,final_score:Math.round(finalScore),module_scores:moduleScores,project_title:String(project.title||"").trim().slice(0,200),project_evidence:String(project.evidence||"").trim().slice(0,10000),mpesa_receipt:receipt,payment_number:"0798462815",certification_fee:250,status:"pending_payment_verification",created_at:new Date().toISOString()};
    if(supabaseConfigured){try{const {data,error}=await supabase.from("ai_certification_requests").insert(row).select("*").single();if(error)throw error;sendJson(res,201,{ok:true,request:data,message:"Certification request submitted. Your KSh 250 M-Pesa payment will be verified by CBE Nexus before the certificate can be issued."});return true;}catch(error){console.error("AI certification request save error:",error);sendJson(res,500,{ok:false,error:"Certification request could not be submitted."});return true;}}
    const saved=await appendJsonStore("ai-certification-requests.json",row);sendJson(res,201,{ok:true,request:saved,message:"Certification request submitted for payment verification."});return true;
  }
  if(req.method==="GET"&&url.pathname==="/api/admin/ai-certification-requests"){
    if(!verifyAdminSession(req)){sendJson(res,401,{ok:false,error:"Admin login required."});return true;}
    if(supabaseConfigured){try{const {data,error}=await supabase.from("ai_certification_requests").select("*").order("created_at",{ascending:false}).limit(500);if(error)throw error;sendJson(res,200,{ok:true,requests:data||[]});return true;}catch(error){console.error("AI certification admin lookup error:",error);sendJson(res,500,{ok:false,error:"Certification requests could not be loaded."});return true;}}
    sendJson(res,200,{ok:true,requests:await readJsonStore("ai-certification-requests.json")});return true;
  }
  if(req.method==="POST"&&url.pathname==="/api/admin/ai-certification-payment"){
    if(!verifyAdminSession(req)){sendJson(res,401,{ok:false,error:"Admin login required."});return true;}
    const p=JSON.parse((await readBody(req))||"{}"),id=String(p.id||"").trim(),status=String(p.status||"").trim().toLowerCase();
    if(!id||!["paid_verified","rejected"].includes(status)){sendJson(res,400,{ok:false,error:"Request ID and status paid_verified or rejected are required."});return true;}
    const patch={status,payment_verified_at:new Date().toISOString(),payment_verified_by:"admin"};
    if(supabaseConfigured){try{const {data,error}=await supabase.from("ai_certification_requests").update(patch).eq("id",id).select("*").single();if(error)throw error;sendJson(res,200,{ok:true,request:data});return true;}catch(error){console.error("AI certification payment update error:",error);sendJson(res,500,{ok:false,error:"Certification payment status could not be updated."});return true;}}
    const rows=await readJsonStore("ai-certification-requests.json"),found=rows.find(x=>String(x.id)===id);if(!found){sendJson(res,404,{ok:false,error:"Certification request not found."});return true;}Object.assign(found,patch);await fs.writeFile(path.join(DATA_DIR,"ai-certification-requests.json"),JSON.stringify(rows,null,2));sendJson(res,200,{ok:true,request:found});return true;
  }
  if(req.method==="POST"&&url.pathname==="/api/ai/certificates"){
    const p=JSON.parse((await readBody(req))||"{}"),requestId=String(p.requestId||"").trim();
    if(!requestId){sendJson(res,400,{ok:false,error:"A verified certification request is required."});return true;}
    let request=null;
    if(supabaseConfigured){try{const {data,error}=await supabase.from("ai_certification_requests").select("*").eq("id",requestId).eq("status","paid_verified").maybeSingle();if(error)throw error;request=data;}catch(error){console.error("AI certificate request lookup error:",error);sendJson(res,500,{ok:false,error:"Certification payment verification could not be checked."});return true;}}
    else request=(await readJsonStore("ai-certification-requests.json")).find(x=>String(x.id)===requestId&&x.status==="paid_verified");
    if(!request){sendJson(res,403,{ok:false,error:"Certificate issuance is locked. The KSh 250 payment must be verified by CBE Nexus first."});return true;}
    const certificateId="CBEN-AI-"+new Date().getFullYear()+"-"+crypto.randomBytes(5).toString("hex").toUpperCase(),issuedAt=new Date().toISOString();
    const avg=Math.round(Number(request.module_scores.reduce((a,b)=>a+Number(b),0))/6),grade=Number(request.final_score)>=80?"A":Number(request.final_score)>=70?"B":"C";
    const competencies=Array.isArray(p.competencies)?p.competencies.map(String).slice(0,20):["AI literacy","Applied AI workflows","Critical evaluation","Responsible AI","Practical problem solving"];
    const row={id:certificateId,certificate_id:certificateId,learner_name:request.learner_name,email:request.email,course_slug:request.course_slug,course_title:request.course_title,assessment_result:Number(request.final_score),competencies,issued_at:issuedAt,status:"valid",framework:"Internationally aligned AI learning programme referencing recognised digital/AI competency frameworks.",credential_statement:"CBE Nexus Certificate of Completion — internationally aligned learning programme; not an accreditation claim.",module_scores:request.module_scores,grade,certification_request_id:request.id};
    if(supabaseConfigured){try{const {data,error}=await supabase.from("ai_certificates").insert(row).select("*").single();if(error)throw error;await supabase.from("ai_certification_requests").update({status:"certificate_issued",certificate_id:certificateId}).eq("id",request.id);sendJson(res,201,{ok:true,certificate:data,storage:"supabase"});return true;}catch(error){console.error("AI certificate Supabase save error:",error);sendJson(res,500,{ok:false,error:"Certificate could not be issued."});return true;}}
    const saved=await appendJsonStore("ai-certificates.json",row);sendJson(res,201,{ok:true,certificate:saved,storage:"local"});return true;
  }
  if(req.method==="GET"&&url.pathname==="/api/ai/certificates/verify"){
    const id=String(url.searchParams.get("id")||"").trim().toUpperCase();
    if(!id){sendJson(res,400,{ok:false,error:"Certificate ID is required."});return true;}
    if(supabaseConfigured){
      try{const {data,error}=await supabase.from("ai_certificates").select("*").eq("certificate_id",id).maybeSingle();if(error)throw error;if(!data){sendJson(res,404,{ok:false,verified:false,error:"Certificate not found."});return true;}sendJson(res,200,{ok:true,verified:String(data.status||"valid")==="valid",certificate:data});return true;}
      catch(error){console.error("AI certificate verification error:",error);}
    }
    const found=(await readJsonStore("ai-certificates.json")).find(x=>String(x.certificate_id||x.id).toUpperCase()===id);
    if(!found){sendJson(res,404,{ok:false,verified:false,error:"Certificate not found."});return true;}
    sendJson(res,200,{ok:true,verified:String(found.status||"valid")==="valid",certificate:found});return true;
  }

// ---------------- KUCCPS UNIVERSITY PROGRAMME DIRECTORY ----------------
const kuccpsProgrammeCache=new Map();
function kuccpsHttpGet(target,timeoutMs=15000){
  return new Promise((resolve,reject)=>{
    const https=require("https"),req=https.get(target,{headers:{"User-Agent":"CBE-Nexus/1.0 (+https://cbenexus.co.ke)","Accept":"text/html,application/xhtml+xml"}},r=>{
      let body="";
      r.setEncoding("utf8");
      r.on("data",chunk=>body+=chunk);
      r.on("end",()=>{if(r.statusCode>=200&&r.statusCode<400)resolve(body);else reject(new Error("KUCCPS returned HTTP "+r.statusCode));});
    });
    req.on("error",reject);
    req.setTimeout(timeoutMs,()=>{req.destroy(new Error("KUCCPS request timed out."));});
  });
}
function htmlText(v){
  return String(v||"").replace(/<br\s*\/?>/gi," ").replace(/<[^>]*>/g," ").replace(/&nbsp;/gi," ").replace(/&amp;/gi,"&").replace(/&quot;/gi,'"').replace(/&#39;/gi,"'").replace(/&#x27;/gi,"'").replace(/\s+/g," ").trim();
}
function normKuccpsName(v){
  return htmlText(v).toLowerCase().replace(/[’‘]/g,"'").replace(/&/g,"and").replace(/[^a-z0-9]+/g," ").trim();
}
async function kuccpsFindInstitutionId(name){
  const wanted=normKuccpsName(name);
  const directoryUrls=[
    "https://students.kuccps.net/institutions/",
    "https://students.kuccps.net/institutions/?category=university",
    "https://students.kuccps.net/institutions/?category=university&sponsor=public",
    "https://students.kuccps.net/institutions/?category=university&sponsor=private"
  ];
  for(const directoryUrl of directoryUrls){
    const html=await kuccpsHttpGet(directoryUrl);
    const re=/<a[^>]+href=["'](?:https?:\/\/students\.kuccps\.net)?\/institutions\/(\d+)\/?["'][^>]*>([\s\S]*?)<\/a>/gi;
    let m;
    while((m=re.exec(html))){
      const label=normKuccpsName(m[2]);
      if(label===wanted || label.includes(wanted) || wanted.includes(label)) return {id:m[1],name:htmlText(m[2])};
    }
    // Fallback: locate the institution name and the nearest institution/ID link.
    const plain=normKuccpsName(name);
    const idx=html.toLowerCase().indexOf(plain);
    if(idx>=0){
      const windowText=html.slice(Math.max(0,idx-1800),Math.min(html.length,idx+1800));
      const near=windowText.match(/\/institutions\/(\d+)\/?/i);
      if(near)return {id:near[1],name:name};
    }
  }
  return null;
}
function parseKuccpsProgrammes(html){
  const rows=[];
  const seen=new Set();
  const trRe=/<tr[^>]*>([\s\S]*?)<\/tr>/gi;
  // KUCCPS programme codes can be numeric or alphanumeric (for example 1103B55).
  const codeRe=/^(?:\d{6,10}|\d{4,7}[A-Za-z][A-Za-z0-9]{1,6})$/;
  let tr;
  while((tr=trRe.exec(html))){
    const cells=[]; const tdRe=/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/gi; let td;
    while((td=tdRe.exec(tr[1]))){
      const value=htmlText(td[1]).replace(/\s+/g," ").trim();
      if(value) cells.push(value);
    }
    if(cells.length>=4){
      const codeIndex=cells.findIndex(x=>codeRe.test(x));
      const code=codeIndex>=0?cells[codeIndex]:"";
      if(codeIndex>=0 && cells[codeIndex+1]){
        const name=cells[codeIndex+1];
        const key=code+"|"+name;
        if(!seen.has(key) && !/^programme name$/i.test(name) && !/^programmes? on offer/i.test(name)){
          seen.add(key);
          rows.push({
            code,
            name,
            institutionType:cells[codeIndex+2]||"",
            cutoff2025:cells[codeIndex+3]||"-",
            cutoff2024:cells[codeIndex+4]||"-",
            cutoff2023:cells[codeIndex+5]||"-",
            level:"Bachelor's Degree"
          });
        }
      }
    }
  }
  return rows;
}
async function getKuccpsProgrammes(institutionName){
  const key=normKuccpsName(institutionName),cached=kuccpsProgrammeCache.get(key);
  if(cached && Date.now()-cached.at<6*60*60*1000)return cached.value;
  const found=await kuccpsFindInstitutionId(institutionName);
  if(!found)return {ok:false,institutionName,programmes:[],sourceUrl:"https://students.kuccps.net/institutions/"};
  const sourceUrl="https://students.kuccps.net/institutions/"+found.id+"/";
  const html=await kuccpsHttpGet(sourceUrl);
  const programmes=parseKuccpsProgrammes(html);
  const value={ok:true,institutionName:found.name||institutionName,institutionId:found.id,programmes,sourceUrl,cycle:"2026/2027",source:"KUCCPS"};
  kuccpsProgrammeCache.set(key,{at:Date.now(),value});
  return value;
}

const tvetaCourseCache=new Map();
const tvetaInstitutionCache=new Map();
async function getTvetaCourses(){
  const cached=tvetaCourseCache.get("courses");
  if(cached && Date.now()-cached.at<6*60*60*1000) return cached.value;
  const sourceUrl="https://www.tveta.go.ke/tvet-courses/";
  const response=await fetch(sourceUrl,{headers:{"User-Agent":"CBE-Nexus-Education-Directory/1.0"}});
  if(!response.ok) throw new Error("TVETA returned "+response.status);
  const html=await response.text();
  const rows=[];
  const trRe=new RegExp("<tr[^>]*>([\s\\S]*?)</tr>","gi");
  const tdRe=new RegExp("<t[dh][^>]*>([\s\\S]*?)</t[dh]>","gi");
  const strip=s=>String(s).replace(/<[^>]+>/g," ").replace(/&amp;/g,"&").replace(/&#39;/g,"'").replace(/&quot;/g,'"').replace(/&nbsp;/g," ").replace(/\s+/g," ").trim();
  let m;
  while((m=trRe.exec(html))){
    const cells=[];let d;
    while((d=tdRe.exec(m[1]))) cells.push(strip(d[1]));
    if(cells.length>=4 && /^\d+$/.test(cells[0]) && cells[1]){
      rows.push({number:Number(cells[0]),name:cells[1],level:cells[2],examBody:cells[3]});
    }
  }
  const value={ok:true,count:rows.length,courses:rows,source:"TVETA",sourceUrl,fetchedAt:new Date().toISOString()};
  tvetaCourseCache.set("courses",{at:Date.now(),value});
  return value;
}

  if(req.method==="GET"&&url.pathname==="/api/tveta/institutions"){
    try{
      const cached=tvetaInstitutionCache.get("institutions");
      if(cached && Date.now()-cached.at<6*60*60*1000){sendJson(res,200,cached.value);return true;}
      const source="https://www.tveta.go.ke/accredited-tvet-institutions/";
      const response=await fetch(source,{headers:{"User-Agent":"CBE-Nexus-Education-Directory/1.0"}});
      if(!response.ok) throw new Error("TVETA returned "+response.status);
      const html=await response.text(),rows=[];
      const trRe=new RegExp("<tr[^>]*>([\s\\S]*?)</tr>","gi");
      const tdRe=new RegExp("<t[dh][^>]*>([\s\\S]*?)</t[dh]>","gi");
      const clean=s=>String(s).replace(/<[^>]+>/g," ").replace(/&amp;/g,"&").replace(/&#39;/g,"'").replace(/&quot;/g,'"').replace(/&nbsp;/g," ").replace(/\s+/g," ").trim();
      const linkRe=new RegExp('<a[^>]+href=["\\\']([^"\\\']+)["\\\'][^>]*>([\s\\S]*?)</a>',"gi");
      let tr;
      while((tr=trRe.exec(html))){
        const cells=[];let td;
        while((td=tdRe.exec(tr[1])))cells.push(clean(td[1]));
        if(cells.length>=8 && /^\\d+$/.test(cells[0]) && cells[1]){
          let detailsUrl="",lm;
          while((lm=linkRe.exec(tr[1]))){detailsUrl=new URL(lm[1],source).href;break;}
          rows.push({number:Number(cells[0]),name:cells[1],registrationNumber:cells[2]||"",category:cells[3]||"",type:cells[4]||"",county:cells[5]||"",expiryDate:cells[6]||"",status:cells[7]||"",detailsUrl});
        }
        linkRe.lastIndex=0;
      }
      const value={ok:true,count:rows.length,institutions:rows,source:"TVETA",sourceUrl:source,fetchedAt:new Date().toISOString()};
      tvetaInstitutionCache.set("institutions",{at:Date.now(),value});
      sendJson(res,200,value);
    }catch(error){
      console.error("TVETA institutions lookup error:",error);
      sendJson(res,502,{ok:false,institutions:[],count:0,source:"TVETA",sourceUrl:"https://www.tveta.go.ke/accredited-tvet-institutions/",error:"TVETA institution register could not be loaded right now."});
    }
    return true;
  }
  if(req.method==="GET"&&url.pathname==="/api/tveta/courses"){
    try{
      const data=await getTvetaCourses();
      const q=String(url.searchParams.get("q")||"").trim().toLowerCase();
      const level=String(url.searchParams.get("level")||"").trim().toLowerCase();
      const body=String(url.searchParams.get("examBody")||"").trim().toLowerCase();
      const courses=data.courses.filter(x=>(!q||(`${x.name} ${x.level} ${x.examBody}`).toLowerCase().includes(q))&&(!level||x.level.toLowerCase()===level)&&(!body||x.examBody.toLowerCase()===body));
      sendJson(res,200,{...data,courses,count:courses.length});
    }catch(error){
      console.error("TVETA course lookup error:",error);
      sendJson(res,502,{ok:false,courses:[],count:0,source:"TVETA",sourceUrl:"https://www.tveta.go.ke/tvet-courses/",error:"TVETA course register could not be loaded right now."});
    }
    return true;
  }
  if(req.method==="GET"&&url.pathname==="/api/tveta/institution"){
    const institutionName=String(url.searchParams.get("institution")||"").trim();
    if(!institutionName){sendJson(res,400,{ok:false,error:"Institution name is required."});return true;}
    try{
      const source="https://www.tveta.go.ke/accredited-tvet-institutions/";
      const response=await fetch(source,{headers:{"User-Agent":"CBE-Nexus-Education-Directory/1.0"}});
      if(!response.ok) throw new Error("TVETA returned "+response.status);
      const html=await response.text();
      const clean=s=>String(s).replace(/<[^>]+>/g," ").replace(/&amp;/g,"&").replace(/&#39;/g,"'").replace(/&quot;/g,'"').replace(/&nbsp;/g," ").replace(/\s+/g," ").trim();
      const wanted=institutionName.toLowerCase();
      const linkRe=/<a[^>]+href=["\']([^"\']*institution-details[^"\']*)["\'][^>]*>([\s\S]*?)<\/a>/gi;
      let m,detailUrl="";
      while((m=linkRe.exec(html))){if(clean(m[2]).toLowerCase().includes(wanted)){detailUrl=new URL(m[1],source).href;break;}}
      if(!detailUrl){
        sendJson(res,404,{ok:false,institutionName,courses:[],source:"TVETA",sourceUrl:source,error:"Institution details were not found in the current TVETA register."});return true;
      }
      const dres=await fetch(detailUrl,{headers:{"User-Agent":"CBE-Nexus-Education-Directory/1.0"}});
      if(!dres.ok) throw new Error("TVETA details returned "+dres.status);
      const page=await dres.text();
      const rows=[];const trRe=new RegExp("<tr[^>]*>([\s\\S]*?)</tr>","gi");const tdRe=new RegExp("<t[dh][^>]*>([\s\\S]*?)</t[dh]>","gi");let tr;
      while((tr=trRe.exec(page))){const cells=[];let td;while((td=tdRe.exec(tr[1])))cells.push(clean(td[1]));if(cells.length>=3&&!/^#?$/.test(cells[0])&&cells[1]&&cells[2])rows.push({courseName:cells[1]||cells[0],level:cells[2],examBody:cells[3]||""});}
      const textPage=clean(page);
      const pick=(label,next)=>{const i=textPage.toLowerCase().indexOf(label.toLowerCase());return i>=0?textPage.slice(i+label.length,(next?textPage.toLowerCase().indexOf(next.toLowerCase(),i+label.length):i+label.length+180)).trim():"";};
      sendJson(res,200,{ok:true,institutionName, courses:rows, source:"TVETA", sourceUrl:detailUrl, fetchedAt:new Date().toISOString(),detailsPage:detailUrl});
    }catch(error){console.error("TVETA institution lookup error:",error);sendJson(res,502,{ok:false,institutionName,courses:[],source:"TVETA",sourceUrl:"https://www.tveta.go.ke/accredited-tvet-institutions/",error:"TVETA institution data could not be loaded right now."});}
    return true;
  }
  if(req.method==="GET"&&url.pathname==="/api/cue/programmes"){
    const q=String(url.searchParams.get("q")||"").trim().toLowerCase();
    const institution=String(url.searchParams.get("institution")||"").trim().toLowerCase();
    const county=String(url.searchParams.get("county")||"").trim().toLowerCase();
    const level=String(url.searchParams.get("level")||"").trim().toLowerCase();
    const rows=(await readCueProgrammes()).map(normaliseCueProgramme).filter(p=>
      (!q||[p.programmeName,p.programmeCode,p.field,p.institutionName].join(" ").toLowerCase().includes(q))&&
      (!institution||p.institutionName.toLowerCase()===institution)&&
      (!county||p.county.toLowerCase()===county)&&
      (!level||p.qualificationLevel.toLowerCase()===level)
    );
    sendJson(res,200,{ok:true,source:"CUE",sourceDate:"2026-07-31",imported:Boolean(rows.length),programmes:rows,total:rows.length});
    return true;
  }
  if(req.method==="GET"&&url.pathname==="/api/kuccps/university-programmes"){
    const institutionName=String(url.searchParams.get("institution")||"").trim();
    if(!institutionName){sendJson(res,400,{ok:false,error:"University name is required."});return true;}
    try{
      const data=await getKuccpsProgrammes(institutionName);
      sendJson(res,data.ok?200:404,data);
    }catch(error){
      console.error("KUCCPS programme lookup error:",error);
      sendJson(res,502,{ok:false,institutionName,programmes:[],error:"KUCCPS programme data could not be loaded right now. Use the official KUCCPS link below."});
    }
    return true;
  }
  if(req.method==="POST"&&url.pathname==="/api/quizzes"){
    try{
      const p=JSON.parse((await readBody(req))||"{}"), learner=String(p.learner||"").trim().slice(0,180), grade=String(p.grade||"").trim().slice(0,40), subject=String(p.subject||"").trim().slice(0,100), total=Math.max(0,Math.min(50,Number(p.total)||0)), now=new Date().toISOString();
      if(!learner||!grade||!subject||!total){sendJson(res,400,{ok:false,error:"Learner name, grade, subject and assessment questions are required."});return true;}
      const row={id:String(p.id||("quiz-"+Date.now()+"-"+crypto.randomBytes(4).toString("hex"))).slice(0,120),serial_number:String(p.serialNumber||"").slice(0,120),learner,learner_id:String(p.learnerId||"").trim().slice(0,100),grade,subject,strand:String(p.strand||"All Topics").slice(0,140),sub_strand:String(p.subStrand||"All Sub-Strands").slice(0,140),learning_outcome:String(p.learningOutcome||"All Outcomes").slice(0,180),mode:String(p.mode||"practice").slice(0,30),total,answered:Math.max(0,Math.min(total,Number(p.answered)||0)),correct:Math.max(0,Math.min(total,Number(p.correct)||0)),score:Math.max(0,Math.min(100,Number(p.score)||0)),duration_seconds:Math.max(0,Number(p.durationSeconds)||0),results:Array.isArray(p.results)?p.results.slice(0,50):[],remark:String(p.remark||"").slice(0,240),created_at:p.createdAt&&Number.isFinite(Date.parse(p.createdAt))?new Date(p.createdAt).toISOString():now};
      if(supabaseConfigured){const {data:savedRecord,error}=await supabase.from("assessment_records").insert(row).select("id,created_at").single();if(error){console.error("Assessment record database write failed:",error.message||error);const saved=await appendJsonStore("assessment-records.json",{...row,createdAt:row.created_at});sendJson(res,201,{ok:true,saved,storage:"local-fallback",permanent:false,warning:"This attempt is backed up locally only. Apply migrations/assessment_records.sql in Supabase, then retry or migrate this record for permanent storage."});return true;}if(!savedRecord||String(savedRecord.id)!==String(row.id)){throw new Error("Supabase did not confirm the saved assessment record.");}sendJson(res,201,{ok:true,saved:{id:savedRecord.id,createdAt:savedRecord.created_at},storage:"supabase",permanent:true});return true;}
      const saved=await appendJsonStore("assessment-records.json",{...row,createdAt:row.created_at});sendJson(res,201,{ok:true,saved,storage:"local"});return true;
    }catch(error){console.error("Assessment record save error:",error?.message||error);sendJson(res,500,{ok:false,error:"Assessment record could not be saved. Check the assessment_records Supabase table migration."});return true;}
  }
  if(req.method==="GET"&&url.pathname==="/api/admin/assessment-records"){
    if(!verifyAdminSession(req)){sendJson(res,401,{ok:false,error:"Admin login required."});return true;}
    try{if(supabaseConfigured){const {data,error}=await supabase.from("assessment_records").select("*").order("created_at",{ascending:false}).limit(5000);if(error)throw error;
        // Include attempts that were saved to the local fallback after a database write
        // failed; otherwise they would be hidden whenever Supabase itself is reachable.
        const localRecords=await readJsonStore("assessment-records.json");
        const byId=new Map((data||[]).map(row=>[String(row.id),row]));
        for(const row of localRecords){const key=String(row.id||"");if(key&&!byId.has(key))byId.set(key,row);}
        const records=Array.from(byId.values()).sort((a,b)=>Date.parse(b.created_at||b.createdAt||0)-Date.parse(a.created_at||a.createdAt||0)).slice(0,5000);
        sendJson(res,200,{ok:true,records,storage:localRecords.length?"supabase+local-fallback":"supabase",...(localRecords.length?{warning:"Some attempts were saved to the local fallback after a database write failed. Apply/check migrations/assessment_records.sql and review service logs to ensure every record is permanently stored."}:{})});return true;}
      const records=await readJsonStore("assessment-records.json");sendJson(res,200,{ok:true,records,storage:"local"});return true;
    }catch(error){console.error("Admin assessment records lookup error:",error?.message||error);const records=await readJsonStore("assessment-records.json");sendJson(res,200,{ok:true,records,storage:"local-fallback",warning:"Supabase table unavailable. Apply migrations/assessment_records.sql for permanent records."});return true;}
  }
  if(req.method==="POST"&&stores[url.pathname]){const p=JSON.parse((await readBody(req))||"{}");sendJson(res,201,{ok:true,saved:await appendJsonStore(stores[url.pathname],p)});return true;}
  if(req.method==="GET"&&url.pathname==="/api/international-countries"){
    try{
      let rows=[];
      if(supabaseConfigured){
        try{const {data,error}=await supabase.from("international_country_guides").select("*").eq("status","published").order("country",{ascending:true});if(!error)rows=data||[];}catch(error){console.warn("Supabase country guides lookup failed:",error.message||error);}
      }
      if(!rows.length)rows=(await readJsonStore("international-country-guides.json")).filter(x=>x.status!=="deleted"&&x.status!=="draft");
      sendJson(res,200,{ok:true,countries:rows});
    }catch(error){console.error("International country guides lookup error:",error);sendJson(res,500,{ok:false,error:"Country guides could not be loaded."});}
    return true;
  }
  if(req.method==="GET"&&url.pathname==="/api/admin/international-countries"){
    if(!verifyAdminSession(req)){sendJson(res,401,{ok:false,error:"Admin login required."});return true;}
    try{
      let rows=[];
      if(supabaseConfigured){
        try{const {data,error}=await supabase.from("international_country_guides").select("*").order("country",{ascending:true});if(!error)rows=data||[];}catch(error){console.warn("Supabase admin country guides lookup failed:",error.message||error);}
      }
      if(!rows.length)rows=await readJsonStore("international-country-guides.json");
      sendJson(res,200,{ok:true,countries:rows});
    }catch(error){sendJson(res,500,{ok:false,error:"Country guides could not be loaded."});}
    return true;
  }
  if(req.method==="POST"&&url.pathname==="/api/admin/international-country"){
    if(!verifyAdminSession(req)){sendJson(res,401,{ok:false,error:"Admin login required."});return true;}
    try{
      const p=JSON.parse((await readBody(req))||"{}"),clean=(v,max=5000)=>String(v??"").trim().slice(0,max);
      const country=clean(p.country,120); if(!country)throw new Error("Country is required.");
      const item={
        id:clean(p.id,120)||"country-"+Date.now()+"-"+crypto.randomBytes(4).toString("hex"),
        country,flag:clean(p.flag,10),currency:clean(p.currency,30),region:clean(p.region,100),
        average_salary:clean(p.average_salary,180),salary_period:clean(p.salary_period,60),
        cost_of_living:clean(p.cost_of_living,500),rent:clean(p.rent,500),food:clean(p.food,500),
        transport:clean(p.transport,500),healthcare:clean(p.healthcare,500),estimated_savings:clean(p.estimated_savings,500),
        housing_benefit:clean(p.housing_benefit,300),flight_benefit:clean(p.flight_benefit,300),
        visa:clean(p.visa,2000),work_permit:clean(p.work_permit,2000),qualifications:clean(p.qualifications,2000),
        teacher_registration:clean(p.teacher_registration,2000),experience:clean(p.experience,500),
        language:clean(p.language,500),curricula:clean(p.curricula,1000),subjects_in_demand:clean(p.subjects_in_demand,1000),
        recruitment_period:clean(p.recruitment_period,500),required_documents:clean(p.required_documents,2500),
        official_links:clean(p.official_links,3000),notes:clean(p.notes,4000),
        last_verified:clean(p.last_verified,40),status:["draft","published"].includes(String(p.status))?String(p.status):"published",
        updated_at:new Date().toISOString(),created_at:clean(p.created_at,60)||new Date().toISOString()
      };
      if(supabaseConfigured){
        try{const {data,error}=await supabase.from("international_country_guides").upsert(item,{onConflict:"id"}).select("*").single();if(!error){sendJson(res,200,{ok:true,country:data,storage:"supabase"});return true;}console.warn("Supabase country guide save failed:",error.message||error);}catch(error){console.warn("Supabase country guide save failed:",error.message||error);}
      }
      const rows=await readJsonStore("international-country-guides.json");
      await fs.writeFile(path.join(DATA_DIR,"international-country-guides.json"),JSON.stringify([item,...rows.filter(x=>String(x.id)!==String(item.id))],null,2));
      sendJson(res,200,{ok:true,country:item,storage:"local"});
    }catch(error){sendJson(res,400,{ok:false,error:error.message||"Country guide could not be saved."});}
    return true;
  }
  if(req.method==="POST"&&url.pathname==="/api/admin/international-country/delete"){
    if(!verifyAdminSession(req)){sendJson(res,401,{ok:false,error:"Admin login required."});return true;}
    try{
      const p=JSON.parse((await readBody(req))||"{}"),id=String(p.id||"").trim();if(!id)throw new Error("Country guide ID is required.");
      if(supabaseConfigured){
        try{const {error}=await supabase.from("international_country_guides").delete().eq("id",id);if(!error){sendJson(res,200,{ok:true,storage:"supabase"});return true;}console.warn("Supabase country guide delete failed:",error.message||error);}catch(error){console.warn("Supabase country guide delete failed:",error.message||error);}
      }
      const rows=await readJsonStore("international-country-guides.json");
      await fs.writeFile(path.join(DATA_DIR,"international-country-guides.json"),JSON.stringify(rows.filter(x=>String(x.id)!==id),null,2));
      sendJson(res,200,{ok:true,storage:"local"});
    }catch(error){sendJson(res,400,{ok:false,error:error.message||"Country guide could not be deleted."});}
    return true;
  }
  if(url.pathname.startsWith("/api/")){sendJson(res,404,{ok:false,error:"API route not found."});return true;}return false;
}

function seoFooterForPath(pathname){
  const p=String(pathname||"/").toLowerCase();
  let theme={name:"CBE Nexus",color:"#e8f1ff",accent:"#1d4ed8",label:"CBE NEXUS EDUCATION PLATFORM"};
  let groups=[
    ["Explore CBE Nexus",[["Education Hub","learning-hub.html"],["Free Resources","free-resources.html"],["AI Courses","ai-training.html"],["School Directory","school-directory.html"]]],
    ["For Teachers",[["International Teacher Jobs","international-teaching-jobs.html"],["Teacher CV Builder","professional-cv-writing.html"],["Teaching Resources","resources.html"],["Lesson Planning","lesson-planning-assessment.html"]]],
    ["Opportunities",[["Scholarships & Opportunities","scholarships-opportunities.html"],["School Vacancies","school-directory.html"],["Career Resources","learning-hub.html"],["Education Guides","blog.html"]]]
  ];
  if(p.includes("international-teaching-jobs")||p.includes("professional-cv-writing")){
    theme={name:"International Teacher Careers",color:"#e8f4ff",accent:"#0369a1",label:"INTERNATIONAL TEACHING CAREERS"};
    groups=[["Teacher Careers",[["International Teacher Jobs","international-teaching-jobs.html"],["Build an International CV","professional-cv-writing.html"],["Teaching Jobs Abroad","blog.html"],["Career Guides","learning-hub.html"]]],["Professional Tools",[["CV Builder","professional-cv-writing.html"],["Education Hub","learning-hub.html"],["Teaching Resources","resources.html"],["AI for Teachers","ai-for-teachers.html"]]],["Opportunities",[["Scholarships","scholarships-opportunities.html"],["School Vacancies","school-directory.html"],["Career Guides","blog.html"],["CBE Nexus Resources","resources.html"]]]];
  }else if(p.includes("scholarships")){
    theme={name:"Scholarships & Opportunities",color:"#edfbea",accent:"#15803d",label:"SCHOLARSHIPS & OPPORTUNITIES"};
    groups=[["Find Funding",[["Scholarships","scholarships-opportunities.html"],["Education Opportunities","learning-hub.html"],["Study Guides","blog.html"],["AI Learning","ai-training.html"]]],["Career Growth",[["International Teacher Jobs","international-teaching-jobs.html"],["Teacher CV Builder","professional-cv-writing.html"],["School Directory","school-directory.html"],["Teaching Resources","resources.html"]]],["Explore CBE Nexus",[["Education Hub","learning-hub.html"],["Free Resources","free-resources.html"],["AI Courses","ai-training.html"],["About CBE Nexus","index.html#about"]]]];
  }else if(p.includes("ai-")||p.includes("chatgpt")||p.includes("gemini")||p.includes("generative-ai")||p.includes("prompt-engineering")){
    theme={name:"AI Learning & Digital Skills",color:"linear-gradient(115deg,#a90f28,#d7193f,#ef4056)",accent:"#8f1025",label:"AI LEARNING & DIGITAL SKILLS"};
    groups=[["AI Learning",[["AI Courses","ai-training.html"],["AI for Teachers","ai-for-teachers.html"],["AI for Students","ai-for-students.html"],["Generative AI","generative-ai.html"]]],["Digital Skills",[["Computer Literacy","computer-digital-literacy.html"],["Digital Marketing","digital-marketing.html"],["Python Programming","python-programming.html"],["Web Development","web-development-html-css.html"]]],["Career & Education",[["Teacher Jobs Abroad","international-teaching-jobs.html"],["Teacher CV Builder","professional-cv-writing.html"],["Scholarships","scholarships-opportunities.html"],["Education Hub","learning-hub.html"]]]];
  }else if(p.includes("resource")||p.includes("tuition")||p.includes("quiz")||p.includes("school")){
    theme={name:"CBE Learning Resources",color:"#fff5e8",accent:"#c2410c",label:"CBC • CBE • LEARNING RESOURCES"};
    groups=[["Learning Resources",[["Free Resources","free-resources.html"],["All Resources","resources.html"],["Lesson Planning","lesson-planning-assessment.html"],["Teaching with Technology","teaching-with-technology.html"]]],["Schools & Teachers",[["School Directory","school-directory.html"],["International Teacher Jobs","international-teaching-jobs.html"],["Teacher CV Builder","professional-cv-writing.html"],["AI for Teachers","ai-for-teachers.html"]]],["Learning Support",[["Education Hub","learning-hub.html"],["Scholarships","scholarships-opportunities.html"],["AI Courses","ai-training.html"]]]];
  }else if(p.includes("blog")||p.includes("learning-hub")||p.includes("article")){
    theme={name:"CBE Nexus Education Hub",color:"#eaf8f6",accent:"#0f766e",label:"CBE NEXUS EDUCATION HUB"};
    groups=[["Latest Learning",[["Education Hub","learning-hub.html"],["Education Articles","blog.html"],["Teacher Career Guides","international-teaching-jobs.html"],["Scholarship Guides","scholarships-opportunities.html"]]],["Teacher Tools",[["International Teacher CV","professional-cv-writing.html"],["Teaching Resources","resources.html"],["AI for Teachers","ai-for-teachers.html"],["School Directory","school-directory.html"]]],["Opportunities",[["Teaching Jobs Abroad","international-teaching-jobs.html"],["Scholarships","scholarships-opportunities.html"],["School Vacancies","school-directory.html"],["Free Resources","free-resources.html"]]]];
  }
  const cards=groups.map(g=>'<section class="seo-footer-group"><h3>'+g[0]+'</h3><ul>'+g[1].map(x=>'<li><a href="'+x[1]+'">'+x[0]+'</a></li>').join("")+'</ul></section>').join("");
  return '<footer class="site-footer seo-footer" style="--seo-footer-bg:'+theme.color+';--seo-footer-accent:'+theme.accent+'"><div class="seo-footer-inner"><div class="seo-footer-brand"><span class="seo-footer-kicker">'+theme.label+'</span><strong>'+theme.name+'</strong><p>CBE Nexus connects learners, teachers, schools and education professionals with practical learning resources, career opportunities, scholarships, professional tools and digital skills.</p></div><div class="seo-footer-groups">'+cards+'</div></div><div class="seo-footer-seo"><strong>Explore CBE Nexus:</strong> CBC and CBE learning resources, international teacher jobs, teacher CV building, scholarships, school vacancies, AI courses and practical education guides for learners and educators.</div><nav class="footer-links seo-footer-bottom" aria-label="Footer navigation"><a href="index.html#about">About Us</a><a href="learning-hub.html">Learning Hub</a><a href="privacy-policy.html">Privacy Policy</a><a href="terms-and-conditions.html">Terms</a><a href="copyright.html">Copyright</a><button class="footer-admin-dot" id="adminAreaButton" type="button" aria-label="Admin login" title="Admin login"><span aria-hidden="true"></span></button></nav><p class="seo-footer-copy">&copy; 2026 CBE Nexus. Education Resources, Teacher Jobs, Scholarships, CV Builder &amp; AI Learning.</p></footer>';
}
function trustedReferenceLinksForPath(pathname){
  const p=String(pathname||"/").toLowerCase();
  const links=[
    ["Kenya Institute of Curriculum Development (KICD)","https://kicd.ac.ke/"],
    ["Kenya National Examinations Council (KNEC)","https://www.knec.ac.ke/"],
    ["Kenya Education Cloud","https://elimika.kec.ac.ke/"]
  ];
  if(/cambridge|igcse|a-level|international-curriculum|pearson|ib-/i.test(p)){
    links.push(["Cambridge International Education","https://www.cambridgeinternational.org/"],["International Baccalaureate (IB)","https://www.ibo.org/"],["Pearson Qualifications","https://qualifications.pearson.com/"]);
  }
  if(/teacher|vacanc|career|cv|school-directory/i.test(p)){
    links.push(["Teachers Service Commission (TSC)","https://www.tsc.go.ke/"],["UNESCO Education","https://www.unesco.org/en/education"]);
  }
  if(/ai-|chatgpt|python|web-development|computer|digital/i.test(p)){
    links.push(["UNESCO: Artificial Intelligence in Education","https://www.unesco.org/en/digital-education/artificial-intelligence"],["Python Documentation","https://docs.python.org/3/"],["MDN Web Docs","https://developer.mozilla.org/"]);
  }
  const unique=links.filter((item,index,self)=>self.findIndex(x=>x[1]===item[1])===index);
  return '<section class="seo-trusted-references" aria-label="Official education references"><h3>Official Education References</h3><p>Use these official organisations for curriculum guidance, examinations and further learning information.</p><ul>'+unique.map(x=>'<li><a href="'+x[1]+'" target="_blank" rel="noopener noreferrer">'+x[0]+'</a></li>').join("")+'</ul></section>';
}
function injectTrustedReferenceSection(html,pathname){
  let out=String(html||"");
  // Country pages render their own country-specific official sources in the
  // server-generated country profile. Never append the Kenya-only reference
  // set to another country's page.
  if(/^\/global-schools\/[a-z0-9-]+\/?$/i.test(String(pathname||""))) return out;
  if(/id=["']cbe-trusted-reference-section["']/i.test(out)) return out;
  const section=trustedReferenceLinksForPath(pathname).replace('<section class="seo-trusted-references"','<section id="cbe-trusted-reference-section" class="seo-trusted-references"');
  const styles='<style id="cbe-trusted-reference-css">.seo-trusted-references{max-width:1180px;margin:18px auto;padding:12px 16px;border:1px solid #dce6ee;border-radius:10px;background:#f7fafc;font-size:12px;color:#334e5f}.seo-trusted-references h3{font-size:14px;margin:0 0 5px;color:#123447}.seo-trusted-references p{font-size:11px;margin:0 0 8px}.seo-trusted-references ul{display:flex;flex-wrap:wrap;gap:7px 18px;list-style:none;padding:0;margin:0}.seo-trusted-references a{color:#245b83;text-decoration:underline;text-underline-offset:2px}.seo-trusted-references a:hover{color:#a90f28}@media(max-width:600px){.seo-trusted-references{margin:12px 8px;padding:10px}.seo-trusted-references ul{display:grid;grid-template-columns:1fr 1fr;gap:8px}}</style>';
  if(/<\/head>/i.test(out)) out=out.replace(/<\/head>/i,styles+"</head>");
  if(/<footer\b/i.test(out)) out=out.replace(/<footer\b/i,section+"<footer");
  else if(/<\/body>/i.test(out)) out=out.replace(/<\/body>/i,section+"</body>");
  return out;
}
function injectSeoFooter(html,pathname){
  const footer=seoFooterForPath(pathname);
  const trustedReferences=trustedReferenceLinksForPath(pathname);
  const enrichedFooter=footer.replace("</footer>",trustedReferences+"</footer>");
  const styles='<style id="cbe-seo-footer-css">.seo-footer{background:var(--seo-footer-bg)!important;border-top:4px solid var(--seo-footer-accent)!important;padding:24px 20px 14px!important;margin-top:24px!important}.seo-footer-inner{max-width:1180px;margin:0 auto;display:grid;grid-template-columns:1.2fr 2fr;gap:24px}.seo-footer-brand strong{display:block;font-size:20px;color:#123447;margin:5px 0 8px}.seo-footer-kicker{font-size:9px;font-weight:800;letter-spacing:.12em;color:var(--seo-footer-accent)}.seo-footer-brand p{font-size:11px;line-height:1.55;max-width:440px;margin:0;color:#334e5f}.seo-footer-groups{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}.seo-footer-group h3{font-size:12px;margin:0 0 7px;color:#123447}.seo-footer-group ul{list-style:none;padding:0;margin:0}.seo-footer-group li{margin:4px 0}.seo-footer-group a{font-size:10px;color:#31576b;text-decoration:none}.seo-footer-group a:hover{color:var(--seo-footer-accent);text-decoration:underline}.seo-footer-seo{max-width:1180px;margin:18px auto 10px;padding:10px 12px;border-radius:7px;background:rgba(255,255,255,.65);font-size:9px;line-height:1.5;color:#405766}.seo-footer-bottom{max-width:1180px;margin:8px auto!important}.seo-footer-copy{text-align:center!important;font-size:8px!important;margin:8px 0 0!important;opacity:.7}.seo-trusted-references{max-width:1180px;margin:14px auto 8px;padding:10px 12px;border-top:1px solid rgba(49,87,107,.22);font-size:10px;color:#334e5f}.seo-trusted-references h3{font-size:12px;margin:0 0 4px;color:#123447}.seo-trusted-references p{font-size:10px;margin:0 0 6px}.seo-trusted-references ul{display:flex;flex-wrap:wrap;gap:6px 16px;list-style:none;padding:0;margin:0}.seo-trusted-references a{color:#245b83;text-decoration:underline;text-underline-offset:2px}.seo-trusted-references a:hover{color:#a90f28}@media(max-width:480px){.seo-trusted-references{font-size:9px}.seo-trusted-references ul{display:grid;grid-template-columns:1fr 1fr;gap:6px}}@media(max-width:760px){.seo-footer{padding:18px 10px 10px!important}.seo-footer-inner{grid-template-columns:1fr;gap:14px}.seo-footer-groups{grid-template-columns:repeat(3,1fr);gap:7px}.seo-footer-group h3{font-size:9px}.seo-footer-group a{font-size:7.5px}.seo-footer-brand strong{font-size:15px}.seo-footer-brand p,.seo-footer-seo{font-size:8px}}@media(max-width:480px){.seo-footer-groups{grid-template-columns:1fr 1fr}.seo-footer-group:nth-child(3){grid-column:1/-1}}</style>';
  if(/<footer[\s\S]*?<\/footer>/i.test(html)) html=html.replace(/<footer[\s\S]*?<\/footer>/i,enrichedFooter);
  else html=html.replace(/<\/body>/i,enrichedFooter+"</body>");
  const aiPage=/ai-|chatgpt|gemini|generative-ai|prompt-engineering/i.test(String(pathname||""));
  const aiStyles=aiPage?'<style id="cbe-ai-red-footer-css">html body.ai-academy-page>.academy-topline,html body.ai-academy-page .academy-topline{background:linear-gradient(115deg,#a90f28,#d7193f,#ef4056)!important;color:#fff!important;border-color:rgba(255,255,255,.25)!important;visibility:visible!important;opacity:1!important;transition:none!important;animation:none!important}html body.ai-academy-page>.academy-topline *,html body.ai-academy-page .academy-topline *{color:#fff!important}html body.ai-academy-page>header.ai-nav,html body.ai-academy-page header.ai-nav.academy-unified-header{background:linear-gradient(115deg,#a90f28,#d7193f,#ef4056)!important;color:#fff!important;border-bottom:4px solid #8f1025!important;visibility:visible!important;opacity:1!important;transition:none!important;animation:none!important}html body.ai-academy-page header.ai-nav a,html body.ai-academy-page header.ai-nav strong,html body.ai-academy-page header.ai-nav em,html body.ai-academy-page header.ai-nav span{color:#fff!important}html body.ai-academy-page header.ai-nav nav a.active,html body.ai-academy-page header.ai-nav nav a:hover{background:#fff!important;color:#a90f28!important}.seo-footer{background:linear-gradient(115deg,#a90f28,#d7193f,#ef4056)!important;border-top:4px solid #8f1025!important;color:#fff!important;visibility:visible!important;opacity:1!important;transition:none!important;animation:none!important}.seo-footer-brand strong,.seo-footer-brand p,.seo-footer-kicker,.seo-footer-group h3,.seo-footer-group a,.seo-footer-seo,.seo-footer-copy,.seo-footer-bottom a{color:#fff!important}.seo-footer-seo{background:rgba(90,0,15,.24)!important}.seo-footer-group a:hover{color:#ffe1e6!important}</style>':'';
  return html.replace(/<\/head>/i,styles+aiStyles+"</head>");
}

function xmlEscape(value){return String(value??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&apos;");}
function rssCdata(value){return "<![CDATA["+String(value??"").replace(/]]>/g,"]]]]><![CDATA[>")+"]]>";
}
function indexNowKey(req){
  const configured=String(process.env.INDEXNOW_KEY||"").trim();
  if(configured && /^[A-Za-z0-9-]{8,128}$/.test(configured)) return configured;
  const seed=String(process.env.INDEXNOW_SEED||process.env.ADMIN_SESSION_SECRET||"cbe-nexus-indexnow");
  return crypto.createHash("sha256").update("cbe-nexus:"+seed).digest("hex").slice(0,32);
}
async function notifyIndexNow(req, urls){
  const list=[...new Set((Array.isArray(urls)?urls:[]).filter(Boolean))].slice(0,10000);
  if(!list.length)return {ok:false,skipped:true,reason:"no_urls"};
  try{
    const base=seo.base(req).replace(/\/$/,"");
    const key=indexNowKey(req);
    const host=new URL(base).host;
    const response=await fetch("https://api.indexnow.org/indexnow",{
      method:"POST",
      headers:{"Content-Type":"application/json; charset=utf-8"},
      body:JSON.stringify({host,key,keyLocation:base+"/indexnow-key.txt",urlList:list})
    });
    const status=response.status;
    return {ok:status>=200&&status<300,status,urls:list.length};
  }catch(error){
    console.warn("IndexNow notification failed:",error.message||error);
    return {ok:false,error:String(error.message||error)};
  }
}
async function buildBlogRss(req){
  const base=seo.base(req).replace(/\/$/,"");
  // getBlogPosts is scoped inside handleApi; load published posts here directly.
  let posts=[];
  if(supabaseConfigured){
    const {data,error}=await supabase.from("blog_posts").select("title,slug,excerpt,content,author,category,published_at,created_at").eq("status","published").order("created_at",{ascending:false}).limit(500);
    if(error)throw error;
    posts=(data||[]).map(p=>({title:p.title,slug:p.slug,excerpt:p.excerpt||"",content:p.content||"",author:p.author||"CBE Nexus",category:p.category||"Education",publishedAt:p.published_at,createdAt:p.created_at}));
  }else{
    const rows=await readJsonStore("blog-posts.json");
    posts=rows.filter(p=>p.status==="published");
  }
  const items=posts.slice(0,50).map(p=>{
    const link=base+"/blog-article.html?slug="+encodeURIComponent(String(p.slug||""));
    const date=p.publishedAt||p.createdAt||new Date().toISOString();
    const description=String(p.excerpt||p.content||"").replace(/<script/gi,"").replace(/<\/script>/gi,"").slice(0,4000);
    return "<item><title>"+rssCdata(p.title)+"</title><link>"+xmlEscape(link)+"</link><guid isPermaLink=\"true\">"+xmlEscape(link)+"</guid><description>"+rssCdata(description)+"</description><author>"+xmlEscape(p.author||"CBE Nexus")+"</author><category>"+xmlEscape(p.category||"Education")+"</category><pubDate>"+new Date(date).toUTCString()+"</pubDate></item>";
  }).join("");
  return '<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>CBE Nexus Education Hub</title><atom:link href="'+xmlEscape(base+"/rss.xml")+'" rel="self" type="application/rss+xml"/><link>'+xmlEscape(base+"/blog.html")+'</link><description>Education news, teaching guides, scholarships, AI and CBC/CBE resources from CBE Nexus.</description><language>en-ke</language><lastBuildDate>'+new Date().toUTCString()+'</lastBuildDate>'+items+"</channel></rss>";
}

function getGa4ServiceAccount(){
  const raw=String(process.env.GA4_SERVICE_ACCOUNT_JSON||"").trim();
  if(!raw)return null;
  try{
    const decoded=raw.startsWith("{")?raw:Buffer.from(raw,"base64").toString("utf8");
    const value=JSON.parse(decoded);
    if(!value.client_email||!value.private_key)return null;
    return value;
  }catch(error){console.error("GA4 service account configuration error:",error.message||error);return null;}
}
function base64UrlJson(value){
  return Buffer.from(JSON.stringify(value)).toString("base64").replace(/=/g,"").replace(/\+/g,"-").replace(/\//g,"_");
}
function signRs256(input,privateKey){
  return crypto.createSign("RSA-SHA256").update(input).sign(privateKey,"base64").replace(/=/g,"").replace(/\+/g,"-").replace(/\//g,"_");
}
async function getGa4AccessToken(){
  const sa=getGa4ServiceAccount();
  if(!sa)return null;
  const now=Math.floor(Date.now()/1000);
  const header=base64UrlJson({alg:"RS256",typ:"JWT"});
  const payload=base64UrlJson({iss:sa.client_email,scope:"https://www.googleapis.com/auth/analytics.readonly",aud:"https://oauth2.googleapis.com/token",iat:now,exp:now+3600});
  const assertion=header+"."+payload+"."+signRs256(header+"."+payload,sa.private_key);
  const response=await fetch("https://oauth2.googleapis.com/token",{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams({grant_type:"urn:ietf:params:oauth:grant-type:jwt-bearer",assertion})});
  const data=await response.json().catch(()=>({}));
  if(!response.ok||!data.access_token)throw new Error(data.error_description||data.error||"Could not obtain GA4 access token.");
  return data.access_token;
}
async function queryGa4Report(body){
  const propertyId=String(process.env.GA4_PROPERTY_ID||"").trim().replace(/^properties\//,"");
  if(!propertyId)throw new Error("GA4_PROPERTY_ID is not configured.");
  const token=await getGa4AccessToken();
  if(!token)throw new Error("GA4_SERVICE_ACCOUNT_JSON is not configured.");
  const response=await fetch("https://analyticsdata.googleapis.com/v1beta/properties/"+encodeURIComponent(propertyId)+":runReport",{method:"POST",headers:{"Authorization":"Bearer "+token,"Content-Type":"application/json"},body:JSON.stringify(body)});
  const data=await response.json().catch(()=>({}));
  if(!response.ok)throw new Error(data.error?.message||"GA4 Data API request failed.");
  return data;
}
function ga4Number(report,index){
  const row=report?.rows?.[0]?.metricValues?.[index]?.value;
  const n=Number(row);
  return Number.isFinite(n)?n:0;
}
async function getAdRevenueDashboard(){
  const days=Math.min(365,Math.max(1,Number(process.env.AD_REVENUE_DAYS||30)));
  const dateRange={startDate:String(days)+"daysAgo",endDate:"yesterday"};
  const overview=await queryGa4Report({dateRanges:[dateRange],metrics:[
    {name:"screenPageViews"},{name:"sessions"},{name:"averageSessionDuration"},
    {name:"publisherAdImpressions"},{name:"publisherAdClicks"},{name:"publisherAdRevenue"}
  ]});
  const country=await queryGa4Report({dateRanges:[dateRange],dimensions:[{name:"country"}],metrics:[{name:"sessions"},{name:"screenPageViews"},{name:"publisherAdRevenue"}],orderBys:[{metric:{metricName:"sessions"},desc:true}],limit:25});
  const sessions=ga4Number(overview,1),pageviews=ga4Number(overview,0),impressions=ga4Number(overview,3),clicks=ga4Number(overview,4),revenue=ga4Number(overview,5);
  const countries=(country.rows||[]).map(row=>({country:row.dimensionValues?.[0]?.value||"Unknown",sessions:Number(row.metricValues?.[0]?.value||0),pageviews:Number(row.metricValues?.[1]?.value||0),revenue:Number(row.metricValues?.[2]?.value||0)}));
  return {ok:true,periodDays:days,startDate:days+" days ago",endDate:"yesterday",source:"GA4 Data API",metrics:{
    pageviews,sessions,pagesPerSession:sessions?pageviews/sessions:0,adImpressions:impressions,adClicks:clicks,adCtr:impressions?clicks/impressions*100:0,rpm:pageviews?revenue/pageviews*1000:0,estimatedRevenue:revenue,averageSessionDuration:ga4Number(overview,2)
  },countries};
}
function getAdSenseConfig(){
  const raw=String(process.env.ADSENSE_PUBLISHER_ID||"").trim();
  const publisherId=raw.replace(/^ca-/,"");
  const enabled=String(process.env.ADSENSE_ENABLED||"").trim().toLowerCase()==="true" && /^pub-[A-Za-z0-9]+$/.test(publisherId);
  return {enabled,publisherId};
}
function isAdExcludedPath(pathname){
  let p=String(pathname||"/").toLowerCase().split("?")[0];
  while(p.length>1 && p.endsWith("/")) p=p.slice(0,-1);
  // Exclude pages whose primary purpose is navigation, browsing, search, account access,
  // administration or transactions. Ads must not resemble menu items, directory cards,
  // resource links, download controls or other actions visitors use to navigate.
  const navigationPages=new Set([
    "/","/index.html",
    "/schools-institutions.html","/global-schools.html",
    "/kenya-universities-colleges.html","/public-universities.html",
    "/private-universities.html","/specialized-universities.html",
    "/university-constituent-colleges.html","/interim-universities.html",
    "/tvet-colleges.html","/teacher-training-colleges.html",
    "/kmtc.html","/technical-institutions.html",
    "/international-teaching-jobs.html","/scholarships-opportunities.html",
    "/blog.html","/resource-category.html","/resources.html",
    "/free-resources.html","/quizzes.html","/interactive-questions.html",
    "/subscriptions.html","/contact.html","/privacy-policy.html",
    "/terms-and-conditions.html","/search.html"
  ]);
  return navigationPages.has(p)
    || p === "/global-schools"
    || p.startsWith("/api/")
    || p.includes("/admin") || p.startsWith("/admin-") || p.includes("admin-")
    || p.includes("login") || p.includes("checkout") || p.includes("payment")
    || p.includes("upload") || p.includes("dashboard")
    || p.includes("seller-marketplace") || p.includes("teacher-board")
    || p.includes("online-teaching") || p.includes("directory")
    || p.includes("search-results");
}
function optimizeHtmlForAds(html){
  let out=String(html||"");
  // Preserve the first meaningful image for fast visual rendering; lazy-load the rest.
  let seenImage=false;
  out=out.replace(/<img\b([^>]*?)>/gi,(full,attrs)=>{
    if(/\bloading\s*=|\bdecoding\s*=/i.test(attrs)) return full;
    if(!seenImage){seenImage=true;return '<img'+attrs+' loading="eager" decoding="async">';}
    return '<img'+attrs+' loading="lazy" decoding="async">';
  });
  return out;
}
function injectAdSenseTags(html,pathname){
  const cfg=getAdSenseConfig();
  let out=String(html||"");
  const publisherId=String(cfg.publisherId||"pub-5389130412342963").replace(/^ca-/,"").trim();
  // AdSense account verification is included on all HTML pages, including before ad serving is enabled.
  if(publisherId && !/<meta\b(?=[^>]*\bname\s*=\s*["']google-adsense-account["'])[^>]*>/i.test(out)){
    out=out.replace(/<head([^>]*)>/i,'<head$1><meta name="google-adsense-account" content="ca-'+publisherId+'">');
  }
  if(isAdExcludedPath(pathname)) return out;
  if(/pagead\.googlesyndication\.com\/pagead\/js\/adsbygoogle\.js/i.test(out)) return out;
  const head='<link rel="preconnect" href="https://pagead2.googlesyndication.com"><link rel="preconnect" href="https://googleads.g.doubleclick.net"><script async crossorigin="anonymous" src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-'+publisherId+'"></script>';
  out=out.replace(/<head([^>]*)>/i,'<head$1>'+head);
  return optimizeHtmlForAds(out);
}
function buildAdsTxt(){
  const cfg=getAdSenseConfig();
  const publisherId=String(cfg.publisherId||"pub-5389130412342963").replace(/^ca-/,"").trim();
  if(!/^pub-[A-Za-z0-9]+$/.test(publisherId)) return "# AdSense publisher ID is not configured correctly.\n";
  return 'google.com, '+publisherId+', DIRECT, f08c47fec0942fa0\n';
}

function escapeSeoAttribute(value){
  return String(value||"").replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
}
function injectPageMetadata(html, pathname, req){
  let out=String(html||"");
  if(!/<head\b[^>]*>/i.test(out)) return out;
  const pathOnly=String(pathname||"/").split("?")[0];
  const fileLabel=pathOnly==="/" ? "CBC & CBE Learning Resources in Kenya" :
    pathOnly.split("/").filter(Boolean).pop().replace(/\.html?$/i,"").replace(/[-_]+/g," ").replace(/\b\w/g,c=>c.toUpperCase());
  const titleMatch=out.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
  const titleText=titleMatch?titleMatch[1].replace(/<[^>]*>/g,"").replace(/\s+/g," ").trim():fileLabel+" | CBE Nexus Kenya";
  const title=titleText.toLowerCase().includes("cbe nexus")?titleText:titleText+" | CBE Nexus Kenya";
  const descriptionMatch=out.match(/<meta\b(?=[^>]*\bname\s*=\s*["']description["'])[^>]*\bcontent\s*=\s*["']([^"']*)["'][^>]*>/i)
    ||out.match(/<meta\b(?=[^>]*\bcontent\s*=\s*["'][^"']*["'])[^>]*\bcontent\s*=\s*["']([^"']*)["'][^>]*\bname\s*=\s*["']description["'][^>]*>/i);
  const h1Match=out.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i);
  const h1=h1Match?h1Match[1].replace(/<[^>]*>/g," ").replace(/\s+/g," ").trim():fileLabel;
  const description=(descriptionMatch&&descriptionMatch[1].trim()) ||
    (h1+" — Explore CBC and CBE learning resources, revision questions, teaching materials and education support in Kenya on CBE Nexus.");
  const canonicalUrl=seo.base(req)+pathOnly;
  const privatePage=/(^|[\\/_-])(?:admin|login|dashboard|checkout|payment|account|upload|reset-password)(?=$|[\\/_ .-])/i.test(pathOnly);
  const additions=[];
  if(!/<meta\b[^>]*\bname=["']description["']/i.test(out)) additions.push('<meta name="description" content="'+escapeSeoAttribute(description.slice(0,300))+'">');
  if(!/<meta\b[^>]*\bname=["']robots["']/i.test(out)) additions.push('<meta name="robots" content="'+(privatePage?"noindex, nofollow":"index, follow")+'">');
  if(!/<link\b[^>]*\brel=["']canonical["']/i.test(out)) additions.push('<link rel="canonical" href="'+escapeSeoAttribute(canonicalUrl)+'">');
  if(!/<meta\b[^>]*\bproperty=["']og:title["']/i.test(out)) additions.push('<meta property="og:title" content="'+escapeSeoAttribute(title)+'">');
  if(!/<meta\b[^>]*\bproperty=["']og:description["']/i.test(out)) additions.push('<meta property="og:description" content="'+escapeSeoAttribute(description.slice(0,300))+'">');
  if(!/<meta\b[^>]*\bproperty=["']og:url["']/i.test(out)) additions.push('<meta property="og:url" content="'+escapeSeoAttribute(canonicalUrl)+'">');
  if(!/<meta\b[^>]*\bproperty=["']og:type["']/i.test(out)) additions.push('<meta property="og:type" content="website">');
  if(!/<meta\b[^>]*\bname=["']twitter:card["']/i.test(out)) additions.push('<meta name="twitter:card" content="summary">');
  if(!/<meta\b[^>]*\bname=["']twitter:title["']/i.test(out)) additions.push('<meta name="twitter:title" content="'+escapeSeoAttribute(title)+'">');
  if(!/<meta\b[^>]*\bname=["']twitter:description["']/i.test(out)) additions.push('<meta name="twitter:description" content="'+escapeSeoAttribute(description.slice(0,300))+'">');
  if(!/<script\b[^>]*type=["']application\/ld\+json["']/i.test(out)){
    const schema={"@context":"https://schema.org","@type":"WebPage","name":title,"description":description.slice(0,300),"url":canonicalUrl,"isPartOf":{"@type":"WebSite","name":"CBE Nexus","url":seo.base(req)}};
    additions.push('<script type="application/ld+json">'+JSON.stringify(schema).replace(/</g,"\\u003c")+'</script>');
  }
  if(!privatePage && pathOnly!=="/" && !/"@type"\s*:\s*"BreadcrumbList"/i.test(out)){
    const parts=pathOnly.split("/").filter(Boolean);
    const items=[{"@type":"ListItem","position":1,"name":"Home","item":seo.base(req)+"/"}];
    let current="";
    parts.forEach((part,index)=>{
      current+="/"+part;
      const name=index===parts.length-1?h1:part.replace(/\.html?$/i,"").replace(/[-_]+/g," ").replace(/\b\w/g,c=>c.toUpperCase());
      items.push({"@type":"ListItem","position":index+2,"name":name,"item":seo.base(req)+current});
    });
    const breadcrumb={"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":items};
    additions.push('<script type="application/ld+json">'+JSON.stringify(breadcrumb).replace(/</g,"\\u003c")+'</script>');
  }
  if(additions.length) out=out.replace(/<head([^>]*)>/i,'<head$1>\n'+additions.join("\n"));
  if(privatePage) out=out.replace(/<meta\b(?=[^>]*\bname=["\']robots["\'])[^>]*>/i, '<meta name="robots" content="noindex, nofollow">');
  if(titleMatch && !titleText.toLowerCase().includes("cbe nexus")) out=out.replace(titleMatch[0],'<title>'+escapeSeoAttribute(title)+'</title>');
  return out;
}

function injectAnalyticsTags(html){
  const measurementId=String(process.env.GA_MEASUREMENT_ID||"G-8E0HGCJM8W").trim();
  const clarityId=String(process.env.CLARITY_PROJECT_ID||"ysl6ujcrkf").trim();
  let out=html;
  if(measurementId && !/googletagmanager\.com\/gtag\/js/i.test(out) && !/gtag\(['"]config['"]\s*,/i.test(out)){
    const tag='<!-- Google tag (gtag.js) --><script async src="https://www.googletagmanager.com/gtag/js?id='+measurementId+'"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag("js",new Date());gtag("config","'+measurementId+'");</script>';
    out=out.replace(/<head([^>]*)>/i,'<head$1>'+tag);
  }
  if(clarityId && !/clarity\.ms\/tag\//i.test(out)){
    const tag='<script type="text/javascript">(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","'+clarityId+'");</script>';
    out=out.replace(/<head([^>]*)>/i,'<head$1>'+tag);
  }
  return out;
}


function injectAccessibilityEnhancements(html){
  let out=String(html||"");
  if(!/<html\b/i.test(out)||!/<body\b/i.test(out)) return out;
  if(!/id=["']cbe-global-accessibility-style["']/i.test(out)){
    const style=String.raw`<style id="cbe-global-accessibility-style">
.cbe-skip-link{position:fixed;left:12px;top:12px;z-index:2147483647;transform:translateY(-180%);padding:12px 16px;border-radius:6px;background:#111827;color:#fff;font-weight:800;text-decoration:underline;box-shadow:0 3px 12px rgba(0,0,0,.28)}
.cbe-skip-link:focus,.cbe-skip-link:focus-visible{transform:translateY(0);outline:3px solid #facc15;outline-offset:3px}
:where(a,button,input,select,textarea,summary,[tabindex]:not([tabindex="-1"]),[role="button"]):focus-visible{outline:3px solid #005fcc!important;outline-offset:3px!important;box-shadow:0 0 0 2px #fff!important}
:where(input,select,textarea){color:#17202a}
::placeholder{color:#59636e!important;opacity:1}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important;scroll-behavior:auto!important}}
@media(forced-colors:active){:where(a,button,input,select,textarea,summary,[tabindex]:not([tabindex="-1"])):focus-visible{outline:3px solid Highlight!important;outline-offset:3px!important}}
</style>`;
    out=out.replace(/<\/head>/i,style+"</head>");
  }
  if(/<main\b/i.test(out)){
    out=out.replace(/<main\b([^>]*)>/i,function(match,attrs){
      let next=attrs;
      if(!/\bid=["'][^"']+["']/i.test(next)) next+=' id="main-content"';
      if(!/\btabindex\s*=/i.test(next)) next+=' tabindex="-1"';
      return "<main"+next+">";
    });
    if(!/class=["'][^"']*\bcbe-skip-link\b/i.test(out)){
      out=out.replace(/<body\b[^>]*>/i,function(match){return match+'<a class="cbe-skip-link" href="#main-content">Skip to main content</a>';});
    }
  }
  if(!/id=["']cbe-global-accessibility-script["']/i.test(out)){
    const script=String.raw`<script id="cbe-global-accessibility-script">
(function(){
"use strict";
function labelText(v){return String(v||"").replace(/([a-z0-9])([A-Z])/g,"$1 $2").replace(/[_-]+/g," ").replace(/\s+/g," ").trim();}
function enhance(root){
(root||document).querySelectorAll("input:not([type=hidden]),select,textarea").forEach(function(el){
if((el.labels&&el.labels.length)||el.getAttribute("aria-label")||el.getAttribute("aria-labelledby"))return;
var n=el.getAttribute("placeholder")||el.getAttribute("title")||el.getAttribute("name")||el.id;
if(n)el.setAttribute("aria-label",labelText(n));
});
(root||document).querySelectorAll("button,[role=button]").forEach(function(el){
if(el.getAttribute("aria-label")||el.getAttribute("aria-labelledby")||el.textContent.trim())return;
var n=el.getAttribute("title")||el.getAttribute("data-label")||el.getAttribute("name");
if(n)el.setAttribute("aria-label",labelText(n));
});
(root||document).querySelectorAll("img:not([alt])").forEach(function(el){
var n=el.getAttribute("title")||(el.getAttribute("src")||"").split("/").pop().split("?")[0].replace(/\.[a-z0-9]+$/i,"");
n=labelText(n);el.setAttribute("alt",n||"Image");
});
}
function start(){enhance(document);if("MutationObserver"in window)new MutationObserver(function(records){records.forEach(function(r){r.addedNodes.forEach(function(n){if(n.nodeType===1)enhance(n);});});}).observe(document.body,{childList:true,subtree:true});}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
})();
</script>`;
    out=out.replace(/<\/body>/i,script+"</body>");
  }
  return out;
}

let homepageHtmlCache=null;
let homepageHtmlGzipCache=null;
let homepageHtmlCacheTime=0;
const HOMEPAGE_CACHE_TTL_MS=5*60*1000;

async function getHomepageHtml(req){
  const now=Date.now();
  if(homepageHtmlCache && now-homepageHtmlCacheTime<HOMEPAGE_CACHE_TTL_MS) return homepageHtmlCache;
  const filePath=path.join(ROOT,"index.html");
  let data=await fs.readFile(filePath,"utf8");
  const b=seo.base(req);
  data=data
    .replaceAll("https://example.com/",b+"/")
    .replace("<title>CBE E-Learning Resources</title>","<title>CBE Nexus | CBC & CBE Learning Resources Kenya</title>")
    .replace("CBE E-Learning Resources for Grades 1-12","CBE Nexus | CBC & CBE Learning Resources for Grades 1-12 in Kenya");
  const bridgeScript='<script src="/resource-centre-bridge.js?v=20260930-4" defer></script>';
  if(!data.includes("resource-centre-bridge.js")) data=data.replace("</body>",bridgeScript+"</body>");
  data=injectAccessibilityEnhancements(injectAdSenseTags(injectAnalyticsTags(injectTrustedReferenceSection(data,"/")), "/"));
  homepageHtmlCache=Buffer.from(data);
  homepageHtmlGzipCache=null;
  homepageHtmlCacheTime=now;
  return homepageHtmlCache;
}

function invalidateHomepageHtmlCache(){
  homepageHtmlCache=null;
  homepageHtmlGzipCache=null;
  homepageHtmlCacheTime=0;
}

async function injectChapterNavigation(html,pathname){
  const match=String(pathname||"").match(/^\/(undergraduate-[a-z0-9-]+)-chapter-(\d+)\.html$/i);
  if(!match||/id=["']cbe-chapter-navigation["']/i.test(html))return html;
  const prefix=match[1],current=Number(match[2]);
  try{
    const entries=await fs.readdir(ROOT);
    const chapters=entries.map(name=>{
      const found=name.match(new RegExp("^"+prefix+"-chapter-(\\d+)\\.html$","i"));
      return found?{name,number:Number(found[1])}:null;
    }).filter(Boolean).sort((a,b)=>a.number-b.number);
    const previous=[...chapters].reverse().find(item=>item.number<current);
    const next=chapters.find(item=>item.number>current);
    const guide=entries.includes(prefix+".html")?'<a href="/'+prefix+'.html">Course guide</a>':"";
    const link=(item,label)=>item?'<a href="/'+item.name+'">'+label+'</a>':"";
    const items=[link(previous,"← Previous chapter"),guide,link(next,"Next chapter →")].filter(Boolean);
    if(!items.length)return html;
    const nav='<nav id="cbe-chapter-navigation" aria-label="Chapter navigation" style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:10px;margin:22px 0;padding:14px 16px;border:1px solid #cbdde9;border-radius:10px;background:#f2f8fc"><strong style="color:#123b5a">Continue learning</strong>'+items.join("")+'</nav>';
    return /<\/main>/i.test(html)?html.replace(/<\/main>/i,nav+"</main>"):html.replace(/<\/body>/i,nav+"</body>");
  }catch(error){
    console.warn("Chapter navigation could not be generated:",error.message||error);
    return html;
  }
}

async function serveStatic(req,res,url){
  if(req.method==="GET" && url.pathname==="/health"){
    res.writeHead(200,{"Content-Type":"text/plain; charset=utf-8","Cache-Control":"no-store"});
    res.end("ok");
    return;
  }
  if(req.method==="GET" && url.pathname==="/rss.xml"){
    try{
      res.writeHead(200,{"Content-Type":"application/rss+xml; charset=utf-8","Cache-Control":"public, max-age=900"});
      res.end(await buildBlogRss(req));
    }catch(error){
      console.error("RSS feed error:",error);
      // Do not attempt a second response if streaming/writing already started.
      if(res.headersSent||res.writableEnded||res.destroyed)return;
      res.writeHead(500,{"Content-Type":"application/xml; charset=utf-8"});
      res.end('<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>CBE Nexus Education Hub</title><description>RSS feed temporarily unavailable.</description></channel></rss>');
    }
    return;
  }
  if(req.method==="GET" && url.pathname==="/sitemap.xml"){
    res.writeHead(200,{"Content-Type":"application/xml; charset=utf-8","Cache-Control":"public, max-age=3600"});
    const xml=await seo.sitemap(req);const base=seo.base(req);let guideUrls="";try{
      const guides=JSON.parse(await fs.readFile(path.join(ROOT,"education-hub-articles.json"),"utf8"));
      const existing=new Set([...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]));
      guideUrls=(Array.isArray(guides)?guides:[]).filter(g=>g&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/i.test(String(g.slug||""))).map(g=>{
        const loc=base+"/"+g.slug+".html";if(existing.has(loc))return "";
        const reviewed=String(g.lastReviewed||"");const lastmod=/^\\d{4}-\\d{2}-\\d{2}$/.test(reviewed)?reviewed:"";
        return "<url><loc>"+xmlEscape(loc)+"</loc>"+(lastmod?"<lastmod>"+lastmod+"</lastmod>":"")+"</url>";
      }).join("");
    }catch(e){console.error("Education guide sitemap error:",e.message||e)}
    let vacancyUrls="";
    try{
      const vacancies=await getTeachingVacancies();
      const existing=new Set([...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]));
      vacancyUrls=vacancies.filter(v=>{
        const state=String(v.vacancy_status||"").toLowerCase();
        const verified=!!(v.verified_date||state==="verified"||state==="open"||state==="published"&&v.official_website_verified===true);
        const official=v.official_website_verified===true||String(v.official_website_verified).toLowerCase()==="true"||v.application_email_verified===true||String(v.application_email_verified).toLowerCase()==="true";
        const deadline=v.deadline?new Date(v.deadline):null;
        const expired=deadline&&!Number.isNaN(deadline.getTime())&&deadline.getTime()<Date.now()-86400000;
        return v&&v.id&&verified&&!expired&&v.title&&v.school&&v.country&&v.description&&v.requirements&&official;
      }).map(v=>{
        const loc=base+"/teaching-vacancy/"+encodeURIComponent(String(v.id));
        if(existing.has(loc))return "";
        const modified=v.updated_at||v.created_at||"";
        const date=modified?new Date(modified):null;
        const lastmod=date&&!Number.isNaN(date.getTime())?date.toISOString().slice(0,10):"";
        return "<url><loc>"+xmlEscape(loc)+"</loc>"+(lastmod?"<lastmod>"+lastmod+"</lastmod>":"")+"</url>";
      }).join("");
    }catch(error){console.warn("Teaching vacancy sitemap generation failed:",error.message||error);}
    res.end(xml.replace("</urlset>",guideUrls+vacancyUrls+"</urlset>"));
    return;
  }
  if(req.method==="GET" && url.pathname==="/ads.txt"){
    res.writeHead(200,{"Content-Type":"text/plain; charset=utf-8","Cache-Control":"public, max-age=3600"});
    res.end(buildAdsTxt());
    return;
  }
  if(req.method==="GET" && url.pathname==="/indexnow-key.txt"){
    res.writeHead(200,{"Content-Type":"text/plain; charset=utf-8","Cache-Control":"public, max-age=86400"});
    res.end(indexNowKey(req));
    return;
  }
  if(req.method==="GET" && url.pathname==="/robots.txt"){
    const base=seo.base(req);
    res.writeHead(200,{"Content-Type":"text/plain; charset=utf-8","Cache-Control":"public, max-age=3600"});
    res.end([
      "User-agent: *",
      "Allow: /",
      "Allow: /ads.txt",
      "Disallow: /api/",
      "Disallow: /admin",
      "Disallow: /upload.html",
      "Disallow: /backend-data/",
      "",
      "User-agent: Googlebot",
      "Allow: /",
      "Allow: /ads.txt",
      "Disallow: /api/",
      "Disallow: /admin",
      "Disallow: /upload.html",
      "Disallow: /backend-data/",
      "",
      "User-agent: OAI-SearchBot",
      "Allow: /",
      "Allow: /ads.txt",
      "Disallow: /api/",
      "Disallow: /admin",
      "Disallow: /upload.html",
      "Disallow: /backend-data/",
      "",
      "User-agent: GPTBot",
      "Allow: /",
      "Allow: /ads.txt",
      "Disallow: /api/",
      "Disallow: /admin",
      "Disallow: /upload.html",
      "Disallow: /backend-data/",
      "",
      "User-agent: ClaudeBot",
      "Allow: /",
      "Disallow: /api/",
      "Disallow: /admin",
      "Disallow: /upload.html",
      "Disallow: /backend-data/",
      "",
      "User-agent: Claude-SearchBot",
      "Allow: /",
      "Disallow: /api/",
      "Disallow: /admin",
      "Disallow: /upload.html",
      "Disallow: /backend-data/",
      "",
      "User-agent: PerplexityBot",
      "Allow: /",
      "Disallow: /api/",
      "Disallow: /admin",
      "Disallow: /upload.html",
      "Disallow: /backend-data/",
      "",
      "Sitemap: " + base + "/sitemap.xml",
      ""
    ].join("\n"));
    return;
  }
  if(req.method==="GET" && url.pathname==="/"){
    const data=await getHomepageHtml(req);
    const acceptsGzip=/\bgzip\b/i.test(String(req.headers["accept-encoding"]||""));
    const headers={
      "Content-Type":"text/html; charset=utf-8",
      "Cache-Control":url.pathname.toLowerCase()==="/ai-training.html"?"no-store":"public, max-age=300, must-revalidate",
      "Vary":"Accept-Encoding"
    };
    if(acceptsGzip && data.length>1024){
      // Keep a compressed copy alongside the existing five-minute HTML cache so
      // repeat mobile visits do not spend CPU recompressing the homepage.
      if(!homepageHtmlGzipCache) homepageHtmlGzipCache=zlib.gzipSync(data,{level:zlib.constants.Z_BEST_SPEED});
      headers["Content-Encoding"]="gzip";
      res.writeHead(200,headers);
      res.end(homepageHtmlGzipCache);
    }else{
      res.writeHead(200,headers);
      res.end(data);
    }
    return;
  }
  const destinationMatch=req.method==="GET"&&url.pathname.match(/^\/teaching-jobs-country\/([a-z0-9-]{2,100})\/?$/i);
  if(destinationMatch){
    const slug=String(destinationMatch[1]||"").toLowerCase(),countries=await getGlobalCountryRegistry();
    const country=countries.find(item=>String(item.slug).toLowerCase()===slug);
    if(!country){res.writeHead(404,{"Content-Type":"text/html; charset=utf-8","X-Robots-Tag":"noindex,follow"});res.end("<!doctype html><title>Country guide not found</title><h1>Country guide not found</h1>");return;}
    const profiles=await getCountrySeoProfiles().catch(()=>({})),profile=profiles[slug]||{};
    const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
    const name=String(country.name||slug.replace(/-/g," ")),canonical=seo.base(req)+"/teaching-jobs-country/"+slug;
    const title="Teaching Jobs in "+name+" | International Teacher Careers & CV Guide | CBE Nexus";
    const description="Explore teaching jobs in "+name+", school recruitment routes, teacher qualification checks and destination-focused CV preparation. Verify every vacancy with the employer.";
    const list=arr=>Array.isArray(arr)?arr:[];
    const authorityLinks=[...list(profile.teachers),...list(profile.jobs),...list(profile.sources)].filter((x,i,a)=>x&&x.url&&/^https:\/\//i.test(String(x.url))&&a.findIndex(y=>y&&y.url===x.url)===i).slice(0,8);
    const authorityHtml=authorityLinks.map(x=>'<h3><a href="'+esc(x.url)+'" target="_blank" rel="noopener noreferrer">'+esc(x.name||x.label||"Official reference")+'</a></h3><p>'+esc(x.type||"Official reference")+'</p>').join("");
    const facts=[["Education authority",profile.authority],["Teacher qualification guidance",profile.qualificationRequirements||profile.teacher_registration],["Language context",profile.officialLanguages],["Curriculum context",profile.curriculum]].filter(x=>x[1]).map(x=>'<div class="fact"><strong>'+esc(x[0])+'</strong>'+esc(x[1])+'</div>').join("");
    const vacancies=(await getTeachingVacancies().catch(()=>[])).filter(v=>String(v.country||"").trim().toLowerCase()===name.toLowerCase()&&String(v.status||"published").toLowerCase()==="published").slice(0,30);
    const vacancyHtml=vacancies.length?vacancies.map(v=>'<article class="job"><h3><a href="/teaching-vacancy/'+encodeURIComponent(String(v.id))+'">'+esc(v.title||"Teaching vacancy")+'</a></h3><p><strong>'+esc(v.school||"School / employer")+'</strong> · '+esc(v.region||name)+'</p><p>'+esc(String(v.description||"").slice(0,240))+'</p></article>').join(""):'<p>No published vacancies are currently listed for '+esc(name)+'. Browse the global board and check school career pages directly.</p>';
    const intro=String(profile.seoIntro||"Teacher recruitment in "+name+" varies by school type, employer and location. Confirm qualifications, registration, language requirements and work authorisation with the recruiting employer and the competent official authority.");
    const faq=[["Where can I find teaching vacancies in "+name+"?","Use the CBE Nexus international teaching vacancies board and confirm each role on the named school's official careers page. This guide does not imply that a live vacancy is available."],["What qualifications do I need to teach in "+name+"?","Requirements depend on the employer, role and applicable national or regional rules. Check the relevant authority and the exact vacancy before applying."],["How should I prepare a teacher CV for "+name+"?","Use a clear ATS-readable CV with genuine qualifications, subjects, age groups, curriculum experience and evidence-based achievements. Follow the employer's instructions about photographs and personal details."],["Does a teaching job in "+name+" guarantee a work visa?","No. Confirm sponsorship and immigration requirements through the employer and official government sources."]];
    const schema={"@context":"https://schema.org","@type":"WebPage","name":title,"description":description,"url":canonical,"about":{"@type":"Country","name":name}};
    const faqSchema={"@context":"https://schema.org","@type":"FAQPage","mainEntity":faq.map(x=>({"@type":"Question","name":x[0],"acceptedAnswer":{"@type":"Answer","text":x[1]}}))};
    const template="<!doctype html><html lang=\"en\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>{{TITLE}}</title><meta name=\"description\" content=\"{{DESCRIPTION}}\"><meta name=\"keywords\" content=\"{{KEYWORDS}}\"><link rel=\"canonical\" href=\"{{CANONICAL}}\"><meta name=\"robots\" content=\"noindex,follow\"><meta property=\"og:type\" content=\"website\"><meta property=\"og:title\" content=\"{{TITLE}}\"><meta property=\"og:description\" content=\"{{DESCRIPTION}}\"><meta property=\"og:url\" content=\"{{CANONICAL}}\"><script type=\"application/ld+json\">{{SCHEMA}}</script><script type=\"application/ld+json\">{{FAQ_SCHEMA}}</script><style>body{margin:0;background:#f1f7fb;color:#183247;font:16px/1.65 Arial,sans-serif}header{background:#073b5c;color:white;padding:16px max(18px,calc((100% - 1050px)/2))}header a{color:white;text-decoration:none;font-weight:bold}main{max-width:1050px;margin:25px auto;padding:0 18px}.panel{background:white;border:1px solid #d4e4ef;border-radius:14px;padding:22px;margin:16px 0}.hero{background:linear-gradient(130deg,#e4f4ff,#fff)}h1{font-size:clamp(28px,4vw,42px);line-height:1.15;color:#073b5c}h2{color:#073b5c}.btn{display:inline-block;background:#0876a9;color:white;padding:11px 15px;border-radius:8px;text-decoration:none;font-weight:bold;margin:5px 6px 5px 0}.btn.alt{background:#e0f2fe;color:#073b5c}.facts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.fact{padding:12px;background:#f4f9fc;border-radius:9px}.fact strong{display:block;font-size:12px;color:#31576b}.job{border-top:1px solid #e3edf3;padding:12px 0}.small{font-size:12px;color:#607487}.notice{background:#fff8e5;border:1px solid #edd98d;padding:13px;border-radius:9px;font-size:13px}@media(max-width:650px){main{padding:0 10px}.facts{grid-template-columns:1fr}.panel{padding:16px}}</style></head><body><header><a href=\"/international-teaching-jobs.html\">CBE Nexus · International Teacher Careers</a></header><main><p class=\"small\"><a href=\"/international-teaching-destinations.html\">All 196 teaching destinations</a> › {{COUNTRY}}</p><section class=\"panel hero\"><p>GLOBAL TEACHER CAREERS · {{COUNTRY_CODE}}</p><h1>Teaching Jobs in {{COUNTRY}}</h1><p>Explore international teaching jobs, school recruitment routes and teacher CV preparation for {{COUNTRY}}. Check the employer, role, qualifications, registration, work authorisation and closing date before applying.</p><a class=\"btn\" href=\"/international-teaching-jobs.html#internationalVacanciesPublic\">Search international vacancies</a><a class=\"btn alt\" href=\"/professional-cv-writing.html?country={{SLUG}}\">Build a {{COUNTRY}} teacher CV</a><a class=\"btn alt\" href=\"/global-schools/{{SLUG}}\">Explore {{COUNTRY}} education profile</a></section><section class=\"panel\"><h2>Education and teacher qualification context</h2><p>{{INTRO}}</p><div class=\"facts\">{{FACTS}}<div class=\"fact\"><strong>Important</strong>Overseas qualification recognition, teacher registration and work permission must be checked for the exact role and location.</div></div>{{OFFICIAL_LINKS}}</section><section class=\"panel\"><h2>Teaching vacancies in {{COUNTRY}}</h2>{{VACANCIES}}<a class=\"btn\" href=\"/international-teaching-jobs.html#internationalVacanciesPublic\">Browse global teaching jobs</a></section><section class=\"panel\"><h2>Prepare a teacher CV for {{COUNTRY}}</h2><ul><li>Use a readable ATS-friendly layout and standard headings.</li><li>State genuine qualifications, teaching credentials and registration status accurately.</li><li>Show subjects, age groups, curriculum experience and classroom responsibilities.</li><li>Use measurable outcomes only where supported by evidence.</li><li>Follow employer instructions on photos, references, attestation and file format.</li><li>Do not claim sponsorship or qualification recognition unless confirmed.</li></ul><a class=\"btn\" href=\"/professional-cv-writing.html?country={{SLUG}}\">Create a destination-focused teacher CV</a></section><section class=\"panel\"><h2>Frequently asked questions</h2>{{FAQ}}</section><p class=\"notice\">CBE Nexus is an independent education and careers information platform, not a government regulator or recruitment agency. Vacancy availability, salary, registration and immigration conditions can change. Confirm current information with official sources and the employer.</p></main></body></html>";
    const replacements={"{{TITLE}}":esc(title),"{{DESCRIPTION}}":esc(description),"{{KEYWORDS}}":esc("teaching jobs "+name+", teacher vacancies "+name+", international schools "+name+", teaching careers "+name+", teacher CV "+name),"{{CANONICAL}}":esc(canonical),"{{SCHEMA}}":JSON.stringify(schema).replace(/</g,"\\u003c"),"{{FAQ_SCHEMA}}":JSON.stringify(faqSchema).replace(/</g,"\\u003c"),"{{COUNTRY}}":esc(name),"{{COUNTRY_CODE}}":esc(country.code||""),"{{SLUG}}":encodeURIComponent(slug),"{{INTRO}}":esc(intro),"{{FACTS}}":facts,"{{OFFICIAL_LINKS}}":authorityHtml?'<h3>Official education and teacher-service references</h3>'+authorityHtml:'<p class="notice">Use official government and education portals to identify the competent education, teacher-registration and immigration authorities. This page does not guess a regulator or claim that an overseas qualification is automatically recognised.</p>',"{{VACANCIES}}":vacancyHtml,"{{FAQ}}":faq.map(x=>'<details><summary><strong>'+esc(x[0])+'</strong></summary><p>'+esc(x[1])+'</p></details>').join("")};
    let page=template;for(const [key,value] of Object.entries(replacements))page=page.replaceAll(key,String(value));
    res.writeHead(200,{"Content-Type":"text/html; charset=utf-8","Cache-Control":"public, max-age=300","X-Robots-Tag":"index,follow"});res.end(page);return;
  }
  const vacancyDetailMatch=req.method==="GET"&&url.pathname.match(/^\/teaching-vacancy\/([A-Za-z0-9_-]{1,160})\/?$/);
  if(vacancyDetailMatch){
    const vacancyId=decodeURIComponent(vacancyDetailMatch[1]);
    let vacancy=null;
    try{vacancy=(await getTeachingVacancies()).find(v=>String(v.id)===vacancyId&&String(v.status||"published").toLowerCase()==="published");}catch(error){console.warn("Vacancy detail lookup failed:",error.message||error);}
    const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
    const canonical=seo.base(req)+"/teaching-vacancy/"+encodeURIComponent(vacancyId);
    if(!vacancy){
      res.writeHead(404,{"Content-Type":"text/html; charset=utf-8","X-Robots-Tag":"noindex,follow","Cache-Control":"no-store"});
      res.end('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex,follow"><title>Vacancy unavailable | CBE Nexus</title></head><body><main><h1>Vacancy unavailable</h1><p>This teaching vacancy may have closed or been removed.</p><p><a href="/international-teaching-jobs.html">Browse international teaching jobs</a></p></main></body></html>');
      return;
    }
    const deadlineText=String(vacancy.deadline||"").trim();
    const deadlineDate=deadlineText?new Date(deadlineText):null;
    const hasDeadline=deadlineDate&&!Number.isNaN(deadlineDate.getTime());
    const expired=!!(hasDeadline&&deadlineDate.getTime()<Date.now()-86400000);
    const state=String(vacancy.vacancy_status||"").toLowerCase();
    const verified=!!(vacancy.verified_date||state==="verified"||state==="open"||state==="published"&&vacancy.official_website_verified===true);
    const officialUrl=String(vacancy.official_apply_url||vacancy.school_website_url||"").trim();
    const websiteVerified=vacancy.official_website_verified===true||String(vacancy.official_website_verified).toLowerCase()==="true";
    const applicationEmail=String(vacancy.application_email||"").trim();
    const applicationEmailVerified=vacancy.application_email_verified===true||String(vacancy.application_email_verified).toLowerCase()==="true";
    const safeApplicationEmail=applicationEmailVerified&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(applicationEmail)?applicationEmail:"";
    const safeOfficialUrl=websiteVerified&&/^https:\/\//i.test(officialUrl)?officialUrl:"";
    const officialVerified=!!(safeOfficialUrl||safeApplicationEmail);
    const indexable=verified&&!expired&&officialVerified&&!!(vacancy.title&&vacancy.school&&vacancy.country&&vacancy.description&&vacancy.requirements);
    const title=String(vacancy.title||"International Teaching Vacancy")+" at "+String(vacancy.school||"School");
    const description=String(vacancy.description||"").replace(/\s+/g," ").trim().slice(0,155)||"Review this international teaching vacancy, employer requirements and official application information on CBE Nexus.";
    const datePosted=vacancy.date_posted||vacancy.datePosted||"";
    const parsedPosted=datePosted?new Date(datePosted):null;
    const postedIso=parsedPosted&&!Number.isNaN(parsedPosted.getTime())?parsedPosted.toISOString():null;
    const employment=String(vacancy.employment||"").toLowerCase();
    const employmentType=/part.?time/.test(employment)?"PART_TIME":/contract/.test(employment)?"CONTRACTOR":/temporary|short.?term/.test(employment)?"TEMPORARY":"FULL_TIME";
    const fullDescription=[vacancy.description,vacancy.requirements?"Requirements: "+vacancy.requirements:"",vacancy.salary?"Salary / package: "+vacancy.salary:"",vacancy.benefits?"Benefits: "+vacancy.benefits:"",vacancy.visa_model||vacancy.visa?"Visa / sponsorship: "+(vacancy.visa_model||vacancy.visa):"",vacancy.documents?"Application documents: "+vacancy.documents:""].filter(Boolean).join("\n\n");
    const graph=[{"@type":"WebPage","@id":canonical+"#webpage","url":canonical,"name":title+" | International Teaching Jobs | CBE Nexus","description":description,"isPartOf":{"@type":"WebSite","name":"CBE Nexus","url":"https://cbenexus.com/"},"breadcrumb":{"@id":canonical+"#breadcrumb"}}];
    if(indexable&&postedIso&&safeOfficialUrl){
      const job={"@type":"JobPosting","title":String(vacancy.title),"description":fullDescription,"datePosted":postedIso,"employmentType":employmentType,"hiringOrganization":{"@type":"Organization","name":String(vacancy.school),"sameAs":safeOfficialUrl},"jobLocation":{"@type":"Place","address":{"@type":"PostalAddress","addressLocality":String(vacancy.region||""),"addressCountry":String(vacancy.country)}}};
      if(hasDeadline)job.validThrough=deadlineDate.toISOString();
      graph.push(job);
    }
    graph.push({"@type":"BreadcrumbList","@id":canonical+"#breadcrumb","itemListElement":[{"@type":"ListItem","position":1,"name":"Home","item":"https://cbenexus.com/"},{"@type":"ListItem","position":2,"name":"International Teaching Jobs","item":"https://cbenexus.com/international-teaching-jobs.html"},{"@type":"ListItem","position":3,"name":String(vacancy.title||"Teaching Vacancy"),"item":canonical}]});
    const schema=JSON.stringify({"@context":"https://schema.org","@graph":graph}).replace(/</g,"\\u003c");
    const facts=[["Country",vacancy.country],["City / region",vacancy.region],["Subject",vacancy.subject],["Teaching level",vacancy.level],["Employment",vacancy.employment],["Salary / package",vacancy.salary],["Start date",vacancy.start_date||vacancy.startDate],["Application deadline",vacancy.deadline],["Curriculum",vacancy.curriculum||vacancy.curricula],["Visa / sponsorship",vacancy.visa_model||vacancy.visa],["Requirements",vacancy.requirements],["Documents",vacancy.documents]].filter(x=>x[1]).map(x=>'<div class="fact"><dt>'+esc(x[0])+'</dt><dd>'+esc(x[1])+'</dd></div>').join("");
    const source=String(vacancy.source||"").split("|").map(x=>x.trim()).filter(x=>/^https:\/\//i.test(x));
    const sourceLinks=source.map(x=>'<a href="'+esc(x)+'" rel="nofollow noopener noreferrer" target="_blank">Employer source / further information</a>').join(" · ");
    const apply=[safeOfficialUrl?'<a class="apply" href="'+esc(safeOfficialUrl)+'" target="_blank" rel="noopener noreferrer">Apply on the school’s official website</a>':"",safeApplicationEmail?'<a class="apply" href="mailto:'+esc(safeApplicationEmail)+'">Email your application to the verified school address</a>':""].filter(Boolean).join(" ")||'<p class="notice">No verified school application website or CV-submission email is available for this listing. Confirm the school’s official careers page before sending personal documents.</p>';
    const statusLabel=expired?"This listing appears to have passed its stated deadline.":indexable?"Employer vacancy researched; confirm availability with the school before applying.":"Recruitment lead / details require independent confirmation. It is not presented as a verified live vacancy.";
    const page='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(title)+' | International Teaching Jobs | CBE Nexus</title><meta name="description" content="'+esc(description)+'"><meta name="robots" content="'+(indexable?"index,follow,max-image-preview:large":"noindex,follow")+'"><link rel="canonical" href="'+esc(canonical)+'"><meta property="og:type" content="article"><meta property="og:site_name" content="CBE Nexus"><meta property="og:title" content="'+esc(title)+'"><meta property="og:description" content="'+esc(description)+'"><meta property="og:url" content="'+esc(canonical)+'"><meta name="twitter:card" content="summary"><script type="application/ld+json">'+schema+'</script><style>*{box-sizing:border-box}body{margin:0;background:#f2f7fb;color:#1b2d40;font:16px/1.7 Arial,sans-serif}header{background:#0b3459;color:#fff;padding:15px max(18px,calc((100% - 1000px)/2))}header a{color:#fff;text-decoration:none;font-weight:bold}main{max-width:1000px;margin:28px auto;padding:0 18px}.panel{background:#fff;border:1px solid #dce6ef;border-radius:14px;padding:24px;margin:16px 0;box-shadow:0 4px 14px rgba(10,40,70,.05)}h1{font-size:clamp(26px,4vw,38px);line-height:1.2;color:#12395f;margin:8px 0}h2{color:#12395f}.eyebrow{font-size:12px;font-weight:bold;letter-spacing:.12em;color:#08769b}.facts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.fact{padding:12px;background:#f5f9fc;border-radius:9px}.fact dt{font-size:11px;font-weight:bold;color:#52697d}.fact dd{margin:3px 0 0;white-space:pre-line}.apply{display:inline-block;padding:12px 18px;background:#0876a9;color:#fff;border-radius:8px;text-decoration:none;font-weight:bold}.notice{padding:14px;background:#fff8e6;border:1px solid #eedb9a;border-radius:9px}.muted{font-size:13px;color:#617286}footer{max-width:1000px;margin:25px auto;padding:18px;color:#617286;font-size:13px}a{color:#075985}@media(max-width:650px){main{padding:0 11px}.panel{padding:17px}.facts{grid-template-columns:1fr}}</style></head><body><header><a href="/international-teaching-jobs.html">CBE Nexus · International Teaching Jobs</a></header><main><nav class="muted" aria-label="Breadcrumb"><a href="/">Home</a> › <a href="/international-teaching-jobs.html">International teaching jobs</a> › '+esc(vacancy.country||"Vacancy")+'</nav><article class="panel"><p class="eyebrow">GLOBAL TEACHER CAREERS · '+esc(vacancy.country||"INTERNATIONAL")+'</p><h1>'+esc(vacancy.title||"Teaching Vacancy")+'</h1><p><strong>'+esc(vacancy.school||"School / Employer")+'</strong> · '+esc(vacancy.region||vacancy.country||"Location not stated")+'</p><p>'+esc(vacancy.description||"A role description has not been supplied. Confirm full details with the employer.")+'</p><p class="muted">'+esc(statusLabel)+(vacancy.verified_date?" Last researched: "+esc(vacancy.verified_date):"")+'</p>'+apply+'</article><section class="panel"><h2>Role details and teacher requirements</h2><dl class="facts">'+facts+'</dl></section><section class="panel"><h2>How to apply</h2><p>Review the employer’s original advert and confirm the vacancy is still open, the required qualifications and registration, the salary and benefits, visa eligibility and application deadline. Submit your application only through the school’s verified recruitment channel.</p>'+apply+(sourceLinks?'<p class="muted">'+sourceLinks+'</p>':"")+'</section><section class="panel"><h2>Prepare an international teacher CV</h2><p>Use the CBE Nexus CV builder to prepare a clear, role-specific CV. Include only qualifications, teaching experience, licences and achievements you can verify.</p><p><a class="apply" href="/professional-cv-writing.html">Open the international teacher CV builder</a></p></section><p class="notice">CBE Nexus is an independent vacancy discovery platform. It does not guarantee employment, qualification recognition, work permits or visas. Never pay an individual recruiter for a job offer; independently verify the school and its recruitment process.</p></main><footer><a href="/international-teaching-jobs.html">Browse all international teaching vacancies</a> · <a href="/contact.html">Contact CBE Nexus</a></footer></body></html>';
    res.writeHead(expired?410:200,{"Content-Type":"text/html; charset=utf-8","Cache-Control":"public, max-age=300","X-Robots-Tag":indexable&&!expired?"index,follow":"noindex,follow"});
    res.end(expired?page.replace('<meta name="robots" content="index,follow,max-image-preview:large">','<meta name="robots" content="noindex,follow">'):page);
    return;
  }
  const seoPage=await seo.match(req);
  if(req.method==="GET" && seoPage){
    const isAiAcademyPage=/ai-|chatgpt|gemini|generative-ai|prompt-engineering/i.test(String(url.pathname||""));
    const pageHeaders={"Content-Type":"text/html; charset=utf-8","Cache-Control":isAiAcademyPage?"no-store, no-cache, must-revalidate":"public, max-age=600"};if(isAiAcademyPage){pageHeaders.Pragma="no-cache";pageHeaders.Expires="0";}res.writeHead(200,pageHeaders);
    res.end(injectAccessibilityEnhancements(injectAdSenseTags(injectAnalyticsTags(injectPageMetadata(injectSeoFooter(seoPage,url.pathname),url.pathname,req)),url.pathname)));
    return;
  }
  if(req.method==="GET"&&/^[a-z0-9-]+\.html$/i.test(url.pathname.slice(1))){
    try{const guides=JSON.parse(await fs.readFile(path.join(ROOT,"education-hub-articles.json"),"utf8"));const slug=url.pathname.slice(1,-5);const guide=guides.find(g=>g.slug===slug);if(guide){const e=v=>String(v??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));const canonical=seo.base(req)+"/"+guide.slug+".html";const seoTitle=String(guide.seo?.metaTitle||guide.title||"CBE Nexus Education Guide");const metaDescription=String(guide.seo?.metaDescription||guide.excerpt||guide.intro||"Read this practical education guide on CBE Nexus.").replace(/\s+/g," ").trim().slice(0,160);const keywordList=[guide.seo?.primaryKeyword,...(guide.seo?.secondaryKeywords||[]),guide.keywords].filter(Boolean).join(", ");const sections=guide.sections.map((s,i)=>"<h2>"+(i+1)+". "+e(s.heading)+"</h2><p>"+e(s.body)+"</p>").join("");const faqs=guide.faqs.map(f=>"<h3>"+e(f.question)+"</h3><p>"+e(f.answer)+"</p>").join("");const sources=guide.sources.map(s=>'<li><a href="'+e(s.url)+'" target="_blank" rel="noopener noreferrer">'+e(s.title)+'</a></li>').join("");const related=guide.related.map(s=>'<a class="button" href="'+e(s.url)+'">'+e(s.title)+'</a>').join(" ");const schema={"@context":"https://schema.org","@graph":[{"@type":"Article","headline":seoTitle,"description":metaDescription,"image":guide.image?[guide.image]:undefined,"author":{"@type":"Organization","name":"CBE Nexus Education Editorial Team"},"publisher":{"@type":"Organization","name":"CBE Nexus","url":"https://cbenexus.com/"},"mainEntityOfPage":{"@type":"WebPage","@id":canonical},"dateModified":guide.lastReviewed||undefined,"keywords":keywordList},{"@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"Home","item":"https://cbenexus.com/"},{"@type":"ListItem","position":2,"name":"Education Hub","item":"https://cbenexus.com/blog.html"},{"@type":"ListItem","position":3,"name":guide.category||"Education Guide","item":canonical},{"@type":"ListItem","position":4,"name":guide.title,"item":canonical}]},...(guide.faqs?.length?[{"@type":"FAQPage","mainEntity":guide.faqs.map(f=>({"@type":"Question","name":f.question,"acceptedAnswer":{"@type":"Answer","text":f.answer}}))}]:[])]};const html='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+e(seoTitle)+' | CBE Nexus Education Hub</title><meta name="description" content="'+e(metaDescription)+'"><meta name="keywords" content="'+e(keywordList)+'"><meta name="robots" content="index,follow,max-image-preview:large"><link rel="canonical" href="'+e(canonical)+'"><meta property="og:type" content="article"><meta property="og:site_name" content="CBE Nexus Education Hub"><meta property="og:title" content="'+e(seoTitle)+'"><meta property="og:description" content="'+e(metaDescription)+'"><meta property="og:image" content="'+e(guide.image)+'"><meta property="og:url" content="'+e(canonical)+'"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="'+e(seoTitle)+'"><meta name="twitter:description" content="'+e(metaDescription)+'"><script type="application/ld+json">'+JSON.stringify(schema).replace(/</g,"\\u003c")+'</script><style>*{box-sizing:border-box}body{margin:0;background:#f6f8fb;color:#1c2938;font:17px/1.78 Inter,Arial,sans-serif}header{background:#073d78;color:#fff;padding:15px clamp(16px,5vw,70px);display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap}header a{color:#fff;text-decoration:none;font-weight:800}.wrap{max-width:960px;margin:28px auto 48px;padding:0 18px}.crumb{font-size:.9rem;color:#526579}.crumb a,.content a{color:#0755a4}.article{background:#fff;border:1px solid #e0e7ef;border-radius:18px;overflow:hidden;box-shadow:0 12px 35px rgba(16,40,70,.07)}.hero{width:100%;height:clamp(230px,38vw,430px);object-fit:cover;display:block}.content{padding:clamp(22px,5vw,54px)}.kicker{color:#0873bd;font-size:.8rem;font-weight:900;letter-spacing:.12em;text-transform:uppercase}.content h1{font-size:clamp(2rem,4.5vw,3.15rem);line-height:1.12;color:#082e59}.content h2{font-size:1.4rem;color:#0755a4;margin:32px 0 10px}.content h3{font-size:1.05rem;color:#173d63;margin:20px 0 5px}.intro{font-size:1.1rem;color:#40546a}.cta,.note{margin:30px 0;padding:22px;background:#eaf4ff;border:1px solid #c8e1f7;border-radius:14px}.button{display:inline-block;background:#0755a4;color:#fff!important;padding:10px 14px;border-radius:9px;text-decoration:none;font-weight:800;margin:4px}.note{background:#fff9e9;border-color:#f0dfaa}footer{text-align:center;padding:26px;background:#062d58;color:#e8f1fb}@media(max-width:600px){body{font-size:16px}.wrap{margin-top:14px}}</style></head><body><header><a href="/">CBE Nexus · Connecting Learners to Excellence</a><nav><a href="/blog.html">Education Hub</a>　<a href="/scholarships-opportunities.html">Scholarships</a>　<a href="/international-teaching-jobs.html">Teaching Jobs</a></nav></header><main class="wrap"><p class="crumb"><a href="/">Home</a> / <a href="/blog.html">Education Hub</a> / '+e(guide.category)+'</p><article class="article"><img class="hero" src="'+e(guide.image)+'" alt="'+e(guide.imageAlt)+'"><div class="content"><p class="kicker">CBE Nexus Global Education Guide · '+e(guide.category)+'</p><h1>'+e(guide.title)+'</h1><p class="intro"><strong>'+e(guide.excerpt)+'</strong></p><p>'+e(guide.intro)+'</p>'+sections+'<h2>Frequently asked questions</h2>'+faqs+'<div class="note"><strong>Important:</strong> Scholarship deadlines, admission rules, visa conditions, recruitment requirements and course availability can change. Verify current details with the official institution, employer, regulator or government authority. CBE Nexus does not guarantee admission, funding, employment or visa approval.</div><section class="cta"><h2>Explore related CBE Nexus services</h2>'+related+' <a class="button" href="/blog.html">More Education Hub articles</a></section><h2>Official sources and further reading</h2><ul>'+sources+'</ul><p class="note"><strong>Editorial review:</strong> '+e(guide.lastReviewed)+'. This is general information; check linked provider pages for current requirements.</p></div></article></main><footer>CBE Nexus Education Hub — Connecting learners, teachers and education professionals to excellence</footer></body></html>';res.writeHead(200,{"Content-Type":"text/html; charset=utf-8","Cache-Control":"public, max-age=300, must-revalidate"});res.end(injectAccessibilityEnhancements(injectAdSenseTags(injectAnalyticsTags(html,url.pathname)),url.pathname));return;}}catch(err){console.error("Education guide render error:",err.message||err)}
  }
  const globalExamRoute=url.pathname.match(/^\/global-exams\/([a-z0-9-]+)\/([a-z0-9-]+)\/?$/i);
  if(req.method==="GET"&&globalExamRoute){
    const countrySlug=globalExamRoute[1].toLowerCase();
    const examSlug=globalExamRoute[2].toLowerCase();
    const country=(globalSchools.countries||[]).find(c=>c.slug===countrySlug);
    const examSlugify=value=>String(value||"").normalize("NFD").replace(/[\\u0300-\\u036f]/g,"").toLowerCase().replace(/&/g,"and").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
    const profile=country&&(globalSchools.countryData&&globalSchools.countryData[countrySlug]||{});
    const curated=Array.isArray(profile&&profile.exams)?profile.exams.map(item=>item&&item.name).filter(Boolean):[];
    const listed=[...curated,...(Array.isArray(countryExamSeoIndex[countrySlug])?countryExamSeoIndex[countrySlug]:[])];
    const examName=listed.find(name=>examSlugify(name)===examSlug);
    if(!country||!examName){
      res.writeHead(404,{"Content-Type":"text/html; charset=utf-8","Cache-Control":"public, max-age=300"});
      res.end("<!doctype html><html lang=\"en\"><head><meta charset=\"utf-8\"><meta name=\"robots\" content=\"noindex,follow\"><title>Examination page not found | CBE Nexus</title></head><body><main><h1>Examination page not found</h1><p>This examination is not currently listed in the CBE Nexus country examination index.</p><a href=\"/global-schools\">Browse country education profiles</a></main></body></html>");
      return;
    }
    const esc=value=>String(value??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
    const canonical="https://cbenexus.com/global-exams/"+countrySlug+"/"+examSlug;
    const title=examName+" "+country.name+" | Subjects, Exam Guide & Revision Resources | CBE Nexus";
    const description="Explore the "+examName+" in "+country.name+", including examination context, subject and syllabus checks, online study notes, revision guidance and practice-resource links. Confirm current details with the official examining authority.";
    const countryUrl=country.url||("/global-schools/"+countrySlug);
    const links=[
      ["Country education profile",countryUrl],
      ["Online study notes","/country-online-notes.html?country="+encodeURIComponent(country.name)],
      ["Learning and revision resources","/resources.html?country="+encodeURIComponent(country.name)],
      ["Interactive practice questions","/interactive-questions.html?country="+encodeURIComponent(country.name)],
      ["Cambridge IGCSE","/igcse.html"],
      ["Cambridge A Levels","/a-levels.html"],
      ["Pearson Edexcel","/pearson-edexcel.html"],
      ["International Baccalaureate","/ib.html"]
    ];
    const linkHtml=links.map(([label,href])=>"<li><a href=\""+esc(href)+"\">"+esc(label)+"</a></li>").join("");
    const graph={"@context":"https://schema.org","@graph":[
      {"@type":"WebPage","@id":canonical+"#webpage","url":canonical,"name":title,"description":description,"inLanguage":"en","about":[{"@type":"Country","name":country.name},{"@type":"Thing","name":examName}],"isPartOf":{"@type":"WebSite","name":"CBE Nexus","url":"https://cbenexus.com"}},
      {"@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"Home","item":"https://cbenexus.com/"},{"@type":"ListItem","position":2,"name":"Global Schools","item":"https://cbenexus.com/global-schools"},{"@type":"ListItem","position":3,"name":country.name,"item":"https://cbenexus.com"+countryUrl},{"@type":"ListItem","position":4,"name":examName,"item":canonical}]},
      {"@type":"FAQPage","mainEntity":[
        {"@type":"Question","name":"Where can I confirm the current "+examName+" syllabus in "+country.name+"?","acceptedAnswer":{"@type":"Answer","text":"Check the latest syllabus and examination notices published by the responsible national education ministry or examining authority. Requirements can change between examination sessions."}},
        {"@type":"Question","name":"Are past papers and subject notes available on this page?","acceptedAnswer":{"@type":"Answer","text":"This page links to CBE Nexus country learning and revision resources. Availability varies by country, examination, subject and grade. Only use materials that are actually published and check official sources for authoritative examination documents."}}
      ]}
    ]};
    const html='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(title)+'</title><meta name="description" content="'+esc(description)+'"><meta name="robots" content="index,follow"><link rel="canonical" href="'+esc(canonical)+'"><meta property="og:type" content="article"><meta property="og:title" content="'+esc(title)+'"><meta property="og:description" content="'+esc(description)+'"><meta property="og:url" content="'+esc(canonical)+'"><meta name="twitter:card" content="summary"><meta name="twitter:title" content="'+esc(title)+'"><meta name="twitter:description" content="'+esc(description)+'"><script type="application/ld+json">'+JSON.stringify(graph).replace(/</g,"\\u003c")+'</script><style>body{margin:0;background:#f4f8fc;color:#172b42;font:16px/1.7 system-ui,sans-serif}.wrap{max-width:1000px;margin:auto;padding:24px}.top{background:#083b63;color:#fff;padding:18px 24px}.top a{color:#fff}.panel{background:#fff;border:1px solid #dbe5ef;border-radius:16px;padding:clamp(20px,4vw,38px);margin:24px 0}.eyebrow{color:#0876a9;font-weight:700;text-transform:uppercase;letter-spacing:.06em;font-size:12px}h1{line-height:1.2;color:#073b61;font-size:clamp(30px,5vw,44px)}h2{color:#075985;margin-top:28px}a{color:#075985;font-weight:650}.note{background:#eff6ff;padding:16px;border-radius:10px}</style></head><body><header class="top"><strong><a href="/">CBE Nexus</a></strong> · Connecting learners to excellence</header><main class="wrap"><nav aria-label="Breadcrumb"><a href="/">Home</a> / <a href="/global-schools">Global Schools</a> / <a href="'+esc(countryUrl)+'">'+esc(country.name)+'</a> / '+esc(examName)+'</nav><article class="panel"><p class="eyebrow">Country examination guide · '+esc(country.name)+'</p><h1>'+esc(examName)+' in '+esc(country.name)+'</h1><p>Looking for '+esc(examName)+' '+esc(country.name)+' subjects, syllabus guidance, revision notes or examination preparation? This guide is a starting point for learners, parents and teachers. It identifies the examination in the CBE Nexus country index and connects visitors with relevant country education and learning-resource pages.</p><h2>Subjects, syllabus and examination preparation</h2><p>Use the current official syllabus to identify the subjects, grade levels, learning areas and assessment components that apply to your examination session. Depending on the qualification, learners may need support in languages, mathematics, sciences, humanities, technical or vocational learning areas. The exact subject combinations must be checked against the examining authority rather than assumed from this general guide.</p><h2>What to confirm about this examination</h2><p>Before preparing or registering, confirm the current examination structure with the responsible national education ministry or examining authority. In particular, check the official syllabus or subject list, eligible grades or candidate groups, registration procedure, examination timetable, assessment format, fees and result-release arrangements. These details may change between examination cycles.</p><div class="note"><strong>Verification notice:</strong> CBE Nexus lists the examination name for discovery and learning navigation. This page does not claim that current syllabus documents, registration dates, past papers or examination fees have been independently verified. Always follow the latest official notice from the examining body.</div><h2>Study and revision resources</h2><p>Use the country-specific resource links below to find available online notes, learning materials and practice activities. Resource availability varies by country, curriculum, subject and grade; unavailable content should not be treated as an official examination resource.</p><ul>'+linkHtml+'</ul><h2>Related international qualifications</h2><p>Some schools in '+esc(country.name)+' may also offer international programmes. These are separate from national examinations and availability depends on the school and approved examination centre.</p><ul><li><a href="/igcse.html">Cambridge IGCSE</a></li><li><a href="/a-levels.html">Cambridge International A Level</a></li><li><a href="/pearson-edexcel.html">Pearson Edexcel</a></li><li><a href="/ib.html">International Baccalaureate</a></li></ul><p><a href="'+esc(countryUrl)+'">Return to the '+esc(country.name)+' education profile</a></p></article></main></body></html>';
    res.writeHead(200,{"Content-Type":"text/html; charset=utf-8","Cache-Control":"public, max-age=300, must-revalidate"});
    res.end(injectAccessibilityEnhancements(injectAdSenseTags(injectAnalyticsTags(html,url.pathname)),url.pathname));
    return;
  }
  const globalSchoolsRoute=url.pathname.match(/^\/global-schools(?:\/([a-z0-9-]+))?\/?$/i);
  if(req.method==="GET"&&globalSchoolsRoute){
    const requestedCountrySlug=String(globalSchoolsRoute[1]||"").toLowerCase();
    // Preserve the legacy accented-name slug while consolidating visitors and search signals on the registry URL.
    const legacyCountryRedirects={"cote-d-ivoire":"cote-divoire","holy-see":"vatican-city","republic-of-the-congo":"congo"};
    const canonicalCountrySlug=legacyCountryRedirects[requestedCountrySlug];
    if(canonicalCountrySlug){
      res.writeHead(301,{"Location":"/global-schools/"+canonicalCountrySlug+url.search,"Cache-Control":"public, max-age=86400"});
      res.end();
      return;
    }
    const countrySlug=requestedCountrySlug;
    const countryRegistry=await getGlobalCountryRegistry();
    const country=countrySlug?countryRegistry.find(c=>String(c.slug||"").toLowerCase()===countrySlug):null;
    if(countrySlug&&!country){
      res.writeHead(404,{"Content-Type":"text/plain; charset=utf-8","Cache-Control":"public, max-age=300"});
      res.end("Country not found in the CBE Nexus Global Schools registry.");
      return;
    }
    let html=await fs.readFile(path.join(ROOT,"global-schools.html"),"utf8");
    const canonical=seo.base(req)+(country?country.url:"/global-schools");
    const countryProfile=country?{...(globalSchools.countryData&&globalSchools.countryData[country.slug]||{}),...(await getCountrySeoProfiles())[country.slug]||{}}:{};
    const indexNames=country&&Array.isArray(countryExamSeoIndex[country.slug])?countryExamSeoIndex[country.slug]:[];
    const examDetails=Array.isArray(countryProfile.exams)?countryProfile.exams.filter(item=>item&&typeof item==="object"):[];
    const curatedNames=examDetails.map(item=>item.name).filter(Boolean);
    const normalizeExamName=value=>String(value||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
    const examNames=[...curatedNames,...indexNames].filter((name,index,list)=>name&&list.findIndex(other=>normalizeExamName(other)===normalizeExamName(name))===index);
    const titleExamNames=examNames.slice(0,2).map(name=>String(name).replace(/\s*\([^)]*\)/g,"").trim()).join(" & ");
    const curriculumName=String(countryProfile.curriculum||"").trim();
    const authorityName=String(countryProfile.authority||"").trim();
    const systemSummary=String(countryProfile.system||"").trim();
    let title=country
      ? (String(countryProfile.seoTitle||"").trim() || (titleExamNames
        ? country.name+" Curriculum & Exams: "+titleExamNames+" | CBE Nexus"
        : (curriculumName?country.name+" "+curriculumName+" Curriculum & Schools | CBE Nexus":country.name+" Education System, Schools & Resources | CBE Nexus")))
      : "Global Schools Directory by Country | CBE Nexus";
    if(title.length>78&&country)title=country.name+(titleExamNames?" National Exams & Study Resources | CBE Nexus":" Education, Curriculum & Schools | CBE Nexus");
    const examSnippet=examNames.slice(0,3).join(", ");
    const rawDescription=country
      ? (String(countryProfile.seoDescription||"").trim() || ("Explore "+country.name+(curriculumName?" "+curriculumName+" curriculum,":" education system,")+(examNames.length?" "+examNames.slice(0,3).join(", ")+" examinations,":" national examinations,")+" school directories, study notes and learning resources. Confirm current details with "+(authorityName||"official education authorities")+"."))
      : "Explore school directories, education systems, national examinations, curricula and online learning resources for countries worldwide on CBE Nexus."; 
    const description=rawDescription.length>158
      ? rawDescription.slice(0,157).replace(/\s+\S*$/, "").replace(/[,:;—-]+$/, "")+"…"
      : rawDescription;
    const escapeHtml=value=>String(value??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
    html=html.replace(/<title>[\s\S]*?<\/title>/i,"<title>"+escapeSeoAttribute(title)+"</title>");
    html=html.replace(/<meta name="description" content="[^"]*">/i,'<meta name="description" content="'+escapeSeoAttribute(description.slice(0,300))+'">');
    html=html.replace(/<link rel="canonical" href="[^"]*">/i,'<link rel="canonical" href="'+escapeSeoAttribute(canonical)+'">');
    const upsertMeta=(kind,name,value)=>{
      const re=new RegExp("<meta\\b(?=[^>]*\\b"+kind+"\\s*=\\s*[\"']"+name+"[\"'])[^>]*>","i");
      const tag='<meta '+kind+'="'+name+'" content="'+escapeSeoAttribute(value)+'">';
      if(re.test(html))html=html.replace(re,tag);else html=html.replace(/<\/head>/i,tag+"</head>");
    };
    upsertMeta("name","robots","index,follow,max-image-preview:large");
    upsertMeta("property","og:type","website");
    upsertMeta("property","og:title",title);
    upsertMeta("property","og:description",description.slice(0,300));
    upsertMeta("property","og:url",canonical);
    upsertMeta("name","twitter:card","summary");
    upsertMeta("name","twitter:title",title);
    upsertMeta("name","twitter:description",description.slice(0,300));
    if(country){
      const h1=String(countryProfile.seoHeading||"").trim() || country.name+" Education Resources & National Examinations";
      html=html.replace(/(<h1\b[^>]*id=["']gsTitle["'][^>]*>)[\s\S]*?(<\/h1>)/i,"$1"+escapeHtml(h1)+"$2");
      const intro=String(countryProfile.seoIntro||"").trim() || (examNames.length
        ? "Explore "+country.name+"'s education system and prepare for "+examNames.slice(0,4).join(", ")+". Find curriculum guidance, online notes, revision resources, school information and official education links."
        : "Explore "+country.name+"'s education system, school information, curriculum guidance and online learning resources. National examination details are being researched and should be confirmed with the official education authority.");
      html=html.replace(/(<[^>]+id=["']gsIntro["'][^>]*>)[\s\S]*?(<\/[^>]+>)/i,"$1"+escapeHtml(intro)+"$2");
      const examItems=examNames.map(name=>{
        const detail=examDetails.find(item=>normalizeExamName(item.name)===normalizeExamName(name))||{};
        const sub=[detail.level,detail.body].filter(Boolean).join(" — ");
        const examPath="/global-exams/"+country.slug+"/"+String(name).normalize("NFD").replace(/[\\u0300-\\u036f]/g,"").toLowerCase().replace(/&/g,"and").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
                return '<li><a href="'+examPath+'"><strong>'+escapeHtml(name)+'</strong></a>'+(sub?"<p>"+escapeHtml(sub)+"</p>":"")+"</li>";
      }).join("");
      const context=[
        ["Education curriculum and learning framework",countryProfile.curriculum],
        ["Education system and school stages",countryProfile.system],
        ["Responsible education authority",countryProfile.authority],
        ["Language(s) of instruction / teaching",countryProfile.instructionLanguages],
        ["Academic year and term calendar",countryProfile.termCalendar],
        ["School calendar",countryProfile.calendar],
        ["Teacher qualifications, registration and licensing",countryProfile.qualificationRequirements]
      ].filter(item=>typeof item[1]==="string"&&item[1].trim()).map(item=>"<h3>"+escapeHtml(item[0])+"</h3><p>"+escapeHtml(item[1])+"</p>").join("");
      const renderCountryLinks=(items,emptyText)=>{
        const rows=(Array.isArray(items)?items:[]).filter(item=>item&&typeof item==="object"&&typeof item.url==="string"&&(item.url.startsWith("https://")||item.url.startsWith("http://")));
        if(!rows.length)return "<p>"+escapeHtml(emptyText)+"</p>";
        return '<ul>'+rows.slice(0,12).map(item=>'<li><a href="'+escapeHtml(item.url)+'" target="_blank" rel="noopener noreferrer">'+escapeHtml(item.name||item.label||"Open education source")+'</a>'+(item.body?" — "+escapeHtml(item.body):"")+'</li>').join("")+'</ul>';
      };
      const schoolDirectoryContent=renderCountryLinks(countryProfile.schools,"School-directory links are being added for this country. Check the national education authority for current school registration and directory information.");
      const paperContent=renderCountryLinks(countryProfile.papers,"Country-specific past papers, specimen papers and revision links have not yet been curated here. Use the official examining authority's current resources.");
      const teacherContent=renderCountryLinks(countryProfile.teachers,"Teacher registration and licensing links are being researched. Confirm the requirements with the national or regional regulator before applying.");
      const furtherContent=renderCountryLinks(countryProfile.further,"Check the official higher-education authority and recognised institutions for current admissions and scholarship information.");
      const examContent=examNames.length
        ? "<h3>Examinations currently listed for "+escapeHtml(country.name)+"</h3><ul>"+examItems+"</ul>"
        : "<p>CBE Nexus has not yet added a verified country-specific examination name for "+escapeHtml(country.name)+". We do not guess examination titles or grade levels. Check the national education ministry or examining authority for the current assessment framework.</p>";
      const internationalPathways=[
        ["Cambridge IGCSE and International AS & A Level","/igcse.html"],
        ["Cambridge O Level","/o-levels.html"],
        ["Cambridge International A Level","/a-levels.html"],
        ["Pearson Edexcel qualifications and examinations","/pearson-edexcel.html"],
        ["International Baccalaureate (IB) Diploma Programme","/ib.html"],
        ["Cambridge online study notes","/cambridge-study-notes.html"],
        ["Pearson Edexcel online study notes","/pearson-study-notes.html"],
        ["IB Diploma Programme study guides","/ib-comprehensive-study-guides.html"],
        ["IB Middle Years Programme (MYP) study notes","/ib-myp-study-notes.html"]
      ];
      const internationalLinks=internationalPathways.map(([label,href])=>"<li><a href=\""+href+"\">"+escapeHtml(label)+"</a></li>").join("");
      const seoTopics=Array.isArray(countryProfile.seoTopics)?countryProfile.seoTopics.filter(x=>typeof x==="string"&&x.trim()).slice(0,12):[];
      const topicContent=seoTopics.length?"<h3>Key education topics in "+escapeHtml(country.name)+"</h3><ul>"+seoTopics.map(topic=>"<li>"+escapeHtml(topic)+"</li>").join("")+"</ul>":"";
      const profileFaqs=Array.isArray(countryProfile.seoFaqs)?countryProfile.seoFaqs.filter(item=>item&&typeof item.question==="string"&&typeof item.answer==="string"&&item.question.trim()&&item.answer.trim()).slice(0,6):[];
      const faqContent=profileFaqs.length?"<h3>Frequently asked questions about education in "+escapeHtml(country.name)+"</h3>"+profileFaqs.map(item=>"<h4>"+escapeHtml(item.question)+"</h4><p>"+escapeHtml(item.answer)+"</p>").join(""):"";
      const countryIntroHtml=String(countryProfile.seoIntro||"").trim()? "<p>"+escapeHtml(countryProfile.seoIntro)+"</p>":"<p>Explore "+escapeHtml(country.name)+" education information for learners, parents, teachers and schools. This country guide brings together the curriculum and school-stage information currently held in the CBE Nexus country profile. Confirm current syllabuses, grade structures, admissions, registration rules and examination timetables with the responsible national or regional authority.</p>";
      const officialSourceRows=Array.isArray(countryProfile.officialSources)?countryProfile.officialSources.filter(item=>item&&typeof item.name==="string"&&typeof item.url==="string"&&/^https?:\/\//i.test(item.url)):[];
      const officialSourceContent=officialSourceRows.length?"<h3>Official education sources and verification</h3><p>These government and examination-authority sources were checked on "+escapeHtml(countryProfile.verifiedAt||"date not recorded")+". Check the source directly for the latest policy, curriculum and examination notices.</p><ul>"+officialSourceRows.slice(0,10).map(item=>"<li><a href=\""+escapeHtml(item.url)+"\" target=\"_blank\" rel=\"noopener noreferrer\">"+escapeHtml(item.name)+"</a>"+(item.body?" — "+escapeHtml(item.body):"")+"</li>").join("")+"</ul>":"";
      const seoSection='<section id="country-seo-examination-overview" class="gs-country-seo-overview"><h2>'+escapeHtml(String(countryProfile.seoHeading||"Education system, curriculum and national examinations in "+country.name))+'</h2>'+countryIntroHtml+topicContent+context+'<h3>National examinations and assessment pathways</h3>'+examContent+'<h3>School directory and recognised institutions in '+escapeHtml(country.name)+'</h3>'+schoolDirectoryContent+'<h3>Study notes, past papers and revision resources</h3><p>Find available learning materials and practise by country and subject. The resource library is a discovery point; check each resource for its curriculum, grade and publication status.</p><p><a href="/country-online-notes.html?country='+encodeURIComponent(country.name)+'">Browse '+escapeHtml(country.name)+' online study notes</a> · <a href="/university-resources.html?country='+encodeURIComponent(country.name)+'#subject-hubs">Explore university notes and higher-education study resources for '+escapeHtml(country.name)+' students</a> · <a href="/resources.html?country='+encodeURIComponent(country.name)+'">Find '+escapeHtml(country.name)+' learning resources</a> · <a href="/interactive-questions.html?country='+encodeURIComponent(country.name)+'">Practise interactive questions</a></p>'+paperContent+'<h3>Teacher registration and professional requirements</h3>'+teacherContent+'<h3>Higher education, scholarships and further study</h3>'+furtherContent+'<h3>International curricula available through schools</h3><p>Some schools in '+escapeHtml(country.name)+' may offer international qualifications in addition to national programmes. Availability depends on the individual school and approved examination centre; confirm directly with the school.</p><ul>'+internationalLinks+'</ul>'+faqContent+officialSourceContent+'<p><a href="/global-teaching-jobs/'+country.slug+'">Explore teaching opportunities in '+escapeHtml(country.name)+'</a> · <a href="/online-teaching/'+country.slug+'">Explore online teaching in '+escapeHtml(country.name)+'</a></p><p class="gs-seo-review-note">Country information is included only where it is present in the CBE Nexus country data. Missing information is not a claim that a school, examination, scholarship or teaching opportunity does not exist. Confirm official details with the responsible authority.</p></section><style>.gs-country-seo-overview{max-width:1180px;margin:22px auto;padding:clamp(18px,3vw,30px);background:#fff;border:1px solid #dbe5ef;border-radius:14px;color:#17324b;line-height:1.7}.gs-country-seo-overview h2{margin:0 0 12px;color:#075080;font-size:clamp(21px,2.4vw,28px)}.gs-country-seo-overview h3{margin:20px 0 8px;color:#075080;font-size:17px}.gs-country-seo-overview ul{padding-left:22px}.gs-country-seo-overview li{margin:8px 0}.gs-country-seo-overview li p{margin:3px 0;color:#526579;font-size:14px}.gs-country-seo-overview a{color:#075985;font-weight:750}.gs-seo-review-note{font-size:12px;color:#64748b;border-top:1px solid #e2e8f0;padding-top:12px}</style>';
      if(!html.includes('id="country-seo-examination-overview"'))html=html.replace(/<\/main>/i,seoSection+"</main>");
      const schemaGraph=[
        {"@type":"WebPage","@id":canonical+"#webpage","url":canonical,"name":title,"description":description,"inLanguage":"en","about":{"@type":"Country","name":country.name}},
        {"@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"Home","item":"https://cbenexus.com/"},{"@type":"ListItem","position":2,"name":"Global Schools","item":"https://cbenexus.com/global-schools"},{"@type":"ListItem","position":3,"name":country.name,"item":canonical}]}
      ];
      schemaGraph.push({"@type":"ItemList","@id":canonical+"#university-study-resources","name":"University study notes and subject resources for "+country.name,"numberOfItems":6,"itemListElement":[{"@type":"ListItem","position":1,"name":"University Biology Notes","url":"https://cbenexus.com/university-biology.html"},{"@type":"ListItem","position":2,"name":"University Chemistry Notes","url":"https://cbenexus.com/university-chemistry.html"},{"@type":"ListItem","position":3,"name":"University Physics Notes","url":"https://cbenexus.com/university-physics.html"},{"@type":"ListItem","position":4,"name":"University Mathematics Resources","url":"https://cbenexus.com/global-mathematics.html"},{"@type":"ListItem","position":5,"name":"University Economics Notes","url":"https://cbenexus.com/university-economics.html"},{"@type":"ListItem","position":6,"name":"University Resources Hub","url":"https://cbenexus.com/university-resources.html"}]});
      if(examNames.length)schemaGraph.push({"@type":"ItemList","@id":canonical+"#national-examinations","name":"National examinations in "+country.name,"numberOfItems":examNames.length,"itemListElement":examNames.map((name,index)=>({"@type":"ListItem","position":index+1,"name":name}))});
      schemaGraph.push({"@type":"ItemList","@id":canonical+"#international-curricula","name":"International curriculum and examination pathways","numberOfItems":internationalPathways.length,"itemListElement":internationalPathways.map(([name,href],index)=>({"@type":"ListItem","position":index+1,"name":name,"url":"https://cbenexus.com"+href}))});
      const countryFaqs=profileFaqs.length?profileFaqs.map(item=>({"@type":"Question","name":item.question,"acceptedAnswer":{"@type":"Answer","text":item.answer}})):[
        {"@type":"Question","name":"Which curriculum is used in "+country.name+"?","acceptedAnswer":{"@type":"Answer","text":curriculumName||"Curriculum details should be confirmed with the responsible education authority in "+country.name+"."}},
        {"@type":"Question","name":"Which national examinations are listed for "+country.name+"?","acceptedAnswer":{"@type":"Answer","text":examNames.length?examNames.join(", "):"The CBE Nexus country examination index does not yet contain a verified examination name for "+country.name+". Confirm the current assessment pathway with the national examining authority."}},
        {"@type":"Question","name":"Where can learners find study resources for "+country.name+"?","acceptedAnswer":{"@type":"Answer","text":"Use the CBE Nexus country education profile and country online notes and resource links. Confirm the grade, curriculum and subject for each resource before use."}}
      ];
      schemaGraph.push({"@type":"FAQPage","@id":canonical+"#country-faq","mainEntity":countryFaqs});
      const schema='<script type="application/ld+json">'+JSON.stringify({"@context":"https://schema.org","@graph":schemaGraph}).replace(/</g,"\\u003c")+'</script>';
      html=html.replace(/<\/head>/i,schema+"</head>");
      // Server-render the country dashboard shell so the requested country page remains
      // visible even if a visitor's browser cannot load or execute global-schools.js.
      if(country){
        const sectionClassPattern=id=>new RegExp('(<(?:section|div)\\b(?=[^>]*\\bid="'+id+'"[^>]*)[^>]*\\bclass=")([^"]*)(")','i');
        const revealSection=id=>{
          html=html.replace(sectionClassPattern(id),(match,before,classes,after)=>before+classes.split(/\s+/).filter(name=>name&&name!=="gs-hidden").join(" ")+after);
        };
        ["gsCountry"].forEach(revealSection);
        ["gsHero","gsDirectory"].forEach(id=>{
          html=html.replace(sectionClassPattern(id),(match,before,classes,after)=>before+(classes.split(/\s+/).includes("gs-hidden")?classes:classes+" gs-hidden")+after);
        });
        const setText=(id,value)=>{
          if(!value)return;
          const escaped=escapeHtml(value);
          const re=new RegExp('(<([a-z][a-z0-9]*)\\b(?=[^>]*\\bid="'+id+'"[^>]*)[^>]*>)[\\s\\S]*?(<\\/\\2>)','i');
          html=html.replace(re,(match,opening,tag,closing)=>opening+escaped+closing);
        };
        setText("countryFlag",country.flag||"");
        setText("countryName",country.name);
        setText("countrySub","Country education guide · /global-schools/"+country.slug);
        setText("countryIntro",String(countryProfile.seoIntro||"Explore "+country.name+" education information, schools, curriculum, national examinations and learning resources. Confirm current requirements with the responsible education authority."));
        setText("countryStatus","Country overview · check official sources for current details");
        setText("verificationNote","Country information is presented for guidance. Confirm curricula, examinations, school listings and professional requirements with official authorities.");
      }
    }
    if(country){
      const countryImageScript='<script>(function(){const countryName='+JSON.stringify(country.name).replace(/</g,"\\u003c")+';const countryFlag='+JSON.stringify(country.flag||"🌍").replace(/</g,"\\u003c")+';const img=document.querySelector("img.cbe-context-image");if(!img)return;img.alt="Country image for "+countryName;img.loading="eager";img.decoding="async";img.referrerPolicy="no-referrer";const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",\\"":"&quot;"}[c]));const svg=\'<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="520" viewBox="0 0 1200 520"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#dff4ff"/><stop offset="1" stop-color="#b8d9ef"/></linearGradient></defs><rect width="1200" height="520" fill="url(#g)"/><circle cx="600" cy="195" r="118" fill="#ffffff" opacity=".8"/><text x="600" y="245" text-anchor="middle" font-size="150">\'+esc(countryFlag)+\'</text><text x="600" y="390" text-anchor="middle" font-family="Arial,sans-serif" font-size="58" font-weight="700" fill="#123b5b">\'+esc(countryName)+\'</text><text x="600" y="445" text-anchor="middle" font-family="Arial,sans-serif" font-size="25" fill="#245b7b">CBE Nexus · Global Schools</text></svg>\';img.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg);const api="https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&redirects=1&prop=pageimages&piprop=thumbnail&pithumbsize=1600&titles="+encodeURIComponent(countryName);fetch(api).then(r=>{if(!r.ok)throw new Error("Image lookup failed");return r.json()}).then(data=>{const pages=data&&data.query&&data.query.pages?Object.values(data.query.pages):[];const page=pages.find(item=>item&&item.thumbnail&&item.thumbnail.source);if(!page)return;img.src=page.thumbnail.source;img.alt="Representative image of "+countryName;const credit=document.createElement("a");credit.href="https://en.wikipedia.org/wiki/"+encodeURIComponent(page.title.replace(/ /g,"_"));credit.target="_blank";credit.rel="noopener noreferrer";credit.textContent="Image source and country details: "+countryName;credit.style.cssText="display:block;text-align:center;font-size:11px;margin:-14px auto 18px;color:#075080;font-weight:700";img.insertAdjacentElement("afterend",credit)}).catch(()=>{});})();</script>'
      html=html.replace("</body>",countryImageScript+"</body>");
    }
    html=injectAccessibilityEnhancements(injectAdSenseTags(injectAnalyticsTags(injectPageMetadata(injectTrustedReferenceSection(html,url.pathname),url.pathname,req)),url.pathname));
    res.writeHead(200,{"Content-Type":"text/html; charset=utf-8","Cache-Control":"public, max-age=300, must-revalidate"});
    res.end(html);
    return;
  }
  const rawRequestedPath=decodeURIComponent(url.pathname==="/"?"/index.html":url.pathname);
  // Support the clean public URL as well as the existing HTML filename.
  const requestedPath=rawRequestedPath==="/school-directory"?"/school-directory.html":rawRequestedPath;
  const filePath=path.resolve(ROOT,"."+requestedPath);
  if(!filePath.startsWith(ROOT)){
    res.writeHead(403,{"Content-Type":"text/plain; charset=utf-8"});
    res.end("Forbidden");
    return;
  }
  try{
    const stat=await fs.stat(filePath);
    const target=stat.isDirectory()?path.join(filePath,"index.html"):filePath;
    let data=await fs.readFile(target);
    if(path.basename(target)==="index.html"){
      const b=seo.base(req);
      data=Buffer.from(data.toString("utf8")
        .replaceAll("https://example.com/",b+"/")
        .replace("<title>CBE E-Learning Resources</title>","<title>CBE Nexus | CBC & CBE Learning Resources Kenya</title>")
        .replace("CBE E-Learning Resources for Grades 1-12","CBE Nexus | CBC & CBE Learning Resources for Grades 1-12 in Kenya"));
      const bridgeScript = '<script src="/resource-centre-bridge.js?v=20260930-4" defer></script>';
      if (!data.toString("utf8").includes("resource-centre-bridge.js")) data = Buffer.from(data.toString("utf8").replace("</body>", bridgeScript + "</body>"));
    }
    const ext=path.extname(target).toLowerCase();
    if(ext===".html"){let pageHtml=await injectChapterNavigation(data.toString("utf8"),url.pathname);pageHtml=injectAccessibilityEnhancements(injectAdSenseTags(injectAnalyticsTags(injectPageMetadata(injectTrustedReferenceSection(pageHtml,url.pathname),url.pathname,req)),url.pathname));data=Buffer.from(pageHtml);}
    const isHtml=ext===".html";
    const isEducationHubPage=["/blog.html","/learning-hub.html","/grade-10-school-finder.html"].includes(url.pathname);
    const isVersionedAsset=/[?&]v=|-[0-9]{8,}/.test(url.search||"") && [".css",".js"].includes(ext);
    const isCareersPage=url.pathname==="/international-teaching-jobs.html";
    const cacheControl=isHtml
      ? (isCareersPage ? "no-store, no-cache, must-revalidate, max-age=0" : isEducationHubPage ? "public, max-age=0, s-maxage=0, must-revalidate" : "public, max-age=300, must-revalidate")
      : isVersionedAsset
        ? "public, max-age=31536000, immutable"
        : [".svg",".png",".jpg",".jpeg",".webp",".ico",".woff",".woff2"].includes(ext)
          ? "public, max-age=604800"
          : "public, max-age=3600";
    const responseHeaders={
      "Content-Type":mimeTypes[ext]||"application/octet-stream",
      "Cache-Control":cacheControl
    };
    if(isCareersPage){responseHeaders["CDN-Cache-Control"]="no-store";responseHeaders["Cloudflare-CDN-Cache-Control"]="no-store";responseHeaders.Pragma="no-cache";responseHeaders.Expires="0";responseHeaders["X-CBE-Page-Revision"]="careers-network-first-20261107";}
    const acceptsGzip=/\bgzip\b/i.test(String(req.headers["accept-encoding"]||""));
    const compressible=[".html",".css",".js",".json",".svg",".xml",".txt"].includes(ext);
    if(acceptsGzip && compressible && data.length>1024){
      let compressed;
      if(isHtml){
        // HTML is transformed per request, so compress it without retaining a stale copy.
        compressed=zlib.gzipSync(data,{level:zlib.constants.Z_BEST_SPEED});
      }else{
        const cacheKey=target+"|"+stat.mtimeMs+"|"+stat.size;
        compressed=staticGzipCache.get(cacheKey);
        if(!compressed){
          compressed=zlib.gzipSync(data,{level:zlib.constants.Z_BEST_SPEED});
          if(staticGzipCache.size>=128) staticGzipCache.delete(staticGzipCache.keys().next().value);
          staticGzipCache.set(cacheKey,compressed);
        }
      }
      responseHeaders["Content-Encoding"]="gzip";
      responseHeaders["Vary"]="Accept-Encoding";
      res.writeHead(200,responseHeaders);
      res.end(compressed);
    }else{
      res.writeHead(200,responseHeaders);
      res.end(data);
    }
  }catch(error){
    // A response may already have started. Never write a second HTTP response.
    if(res.headersSent||res.writableEnded||res.destroyed)return;
    try{const notFound=await fs.readFile(path.join(ROOT,"404.html"),"utf8");if(res.headersSent||res.writableEnded||res.destroyed)return;res.writeHead(404,{"Content-Type":"text/html; charset=utf-8","Cache-Control":"public, max-age=300"});res.end(notFound);}
    catch{if(res.headersSent||res.writableEnded||res.destroyed)return;res.writeHead(404,{"Content-Type":"text/plain; charset=utf-8"});res.end("Not found");}
  }
}
const server=http.createServer(async(req,res)=>{const url=new URL(req.url,`http://${req.headers.host||"127.0.0.1"}`);setSecurityHeaders(res);const crawlerDiscoveryRequest=req.method==="GET"&&(url.pathname==="/robots.txt"||url.pathname==="/sitemap.xml");const publicReadRequest=(req.method==="GET"||req.method==="HEAD")&&!url.pathname.startsWith("/api/")&&!url.pathname.startsWith("/r2/");const limit=(crawlerDiscoveryRequest||publicReadRequest)?{allowed:true,remaining:120}:allowRequest(req,url);res.setHeader("X-RateLimit-Remaining",String(Math.max(0,limit.remaining)));if(!limit.allowed){res.setHeader("Retry-After","60");sendJson(res,429,{ok:false,error:"Too many requests. Please try again shortly."});return;}const requestHost=String(req.headers.host||"").toLowerCase().split(":")[0];
const isSecondaryDomain=requestHost==="cbenexus.co.ke"||requestHost==="www.cbenexus.co.ke";
const isWwwPrimaryDomain=requestHost==="www.cbenexus.com";
const isOperationalPath=url.pathname==="/api"||url.pathname.startsWith("/api/")||url.pathname==="/ads.txt"||url.pathname==="/health";
if((isSecondaryDomain||isWwwPrimaryDomain)&&(req.method==="GET"||req.method==="HEAD")&&!isOperationalPath){
  res.writeHead(301,{"Location":"https://cbenexus.com"+url.pathname+url.search,"Cache-Control":"public, max-age=3600"});
  res.end();
  return;
}
if(url.pathname==="/kenya-universities-colleges.html"&&(req.method==="GET"||req.method==="HEAD")){
  res.writeHead(301,{"Location":"/university-resources.html"+url.search,"Cache-Control":"public, max-age=3600"});
  res.end();
  return;
}
try{if(await handleApi(req,res,url))return;await serveStatic(req,res,url);}catch(error){console.error("Unhandled server error:",error);if(res.headersSent||res.writableEnded||res.destroyed){if(!res.writableEnded&&!res.destroyed)res.destroy(error);return;}sendJson(res,500,{ok:false,error:"Server error."});}});
async function seedInteractiveQuestions(){
  try{
    const explicit=[...require("./grade10-kicd-question-banks.js"),...require("./grade10-home-science-bank.js"),...require("./grade10-aviation-building-bank.js"),...require("./grade10-electricity-metal-wood-mechanics-marine-media-bank.js"),...require("./grade10-sports-music-theatre-bank.js"),...require("./grade10-language-literature-hre-bank.js"),...require("./grade10-advanced-wordy-assessments.js"),...require("./grade4-8-high-order-question-banks.js"),...require("./kenya-cbc-lower-primary-question-bank.js"),...require("./kenya-cbc-lower-primary-mathematics-question-bank.js"),...require("./kenya-cbc-lower-primary-english-question-bank.js")];
    const seed=[...JSON.parse(await fs.readFile(path.join(ROOT,"interactive-questions-seed.json"),"utf8")),...require("./grade10-high-order-questions.js"),...explicit];
    await ensureDataDir();
    const existing=await readJsonStore("interactive-questions.json");
    const key=q=>String(q.grade||"")+"|"+String(q.subject||"").toLowerCase()+"|"+String(q.question||"").toLowerCase().replace(/\s+/g," ").trim();
    const explicitIds=new Set(explicit.map(q=>String(q.id)));
    const mergedById=new Map(existing.filter(Boolean).filter(q=>!explicitIds.has(String(q.id))).map(q=>[String(q.id),q]));
    const seenKeys=new Set([...mergedById.values()].map(key));
    let additions=0;
    for(const q of seed){
      if(!q||!q.id) continue;
      const id=String(q.id);
      if(explicitIds.has(id)){
        mergedById.set(id,q);
        continue;
      }
      if(mergedById.has(id)) continue;
      const k=key(q);
      if(seenKeys.has(k)) continue;
      mergedById.set(id,q);
      seenKeys.add(k);
      additions++;
    }
    const ordered=[...explicit,...[...mergedById.values()].filter(q=>!explicitIds.has(String(q.id)))].slice(0,5000);
    await fs.writeFile(path.join(DATA_DIR,"interactive-questions.json"),JSON.stringify(ordered,null,2));
    if(supabaseConfigured){
      const explicitRows=explicit.map(interactiveQuestionToDb);
      // Do not hold the HTTP server startup open while the external database responds.
      void (async()=>{
        for(let i=0;i<explicitRows.length;i+=100){
          const {error}=await supabase.from("interactive_questions").upsert(explicitRows.slice(i,i+100),{onConflict:"id"});
          if(error) throw error;
        }
        console.log("Persisted "+explicitRows.length+" explicit Grade 10 curriculum questions to Supabase.");
      })().catch(dbError=>console.error("Persistent curriculum question seeding failed:",dbError.message||dbError));
    }
    console.log("Ensured "+explicit.length+" explicit Grade 10 curriculum questions; added "+additions+" additional starter questions.");
  }catch(error){console.error("Interactive question seed error:",error.message||error);}
}
seedInteractiveQuestions().finally(()=>server.listen(PORT,"0.0.0.0",()=>{console.log(`CBE website backend running on port ${PORT}`);startExpleeHotLeadSync();}));