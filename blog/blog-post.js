// The space around a blog post: a contents list that follows the reader, the app, the next posts to read and the
// site's main pages (blog.css, "a post on every screen"). blog-i18n.js loads this file on every post.
// Nothing inside <article> is changed: the web app copies the article from the page (scripts/sync-blog.mjs there).
// The words are in the 12 languages of the language menu, so Google Translate leaves them alone. The headings and post
// titles are copied from the page: from its translation file, or translated by Google with the rest.
(() => {
    const post = document.querySelector("main.b-post");
    const article = post && post.querySelector("article");
    if (!article || document.querySelector(".bp-rail")) return;

    const T = {
        en: ["In this article", "Read next", "Useful pages", "AstroShrine app", "Panchang, Kundli and astrologers on chat or call, in one app.", "Get the app", "Share", "Copy link", "Copied", "Close", "Rashifal", "Panchang", "2027 predictions", "Kundli matching", "Pujas", "Gemstones"],
        hi: ["इस लेख में", "आगे पढ़ें", "काम के पेज", "AstroShrine ऐप", "पंचांग, कुंडली और ज्योतिषी से चैट या कॉल, एक ही ऐप में।", "ऐप डाउनलोड करें", "शेयर करें", "लिंक कॉपी करें", "कॉपी हो गया", "बंद करें", "राशिफल", "पंचांग", "2027 भविष्यफल", "कुंडली मिलान", "पूजा", "रत्न"],
        mr: ["या लेखात", "पुढे वाचा", "उपयोगी पाने", "AstroShrine ॲप", "पंचांग, कुंडली आणि ज्योतिषांशी चॅट किंवा कॉल, एकाच ॲपमध्ये.", "ॲप डाउनलोड करा", "शेअर करा", "लिंक कॉपी करा", "कॉपी झाले", "बंद करा", "राशीभविष्य", "पंचांग", "2027 भविष्य", "कुंडली मिलन", "पूजा", "रत्ने"],
        gu: ["આ લેખમાં", "આગળ વાંચો", "ઉપયોગી પેજ", "AstroShrine ઍપ", "પંચાંગ, કુંડળી અને જ્યોતિષી સાથે ચેટ કે કૉલ, એક જ ઍપમાં.", "ઍપ ડાઉનલોડ કરો", "શેર કરો", "લિંક કૉપિ કરો", "કૉપિ થયું", "બંધ કરો", "રાશિફળ", "પંચાંગ", "2027 ભવિષ્યફળ", "કુંડળી મિલાન", "પૂજા", "રત્નો"],
        bn: ["এই লেখায়", "আরও পড়ুন", "দরকারি পেজ", "AstroShrine অ্যাপ", "পঞ্জিকা, কুণ্ডলী এবং জ্যোতিষীর সঙ্গে চ্যাট বা কল, একই অ্যাপে।", "অ্যাপ ডাউনলোড করুন", "শেয়ার করুন", "লিঙ্ক কপি করুন", "কপি হয়েছে", "বন্ধ করুন", "রাশিফল", "পঞ্জিকা", "2027 ভবিষ্যফল", "কুণ্ডলী মিলন", "পূজা", "রত্ন"],
        pa: ["ਇਸ ਲੇਖ ਵਿੱਚ", "ਅੱਗੇ ਪੜ੍ਹੋ", "ਕੰਮ ਦੇ ਪੇਜ", "AstroShrine ਐਪ", "ਪੰਚਾਂਗ, ਕੁੰਡਲੀ ਅਤੇ ਜੋਤਸ਼ੀ ਨਾਲ ਚੈਟ ਜਾਂ ਕਾਲ, ਇੱਕੋ ਐਪ ਵਿੱਚ।", "ਐਪ ਡਾਊਨਲੋਡ ਕਰੋ", "ਸਾਂਝਾ ਕਰੋ", "ਲਿੰਕ ਕਾਪੀ ਕਰੋ", "ਕਾਪੀ ਹੋ ਗਿਆ", "ਬੰਦ ਕਰੋ", "ਰਾਸ਼ੀਫਲ", "ਪੰਚਾਂਗ", "2027 ਭਵਿੱਖਫਲ", "ਕੁੰਡਲੀ ਮਿਲਾਨ", "ਪੂਜਾ", "ਰਤਨ"],
        or: ["ଏହି ଲେଖାରେ", "ଆଗକୁ ପଢ଼ନ୍ତୁ", "ଉପଯୋଗୀ ପୃଷ୍ଠା", "AstroShrine ଆପ୍", "ପଞ୍ଚାଙ୍ଗ, କୁଣ୍ଡଳୀ ଏବଂ ଜ୍ୟୋତିଷଙ୍କ ସହ ଚାଟ୍ କିମ୍ବା କଲ୍, ଗୋଟିଏ ଆପ୍‌ରେ।", "ଆପ୍ ଡାଉନଲୋଡ୍ କରନ୍ତୁ", "ସେୟାର କରନ୍ତୁ", "ଲିଙ୍କ୍ କପି କରନ୍ତୁ", "କପି ହେଲା", "ବନ୍ଦ କରନ୍ତୁ", "ରାଶିଫଳ", "ପଞ୍ଚାଙ୍ଗ", "2027 ଭବିଷ୍ୟଫଳ", "କୁଣ୍ଡଳୀ ମିଳନ", "ପୂଜା", "ରତ୍ନ"],
        as: ["এই লেখাত", "আগলৈ পঢ়ক", "কামৰ পৃষ্ঠা", "AstroShrine এপ", "পঞ্জিকা, কুণ্ডলী আৰু জ্যোতিষীৰ সৈতে চেট বা কল, একেটা এপতে।", "এপ ডাউনলোড কৰক", "শ্বেয়াৰ কৰক", "লিংক কপি কৰক", "কপি হ’ল", "বন্ধ কৰক", "ৰাশিফল", "পঞ্জিকা", "2027 ভৱিষ্যফল", "কুণ্ডলী মিলন", "পূজা", "ৰত্ন"],
        ta: ["இந்தக் கட்டுரையில்", "அடுத்து படிக்க", "பயனுள்ள பக்கங்கள்", "AstroShrine ஆப்", "பஞ்சாங்கம், ஜாதகம், ஜோதிடருடன் சாட் அல்லது கால், ஒரே ஆப்பில்.", "ஆப்பைப் பதிவிறக்கவும்", "பகிரவும்", "இணைப்பை நகலெடு", "நகலெடுக்கப்பட்டது", "மூடு", "ராசிபலன்", "பஞ்சாங்கம்", "2027 பலன்கள்", "ஜாதகப் பொருத்தம்", "பூஜை", "ரத்தினங்கள்"],
        te: ["ఈ వ్యాసంలో", "తర్వాత చదవండి", "ఉపయోగకరమైన పేజీలు", "AstroShrine యాప్", "పంచాంగం, కుండలి, జ్యోతిష్యులతో చాట్ లేదా కాల్, ఒకే యాప్‌లో.", "యాప్ డౌన్‌లోడ్ చేయండి", "షేర్ చేయండి", "లింక్ కాపీ చేయండి", "కాపీ అయింది", "మూసివేయండి", "రాశిఫలాలు", "పంచాంగం", "2027 ఫలితాలు", "కుండలి పొంతన", "పూజలు", "రత్నాలు"],
        kn: ["ಈ ಲೇಖನದಲ್ಲಿ", "ಮುಂದೆ ಓದಿ", "ಉಪಯುಕ್ತ ಪುಟಗಳು", "AstroShrine ಆ್ಯಪ್", "ಪಂಚಾಂಗ, ಕುಂಡಲಿ ಮತ್ತು ಜ್ಯೋತಿಷಿಗಳೊಂದಿಗೆ ಚಾಟ್ ಅಥವಾ ಕರೆ, ಒಂದೇ ಆ್ಯಪ್‌ನಲ್ಲಿ.", "ಆ್ಯಪ್ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ", "ಹಂಚಿಕೊಳ್ಳಿ", "ಲಿಂಕ್ ನಕಲಿಸಿ", "ನಕಲಿಸಲಾಗಿದೆ", "ಮುಚ್ಚಿ", "ರಾಶಿಫಲ", "ಪಂಚಾಂಗ", "2027 ಭವಿಷ್ಯ", "ಕುಂಡಲಿ ಹೊಂದಾಣಿಕೆ", "ಪೂಜೆಗಳು", "ರತ್ನಗಳು"],
        ml: ["ഈ ലേഖനത്തിൽ", "അടുത്തതായി വായിക്കുക", "ഉപകാരപ്രദമായ പേജുകൾ", "AstroShrine ആപ്പ്", "പഞ്ചാംഗം, ജാതകം, ജ്യോതിഷികളുമായി ചാറ്റ് അല്ലെങ്കിൽ കോൾ, ഒരു ആപ്പിൽ.", "ആപ്പ് ഡൗൺലോഡ് ചെയ്യുക", "പങ്കിടുക", "ലിങ്ക് പകർത്തുക", "പകർത്തി", "അടയ്ക്കുക", "രാശിഫലം", "പഞ്ചാംഗം", "2027 ഫലങ്ങൾ", "ജാതകപ്പൊരുത്തം", "പൂജകൾ", "രത്നങ്ങൾ"]
    };
    const svg = (d, s = 20) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
    const ICON = {
        list: '<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>',
        link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
        chat: '<path d="M4 20l1.3-3.9A8 8 0 1 1 8.2 19L4 20Z"/>',
        sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/>',
        cal: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>',
        star: '<path d="m12 4 2.3 5 5.5.6-4.1 3.7 1.2 5.4L12 16l-4.9 2.7 1.2-5.4L4.2 9.6 9.7 9Z"/>',
        rings: '<circle cx="9" cy="12" r="5"/><circle cx="15" cy="12" r="5"/>',
        diya: '<path d="M4 14h16a8 5 0 0 1-16 0ZM12 11c-2-2 0-4 0-6 0 2 2 4 0 6Z"/>',
        gem: '<path d="M7 5h10l3 5-8 9-8-9ZM4 10h16"/>'
    };
    const PAGES = [["/rashifal", "sun", 10], ["/panchang", "cal", 11], ["/2027-predictions", "star", 12], ["/kundli-milan", "rings", 13], ["/pujas", "diya", 14], ["https://astrogems.astroshrine.in", "gem", 15]];
    const APP = "https://play.google.com/store/apps/details?id=com.astroshrine&referrer=utm_source%3Dblog%26utm_medium%3Dsidepanel";
    // the language chosen in the menu, as blog-i18n.js saves it
    const saved = () => { try { return localStorage.getItem("as-lang"); } catch (e) { return ""; } };
    let lang = "en";
    const clean = s => s.replace(/\s+/g, " ").trim();
    const make = (tag, cls, html = "") => { const el = document.createElement(tag); el.className = cls; el.innerHTML = html; return el; };

    // [data-t] marks a word that changes with the language
    const t = n => `<span class="notranslate" translate="no" data-t="${n}"></span>`;
    const tocCard = () => `<nav class="bp-card bp-toc-card"><p class="bp-h">${t(0)}</p><ul class="bp-toc"></ul></nav>`;
    const shareCard = () => `<div class="bp-card bp-share-card"><p class="bp-h">${t(6)}</p><div class="bp-share"><a data-wa target="_blank" rel="noopener">${svg(ICON.chat, 18)}<bdi class="notranslate" translate="no">WhatsApp</bdi></a><button type="button" data-copy>${svg(ICON.link, 18)}${t(7)}</button></div></div>`;
    const appCard = `<div class="bp-card bp-app"><div class="bp-app-top"><img src="/assets/logo-sun.jpg" alt="" width="48" height="48"><p class="bp-h">${t(3)}</p></div><p>${t(4)}</p><a href="${APP}" target="_blank" rel="noopener">${t(5)}</a></div>`;
    const pagesCard = `<nav class="bp-card"><p class="bp-h">${t(2)}</p><div class="bp-pages">${PAGES.map(([href, icon, n]) =>
        `<a href="${href}"${href[0] === "/" ? "" : ' target="_blank" rel="noopener"'}>${svg(ICON[icon])}${t(n)}</a>`).join("")}</div></nav>`;
    const left = make("aside", "bp-rail bp-left", `<div class="bp-in">${tocCard()}${shareCard()}</div>`);
    const right = make("aside", "bp-rail bp-right", `<div class="bp-in">${appCard}<nav class="bp-card bp-next-card"><p class="bp-h">${t(1)}</p><ul class="bp-next"></ul></nav>${tocCard()}${pagesCard}${shareCard()}</div>`);
    const pill = make("button", "bp-pill", `${svg(ICON.list)}${t(0)}`);
    pill.type = "button";
    const sheet = make("dialog", "bp-sheet", `<div class="bp-sheet-top"><p class="bp-h">${t(0)}</p><button type="button" class="bp-x">${t(9)}</button></div><ul class="bp-toc"></ul>`);
    const all = [left, right, pill, sheet];
    const each = (sel, fn) => all.forEach(root => { root.querySelectorAll(sel).forEach(fn); });

    // the post's own sections: not the related posts and the "read more" box
    const heads = [...article.querySelectorAll("h2")].filter(h => !h.closest(".b-related,.b-more") && clean(h.textContent));
    const still = matchMedia("(prefers-reduced-motion:reduce)");
    const go = i => {
        if (sheet.open) sheet.close();
        heads[i].scrollIntoView({ behavior: still.matches ? "auto" : "smooth", block: "start" });
    };
    let now = -1;
    const mark = i => {
        if (i === now) return;
        now = i;
        if (i < 0) each(".bp-in", box => { box.scrollTop = 0; });
        each(".bp-toc", ul => [...ul.querySelectorAll("button")].forEach((b, k) => {
            if (k !== i) return b.removeAttribute("aria-current");
            b.setAttribute("aria-current", "true");
            // keep the current section in view inside a long list, without moving the page
            const box = b.closest(".bp-in");
            if (!box || !box.offsetHeight || box.scrollHeight <= box.clientHeight) return;
            const a = b.getBoundingClientRect(), c = box.getBoundingClientRect();
            if (a.top < c.top || a.bottom > c.bottom) box.scrollTop += a.top - c.top - c.height / 3;
        }));
    };
    const write = code => {
        lang = T[code] ? code : "en";
        each("[data-t]", el => { el.textContent = T[lang][el.dataset.t]; el.lang = lang; });
        each(".bp-toc", ul => ul.replaceChildren(...heads.map((h, i) => {
            const li = document.createElement("li"), b = document.createElement("button");
            b.type = "button";
            b.textContent = clean(h.textContent);
            b.addEventListener("click", () => go(i));
            li.append(b);
            return li;
        })));
        const seen = new Set();
        const next = [...article.querySelectorAll(".b-related a[href^='/blog/']")]
            .filter(a => !seen.has(a.pathname) && seen.add(a.pathname)).slice(0, 4);
        each(".bp-next", ul => ul.replaceChildren(...next.map(a => {
            const li = document.createElement("li"), link = document.createElement("a"), img = new Image(52, 64), text = document.createElement("span");
            link.href = a.getAttribute("href");
            // "Topic: what the post covers" is shortened to the topic
            text.textContent = clean(a.textContent).replace(/^([^:]{4,60}):\s.*$/, "$1");
            img.alt = "";
            img.loading = "lazy";
            img.decoding = "async";
            img.onerror = () => img.remove(); // some older posts have no picture here
            img.src = `/blog/images/${a.pathname.split("/").pop()}.jpg`;
            link.append(img, text);
            li.append(link);
            return li;
        })));
        each(".bp-next-card", el => { el.hidden = !next.length; });
        each(".bp-toc-card", el => { el.hidden = heads.length < 2; });
        now = -1;
        follow();
    };

    const nav = document.querySelector(".b-nav");
    const bar = make("div", "bp-bar");
    const follow = () => {
        const box = article.getBoundingClientRect();
        const done = Math.min(1, Math.max(0, (innerHeight * .4 - box.top) / Math.max(1, box.height - innerHeight * .4)));
        bar.style.transform = `scaleX(${done})`;
        pill.classList.toggle("on", heads.length > 1 && box.top < -240 && box.bottom > innerHeight);
        let i = -1;
        heads.forEach((h, k) => { if (h.getBoundingClientRect().top < innerHeight * .3) i = k; });
        mark(i);
    };
    let waiting = false;
    const later = () => { if (!waiting) { waiting = true; requestAnimationFrame(() => { waiting = false; follow(); }); } };

    post.append(left, right);
    document.body.append(pill, sheet);
    if (nav) nav.append(bar);
    pill.addEventListener("click", () => sheet.showModal());
    sheet.addEventListener("click", e => { if (e.target === sheet || e.target.closest(".bp-x")) sheet.close(); });
    const url = (document.querySelector('link[rel="canonical"]') || location).href;
    each("[data-wa]", a => { a.href = `https://wa.me/?text=${encodeURIComponent(`${document.title}\n${url}`)}`; });
    each("[data-copy]", b => b.addEventListener("click", () => {
        const word = b.querySelector("[data-t]");
        navigator.clipboard.writeText(url).then(() => {
            word.textContent = T[lang][8];
            setTimeout(() => { word.textContent = T[lang][7]; }, 2000);
        }).catch(() => {});
    }));
    addEventListener("scroll", later, { passive: true });
    addEventListener("resize", later);
    document.addEventListener("blog-lang", e => write(e.detail));
    write(saved());
})();
