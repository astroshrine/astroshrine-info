// Language menu for the blog: the same 12 languages as the homepage and the web app (app.astroshrine.in).
// English is the source text in each blog page. Each text block (heading, paragraph, list item, table cell, caption,
// menu link) is swapped as a whole, inline links and bold included, from /blog/i18n/<page>.<code>.json, where the keys
// are the block's English HTML. A block missing from a language stays English, so a new post works at once and shows
// in other languages as its translations are added (see blog/README.md).
// The choice is shared with the homepage (localStorage "as-lang").
(() => {
    const LANGS = [
        ["hi", "Hindi", "HI"], ["en", "English", "EN"], ["bn", "Bengali", "BN"], ["mr", "Marathi", "MR"],
        ["gu", "Gujarati", "GU"], ["pa", "Punjabi", "PA"], ["or", "Odia", "OR"], ["as", "Assamese", "AS"],
        ["ta", "Tamil", "TA"], ["te", "Telugu", "TE"], ["kn", "Kannada", "KN"], ["ml", "Malayalam", "ML"]
    ];
    const CODES = LANGS.map(l => l[0]);
    const KEY = "as-lang";
    // the language the page is written in: English for most posts, Hindi for some
    const SRC = document.documentElement.lang || "en";
    const BLOCKS = "h1,h2,h3,h4,p,li,th,td,figcaption,dt,dd,summary,.b-logo small,.b-links a,.b-btn,.b-crumbs a,.b-crumbs > span:not(:empty),.b-foot nav a";
    const SKIP = "script,style,.lang-menu,[data-no-i18n]";
    const norm = s => s.replace(/\s+/g, " ").trim();
    // the page's name: "index" for /blog, else the post's slug
    const page = (document.body.dataset.blogPage ? "" : location.pathname.replace(/\/+$/, "").split("/blog")[1] || "").replace(/^\/|\.html$/g, "") || "index";
    // the list of posts comes in pages (tools/make-blog-pages.mjs): each has the translations of its own cards only
    const listPage = document.body.dataset.blogPage;

    // The Kundli link of the blog's header, on every post, and Rashifal on the older posts that lack it
    const main = document.querySelector(".b-links");
    if (main) {
        const add = (href, text, before) => main.querySelector(`a[href="${href}"]`) || before?.insertAdjacentHTML("beforebegin", `<a href="${href}" translate="no" class="notranslate">${text}</a> `);
        const next = main.querySelector('a[href="/2027-predictions"]');
        add("/rashifal", "Rashifal", next);
        add("/kundli", "Kundli", next);
    }

    // innermost blocks only (a list item holding a paragraph is swapped through the paragraph)
    const blocks = [...document.querySelectorAll(BLOCKS)]
        .filter(el => !el.closest(SKIP) && !el.querySelector(BLOCKS) && norm(el.textContent))
        .map(el => [el, el.innerHTML]);
    const alts = [...document.querySelectorAll("img[alt]")].filter(el => norm(el.alt)).map(el => [el, el.alt]);
    const title = document.title;
    const desc = document.querySelector('meta[name="description"]');
    const descEn = desc ? desc.content : "";

    // every English key of this page, for adding translations of a new post
    window.blogI18nKeys = () => {
        const keys = [title, descEn, ...blocks.map(b => norm(b[1])), ...alts.map(a => norm(a[1]))].filter(Boolean);
        return [...new Set(keys)];
    };

    const dicts = { en: {} };
    // The header's Rashifal link was added after the posts' translation files were made, so its words are here. Only
    // added to a page that has a translation file: a page without one is translated by Google (needsGT).
    const NAV = { Rashifal: { hi: "राशिफल", mr: "राशीभविष्य", gu: "રાશિફળ", bn: "রাশিফল", as: "ৰাশিফল", pa: "ਰਾਸ਼ੀਫਲ", or: "ରାଶିଫଳ", ta: "ராசிபலன்", te: "రాశిఫలాలు", kn: "ರಾಶಿ ಭವಿಷ್ಯ", ml: "രാശിഫലം" },
        Kundli: { hi: "कुंडली", mr: "कुंडली", gu: "કુંડળી", bn: "কুণ্ডলী", as: "কুণ্ডলী", pa: "ਕੁੰਡਲੀ", or: "କୁଣ୍ଡଳୀ", ta: "ஜாதகம்", te: "జాతకం", kn: "ಜಾತಕ", ml: "ജാതകം" } };
    const withNav = (code, d) => Object.keys(d).length ? { ...Object.fromEntries(Object.entries(NAV).map(([k, v]) => [k, v[code]]).filter(([, v]) => v)), ...d } : d;
    const load = code => dicts[code] ? Promise.resolve(dicts[code])
        : fetch(listPage ? `/blog/page/${listPage}.${code}.json` : `/blog/i18n/${page}.${code}.json`).then(r => r.ok ? r.json() : {}).catch(() => ({})).then(d => (dicts[code] = withNav(code, d)));

    const menus = [...document.querySelectorAll(".lang-menu")];
    const apply = (code) => {
        const d = dicts[code] || {};
        const tr = en => d[norm(en)];
        blocks.forEach(([el, en]) => { const t = tr(en); el.innerHTML = t || en; el.lang = t ? code : SRC; });
        alts.forEach(([el, en]) => { el.alt = tr(en) || en; });
        document.title = tr(title) || title;
        if (desc) desc.content = tr(descEn) || descEn;
        document.documentElement.lang = code === "en" ? SRC : code;
        // the blog page shows only the posts of this language (blog-index.js)
        document.dispatchEvent(new CustomEvent("blog-lang", { detail: code }));
        const [, name, short] = LANGS.find(l => l[0] === code);
        menus.forEach(m => {
            m.querySelector(".lm-cur").textContent = short;
            m.querySelector(".lm-btn").setAttribute("aria-label", `Choose language: ${name}`);
            m.querySelectorAll("[data-lang]").forEach(o => o.setAttribute("aria-selected", o.dataset.lang === code ? "true" : "false"));
        });
    };
    const choose = code => load(code).then(() => { apply(code); googleTranslate(code); });

    // Google Translate, as on FutureForYou, for every page or language without its own translation file: a post
    // written in Hindi, Kannada and so on shows in the chosen language, and so do posts added later. A post with a
    // translation file for the chosen language uses that file instead. The blog page translates its cards from
    // whatever language each is in. Google reads the "googtrans" cookie (/from/to) when its script loads, so a
    // change of language after Google has translated the page reloads it.
    const GT_SRC = page === "index" ? "auto" : SRC;
    const hasDict = c => Object.keys(dicts[c] || {}).length > 0;
    const needsGT = code => page === "index"
        ? [...document.querySelectorAll(".b-card:not([data-off])")].some(c => (c.dataset.lang || "en") !== code)
        : code !== SRC && !hasDict(code);
    const gtCookie = () => decodeURIComponent((document.cookie.match(/(?:^|;\s*)googtrans=([^;]*)/) || [])[1] || "");
    const setGtCookie = v => {
        const site = location.hostname.split(".").slice(-2).join(".");
        const end = v ? "" : "; expires=Thu, 01 Jan 1970 00:00:00 GMT";
        ["", `; domain=${location.hostname}`, `; domain=.${site}`].forEach(d => { document.cookie = `googtrans=${v}; path=/${d}${end}`; });
    };
    let gtLoaded = false;
    // the logo keeps the brand name in Latin letters (in sentences Google writes it in the reader's script, which reads
    // better than a Latin word Google would glue to its neighbours)
    const keepBrand = () => {
        const texts = [];
        document.querySelectorAll(".b-logo").forEach(logo => {
            const walk = document.createTreeWalker(logo, NodeFilter.SHOW_TEXT);
            while (walk.nextNode()) if (/Astro ?Shrine/.test(walk.currentNode.data)) texts.push(walk.currentNode);
        });
        texts.forEach(t => t.replaceWith(...t.data.split(/(Astro ?Shrine)/).filter(Boolean).map(part => {
            if (!/^Astro ?Shrine$/.test(part)) return part;
            const b = document.createElement("bdi"); // an inline element no blog style targets
            b.className = "notranslate";
            b.setAttribute("translate", "no");
            b.textContent = part;
            return b;
        })));
    };
    // In English Google turns the kundli term "yoni" (one of the 8 koots, or a form of birth) into an anatomical word.
    // Google needs the whole sentence to translate it well, so the word is put right after Google has written it.
    const keepYoni = () => {
        const WRONG = /\bvagina(s|l)?\b/gi;
        const right = s => s.replace(WRONG, (_, end) => end && end.toLowerCase() === "s" ? "Yonis" : "Yoni");
        const fix = node => {
            if (node.nodeType === Node.TEXT_NODE) {
                const s = right(node.data);
                if (s !== node.data) node.data = s;
            } else node.childNodes.forEach(fix);
        };
        const watch = el => new MutationObserver(list => list.forEach(m => {
            if (m.type === "characterData") fix(m.target);
            else m.addedNodes.forEach(fix);
        })).observe(el, { childList: true, characterData: true, subtree: true });
        watch(document.body);
        const name = document.querySelector("title");
        if (name) watch(name);
    };
    const loadGT = code => {
        gtLoaded = true;
        keepBrand();
        if (code === "en") keepYoni();
        const style = document.createElement("style");
        style.textContent = ".goog-te-banner-frame,iframe.skiptranslate,#goog-gt-tt,.goog-te-balloon-frame,#gt-box{display:none!important}"
            + "body{top:0!important}.goog-text-highlight{background:none!important;box-shadow:none!important}";
        document.head.append(style);
        const box = document.createElement("div");
        box.id = "gt-box";
        document.body.append(box);
        window.blogGT = () => new google.translate.TranslateElement({ pageLanguage: GT_SRC, autoDisplay: false }, "gt-box");
        const s = document.createElement("script");
        s.src = "https://translate.google.com/translate_a/element.js?cb=blogGT";
        s.defer = true;
        document.body.append(s);
    };
    const googleTranslate = code => {
        const want = needsGT(code) ? `/${GT_SRC}/${code}` : "";
        if (gtCookie() === want) { if (want && !gtLoaded) loadGT(code); return; }
        setGtCookie(want);
        if (gtLoaded || document.documentElement.classList.contains("translated-ltr")) location.reload();
        else if (want) loadGT(code);
    };

    menus.forEach(m => {
        m.classList.add("notranslate"); // Google must not translate the language names
        m.setAttribute("translate", "no");
        const btn = m.querySelector(".lm-btn");
        const list = m.querySelector(".lm-list");
        list.innerHTML = LANGS.map(([c, name]) =>
            `<li role="option" tabindex="-1" data-lang="${c}" lang="${c}" aria-selected="false">${name}</li>`).join("");
        const close = () => { m.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); };
        btn.addEventListener("click", e => {
            e.stopPropagation();
            const open = !m.classList.contains("open");
            m.classList.toggle("open", open);
            btn.setAttribute("aria-expanded", open ? "true" : "false");
            if (open) (list.querySelector('[aria-selected="true"]') || list.firstElementChild).focus();
        });
        list.addEventListener("click", e => {
            const o = e.target.closest("[data-lang]");
            if (!o) return;
            try { localStorage.setItem(KEY, o.dataset.lang); } catch (err) {}
            choose(o.dataset.lang);
            close();
            btn.focus();
        });
        list.addEventListener("keydown", e => {
            const items = [...list.children], i = items.indexOf(document.activeElement);
            if (e.key === "ArrowDown") { e.preventDefault(); items[(i + 1) % items.length].focus(); }
            else if (e.key === "ArrowUp") { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
            else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); document.activeElement.click(); }
            else if (e.key === "Escape") { close(); btn.focus(); }
        });
        document.addEventListener("click", e => { if (!m.contains(e.target)) close(); });
    });

    let lang = "en";
    try { const s = localStorage.getItem(KEY); if (CODES.includes(s)) lang = s; } catch (e) {}
    choose(lang);

    // the panels beside a post (blog-post.js)
    if (page !== "index") {
        const s = document.createElement("script");
        s.src = "/blog/blog-post.js";
        document.body.append(s);
    }
})();
