(function () {
  "use strict";

  const languages = [
    { code: "en", label: "English", name: "English" },
    { code: "hinglish", label: "Hinglish", name: "Hinglish" },
    { code: "hi", label: "हिन्दी", name: "Hindi" },
    { code: "bn", label: "বাংলা", name: "Bengali" },
    { code: "gu", label: "ગુજરાતી", name: "Gujarati" },
    { code: "ur", label: "اردو", name: "Urdu" },
    { code: "mr", label: "मराठी", name: "Marathi" },
    { code: "te", label: "తెలుగు", name: "Telugu" },
    { code: "ta", label: "தமிழ்", name: "Tamil" },
    { code: "ml", label: "മലയാളം", name: "Malayalam" },
    { code: "kn", label: "ಕನ್ನಡ", name: "Kannada" },
    { code: "pa", label: "ਪੰਜਾਬੀ", name: "Punjabi" }
  ];

  const languageByCode = new Map(languages.map(language => [language.code, language]));
  const translateUrl = "https://translate.googleapis.com/translate_a/single";
  const cacheKey = "shootmagic-translation-cache-v2";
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
      ".language-switcher,.notranslate,[translate='no'],.brand-name,.logo,script,style,noscript,svg,pre,code,input,textarea"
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
    const filtered = language === "hinglish" ? entries.filter(entry => !keepEnglishInHinglish(entry.source)) : entries;
    const cache = loadCache();
    const cachedBySource = cache[target] && typeof cache[target] === "object" ? cache[target] : {};
    const uniqueSources = Array.from(new Set(filtered.map(entry => entry.source)));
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

  function keepEnglishInHinglish(source) {
    const trimmed = source.trim();
    if (!trimmed) return true;
    if (/^[₹$+\d\s.,:%/×–—\-•·()]+$/.test(trimmed)) return true;
    const exactTerms = new Set([
      "Shootmagic", "Album Maxx", "Shootmagic Album", "Maxx 2027", "Shootmagic Album Maxx 2027",
      "MotionBook", "Shootmagic MotionBook", "Shootmagic PDF Converter", "Shootmagic AI Studio",
      "Products", "Price", "Gallery", "Downloads", "Connect", "Contact Us", "About",
      "Privacy Policy", "Portfolio", "Light", "Dark", "Solo", "Solo Plus", "Studio", "Studio Plus",
      "Monthly Startup", "Yearly Professional", "Monthly Lab Pack", "Yearly Lab Pack",
      "Photographer", "Lab", "Buy Now", "Request Trial", "Claim Christmas Offer", "Claim Yearly Offer",
      "See Plans", "See All Plans", "Open MotionBook", "View Details", "All Products", "Coming Soon",
      "AI Automation", "Fast Workflow", "Easy to Use", "Works with Photoshop", "3D Flipbook",
      "Lifetime Client Link", "CHRISTMAS OFFER", "MERRY CHRISTMAS", "WINDOWS WORKFLOW",
      "Adobe Photoshop", "WhatsApp", "Auto Album", "One Click", "Special Pages", "PDF Create",
      "King Akash Dhruw", "Bilaspur, C.G.", "Bhilai, C.G.", "Balaghat, M.P."
    ]);
    if (exactTerms.has(trimmed)) return true;
    // Keep short UI labels/pills/chips (1-4 words without sentence punctuation) in clean English.
    const words = trimmed.split(/\s+/);
    if (words.length <= 4 && !/[.!?]/.test(trimmed) && /^(?=.*[A-Za-z])[A-Za-z0-9₹+\-–—./•·&%,:\s]+$/.test(trimmed)) {
      return true;
    }
    return false;
  }

  function applyHinglishTerms(hindi) {
    const replacements = [
      [/शूटमैजिक/g, "Shootmagic"],
      [/एल्बम\s+मैक्स/g, "Album Maxx"],
      [/मोशनबुक|मोशन\s+बुक/g, "MotionBook"],
      [/एडोब\s+फ़ोटोशॉप|एडोब\s+फोटोशॉप/g, "Adobe Photoshop"],
      [/फ़ोटोशॉप|फोटोशॉप/g, "Photoshop"],
      [/विंडोज़|विंडोज/g, "Windows"],
      [/व्हाट्सएप|व्हाट्सऐप/g, "WhatsApp"],
      [/फ़्लिपबुक|फ्लिपबुक/g, "Flipbook"],
      [/सॉफ़्टवेयर|सॉफ्टवेयर/g, "software"],
      [/क्रिसमस\s+ऑफ़र|क्रिसमस\s+ऑफर/g, "Christmas Offer"],
      [/क्रिसमस/g, "Christmas"],
      [/मैरी\s+क्रिसमस/g, "Merry Christmas"],
      [/वेडिंग\s+एल्बम|शादी\s+के\s+एल्बम|शादी\s+का\s+एल्बम/g, "wedding album"],
      [/एल्बम\s+डिज़ाइनर|एल्बम\s+डिजाइनर/g, "album designer"],
      [/एल्बम/g, "album"],
      [/फ़ोटोग्राफ़रों|फोटोग्राफरों/g, "photographers"],
      [/फ़ोटोग्राफ़र|फोटोग्राफर/g, "photographer"],
      [/डिज़ाइनरों|डिजाइनरों/g, "designers"],
      [/डिज़ाइनर|डिजाइनर/g, "designer"],
      [/डिज़ाइनिंग|डिजाइनिंग/g, "designing"],
      [/डिज़ाइन|डिजाइन/g, "design"],
      [/ऑटोमेशन/g, "automation"],
      [/स्वचालित/g, "automatic"],
      [/वर्कफ़्लो|वर्कफ्लो/g, "workflow"],
      [/टेम्पलेट्स|टेम्पलेट|टेम्प्लेट्स|टेम्प्लेट/g, "templates"],
      [/क्रेडिट्स|क्रेडिट/g, "credits"],
      [/कॉइन्स|कॉइन/g, "coins"],
      [/क्लाइंट्स|क्लाइंट/g, "clients"],
      [/ग्राहकों/g, "clients"],
      [/ग्राहक/g, "client"],
      [/लाइफ़टाइम|लाइफटाइम|आजीवन|जीवन\s+भर/g, "lifetime"],
      [/लाइसेंस/g, "license"],
      [/सदस्यता/g, "plan"],
      [/योजनाएं|योजनाएँ/g, "plans"],
      [/योजना/g, "plan"],
      [/पीडीएफ|पीडीऍफ़/g, "PDF"],
      [/पीसी/g, "PC"],
      [/क्यूआर/g, "QR"],
      [/लिंक/g, "link"],
      [/स्क्रीन/g, "screen"],
      [/डेस्कटॉप/g, "desktop"],
      [/मोबाइल/g, "mobile"],
      [/बैकग्राउंड/g, "background"],
      [/क्लिपआर्ट/g, "clipart"],
      [/वॉटरमार्क/g, "watermark"],
      [/गुणवत्ता/g, "quality"],
      [/डाउनलोड/g, "download"],
      [/इंस्टॉल|स्थापना/g, "install"],
      [/सेटअप/g, "setup"],
      [/एक्टिवेशन|सक्रियण/g, "activation"],
      [/पेशेवर/g, "professional"],
      [/डिजिटल/g, "digital"],
      [/प्रिव्यू|पूर्वावलोकन/g, "preview"],
      [/फ़ीचर्स|फीचर्स|विशेषताएं|विशेषताएँ/g, "features"],
      [/निःशुल्क|मुफ्त|मुफ़्त/g, "free"],
      [/परीक्षण|ट्रायल/g, "trial"],
      [/डेमो/g, "demo"],
      [/गैलरी/g, "gallery"],
      [/पोर्टफोलियो/g, "portfolio"],
      [/सहायता|समर्थन/g, "support"],
      [/संपर्क/g, "contact"],
      [/जानकारी|विवरण/g, "details"],
      [/संपूर्ण/g, "complete"],
      [/सहजता\s+से/g, "smoothly"],
      [/उपयोग/g, "use"],
      [/3डी|3-डी/g, "3D"],
      [/कंप्यूटरों|कंप्यूटर/g, "computer"],
      [/तुरंत/g, "instantly"],
      [/कृपया/g, "please"],
      [/उपलब्ध/g, "available"],
      [/ब्राउज़िंग|ब्राउज़/g, "browse"],
      [/शेयर|साझा/g, "share"],
      [/खरीदें/g, "buy"],
      [/प्रक्रिया/g, "process"],
      [/आवश्यकताएं|आवश्यकताएँ/g, "requirements"],
      [/पृष्ठों/g, "pages"],
      [/पृष्ठ|पेज/g, "page"],
      [/तस्वीरें|तस्वीरों|फ़ोटो|फोटो/g, "photos"],
      [/छवियों|छवि/g, "images"],
      [/फ़ोल्डर|फोल्डर/g, "folder"],
      [/फ़ाइलें|फाइलें|फ़ाइल|फाइल/g, "files"],
      [/मिनटों/g, "minutes"],
      [/घंटों/g, "hours"],
      [/महीने|माह/g, "month"],
      [/साल|वर्ष/g, "year"],
      [/जीबी/g, "GB"],
      [/ऑफ़र|ऑफर/g, "offer"],
      [/छूट/g, "discount"],
      [/कीमत|मूल्य/g, "price"],
      [/जीएसटी/g, "GST"]
    ];
    let out = hindi;
    for (const [pattern, replacement] of replacements) {
      out = out.replace(pattern, replacement);
    }
    return out;
  }

  function romanizeHindiWord(word) {
    if (!/[\u0900-\u097F]/.test(word)) return word;
    const overrides = {
      "है": "hai", "हैं": "hain", "हूँ": "hoon", "हूं": "hoon", "हो": "ho", "था": "tha", "थे": "the", "थी": "thi",
      "में": "mein", "से": "se", "को": "ko", "का": "ka", "के": "ke", "की": "ki", "पर": "par", "तक": "tak",
      "और": "aur", "या": "ya", "नहीं": "nahin", "ना": "na", "भी": "bhi", "ही": "hi", "तो": "to",
      "यह": "yeh", "ये": "ye", "वह": "woh", "वे": "we", "इस": "is", "उस": "us", "इन": "in", "उन": "un",
      "आप": "aap", "आपका": "aapka", "आपके": "aapke", "आपकी": "aapki", "हम": "hum", "हमारा": "humara", "हमारे": "humare", "हमारी": "humari",
      "लिए": "liye", "साथ": "saath", "बाद": "baad", "पहले": "pehle", "अंदर": "andar", "बाहर": "baahar", "ऊपर": "upar", "नीचे": "neeche",
      "क्या": "kya", "क्यों": "kyun", "कैसे": "kaise", "कब": "kab", "कहाँ": "kahan", "कौन": "kaun", "कितना": "kitna", "कितने": "kitne",
      "करें": "karein", "करने": "karne", "करना": "karna", "करता": "karta", "करती": "karti", "करते": "karte", "किया": "kiya", "कर": "kar",
      "बनाएं": "banaayein", "बनाएँ": "banaayein", "बनाने": "banaane", "बनाना": "banaana", "बनाया": "banaya", "बना": "bana",
      "बदलें": "badlein", "खोलें": "kholein", "जानें": "jaanein", "मिलें": "milein", "उठाएं": "uthaayein", "उठाएँ": "uthaayein",
      "चुनें": "chunein", "देखें": "dekhein", "पाएं": "paayein", "पाएँ": "paayein", "जोड़ें": "jodein", "जोड़ने": "jodne",
      "रखें": "rakhein", "भेजें": "bhejein", "लें": "lein", "दें": "dein", "होता": "hota", "होती": "hoti", "होते": "hote", "होगा": "hoga",
      "सकते": "sakte", "सकता": "sakta", "सकती": "sakti", "चाहिए": "chahiye", "गया": "gaya", "गई": "gayi", "गए": "gaye",
      "एक": "ek", "दो": "do", "तीन": "teen", "चार": "chaar", "पाँच": "paanch", "पांच": "paanch", "सभी": "sabhi", "हर": "har", "कुछ": "kuch",
      "अपना": "apna", "अपने": "apne", "अपनी": "apni", "बिना": "bina", "द्वारा": "dwara", "तैयार": "taiyaar", "शुरू": "shuru",
      "आसान": "aasaan", "आसानी": "aasaani", "तेज़": "tez", "तेज": "tez", "बेहतर": "behtar", "सुंदर": "sundar", "खास": "khaas",
      "नया": "naya", "नए": "naye", "नई": "nayi", "पूरी": "poori", "पूरा": "poora", "पूरे": "poore", "सिर्फ": "sirf", "केवल": "sirf",
      "ज़्यादा": "zyada", "ज्यादा": "zyada", "कम": "kam", "बहुत": "bahut", "सीधे": "seedhe", "तय": "tay", "जब": "jab", "तब": "tab", "अगर": "agar", "यदि": "agar"
    };
    if (overrides[word]) return overrides[word];

    const consonants = {
      "क": "k", "ख": "kh", "ग": "g", "घ": "gh", "ङ": "ng", "च": "ch", "छ": "chh",
      "ज": "j", "झ": "jh", "ञ": "ny", "ट": "t", "ठ": "th", "ड": "d", "ढ": "dh",
      "ण": "n", "त": "t", "थ": "th", "द": "d", "ध": "dh", "न": "n", "प": "p",
      "फ": "ph", "ब": "b", "भ": "bh", "म": "m", "य": "y", "र": "r", "ल": "l",
      "व": "v", "श": "sh", "ष": "sh", "स": "s", "ह": "h", "क़": "q", "ख़": "kh",
      "ग़": "gh", "ज़": "z", "ड़": "d", "ढ़": "dh", "फ़": "f", "य़": "y"
    };
    const vowels = {
      "अ": "a", "आ": "aa", "इ": "i", "ई": "ee", "उ": "u", "ऊ": "oo",
      "ऋ": "ri", "ए": "e", "ऐ": "ai", "ओ": "o", "औ": "au", "ऑ": "o"
    };
    const matras = {
      "ा": "aa", "ि": "i", "ी": "i", "ु": "u", "ू": "oo", "ृ": "ri",
      "े": "e", "ै": "ai", "ो": "o", "ौ": "au", "ॉ": "o"
    };
    const nuktaForms = { "क": "q", "ख": "kh", "ग": "gh", "ज": "z", "ड": "d", "ढ": "dh", "फ": "f", "य": "y" };

    const chars = Array.from(word);
    // Tokenize into syllables so schwa deletion works naturally
    const tokens = [];
    for (let i = 0; i < chars.length; i++) {
      const ch = chars[i];
      if (consonants[ch]) {
        let base = consonants[ch];
        if (chars[i + 1] === "़") {
          base = nuktaForms[ch] || base;
          i++;
        }
        // Handle conjuncts क्ष, त्र, ज्ञ, श्र
        if (chars[i + 1] === "्" && i + 2 < chars.length && consonants[chars[i + 2]]) {
          const nextC = chars[i + 2];
          if (ch === "क" && nextC === "ष") { base = "ksh"; i += 2; }
          else if (ch === "त" && nextC === "र") { base = "tr"; i += 2; }
          else if (ch === "ज" && nextC === "ञ") { base = "gy"; i += 2; }
          else if (ch === "श" && nextC === "र") { base = "shr"; i += 2; }
          else {
            tokens.push({ type: "c", text: base, schwa: false });
            i++;
            continue;
          }
          if (chars[i + 1] === "़") i++;
        }
        if (chars[i + 1] === "्") {
          tokens.push({ type: "c", text: base, schwa: false });
          i++;
        } else if (matras[chars[i + 1]]) {
          tokens.push({ type: "cv", text: base + matras[chars[i + 1]], hasMatra: true });
          i++;
        } else {
          tokens.push({ type: "ca", text: base, schwa: true });
        }
      } else if (vowels[ch]) {
        tokens.push({ type: "v", text: vowels[ch] });
      } else if (ch === "ं" || ch === "ँ") {
        tokens.push({ type: "n", text: "n" });
      } else if (ch === "ः") {
        tokens.push({ type: "m", text: "h" });
      } else if (ch === "।" || ch === "॥") {
        tokens.push({ type: "m", text: ch === "।" ? "." : ".." });
      } else if (ch !== "़") {
        tokens.push({ type: "o", text: ch });
      }
    }

    // Natural Hindi schwa deletion: drop trailing 'a' on final consonant (unless single consonant or after halant cluster)
    const syllableCount = tokens.filter(t => t.type === "ca" || t.type === "cv" || t.type === "v").length;
    if (syllableCount >= 2) {
      const last = tokens[tokens.length - 1];
      const prev = tokens[tokens.length - 2];
      if (last && last.type === "ca" && prev && prev.type !== "c") {
        last.schwa = false;
      } else if (prev && prev.type === "ca" && last && (last.type === "n" || last.type === "m")) {
        // Keep short 'a' before anusvara at word end only when needed (e.g., mein handled by overrides)
      }
      // Drop medial schwa in 3+ syllable CVC-CV words (e.g., ka-ra-na -> karna)
      for (let i = 1; i < tokens.length - 1; i++) {
        if (
          tokens[i].type === "ca" &&
          (tokens[i - 1].type === "ca" || tokens[i - 1].type === "cv" || tokens[i - 1].type === "v") &&
          tokens[i + 1].type === "cv"
        ) {
          tokens[i].schwa = false;
        }
      }
    }

    let out = "";
    for (let i = 0; i < tokens.length; i++) {
      const t = tokens[i];
      if (t.type === "ca") {
        out += t.text + (t.schwa ? "a" : "");
      } else if (t.type === "n") {
        const nextT = tokens[i + 1];
        const useM = nextT && /^[pb]/.test(nextT.text || "");
        out += useM ? "m" : "n";
      } else {
        out += t.text;
      }
    }
    return out;
  }

  function romanizeHindi(text) {
    const prepped = applyHinglishTerms(text);
    return prepped
      .split(/([\u0900-\u097F]+)/)
      .map(part => (/[\u0900-\u097F]/.test(part) ? romanizeHindiWord(part) : part))
      .join("")
      .replace(/\s+([.,!?;:])/g, "$1")
      .replace(/\s{2,}/g, " ")
      .trim();
  }

  function applyEntries(entries, translations, language) {
    const romanize = language === "hinglish";
    entries.forEach(entry => {
      if (romanize && keepEnglishInHinglish(entry.source)) return;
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
      announce(activeLanguage === "hinglish" ? "Hinglish: Natural Hindi + English." : "");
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
    if (code === activeLanguage && (status.hidden || status.textContent === "Hinglish: Natural Hindi + English.")) return;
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
