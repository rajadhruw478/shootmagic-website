(function () {
  "use strict";

  const languages = [
    { code: "en", label: "English", name: "English" },
    { code: "hi", label: "हिन्दी", name: "Hindi" },
    { code: "hinglish", label: "Hinglish", name: "Hinglish" },
    { code: "bn", label: "বাংলা", name: "Bengali" },
    { code: "gu", label: "ગુજરાતી", name: "Gujarati" },
    { code: "ur", label: "اردو", name: "Urdu" },
    { code: "mr", label: "मराठी", name: "Marathi" },
    { code: "te", label: "తెలుగు", name: "Telugu" },
    { code: "ta", label: "தமிழ்", name: "Tamil" },
    { code: "ml", label: "മലയാളം", name: "Malayalam" },
    { code: "kn", label: "ಕನ್ನಡ", name: "Kannada" },
    { code: "pa", label: "ਪੰਜਾਬੀ", name: "Punjabi" },
    { code: "as", label: "অসমীয়া", name: "Assamese" }
  ];

  const languageByCode = new Map(languages.map(language => [language.code, language]));
  const translateUrl = "https://translate.googleapis.com/translate_a/single";
  const cacheKey = "shootmagic-translation-cache-v1";
  const appliedText = new WeakMap();
  const appliedAttributes = new WeakMap();
  const menu = document.createElement("div");
  const status = document.createElement("p");
  const switcher = document.createElement("div");
  const headerTools = document.createElement("div");
  const button = document.createElement("button");
  const currentLabel = document.createElement("span");
  let activeLanguage = "en";
  let pendingEntries = [];
  let pendingTimer;

  function getSavedLanguage() {
    try {
      const saved = localStorage.getItem("shootmagic-language");
      if (languageByCode.has(saved)) return saved;
    } catch (error) {
      console.warn("Could not read the saved language preference.", error);
    }
    return "en";
  }

  function announce(message) {
    status.textContent = message;
    status.hidden = !message;
    button.classList.toggle("has-error", Boolean(message && /unavailable|could not|failed/i.test(message)));
  }

  function updateActiveLanguage(code) {
    activeLanguage = code;
    const language = languageByCode.get(code) || languages[0];
    currentLabel.textContent = language.name;
    button.setAttribute("aria-label", "Choose language. Current language: " + language.name);
    menu.querySelectorAll("[data-language]").forEach(option => {
      const selected = option.dataset.language === code;
      option.setAttribute("aria-checked", String(selected));
      option.classList.toggle("is-selected", selected);
    });
    document.documentElement.lang = code === "hinglish" ? "hi-Latn" : code;
    document.documentElement.dir = code === "ur" ? "rtl" : "ltr";
  }

  function storageGet(key) {
    try {
      return localStorage.getItem(key);
    } catch (error) {
      console.warn("Could not read the saved translation data.", error);
      return null;
    }
  }

  function storageSet(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (error) {
      console.warn("Could not save translation data in browser storage.", error);
    }
  }

  function loadCache() {
    try {
      return JSON.parse(storageGet(cacheKey) || "{}");
    } catch (error) {
      console.warn("The saved translation cache is invalid and will be rebuilt.", error);
      return {};
    }
  }

  function shouldSkip(element) {
    return !element || Boolean(element.closest(
      ".language-switcher,.notranslate,[translate='no'],script,style,noscript,svg,pre,code,input,textarea"
    ));
  }

  function createTextEntry(node) {
    if (!node.isConnected || shouldSkip(node.parentElement)) return null;
    const original = node.nodeValue;
    const match = /^(\s*)([\s\S]*?)(\s*)$/.exec(original);
    if (!match || !match[2].trim()) return null;
    return {
      kind: "text",
      node,
      original,
      source: match[2],
      prefix: match[1],
      suffix: match[3]
    };
  }

  function createAttributeEntry(node, attribute) {
    if (!node.isConnected || shouldSkip(node)) return null;
    const original = node.getAttribute(attribute);
    if (!original || !original.trim()) return null;
    return { kind: "attribute", node, attribute, original, source: original };
  }

  function collectInitialEntries() {
    const entries = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      const entry = createTextEntry(node);
      if (entry) entries.push(entry);
    }

    document.querySelectorAll("[alt],[title],[placeholder],[aria-label]").forEach(element => {
      ["alt", "title", "placeholder", "aria-label"].forEach(attribute => {
        if (!element.hasAttribute(attribute)) return;
        const entry = createAttributeEntry(element, attribute);
        if (entry) entries.push(entry);
      });
    });

    const description = document.querySelector('meta[name="description"]');
    const descriptionEntry = description && createAttributeEntry(description, "content");
    if (descriptionEntry) entries.push(descriptionEntry);
    entries.push({ kind: "title", original: document.title, source: document.title });
    return entries;
  }

  function makeBatches(entries) {
    const batches = [];
    let batch = [];
    let length = 0;
    entries.forEach(entry => {
      const cost = entry.source.length + 36;
      if (batch.length && length + cost > 1600) {
        batches.push(batch);
        batch = [];
        length = 0;
      }
      batch.push(entry);
      length += cost;
    });
    if (batch.length) batches.push(batch);
    return batches;
  }

  function parseTranslationResponse(data, markers) {
    if (!Array.isArray(data) || !Array.isArray(data[0])) {
      throw new Error("The translation service returned an unexpected response.");
    }
    const combined = data[0].map(part => part && typeof part[0] === "string" ? part[0] : "").join("");
    const translated = [];
    let cursor = 0;
    markers.forEach((marker, index) => {
      const start = combined.indexOf(marker, cursor);
      if (start < 0) throw new Error("The translated text could not be matched to the page.");
      const contentStart = start + marker.length;
      const next = index + 1 < markers.length ? combined.indexOf(markers[index + 1], contentStart) : combined.length;
      if (next < 0) throw new Error("The translated text could not be matched to the page.");
      translated.push(combined.slice(contentStart, next).replace(/^\s*\n/, "").replace(/\n+$/, ""));
      cursor = next;
    });
    return translated;
  }

  async function translateBatch(entries, target) {
    const batchId = Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    const markers = entries.map((entry, index) => "SMX" + batchId + "N" + index + "QXZ");
    const text = entries.map((entry, index) => markers[index] + "\n" + entry.source).join("\n\n");
    const params = new URLSearchParams({ client: "gtx", sl: "en", tl: target, dt: "t", q: text });
    let lastError;

    for (let attempt = 0; attempt < 3; attempt++) {
      const controller = new AbortController();
      const timeout = window.setTimeout(() => controller.abort(), 12000);
      try {
        const response = await fetch(translateUrl + "?" + params.toString(), { signal: controller.signal });
        if (!response.ok) throw new Error("Translation request failed with status " + response.status + ".");
        const translated = parseTranslationResponse(await response.json(), markers);
        return translated;
      } catch (error) {
        lastError = error;
        if (attempt < 2) await new Promise(resolve => window.setTimeout(resolve, 350 * (attempt + 1)));
      } finally {
        window.clearTimeout(timeout);
      }
    }
    throw lastError || new Error("Translation could not be completed.");
  }

  async function fetchTranslations(entries, language) {
    const target = language === "hinglish" ? "hi" : language;
    const cache = loadCache();
    const cachedBySource = cache[target] && typeof cache[target] === "object" ? cache[target] : {};
    const uniqueSources = Array.from(new Set(entries.map(entry => entry.source)));
    const missing = uniqueSources.filter(source => typeof cachedBySource[source] !== "string");
    const batches = makeBatches(missing.map(source => ({ source })));
    let batchIndex = 0;

    async function worker() {
      while (batchIndex < batches.length) {
        const current = batchIndex++;
        const batch = batches[current];
        const translations = await translateBatch(batch, target);
        batch.forEach((entry, index) => {
          cachedBySource[entry.source] = translations[index];
        });
      }
    }

    await Promise.all(Array.from({ length: Math.min(3, batches.length) }, worker));
    cache[target] = cachedBySource;
    storageSet(cacheKey, JSON.stringify(cache));
    return cachedBySource;
  }

  function romanizeHindi(text) {
    const consonants = {
      "क": "k", "ख": "kh", "ग": "g", "घ": "gh", "ङ": "ng", "च": "ch", "छ": "chh",
      "ज": "j", "झ": "jh", "ञ": "ny", "ट": "t", "ठ": "th", "ड": "d", "ढ": "dh",
      "ण": "n", "त": "t", "थ": "th", "द": "d", "ध": "dh", "न": "n", "प": "p",
      "फ": "ph", "ब": "b", "भ": "bh", "म": "m", "य": "y", "र": "r", "ल": "l",
      "व": "v", "श": "sh", "ष": "sh", "स": "s", "ह": "h", "क़": "q", "ख़": "kh",
      "ग़": "gh", "ज़": "z", "ड़": "r", "ढ़": "rh", "फ़": "f", "य़": "y"
    };
    const vowels = {
      "अ": "a", "आ": "aa", "इ": "i", "ई": "ee", "उ": "u", "ऊ": "oo",
      "ऋ": "ri", "ए": "e", "ऐ": "ai", "ओ": "o", "औ": "au", "ऑ": "o"
    };
    const matras = {
      "ा": "aa", "ि": "i", "ी": "ee", "ु": "u", "ू": "oo", "ृ": "ri",
      "े": "e", "ै": "ai", "ो": "o", "ौ": "au", "ॉ": "o"
    };
    const marks = { "ं": "n", "ँ": "n", "ः": "h", "़": "", "।": ".", "॥": ".." };
    const nuktaForms = { "क": "q", "ख": "kh", "ग": "gh", "ज": "z", "ड": "r", "ढ": "rh", "फ": "f", "य": "y" };
    let result = "";
    let pendingConsonant = -1;
    let lastConsonant = "";
    for (const character of text) {
      if (consonants[character]) {
        pendingConsonant = result.length;
        lastConsonant = character;
        result += consonants[character] + "a";
      } else if (character === "़" && pendingConsonant !== -1) {
        if (nuktaForms[lastConsonant]) result = result.slice(0, pendingConsonant) + nuktaForms[lastConsonant] + "a";
      } else if (matras[character] && pendingConsonant !== -1) {
        result = result.slice(0, -1) + matras[character];
        pendingConsonant = -1;
        lastConsonant = "";
      } else if (character === "्" && pendingConsonant !== -1) {
        result = result.slice(0, -1);
        pendingConsonant = -1;
        lastConsonant = "";
      } else if (vowels[character]) {
        result += vowels[character];
        pendingConsonant = -1;
        lastConsonant = "";
      } else {
        if (character !== "़") {
          result += Object.prototype.hasOwnProperty.call(marks, character) ? marks[character] : character;
          pendingConsonant = -1;
          lastConsonant = "";
        }
      }
    }
    return result;
  }

  function applyEntries(entries, translations, language) {
    const romanize = language === "hinglish";
    entries.forEach(entry => {
      let value = translations[entry.source];
      if (typeof value !== "string") return;
      if (romanize) value = romanizeHindi(value);
      if (entry.kind === "text") {
        if (!entry.node.isConnected || entry.node.nodeValue !== entry.original) return;
        const translated = entry.prefix + value + entry.suffix;
        entry.node.nodeValue = translated;
        appliedText.set(entry.node, translated);
      } else if (entry.kind === "attribute") {
        if (!entry.node.isConnected || entry.node.getAttribute(entry.attribute) !== entry.original) return;
        entry.node.setAttribute(entry.attribute, value);
        let attributes = appliedAttributes.get(entry.node);
        if (!attributes) {
          attributes = new Map();
          appliedAttributes.set(entry.node, attributes);
        }
        attributes.set(entry.attribute, value);
      } else if (entry.kind === "title" && document.title === entry.original) {
        document.title = value;
      }
    });
  }

  async function translateEntries(entries, language) {
    if (!entries.length) return;
    const translations = await fetchTranslations(entries, language);
    applyEntries(entries, translations, language);
  }

  function queueDynamicEntry(entry) {
    if (!entry) return;
    pendingEntries.push(entry);
    window.clearTimeout(pendingTimer);
    pendingTimer = window.setTimeout(async () => {
      const entries = pendingEntries;
      pendingEntries = [];
      try {
        await translateEntries(entries, activeLanguage);
      } catch (error) {
        console.error("Could not translate updated page content.", error);
        announce("Some updated text could not be translated. Please reload or choose English.");
      }
    }, 250);
  }

  function observeDynamicContent() {
    const observer = new MutationObserver(records => {
      records.forEach(record => {
        if (record.type === "characterData") {
          if (record.target.nodeValue === appliedText.get(record.target)) return;
          queueDynamicEntry(createTextEntry(record.target));
        } else if (record.type === "childList") {
          record.addedNodes.forEach(added => {
            if (added.nodeType === Node.TEXT_NODE) {
              queueDynamicEntry(createTextEntry(added));
            } else if (added.nodeType === Node.ELEMENT_NODE && !shouldSkip(added)) {
              const walker = document.createTreeWalker(added, NodeFilter.SHOW_TEXT);
              let textNode;
              while ((textNode = walker.nextNode())) queueDynamicEntry(createTextEntry(textNode));
            }
          });
        } else if (record.type === "attributes" && record.attributeName) {
          const previous = appliedAttributes.get(record.target);
          if (previous && record.target.getAttribute(record.attributeName) === previous.get(record.attributeName)) return;
          queueDynamicEntry(createAttributeEntry(record.target, record.attributeName));
        }
      });
    });
    observer.observe(document.body, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: ["alt", "aria-label", "placeholder", "title"]
    });
  }

  async function translatePage() {
    announce("Translating page…");
    button.setAttribute("aria-busy", "true");
    try {
      const entries = collectInitialEntries();
      await translateEntries(entries, activeLanguage);
      button.setAttribute("aria-busy", "false");
      announce(activeLanguage === "hinglish" ? "Hinglish uses Romanized Hindi." : "");
      observeDynamicContent();
    } catch (error) {
      button.setAttribute("aria-busy", "false");
      console.error("Could not translate the page.", error);
      announce("Translation is unavailable right now. The page remains in English.");
    }
  }

  function saveLanguage(code) {
    try {
      localStorage.setItem("shootmagic-language", code);
    } catch (error) {
      console.warn("Could not save the language preference.", error);
    }
  }

  function positionMenu() {
    const switcherLeft = switcher.getBoundingClientRect().left;
    const menuWidth = menu.getBoundingClientRect().width;
    const availableRight = document.documentElement.clientWidth - switcherLeft;
    if (availableRight >= menuWidth) {
      menu.style.left = "0";
      menu.style.right = "auto";
    } else {
      menu.style.left = "auto";
      menu.style.right = "0";
    }
  }

  function changeLanguage(code) {
    if (!languageByCode.has(code)) return;
    menu.hidden = true;
    button.setAttribute("aria-expanded", "false");
    if (code === activeLanguage && (status.hidden || status.textContent === "Hinglish uses Romanized Hindi.")) return;
    saveLanguage(code);
    window.location.reload();
  }

  function createSwitcher() {
    const themeToggle = document.querySelector(".theme-toggle");
    if (!themeToggle) return;

    switcher.className = "language-switcher notranslate";
    switcher.setAttribute("translate", "no");
    headerTools.className = "header-tools";
    button.type = "button";
    button.className = "language-toggle";
    button.setAttribute("aria-haspopup", "menu");
    button.setAttribute("aria-expanded", "false");
    button.setAttribute("aria-controls", "shootmagic-language-menu");
    button.innerHTML = '<i class="bi bi-globe2" aria-hidden="true"></i>';
    currentLabel.className = "language-current";
    button.appendChild(currentLabel);

    menu.className = "language-menu";
    menu.id = "shootmagic-language-menu";
    menu.setAttribute("role", "menu");
    menu.setAttribute("aria-label", "Choose a language");
    menu.hidden = true;

    const heading = document.createElement("span");
    heading.className = "language-menu-heading";
    heading.textContent = "Language";
    menu.appendChild(heading);

    languages.forEach(language => {
      const option = document.createElement("button");
      option.type = "button";
      option.className = "language-option";
      option.dataset.language = language.code;
      option.textContent = language.label;
      option.setAttribute("role", "menuitemradio");
      option.setAttribute("aria-checked", "false");
      option.addEventListener("click", () => changeLanguage(language.code));
      menu.appendChild(option);
    });

    const credit = document.createElement("a");
    credit.className = "language-credit";
    credit.href = "https://translate.google.com/";
    credit.target = "_blank";
    credit.rel = "noopener noreferrer";
    credit.setAttribute("role", "menuitem");
    credit.textContent = "Powered by Google Translate";
    menu.appendChild(credit);

    status.className = "language-status";
    status.id = "shootmagic-language-status";
    status.setAttribute("role", "status");
    status.setAttribute("aria-live", "polite");
    status.hidden = true;
    menu.appendChild(status);
    button.setAttribute("aria-describedby", status.id);

    button.addEventListener("click", () => {
      menu.hidden = !menu.hidden;
      button.setAttribute("aria-expanded", String(!menu.hidden));
      if (!menu.hidden) {
        positionMenu();
        menu.querySelector(".is-selected")?.focus();
      }
    });

    menu.addEventListener("keydown", event => {
      const options = Array.from(menu.querySelectorAll(".language-option"));
      const currentIndex = options.indexOf(document.activeElement);
      let nextIndex = currentIndex;
      if (event.key === "Escape") {
        menu.hidden = true;
        button.setAttribute("aria-expanded", "false");
        button.focus();
        return;
      }
      if (event.key === "ArrowDown") nextIndex = (currentIndex + 1) % options.length;
      else if (event.key === "ArrowUp") nextIndex = (currentIndex - 1 + options.length) % options.length;
      else if (event.key === "Home") nextIndex = 0;
      else if (event.key === "End") nextIndex = options.length - 1;
      else return;
      event.preventDefault();
      options[nextIndex].focus();
    });

    document.addEventListener("click", event => {
      if (!switcher.contains(event.target) && !menu.hidden) {
        menu.hidden = true;
        button.setAttribute("aria-expanded", "false");
      }
    });
    window.addEventListener("resize", () => {
      if (!menu.hidden) positionMenu();
    });

    switcher.append(button, menu);
    const header = themeToggle.parentNode;
    header.insertBefore(headerTools, themeToggle);
    headerTools.append(themeToggle, switcher);
    updateActiveLanguage(activeLanguage);
  }

  activeLanguage = getSavedLanguage();
  createSwitcher();
  if (activeLanguage !== "en") {
    updateActiveLanguage(activeLanguage);
    translatePage();
  }
})();
