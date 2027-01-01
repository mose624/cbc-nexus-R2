/* CBE Nexus multilingual switcher
 * Whole-page browser translation powered by Google Translate's website widget.
 * Original English content remains the source; machine translations are not certified.
 */
(function () {
  "use strict";
  if (window.__CBE_NEXUS_I18N__) return;
  window.__CBE_NEXUS_I18N__ = true;

  const languages = [
    ["en", "🇬🇧 English"], ["sw", "🇰🇪 Kiswahili"], ["fr", "🇫🇷 Français"],
    ["zh-CN", "🇨🇳 中文（简体）"], ["zh-TW", "🇹🇼 中文（繁體）"], ["ja", "🇯🇵 日本語"],
    ["ar", "🇸🇦 العربية"], ["es", "🇪🇸 Español"], ["pt", "🇵🇹 Português"],
    ["de", "🇩🇪 Deutsch"], ["hi", "🇮🇳 हिन्दी"], ["ko", "🇰🇷 한국어"],
    ["it", "🇮🇹 Italiano"], ["ru", "🇷🇺 Русский"], ["nl", "🇳🇱 Nederlands"],
    ["af", "Afrikaans"], ["sq", "Shqip"], ["am", "አማርኛ"], ["hy", "Հայերեն"],
    ["az", "Azərbaycanca"], ["eu", "Euskara"], ["be", "Беларуская"],
    ["bn", "বাংলা"], ["bs", "Bosanski"], ["bg", "Български"], ["my", "မြန်မာ"],
    ["ca", "Català"], ["hr", "Hrvatski"], ["cs", "Čeština"], ["da", "Dansk"],
    ["et", "Eesti"], ["tl", "Filipino"], ["fi", "Suomi"], ["gl", "Galego"],
    ["ka", "ქართული"], ["el", "Ελληνικά"], ["gu", "ગુજરાતી"], ["ht", "Kreyòl ayisyen"],
    ["ha", "Hausa"], ["he", "עברית"], ["hu", "Magyar"], ["is", "Íslenska"],
    ["id", "Bahasa Indonesia"], ["ga", "Gaeilge"], ["jv", "Basa Jawa"],
    ["kn", "ಕನ್ನಡ"], ["kk", "Қазақша"], ["km", "ខ្មែរ"], ["lo", "ລາວ"],
    ["lv", "Latviešu"], ["lt", "Lietuvių"], ["mk", "Македонски"], ["mg", "Malagasy"],
    ["ms", "Bahasa Melayu"], ["ml", "മലയാളം"], ["mr", "मराठी"], ["mn", "Монгол"],
    ["ne", "नेपाली"], ["no", "Norsk"], ["fa", "فارسی"], ["pl", "Polski"],
    ["pa", "ਪੰਜਾਬੀ"], ["ro", "Română"], ["sr", "Српски"], ["si", "සිංහල"],
    ["sk", "Slovenčina"], ["sl", "Slovenščina"], ["so", "Soomaali"],
    ["su", "Basa Sunda"], ["sv", "Svenska"], ["ta", "தமிழ்"], ["te", "తెలుగు"],
    ["th", "ไทย"], ["tr", "Türkçe"], ["uk", "Українська"], ["ur", "اردو"],
    ["uz", "Oʻzbekcha"], ["vi", "Tiếng Việt"], ["cy", "Cymraeg"],
    ["xh", "isiXhosa"], ["yo", "Yorùbá"], ["zu", "isiZulu"],
    ["arz", "مصرى (Egyptian Arabic)"], ["as", "অসমীয়া"], ["ast", "Asturianu"],
    ["ay", "Aymar aru"], ["ban", "Basa Bali"], ["bcl", "Bikol Central"],
    ["be-tarask", "Беларуская (тарашкевіца)"], ["bew", "Betawi"], ["ceb", "Cebuano"],
    ["ckb", "کوردی (Sorani)"], ["diq", "Zazaki"], ["dv", "ދިވެހިބަސް"],
    ["eo", "Esperanto"], ["fur", "Furlan"], ["gn", "Avañe'ẽ"],
    ["iba", "Jaku Iban"], ["ilo", "Ilokano"], ["kaa", "Qaraqalpaqsha"],
    ["ks", "کٲشُر"], ["ku", "Kurdî"], ["lez", "Лезги"],
    ["lij", "Ligure"], ["mi", "Māori"], ["mni-Mtei", "ꯃꯤꯇꯩ ꯂꯣꯟ"],
    ["nqo", "ߒߞߏ"], ["pap", "Papiamentu"], ["pnb", "پنجابی (Shahmukhi)"],
    ["qu", "Runa Simi"], ["rmy", "Romani čhib"], ["sat", "ᱥᱟᱱᱛᱟᱲᱤ"],
    ["sco", "Scots"], ["sd", "سنڌي"], ["sh", "Srpskohrvatski"],
    ["shi", "Taclḥit"], ["ti", "ትግርኛ"], ["tk", "Türkmençe"],
    ["tt", "Татарча"], ["tum", "ChiTumbuka"], ["ug", "ئۇيغۇرچە"],
    ["vec", "Vèneto"], ["wuu", "吴语"], ["xmf", "მარგალური"],
    ["za", "Vahcuengh"], ["zgh", "Tamazight"], ["yue", "粵語"]
  ];
  const included = languages.map(item => item[0]).filter(code => code !== "en").join(",");
  const savedKey = "cbe-nexus-language";
  const currentPath = location.pathname || "/";
  if (/^\/admin(?:[-/]|$)|admin-console|admin-login/i.test(currentPath)) return;

  function addStyles() {
    if (document.getElementById("cbe-i18n-styles")) return;
    const style = document.createElement("style");
    style.id = "cbe-i18n-styles";
    style.textContent = [
      "#cbe-language-control{position:fixed;z-index:2147483000;top:10px;right:12px;display:flex;align-items:center;gap:4px;padding:3px 6px;background:#facc15;border:1px solid #eab308;border-radius:999px;box-shadow:0 2px 8px rgba(15,23,42,.16);font:600 11px/1.1 system-ui,-apple-system,Segoe UI,sans-serif;color:#332400;max-width:min(205px,calc(100vw - 20px))}",
      "#cbe-language-control label{white-space:nowrap;font-size:12px}#cbe-language-select{max-width:142px;min-width:0;border:0;background:transparent;color:#332400;font:600 11px system-ui;outline-offset:2px;cursor:pointer}",
      "#cbe-language-control select option{font-size:13px}#cbe-language-status{position:absolute;top:calc(100% + 5px);right:0;background:#fff;border:1px solid #dbe5ef;border-radius:8px;padding:5px 8px;font-size:11px;font-weight:500;white-space:normal;width:230px;box-shadow:0 2px 8px rgba(15,23,42,.1);display:none}",
      "#cbe-language-control[data-status='error'] #cbe-language-status,#cbe-language-control[data-status='loading'] #cbe-language-status{display:block}",
      "#cbe-google-translate-host{position:absolute!important;left:-10000px!important;top:auto!important;width:1px!important;height:1px!important;overflow:hidden!important}",
      ".goog-te-banner-frame.skiptranslate{display:none!important}body{top:0!important}.goog-te-gadget{font-size:0!important}.goog-logo-link{display:none!important}",
      "@media(max-width:600px){#cbe-language-control{top:8px;right:8px;padding:3px 5px;gap:3px;font-size:10px;max-width:min(180px,calc(100vw - 16px))}#cbe-language-control label{font-size:11px}#cbe-language-select{max-width:120px;font-size:10px}}"
    ].join("");
    document.head.appendChild(style);
  }

  function setStatus(status, message) {
    const control = document.getElementById("cbe-language-control");
    if (!control) return;
    control.dataset.status = status || "";
    const node = document.getElementById("cbe-language-status");
    if (node) node.textContent = message || "";
  }

  function selectLanguage(code, persist) {
    const select = document.querySelector("#cbe-language-select");
    if (select) select.value = code;
    if (persist !== false) {
      try { localStorage.setItem(savedKey, code); } catch (_) {}
    }
    if (code === "en") {
      try { document.cookie = "googtrans=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/"; } catch (_) {}
      try { document.cookie = "googtrans=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;domain=" + location.hostname; } catch (_) {}
      location.reload();
      return;
    }
    const combo = document.querySelector(".goog-te-combo");
    if (combo) {
      combo.value = code;
      combo.dispatchEvent(new Event("change", { bubbles: true }));
      setStatus("ready", "Machine translation is active. Some specialist education terms may need review.");
    } else {
      setStatus("loading", "Loading translation service…");
      window.__CBE_NEXUS_PENDING_LANGUAGE__ = code;
    }
  }

  function initGoogleTranslate() {
    if (!window.google || !google.translate || !google.translate.TranslateElement) return;
    try {
      new google.translate.TranslateElement({
        pageLanguage: "en",
        includedLanguages: included,
        autoDisplay: false,
        multilanguagePage: true
      }, "cbe-google-translate-host");
      const pending = window.__CBE_NEXUS_PENDING_LANGUAGE__;
      const stored = (() => { try { return localStorage.getItem(savedKey); } catch (_) { return null; } })();
      const desired = pending || stored || "en";
      if (desired !== "en") {
        let attempts = 0;
        const timer = setInterval(() => {
          const combo = document.querySelector(".goog-te-combo");
          if (combo) {
            clearInterval(timer);
            selectLanguage(desired, false);
          } else if (++attempts > 30) {
            clearInterval(timer);
            setStatus("error", "The translation service did not load. Please try again later.");
          }
        }, 250);
      } else {
        setStatus("ready", "");
      }
    } catch (error) {
      setStatus("error", "Translation could not be started. Please try again later.");
    }
  }

  function mount() {
    if (!document.body || document.getElementById("cbe-language-control")) return;
    addStyles();
    const control = document.createElement("div");
    control.id = "cbe-language-control";
    control.setAttribute("aria-label", "Website language");
    const label = document.createElement("label");
    label.htmlFor = "cbe-language-select";
    label.textContent = "🌐";
    label.title = "Change language";
    const select = document.createElement("select");
    select.id = "cbe-language-select";
    select.setAttribute("aria-label", "Select website language");
    languages.forEach(([code, name]) => {
      const option = document.createElement("option");
      option.value = code;
      option.textContent = name;
      select.appendChild(option);
    });
    let stored = "en";
    try { stored = localStorage.getItem(savedKey) || "en"; } catch (_) {}
    if (!languages.some(item => item[0] === stored)) stored = "en";
    select.value = stored;
    select.addEventListener("change", () => selectLanguage(select.value, true));
    const status = document.createElement("span");
    status.id = "cbe-language-status";
    status.setAttribute("role", "status");
    status.setAttribute("aria-live", "polite");
    control.append(label, select, status);
    document.body.appendChild(control);
    const host = document.createElement("div");
    host.id = "cbe-google-translate-host";
    host.setAttribute("aria-hidden", "true");
    document.body.appendChild(host);
    if (stored !== "en") setStatus("loading", "Loading translation service…");
  }

  window.googleTranslateElementInit = initGoogleTranslate;
  function loadGoogleScript() {
    if (document.querySelector('script[data-cbe-google-translate]')) return;
    const script = document.createElement("script");
    script.src = "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
    script.async = true;
    script.dataset.cbeGoogleTranslate = "true";
    script.onerror = () => setStatus("error", "Translation service is unavailable. Check your connection and try again.");
    document.head.appendChild(script);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => { mount(); loadGoogleScript(); }, { once: true });
  } else {
    mount();
    loadGoogleScript();
  }
})();
