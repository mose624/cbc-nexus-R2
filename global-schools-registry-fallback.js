/* CBE Nexus emergency-safe country registry.
 * Runs after the large curated data file and before the directory renderer.
 * If the primary registry is unavailable or incomplete, this independent compact
 * registry ensures every country card remains visible and each route is usable.
 */
(function(){
"use strict";
const rows="Afghanistan|AF|afghanistan\nAlbania|AL|albania\nAlgeria|DZ|algeria\nAndorra|AD|andorra\nAngola|AO|angola\nAntigua and Barbuda|AG|antigua-and-barbuda\nArgentina|AR|argentina\nArmenia|AM|armenia\nAustralia|AU|australia\nAustria|AT|austria\nAzerbaijan|AZ|azerbaijan\nBahamas|BS|bahamas\nBahrain|BH|bahrain\nBangladesh|BD|bangladesh\nBarbados|BB|barbados\nBelarus|BY|belarus\nBelgium|BE|belgium\nBelize|BZ|belize\nBenin|BJ|benin\nBhutan|BT|bhutan\nBolivia|BO|bolivia\nBosnia and Herzegovina|BA|bosnia-and-herzegovina\nBotswana|BW|botswana\nBrazil|BR|brazil\nBrunei|BN|brunei\nBulgaria|BG|bulgaria\nBurkina Faso|BF|burkina-faso\nBurundi|BI|burundi\nCabo Verde|CV|cabo-verde\nCambodia|KH|cambodia\nCameroon|CM|cameroon\nCanada|CA|canada\nCentral African Republic|CF|central-african-republic\nChad|TD|chad\nChile|CL|chile\nChina|CN|china\nColombia|CO|colombia\nComoros|KM|comoros\nCongo|CG|congo\nCosta Rica|CR|costa-rica\nCôte d’Ivoire|CI|cote-divoire\nCroatia|HR|croatia\nCuba|CU|cuba\nCyprus|CY|cyprus\nCzechia|CZ|czechia\nDemocratic Republic of the Congo|CD|democratic-republic-of-the-congo\nDenmark|DK|denmark\nDjibouti|DJ|djibouti\nDominica|DM|dominica\nDominican Republic|DO|dominican-republic\nEcuador|EC|ecuador\nEgypt|EG|egypt\nEl Salvador|SV|el-salvador\nEquatorial Guinea|GQ|equatorial-guinea\nEritrea|ER|eritrea\nEstonia|EE|estonia\nEswatini|SZ|eswatini\nEthiopia|ET|ethiopia\nFiji|FJ|fiji\nFinland|FI|finland\nFrance|FR|france\nGabon|GA|gabon\nGambia|GM|gambia\nGeorgia|GE|georgia\nGermany|DE|germany\nGhana|GH|ghana\nGreece|GR|greece\nGrenada|GD|grenada\nGuatemala|GT|guatemala\nGuinea|GN|guinea\nGuinea-Bissau|GW|guinea-bissau\nGuyana|GY|guyana\nHaiti|HT|haiti\nHonduras|HN|honduras\nHungary|HU|hungary\nIceland|IS|iceland\nIndia|IN|india\nIndonesia|ID|indonesia\nIran|IR|iran\nIraq|IQ|iraq\nIreland|IE|ireland\nIsrael|IL|israel\nItaly|IT|italy\nJamaica|JM|jamaica\nJapan|JP|japan\nJordan|JO|jordan\nKazakhstan|KZ|kazakhstan\nKenya|KE|kenya\nKiribati|KI|kiribati\nKosovo|XK|kosovo\nKuwait|KW|kuwait\nKyrgyzstan|KG|kyrgyzstan\nLaos|LA|laos\nLatvia|LV|latvia\nLebanon|LB|lebanon\nLesotho|LS|lesotho\nLiberia|LR|liberia\nLibya|LY|libya\nLiechtenstein|LI|liechtenstein\nLithuania|LT|lithuania\nLuxembourg|LU|luxembourg\nMadagascar|MG|madagascar\nMalawi|MW|malawi\nMalaysia|MY|malaysia\nMaldives|MV|maldives\nMali|ML|mali\nMalta|MT|malta\nMarshall Islands|MH|marshall-islands\nMauritania|MR|mauritania\nMauritius|MU|mauritius\nMexico|MX|mexico\nMicronesia|FM|micronesia\nMoldova|MD|moldova\nMonaco|MC|monaco\nMongolia|MN|mongolia\nMontenegro|ME|montenegro\nMorocco|MA|morocco\nMozambique|MZ|mozambique\nMyanmar|MM|myanmar\nNamibia|NA|namibia\nNauru|NR|nauru\nNepal|NP|nepal\nNetherlands|NL|netherlands\nNew Zealand|NZ|new-zealand\nNicaragua|NI|nicaragua\nNiger|NE|niger\nNigeria|NG|nigeria\nNorth Korea|KP|north-korea\nNorth Macedonia|MK|north-macedonia\nNorway|NO|norway\nOman|OM|oman\nPakistan|PK|pakistan\nPalau|PW|palau\nPalestine|PS|palestine\nPanama|PA|panama\nPapua New Guinea|PG|papua-new-guinea\nParaguay|PY|paraguay\nPeru|PE|peru\nPhilippines|PH|philippines\nPoland|PL|poland\nPortugal|PT|portugal\nQatar|QA|qatar\nRomania|RO|romania\nRussia|RU|russia\nRwanda|RW|rwanda\nSaint Kitts and Nevis|KN|saint-kitts-and-nevis\nSaint Lucia|LC|saint-lucia\nSaint Vincent and the Grenadines|VC|saint-vincent-and-the-grenadines\nSamoa|WS|samoa\nSan Marino|SM|san-marino\nSao Tome and Principe|ST|sao-tome-and-principe\nSaudi Arabia|SA|saudi-arabia\nSenegal|SN|senegal\nSerbia|RS|serbia\nSeychelles|SC|seychelles\nSierra Leone|SL|sierra-leone\nSingapore|SG|singapore\nSlovakia|SK|slovakia\nSlovenia|SI|slovenia\nSolomon Islands|SB|solomon-islands\nSomalia|SO|somalia\nSouth Africa|ZA|south-africa\nSouth Korea|KR|south-korea\nSouth Sudan|SS|south-sudan\nSpain|ES|spain\nSri Lanka|LK|sri-lanka\nSudan|SD|sudan\nSuriname|SR|suriname\nSweden|SE|sweden\nSwitzerland|CH|switzerland\nSyria|SY|syria\nTajikistan|TJ|tajikistan\nTanzania|TZ|tanzania\nThailand|TH|thailand\nTimor-Leste|TL|timor-leste\nTogo|TG|togo\nTonga|TO|tonga\nTrinidad and Tobago|TT|trinidad-and-tobago\nTunisia|TN|tunisia\nTürkiye|TR|turkiye\nTurkmenistan|TM|turkmenistan\nTuvalu|TV|tuvalu\nUganda|UG|uganda\nUkraine|UA|ukraine\nUnited Arab Emirates|AE|united-arab-emirates\nUnited Kingdom|GB|united-kingdom\nUnited States|US|united-states\nUruguay|UY|uruguay\nUzbekistan|UZ|uzbekistan\nVanuatu|VU|vanuatu\nVatican City|VA|vatican-city\nVenezuela|VE|venezuela\nVietnam|VN|vietnam\nYemen|YE|yemen\nZambia|ZM|zambia\nZimbabwe|ZW|zimbabwe";
const entries=[{name:"Antarctica",code:"AQ",slug:"antarctica",flag:"❄️",url:"/global-schools/antarctica",specialRegion:true},...rows.split("\n").map(line=>{
 const [name,code,slug]=line.split("|");
 const flag=Array.from(code).map(ch=>String.fromCodePoint(127397+ch.charCodeAt(0))).join("");
 return {name,code,slug,flag,url:"/global-schools/"+slug};
})];

const current=window.CBE_GLOBAL_COUNTRIES;
if(!Array.isArray(current)||entries.some(country=>!current.some(c=>String(c&&c.slug||"").toLowerCase()===country.slug))){
 const merged=Array.isArray(current)?current.slice():[];
 entries.forEach(country=>{
  if(!merged.some(c=>String(c&&c.slug||"").toLowerCase()===country.slug))merged.push(country);
 });
 window.CBE_GLOBAL_COUNTRIES=merged;
}
if(!window.CBE_GLOBAL_COUNTRY_DATA||typeof window.CBE_GLOBAL_COUNTRY_DATA!=="object"){
 window.CBE_GLOBAL_COUNTRY_DATA={};
}
window.CBE_GLOBAL_COUNTRY_DATA.antarctica=Object.assign(window.CBE_GLOBAL_COUNTRY_DATA.antarctica||{},{
 seoTitle:"Antarctica Education & Research Resources | CBE Nexus",
 seoDescription:"Explore Antarctic research, environmental science, polar education and the Antarctic Treaty System. Antarctica is a continent, not a sovereign country.",
 seoHeading:"Antarctica: education, scientific research and the Antarctic Treaty System",
 seoIntro:"Antarctica is a continent governed through the Antarctic Treaty System, not a sovereign country with a national education ministry or school curriculum. This special-region guide connects learners and educators to authoritative information about polar science, environmental protection, research stations and international cooperation.",
 curriculum:"There is no single national school curriculum or national education authority for Antarctica. Education and training for people working on the continent are organised through their home-country institutions, research programmes and specialist scientific organisations.",
 system:"Antarctica has no permanent resident population or sovereign national government. Scientific stations are operated by national Antarctic programmes under the framework of the Antarctic Treaty System.",
 authority:"No national education ministry. Regional governance is addressed through the Antarctic Treaty System and its Secretariat.",
 instructionLanguages:"Varies by national research programme and station; English is widely used for international scientific cooperation.",
 officialSources:[
  {name:"Secretariat of the Antarctic Treaty — The Antarctic Treaty",url:"https://www.ats.aq/e/antarctictreaty.html"},
  {name:"Australian Antarctic Program — Who owns Antarctica?",url:"https://www.antarctica.gov.au/about-antarctica/people-in-antarctica/who-owns-antarctica/"},
  {name:"Scientific Committee on Antarctic Research (SCAR)",url:"https://scar.org/"},
  {name:"Council of Managers of National Antarctic Programs (COMNAP)",url:"https://www.comnap.aq/"}
 ]
});
// Render a visible emergency directory immediately. The full renderer replaces these
// simple links when it loads; if it fails, visitors still get every country link.
const grid=document.getElementById("countryGrid");
if(grid){
 const fragment=document.createDocumentFragment();
 entries.forEach((country,index)=>{
  const a=document.createElement("a");a.className="gs-country";a.href=country.url;
  a.setAttribute("aria-label","Open "+country.name+" country dashboard");
  const flag=document.createElement("span");flag.className="gs-flag";flag.textContent=country.flag;flag.setAttribute("aria-hidden","true");
  const body=document.createElement("span");body.className="gs-country-body";
  const name=document.createElement("strong");name.className="gs-country-name";name.textContent=country.name;
  const note=document.createElement("small");note.textContent=country.specialRegion?"Special region · Antarctic Treaty System":"Open country education dashboard";
  body.append(name,note);const ordinal=document.createElement("span");ordinal.className="gs-country-ordinal";ordinal.textContent=String(index+1).padStart(3,"0");a.append(flag,ordinal,body);fragment.appendChild(a);
 });
 grid.replaceChildren(fragment);
 const count=document.getElementById("countryCount");
 if(count)count.textContent=entries.length+" countries shown · "+entries.length+" country routes available";
}
window.CBE_GLOBAL_REGISTRY_FALLBACK=true;
})();