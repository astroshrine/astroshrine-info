// Pujas menu in the header: a "Pujas" item marked <li class="has-mega" data-puja-menu> gets a panel with the
// Shri Mahakal Dham website, a Puja Blogs link and the categories of pujas bookable there; a click on a category opens its pujas (one
// category at a time), each opening its article on /pujas/<slug>. On a puja's page its category starts open.
// Names come from /pujas/menu.json (made by tools/make-pujas.mjs) in the page's language (<html lang>), and follow it
// when the visitor picks another language. On phones (the folded menu) the link just opens /pujas.
(() => {
    const items = [...document.querySelectorAll("li[data-puja-menu]")];
    if (!items.length) return;

    // "Kundli" after Rashifal, on every page with this header: /kundli is the kundli website (tools/server.mjs).
    const KUNDALI = { en: "Kundli", hi: "कुंडली", mr: "कुंडली", ne: "कुण्डली", sa: "कुण्डली", bn: "কুণ্ডলী", as: "কুণ্ডলী", gu: "કુંડળી",
        pa: "ਕੁੰਡਲੀ", or: "କୁଣ୍ଡଳୀ", ta: "ஜாதகம்", te: "కుండలి", kn: "ಕುಂಡಲಿ", ml: "ജാതകം", ur: "کنڈلی" };
    const kundali = items.map(item => {
        const after = [...item.parentElement.children].find(li => /\/rashifal$/.test(li.querySelector("a")?.getAttribute("href") || "")) || item;
        const li = document.createElement("li"), a = document.createElement("a");
        li.setAttribute("data-no-i18n", "");
        a.href = "/kundli"; a.target = "_blank"; a.rel = "noopener";
        li.append(a);
        after.after(li);
        return a;
    });
    const nameKundali = () => kundali.forEach(a => { a.textContent = KUNDALI[document.documentElement.lang] || KUNDALI.en; });
    nameKundali();
    new MutationObserver(nameKundali).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });

    // On an English page the links to our pages written in Hindi (/pujas, /gemstones, the 2027 pages) open their English version.
    const toEnglish = () => {
        if (document.documentElement.lang !== "en") return;
        document.querySelectorAll('a[href^="/"]').forEach(a => {
            const to = a.getAttribute("href"), en = to.replace(/^\/(pujas(?!\/blogs)|gemstones|horoscope-2027\/(?:career|business|money|love|marriage|education|foreign-travel|property-vehicle|lucky-rashis|challenging-rashis))(?=[/#?]|$)/, "/en/$1")
                .replace(/^\/horoscope-2027\/(\w+)$/, "/horoscope/$1-2027").replace(/^\/2027-predictions$/, "/horoscope/2027");
            if (en !== to) a.setAttribute("href", en);
        });
    };
    toEnglish();
    new MutationObserver(toEnglish).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });

    const here = location.pathname.replace(/\.html$/, "").replace(/\/+$/, "").replace(/^\/[a-z]{2}(?=\/pujas(\/|$))/, "");   // without the language
    const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
    const rs = n => "₹" + Number(n).toLocaleString("en-IN");

    // Horoscope and Rashifal: the weekly, monthly, yearly and topic pages under Yesterday / Today / Tomorrow. Rashifal
    // follows the page's language, each language having its own pages; without one of ours it stays in Hindi.
    const KINDS = ["weekly", "monthly", "2027", "love", "career", "money", "health"];
    const KIND_ICONS = ["calendar-dots", "moon", "star", "heart", "briefcase", "coins", "heartbeat"];
    const HOROSCOPE = ["Weekly Horoscope", "Monthly Horoscope", "Yearly Horoscope 2027", "Love Horoscope", "Career Horoscope", "Money Horoscope", "Health Horoscope"];
    // today's page first, then in the order of KINDS
    const RASHIFAL = {
        hi: ["आज का राशिफल", "साप्ताहिक राशिफल", "मासिक राशिफल", "वार्षिक राशिफल 2027", "प्रेम राशिफल", "करियर राशिफल", "धन राशिफल", "स्वास्थ्य राशिफल"],
        bn: ["আজকের রাশিফল", "সাপ্তাহিক রাশিফল", "মাসিক রাশিফল", "বার্ষিক রাশিফল 2027", "প্রেমের রাশিফল", "কর্মজীবনের রাশিফল", "অর্থের রাশিফল", "স্বাস্থ্য রাশিফল"],
        mr: ["आजचे राशीभविष्य", "साप्ताहिक राशीभविष्य", "मासिक राशीभविष्य", "वार्षिक राशीभविष्य 2027", "प्रेम राशीभविष्य", "करिअर राशीभविष्य", "आर्थिक राशीभविष्य", "आरोग्य राशीभविष्य"],
        gu: ["આજનું રાશિફળ", "સાપ્તાહિક રાશિફળ", "માસિક રાશિફળ", "વાર્ષિક રાશિફળ 2027", "પ્રેમ રાશિફળ", "કારકિર્દી રાશિફળ", "ધન રાશિફળ", "આરોગ્ય રાશિફળ"],
        pa: ["ਅੱਜ ਦਾ ਰਾਸ਼ੀਫਲ", "ਹਫ਼ਤਾਵਾਰੀ ਰਾਸ਼ੀਫਲ", "ਮਹੀਨਾਵਾਰ ਰਾਸ਼ੀਫਲ", "ਸਾਲਾਨਾ ਰਾਸ਼ੀਫਲ 2027", "ਪਿਆਰ ਰਾਸ਼ੀਫਲ", "ਕਰੀਅਰ ਰਾਸ਼ੀਫਲ", "ਧਨ ਰਾਸ਼ੀਫਲ", "ਸਿਹਤ ਰਾਸ਼ੀਫਲ"],
        or: ["ଆଜିର ରାଶିଫଳ", "ସାପ୍ତାହିକ ରାଶିଫଳ", "ମାସିକ ରାଶିଫଳ", "ବାର୍ଷିକ ରାଶିଫଳ 2027", "ପ୍ରେମ ରାଶିଫଳ", "କ୍ୟାରିଅର ରାଶିଫଳ", "ଧନ ରାଶିଫଳ", "ସ୍ୱାସ୍ଥ୍ୟ ରାଶିଫଳ"],
        as: ["আজিৰ ৰাশিফল", "সাপ্তাহিক ৰাশিফল", "মাহেকীয়া ৰাশিফল", "বাৰ্ষিক ৰাশিফল 2027", "প্ৰেম ৰাশিফল", "কেৰিয়াৰ ৰাশিফল", "ধন ৰাশিফল", "স্বাস্থ্য ৰাশিফল"],
        ta: ["இன்றைய ராசி பலன்", "வார ராசி பலன்", "மாத ராசி பலன்", "ஆண்டு ராசி பலன் 2027", "காதல் ராசி பலன்", "தொழில் ராசி பலன்", "பண ராசி பலன்", "ஆரோக்கிய ராசி பலன்"],
        te: ["ఈ రోజు రాశి ఫలాలు", "వార రాశి ఫలాలు", "మాస రాశి ఫలాలు", "వార్షిక రాశి ఫలాలు 2027", "ప్రేమ రాశి ఫలాలు", "ఉద్యోగ రాశి ఫలాలు", "ధన రాశి ఫలాలు", "ఆరోగ్య రాశి ఫలాలు"],
        kn: ["ಇಂದಿನ ರಾಶಿ ಭವಿಷ್ಯ", "ವಾರ ಭವಿಷ್ಯ", "ಮಾಸ ಭವಿಷ್ಯ", "ವರ್ಷ ಭವಿಷ್ಯ 2027", "ಪ್ರೇಮ ಭವಿಷ್ಯ", "ಉದ್ಯೋಗ ಭವಿಷ್ಯ", "ಧನ ಭವಿಷ್ಯ", "ಆರೋಗ್ಯ ಭವಿಷ್ಯ"],
        ml: ["ഇന്നത്തെ രാശിഫലം", "വാരഫലം", "മാസഫലം", "വർഷഫലം 2027", "പ്രണയ രാശിഫലം", "തൊഴിൽ രാശിഫലം", "ധന രാശിഫലം", "ആരോഗ്യ രാശിഫലം"],
        ne: ["आजको राशिफल", "साप्ताहिक राशिफल", "मासिक राशिफल", "वार्षिक राशिफल 2027", "प्रेम राशिफल", "करियर राशिफल", "धन राशिफल", "स्वास्थ्य राशिफल"],
        ur: ["آج کا راشی پھل", "ہفتہ وار راشی پھل", "ماہانہ راشی پھل", "سالانہ راشی پھل 2027", "محبت کا راشی پھل", "کیریئر کا راشی پھل", "دولت کا راشی پھل", "صحت کا راشی پھل"],
        sa: ["अद्यतनं राशिफलम्", "साप्ताहिकं राशिफलम्", "मासिकं राशिफलम्", "वार्षिकं राशिफलम् 2027", "प्रेमराशिफलम्", "वृत्तिराशिफलम्", "धनराशिफलम्", "स्वास्थ्यराशिफलम्"]
    };
    // Our Mobile App: the web app's astrologers, the web app, Google Play and the AstroGems store, in the page's language.
    const WEBAPP = { ne: "hi", sa: "hi", ur: "en" };   // the web app does not have these three
    const APP_LINKS = {
        en: ["Talk to Astrologer", "AstroShrine Web App", "Android App", "AstroGems Store"],
        hi: ["ज्योतिषी से बात करें", "AstroShrine वेब ऐप", "Android ऐप", "AstroGems स्टोर"],
        bn: ["জ্যোতিষীর সঙ্গে কথা বলুন", "AstroShrine ওয়েব অ্যাপ", "Android অ্যাপ", "AstroGems স্টোর"],
        mr: ["ज्योतिषांशी बोला", "AstroShrine वेब ॲप", "Android ॲप", "AstroGems स्टोअर"],
        gu: ["જ્યોતિષી સાથે વાત કરો", "AstroShrine વેબ એપ", "Android એપ", "AstroGems સ્ટોર"],
        pa: ["ਜੋਤਸ਼ੀ ਨਾਲ ਗੱਲ ਕਰੋ", "AstroShrine ਵੈੱਬ ਐਪ", "Android ਐਪ", "AstroGems ਸਟੋਰ"],
        or: ["ଜ୍ୟୋତିଷଙ୍କ ସହ କଥା ହୁଅନ୍ତୁ", "AstroShrine ୱେବ୍ ଆପ୍", "Android ଆପ୍", "AstroGems ଷ୍ଟୋର୍"],
        as: ["জ্যোতিষীৰ সৈতে কথা পাতক", "AstroShrine ৱেব এপ", "Android এপ", "AstroGems ষ্ট'ৰ"],
        ta: ["ஜோதிடரிடம் பேசுங்கள்", "AstroShrine வெப் ஆப்", "Android ஆப்", "AstroGems ஸ்டோர்"],
        te: ["జ్యోతిష్కుడితో మాట్లాడండి", "AstroShrine వెబ్ యాప్", "Android యాప్", "AstroGems స్టోర్"],
        kn: ["ಜ್ಯೋತಿಷಿಯೊಂದಿಗೆ ಮಾತನಾಡಿ", "AstroShrine ವೆಬ್ ಆ್ಯಪ್", "Android ಆ್ಯಪ್", "AstroGems ಸ್ಟೋರ್"],
        ml: ["ജ്യോതിഷിയോട് സംസാരിക്കൂ", "AstroShrine വെബ് ആപ്പ്", "Android ആപ്പ്", "AstroGems സ്റ്റോർ"],
        ne: ["ज्योतिषीसँग कुरा गर्नुहोस्", "AstroShrine वेब एप", "Android एप", "AstroGems स्टोर"],
        ur: ["نجومی سے بات کریں", "AstroShrine ویب ایپ", "Android ایپ", "AstroGems اسٹور"],
        sa: ["ज्योतिषिणा सह वदतु", "AstroShrine वेब-ऐप्", "Android ऐप्", "AstroGems आपणः"]
    };
    document.querySelectorAll('.nav-links > li > a[href$="#app"]').forEach(a => {
        const ul = document.createElement("ul");
        ul.className = "nav-sub";
        ul.setAttribute("data-no-i18n", "");
        a.parentElement.classList.add("nav-drop");
        a.after(ul);
        const fill = () => {
            const code = APP_LINKS[document.documentElement.lang] ? document.documentElement.lang : "en", web = "https://app.astroshrine.in/" + (WEBAPP[code] || code);
            const to = [[web + "/astrologers", "chats-circle"], [web, "globe"], ["https://play.google.com/store/apps/details?id=com.astroshrine", "google-play-logo"], ["https://astrogems.astroshrine.in", "diamond"]];
            ul.innerHTML = to.map(([href, icon], i) => `<li><a href="${href}" target="_blank" rel="noopener"><i class="ph ph-${icon}" aria-hidden="true"></i>${esc(APP_LINKS[code][i])}</a></li>`).join("");
        };
        fill();
        new MutationObserver(fill).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    });

    const menuItem = (href, icon, name) => `<li${href === location.pathname.replace(/\.html$/, "") ? ' class="is-here"' : ""}><a href="${href}"><i class="ph ph-${icon}" aria-hidden="true"></i>${esc(name)}</a></li>`;
    const drops = [...document.querySelectorAll(".nav-links .nav-drop")].map(li => ({ a: li.querySelector("a"), ul: li.querySelector(".nav-sub") })).filter(d => d.ul);
    // on phones the lists are closed, or the menu is several screens long: the arrow beside the name opens one
    drops.forEach(({ a, ul }) => {
        const li = a.parentElement, btn = document.createElement("button");
        btn.type = "button"; btn.className = "nav-more"; btn.setAttribute("aria-expanded", "false");
        btn.setAttribute("aria-label", a.textContent.trim()); btn.setAttribute("data-no-i18n", "");
        btn.innerHTML = '<i class="ph ph-caret-down" aria-hidden="true"></i>';
        btn.addEventListener("click", e => {
            e.stopPropagation();   // a click that reaches the menu closes it (script.js)
            btn.setAttribute("aria-expanded", String(li.classList.toggle("sub-open")));
        });
        li.classList.add("has-more");
        ul.before(btn);
    });
    const caret = a => a.insertAdjacentHTML("beforeend", ' <i class="ph ph-caret-down nav-caret" aria-hidden="true"></i>');
    drops.filter(d => d.a.getAttribute("href") === "/horoscope").forEach(d => {
        d.ul.classList.add("nav-sub-two");
        d.ul.insertAdjacentHTML("beforeend", KINDS.map((k, i) => menuItem("/horoscope/" + k, KIND_ICONS[i], HOROSCOPE[i])).join(""));
        caret(d.a);
    });
    drops.filter(d => /\/rashifal$/.test(d.a.getAttribute("href"))).forEach(d => {
        const days = d.ul.innerHTML;   // Hindi: yesterday, today, tomorrow
        d.ul.classList.add("nav-sub-two");
        caret(d.a);
        const fill = () => {
            const code = RASHIFAL[document.documentElement.lang] ? document.documentElement.lang : "hi";
            const [today, ...names] = RASHIFAL[code], base = code === "hi" ? "/rashifal" : `/${code}/rashifal`;
            d.ul.lang = code;
            d.ul.innerHTML = (code === "hi" ? days : menuItem(base, "sun", today))
                + KINDS.map((k, i) => menuItem(code === "hi" && k === "2027" ? "/2027-predictions" : `${base}/${k}`, KIND_ICONS[i], names[i])).join("");
        };
        fill();
        new MutationObserver(fill).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    });

    let data = null;
    const ORDER = ["graha", "purpose", "kundali", "info_puja", "info_dosh", "info_nakshatra"];
    let openCat = null;   // the category whose list is shown
    // the Puja Blogs link (/pujas/blogs); its posts live on shrimahakaldham.com, written in the blog dashboard
    const BLOGS = { hi: "पूजा ब्लॉग", en: "Puja Blogs", bn: "পুজো ব্লগ", mr: "पूजा ब्लॉग", gu: "પૂજા બ્લોગ", pa: "ਪੂਜਾ ਬਲੌਗ", or: "ପୂଜା ବ୍ଲଗ୍", as: "পূজা ব্লগ", ta: "பூஜை வலைப்பதிவுகள்", te: "పూజ బ్లాగులు", kn: "ಪೂಜೆ ಬ್ಲಾಗ್‌ಗಳು", ml: "പൂജ ബ്ലോഗുകൾ" };
    const BLOGS_SUB = { hi: "विधि, कथा, पर्व →", en: "Vidhi, katha, festivals →" };

    const render = () => {
        if (!data) return;
        const code = document.documentElement.lang || "en";
        const pre = code === "hi" ? "" : "/" + (data.categories[0].names[code] ? code : "en");
        const pick = o => o[code] || o.en;
        const ui = k => pick(data.ui[k]);
        if (openCat === null) openCat = (data.pujas.find(p => "/pujas/" + p.slug === here) || {}).cat || "";
        const cats = [...data.categories].sort((x, y) => ORDER.indexOf(x.key) - ORDER.indexOf(y.key));
        const html = `<a class="mg-temple" href="https://shrimahakaldham.com/temple" target="_blank" rel="noopener"><b>${esc(ui("temple"))}</b><em>${esc(ui("menuTempleOpen"))}</em></a>`
            + `<a class="mg-blogs" href="/pujas/blogs"${here === "/pujas/blogs" ? ' aria-current="page"' : ""}><b>${esc(pick(BLOGS))}</b><em>${esc(pick(BLOGS_SUB))}</em></a>`
            + cats.map(c => {
                const list = data.pujas.filter(p => p.cat === c.key), open = c.key === openCat;
                return `<div class="mg-cat${open ? " open" : ""}"><button type="button" class="mg-cat-btn" data-cat="${c.key}" aria-expanded="${open}"><span>${esc(pick(c.names))}</span><small>${list.length}</small><i class="ph ph-caret-down" aria-hidden="true"></i></button>`
                    + `<div class="mg-list">${list.map(p => {
                        const name = pick(p.names), path = "/pujas/" + p.slug, to = (p.names[code] ? pre : code === "hi" ? "" : "/en") + path;   // the page in this language
                        return `<a class="mg-p" href="${to}" title="${esc(name)}"${path === here ? ' aria-current="page"' : ""}><span>${esc(name)}</span>${p.price ? `<small>${rs(p.price)}</small>` : ""}</a>`;
                    }).join("")}</div></div>`;
            }).join("")
            + `<a class="mg-all" href="${pre}/pujas">${esc(ui("allPujas"))}</a>`;
        items.forEach(li => { li.querySelector(".mega").innerHTML = html; li.querySelector("a").setAttribute("href", pre + "/pujas"); });
    };

    items.forEach(li => {
        const a = li.querySelector("a");
        const panel = document.createElement("div");
        panel.className = "mega";
        panel.setAttribute("data-no-i18n", "");   // its own translations, not the page's
        panel.setAttribute("translate", "no");
        li.append(panel);
        a.setAttribute("aria-haspopup", "true");
        a.setAttribute("aria-expanded", "false");
        a.addEventListener("click", e => {
            if (matchMedia("(max-width:960px)").matches) return;   // phones: go to /pujas
            e.preventDefault();
            e.stopPropagation();
            const open = li.classList.toggle("open");
            a.setAttribute("aria-expanded", open ? "true" : "false");
        });
        panel.addEventListener("click", e => {
            e.stopPropagation();
            const btn = e.target.closest(".mg-cat-btn");
            if (!btn) return;
            openCat = openCat === btn.dataset.cat ? "" : btn.dataset.cat;   // a second click closes it
            render();
            const opened = panel.querySelector(".mg-cat.open .mg-cat-btn");
            (opened || panel.querySelector(`[data-cat="${btn.dataset.cat}"]`)).focus();
        });
        document.addEventListener("click", () => { li.classList.remove("open"); a.setAttribute("aria-expanded", "false"); });
        document.addEventListener("keydown", e => { if (e.key === "Escape" && li.classList.contains("open")) { li.classList.remove("open"); a.setAttribute("aria-expanded", "false"); a.focus(); } });
    });

    // follow the language menu (both i18n scripts set <html lang>)
    new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    fetch("/pujas/menu.json").then(r => r.json()).then(d => { data = d; render(); }).catch(() => {});
})();
