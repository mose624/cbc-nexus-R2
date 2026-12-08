(function () {
  "use strict";
  var id = "cbe-country-dashboard-reference-2026";
  if (document.getElementById(id)) return;
  var css = [
    "html{scroll-behavior:smooth}",
    "body:has(#gsCountry:not(.gs-hidden)){background:#ffd85a!important;color:#172536}",
    "#gsCountry{background:#ffd85a!important;padding:12px 14px 24px!important;max-width:none!important}",
    "#gsCountry .gs-panel{background:#fff1ad!important;border:1px solid #f0c84a!important;border-radius:9px!important;box-shadow:0 2px 7px rgba(75,54,0,.12)!important}",
    "#gsCountry .gs-country-head{align-items:center!important}",
    "#gsCountry .gs-country-head h1{font-size:clamp(22px,2vw,30px)!important;color:#111!important}",
    "#gsCountry .gs-country-portal-nav{display:flex!important;flex-wrap:wrap!important;gap:6px!important;margin:12px 0!important;padding:10px!important;background:#1474bd!important;border-radius:8px!important;position:relative!important;z-index:20!important}",
    "#gsCountry .gs-country-portal-nav a{display:inline-flex!important;align-items:center!important;min-height:32px!important;padding:7px 10px!important;border-radius:5px!important;background:#eaf5ff!important;color:#12334d!important;font-size:12px!important;font-weight:700!important;text-decoration:none!important}",
    "#gsCountry .gs-country-layout{display:grid!important;grid-template-columns:minmax(190px,220px) minmax(0,1fr)!important;gap:14px!important;align-items:start!important}",
    "#gsCountry .gs-side{position:sticky!important;top:12px!important;background:#b9dcf5!important;border:1px solid #8fc4e9!important;border-radius:8px!important;padding:12px!important;max-height:calc(100vh - 24px)!important;overflow:auto!important}",
    "#gsCountry .gs-side h2{font-size:15px!important;color:#14334a!important}",
    "#gsCountry .gs-side nav{display:grid!important;gap:6px!important}",
    "#gsCountry .gs-side nav a{display:block!important;padding:9px 10px!important;border:1px solid #9fc8e6!important;border-radius:6px!important;background:#d9edfc!important;color:#17344b!important;font-size:12px!important;font-weight:600!important;text-decoration:none!important}",
    "#gsCountry .gs-main-content{min-width:0!important}",
    "#country-learning-hub{margin:0 0 14px!important;background:transparent!important;box-shadow:none!important;overflow:visible!important}",
    "#country-learning-hub .cbe-learning-hero{display:none!important}",
    "#country-learning-hub .cbe-learning-body{display:block!important;padding:0!important;background:transparent!important}",
    "#country-learning-hub .cbe-learning-grid{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:10px!important}",
    "#country-learning-hub .cbe-learning-card{min-height:112px!important;display:grid!important;grid-template-columns:42px minmax(0,1fr)!important;grid-template-rows:auto auto!important;column-gap:10px!important;align-content:start!important;padding:13px!important;border:1px solid #f0ce61!important;border-radius:8px!important;background:#fff1b7!important;box-shadow:0 2px 5px rgba(80,60,0,.10)!important}",
    "#country-learning-hub .cbe-learning-icon{grid-row:1/4!important;width:38px!important;height:38px!important;margin:0!important;font-size:21px!important;border-radius:8px!important}",
    "#country-learning-hub .cbe-learning-card strong{font-size:14px!important;color:#172536!important}",
    "#country-learning-hub .cbe-learning-description{margin-top:5px!important;color:#293b4a!important;font-size:12px!important}",
    "#country-learning-hub .cbe-learning-cta{margin-top:7px!important;color:#075b93!important;font-size:11px!important}",
    "#country-learning-hub .cbe-learning-right{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:10px!important;margin-top:12px!important}",
    "#country-learning-hub .cbe-learning-panel{background:#fff1b7!important;border:1px solid #efce65!important;border-radius:8px!important}",
    "#country-learning-hub .cbe-learning-panel h3{font-size:15px!important;color:#172536!important}",
    "#country-learning-hub .cbe-learning-links a{font-size:12px!important;padding:8px 3px!important;color:#17344b!important}",
    "#gsCountry .gs-section,#gsCountry .gs-country-layout>.gs-main-content>.gs-panel{margin-bottom:10px!important}",
    "#gsCountry a{overflow-wrap:anywhere}",
    "@media(max-width:900px){#gsCountry .gs-country-layout{grid-template-columns:180px minmax(0,1fr)!important}#country-learning-hub .cbe-learning-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important}}",
    "@media(max-width:640px){#gsCountry{padding:8px!important}#gsCountry .gs-country-layout{grid-template-columns:minmax(0,1fr)!important}#gsCountry .gs-side{position:relative!important;top:auto!important;max-height:none!important}#gsCountry .gs-side nav{grid-template-columns:repeat(2,minmax(0,1fr))!important}#gsCountry .gs-country-portal-nav{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important}#gsCountry .gs-country-portal-nav a{justify-content:center!important;text-align:center!important;min-width:0!important}#country-learning-hub .cbe-learning-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:7px!important}#country-learning-hub .cbe-learning-card{grid-template-columns:32px minmax(0,1fr)!important;padding:9px!important;min-height:120px!important}#country-learning-hub .cbe-learning-icon{width:30px!important;height:30px!important;font-size:17px!important}#country-learning-hub .cbe-learning-card strong{font-size:12px!important}#country-learning-hub .cbe-learning-description{font-size:10px!important}#country-learning-hub .cbe-learning-right{grid-template-columns:1fr!important}}",
    "@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}#country-learning-hub .cbe-learning-card{transition:none!important}}"
    "#gsCountry .gs-country-head{background:#fff1ad!important;color:#172536!important;border:1px solid #f0c84a!important;border-radius:9px!important;box-shadow:0 2px 7px rgba(75,54,0,.12)!important;min-height:0!important;padding:16px!important}",
    "#gsCountry .gs-country-head h1,#gsCountry .gs-country-head .gs-muted{color:#172536!important;text-shadow:none!important}",
    "#gsCountry .gs-country-learning-dashboard{margin:0 0 12px!important;padding:0!important;overflow:visible!important;background:transparent!important;box-shadow:none!important}",
    "#gsCountry .gs-country-learning-flag-strip,#gsCountry .gs-country-learning-topbar,#gsCountry .gs-country-learning-hero{display:none!important}",
    "#gsCountry .gs-country-learning-body{display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:10px!important;padding:0!important;background:transparent!important}",
    "#gsCountry .gs-country-learning-left{display:contents!important}",
    "#gsCountry .gs-learning-grid{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:10px!important}",
    "#gsCountry .gs-learning-card{display:grid!important;grid-template-columns:38px minmax(0,1fr)!important;grid-template-rows:auto auto auto!important;column-gap:9px!important;min-height:120px!important;padding:12px!important;background:#fff1b7!important;border:1px solid #efce65!important;border-radius:8px!important;box-shadow:0 2px 5px rgba(80,60,0,.10)!important}",
    "#gsCountry .gs-learning-icon{grid-row:1/4!important;width:34px!important;height:34px!important;margin:0!important;font-size:19px!important;border-radius:7px!important}",
    "#gsCountry .gs-learning-card strong{font-size:13px!important;color:#172536!important}",
    "#gsCountry .gs-learning-description{margin-top:5px!important;color:#293b4a!important;font-size:11px!important}",
    "#gsCountry .gs-learning-cta{margin-top:6px!important;color:#075b93!important;font-size:10px!important}",
    "#gsCountry .gs-country-learning-right{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:10px!important}",
    "#gsCountry .gs-learning-side-panel{background:#fff1b7!important;border:1px solid #efce65!important;border-radius:8px!important;box-shadow:none!important}",
    "#gsCountry .gs-learning-side-heading{padding:12px!important}",
    "#gsCountry .gs-learning-side-heading h3{font-size:14px!important;color:#172536!important}",
    "#gsCountry .gs-learning-side-links a{font-size:11px!important;padding:8px 3px!important}",
    "@media(max-width:900px){#gsCountry .gs-country-layout{grid-template-columns:180px minmax(0,1fr)!important}#gsCountry .gs-learning-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important}}",
    "@media(max-width:640px){#gsCountry .gs-country-layout{grid-template-columns:minmax(0,1fr)!important}#gsCountry .gs-side{position:relative!important;top:auto!important;max-height:none!important}#gsCountry .gs-side nav{grid-template-columns:repeat(2,minmax(0,1fr))!important}#gsCountry .gs-country-portal-nav{grid-template-columns:repeat(2,minmax(0,1fr))!important}#gsCountry .gs-country-portal-nav a{min-width:0!important}#gsCountry .gs-learning-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:7px!important}#gsCountry .gs-learning-card{grid-template-columns:30px minmax(0,1fr)!important;min-height:115px!important;padding:9px!important}#gsCountry .gs-learning-icon{width:28px!important;height:28px!important;font-size:16px!important}#gsCountry .gs-learning-card strong{font-size:11px!important}#gsCountry .gs-learning-description{font-size:9px!important}#gsCountry .gs-country-learning-right{grid-template-columns:1fr!important}}",
  ].join("\n");
  var style = document.createElement("style");
  style.id = id;
  style.textContent = css;
  document.head.appendChild(style);
})();