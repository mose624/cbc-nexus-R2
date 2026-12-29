/* Loads only the selected country's supplemental question pack. */
(function () {
  "use strict";
  const files = [
  "/country-curriculum-question-packs-dominica-egypt.js",
  "/country-curriculum-question-packs-el-salvador-eswatini.js",
  "/country-curriculum-question-packs-fiji-finland-france-gabon-gambia.js",
  "/country-curriculum-question-packs-georgia-germany-greece-grenada-guatemala.js",
  "/country-curriculum-question-packs-guinea-guinea-bissau-guyana-haiti-honduras.js",
  "/country-curriculum-question-packs-hong-kong-hungary-iceland-india-indonesia.js",
  "/country-curriculum-question-packs-iran-iraq-ireland-israel-italy.js",
  "/country-curriculum-question-packs-jamaica-japan-jordan-kazakhstan-kenya.js",
  "/country-curriculum-question-packs-kiribati-kosovo-kuwait-kyrgyzstan-laos.js",
  "/country-curriculum-question-packs-latvia-lebanon-lesotho-liberia-libya.js",
  "/country-curriculum-question-packs-liechtenstein-lithuania-luxembourg-madagascar-malawi.js",
  "/country-curriculum-question-packs-malaysia-maldives-mali-malta-marshall-islands.js",
  "/country-curriculum-question-packs-mauritania-mauritius-mexico-micronesia-moldova.js",
  "/country-curriculum-question-packs-monaco-mongolia-montenegro-morocco-mozambique.js",
  "/country-curriculum-question-packs-myanmar-namibia-nauru-nepal-netherlands.js",
  "/country-curriculum-question-packs-new-zealand-nicaragua-niger-nigeria-north-korea.js",
  "/country-curriculum-question-packs-north-macedonia-norway-oman-pakistan-palau.js",
  "/country-curriculum-question-packs-palestine-panama-papua-new-guinea-paraguay-peru.js",
  "/country-curriculum-question-packs-philippines-poland-portugal-qatar-republic-of-the-congo.js",
  "/country-curriculum-question-packs-romania-russia-rwanda-saint-kitts-and-nevis-saint-lucia.js",
  "/country-curriculum-question-packs-saint-vincent-samoa-san-marino-sao-tome-and-principe-saudi-arabia.js",
  "/country-curriculum-question-packs-senegal-serbia-seychelles-sierra-leone-singapore.js",
  "/country-curriculum-question-packs-slovakia-slovenia-solomon-islands-somalia-south-africa.js",
  "/country-curriculum-question-packs-spain-sri-lanka-sudan-suriname-sweden.js",
  "/country-curriculum-question-packs-switzerland-syria-taiwan-tajikistan-tanzania.js",
  "/country-curriculum-question-packs-thailand-timor-leste-togo-tonga-trinidad-tobago.js",
  "/country-curriculum-question-packs-tunisia-turkiye-turkmenistan-tuvalu-uganda.js",
  "/country-curriculum-question-packs-ukraine-uae-uk-us-uruguay.js",
  "/country-curriculum-question-packs-uzbekistan-vanuatu-vatican-city-venezuela-vietnam.js",
  "/country-curriculum-question-packs-yemen-zambia-zimbabwe.js"
];
  const aliases = {
    "cote-divoire":"cote-ivoire",
    "congo-republic-of-the":"republic-of-the-congo",
    "republic-of-the-congo":"republic-of-the-congo",
    "united-arab-emirates":"uae",
    "united-kingdom":"uk",
    "united-states":"us",
    "turkiye":"turkiye",
    "the-gambia":"gambia",
    "south-korea":"south-korea"
  };
  const normalize = value => String(value || "").normalize("NFD").replace(/[\\u0300-\\u036f]/g, "").toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const pending = new Map();
  window.CBENexusEnsureCountryQuestionPack = function (countryName) {
    const slug = aliases[normalize(countryName)] || normalize(countryName);
    const path = files.find(file => file.toLowerCase().includes("-" + slug + "-") || file.toLowerCase().endsWith("-" + slug + ".js"));
    if (!path) return Promise.resolve(false);
    if (pending.has(path)) return pending.get(path);
    const promise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = path + "?v=20261229-lazy-01";
      script.async = true;
      script.onload = () => resolve(true);
      script.onerror = () => { pending.delete(path); reject(new Error("Could not load question pack for " + countryName)); };
      document.head.appendChild(script);
    });
    pending.set(path, promise);
    return promise;
  };
  const preloadDefaultCountry = function () {
    const selector = document.getElementById("quizCountryInput");
    if (selector && selector.value) window.CBENexusEnsureCountryQuestionPack(selector.value).catch(function (error) { console.warn("Default question pack preload failed:", error); });
  };
  if ("requestIdleCallback" in window) window.requestIdleCallback(preloadDefaultCountry, { timeout: 1800 });
  else window.setTimeout(preloadDefaultCountry, 1200);
})();