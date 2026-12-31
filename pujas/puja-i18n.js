// Language menu for the puja and gemstone pages (/pujas, /gemstones and the pages under them): the same 12 languages as the homepage and the web app.
// The article is written in Hindi; each translatable block carries data-t="<key>" and is swapped as a whole from
// /pujas/i18n/<page>.<code>.json ({key: html}, made by tools/make-pujas.mjs). The header and footer are the site's
// (English source) and use the homepage's /i18n/<code>.json, as i18n.js does. The choice is shared with the rest of
// the site (localStorage "as-lang"); a visitor who never chose one reads the page in Hindi.
// A language the article is written in also has a page of its own (/<code>/pujas/<slug>, hreflang links): choosing it in
// the menu opens that page. The gemstone pages have no /i18n files, so there it is always the page of its own.
(() => {
    const LANGS = [
        ["hi", "हिन्दी", "हिं"], ["en", "English", "EN"], ["bn", "বাংলা", "বাং"], ["mr", "मराठी", "मरा"],
        ["gu", "ગુજરાતી", "ગુજ"], ["pa", "ਪੰਜਾਬੀ", "ਪੰਜ"], ["or", "ଓଡ଼ିଆ", "ଓଡ଼"], ["as", "অসমীয়া", "অস"],
        ["ta", "தமிழ்", "தமி"], ["te", "తెలుగు", "తెలు"], ["kn", "ಕನ್ನಡ", "ಕನ್ನ"], ["ml", "മലയാളം", "മല"]
    ];
    const PAGES = {};
    document.querySelectorAll('link[rel="alternate"][hreflang]').forEach(l => { PAGES[l.hreflang] = new URL(l.href).pathname; });
    // three more languages that only the site's own pages have, not the web app
    [["ne", "नेपाली", "ने"], ["ur", "اردو", "اُر"], ["sa", "संस्कृतम्", "सं"]].forEach(l => { if (PAGES[l[0]]) LANGS.push(l); });
    const WEBAPP = { ne: "hi", sa: "hi", ur: "en" };
    const CODES = LANGS.map(l => l[0]);
    const KEY = "as-lang";
    const FIXED = "langFixed" in document.documentElement.dataset ? document.documentElement.lang : null;   // a page of its own
    const SRC = FIXED || "hi";
    const GEMS = /^(\/[a-z]{2})?\/gemstones(\/|$|\.)/.test(location.pathname);
    const here = location.pathname.replace(/\.html$/, "").replace(/\/+$/, "");
    const norm = s => s.replace(/\s+/g, " ").trim();
    const page = (location.pathname.replace(/\.html$/, "").replace(/\/+$/, "").split("/pujas")[1] || "").replace(/^\//, "") || "index";
    const APP = /^https:\/\/app\.astroshrine\.in\/[a-z]{2}(?=\/|$)/;

    // Signed in to the web app: the header greets the visitor by name (as on the homepage)
    const signedName = (() => {
        try { const m = document.cookie.match(/(?:^|;\s*)as_name=([^;]*)/); return m ? decodeURIComponent(m[1]).trim().slice(0, 30) : ""; }
        catch (e) { return ""; }
    })();
    if (signedName) {
        document.querySelectorAll('.nav-cta a.btn-gold[href*="/login"]').forEach(a => {
            a.setAttribute("href", a.getAttribute("href").replace(/\/login$/, "/home"));
            a.classList.add("nav-me");
            a.textContent = "";
            const icon = document.createElement("i"); icon.className = "ph-fill ph-user-circle"; icon.setAttribute("aria-hidden", "true");
            const label = document.createElement("span"); label.setAttribute("data-no-i18n", "");
            // "Namaste," drops out on laptop widths (style.css) so the header stays on one line
            const hello = document.createElement("span"); hello.className = "nav-me-hello"; hello.textContent = "Namaste, ";
            const name = document.createElement("span"); name.className = "nav-me-name"; name.textContent = signedName;
            label.append(hello, name);
            a.append(icon, " ", label);
        });
    }

    // the article: whole blocks by key
    const blocks = [...document.querySelectorAll("[data-t]")].map(el => [el, el.dataset.t, el.innerHTML]);
    const title = document.title;
    const desc = document.querySelector('meta[name="description"]');
    const descSrc = desc ? desc.content : "";
    // the header and footer: text nodes, English source
    const SKIP = "script,style,svg,.lang-menu,.mega,[data-no-i18n],[data-t]";
    const chrome = [];
    document.querySelectorAll("header.nav-wrap, footer.footer").forEach(root => {
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
            acceptNode: n => (n.parentElement && !n.parentElement.closest(SKIP) && norm(n.nodeValue)) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT
        });
        for (let n; (n = walker.nextNode());) chrome.push([n, n.nodeValue]);
    });
    const links = [...document.querySelectorAll('a[href^="https://app.astroshrine.in/"]')];
    const rashifalLinks = [...document.querySelectorAll('.nav-wrap a[href="/rashifal"]')];

    const pageDicts = { [SRC]: {} }, siteDicts = { en: {} };
    const get = (url) => fetch(url).then(r => r.ok ? r.json() : {}).catch(() => ({}));
    const load = code => Promise.all([
        GEMS || pageDicts[code] ? pageDicts[code] : get(`/pujas/i18n/${page}.${code}.json`).then(d => (pageDicts[code] = d)),
        siteDicts[code] ? siteDicts[code] : get(`/i18n/${code}.json`).then(d => (siteDicts[code] = d)),
    ]);

    const menus = [...document.querySelectorAll(".lang-menu")];
    const apply = (code) => {
        const pd = pageDicts[code] || {}, sd = siteDicts[code] || {};
        blocks.forEach(([el, k, src]) => { const t = pd[k]; el.innerHTML = t || src; if (t) el.lang = code; else el.removeAttribute("lang"); });
        chrome.forEach(([n, en]) => { const t = sd[norm(en)]; n.nodeValue = t ? en.match(/^\s*/)[0] + t + en.match(/\s*$/)[0] : en; });
        links.forEach(a => a.setAttribute("href", a.getAttribute("href").replace(APP, `https://app.astroshrine.in/${WEBAPP[code] || code}`)));
        rashifalLinks.forEach(a => a.setAttribute("href", code === "en" || code === "hi" ? "/rashifal" : `/${code}/rashifal`));
        document.title = pd._title || title;
        if (desc) desc.content = pd._desc || descSrc;
        document.documentElement.lang = code;   // the Pujas menu follows this
        const main = document.querySelector("main"); if (main) main.dir = code === "ur" ? "rtl" : "";
        const [, name, short] = LANGS.find(l => l[0] === code);
        menus.forEach(m => {
            m.querySelector(".lm-cur").textContent = short;
            m.querySelector(".lm-btn").setAttribute("aria-label", `${sd["Choose language"] || "Choose language"}: ${name}`);
            m.querySelectorAll("[data-lang]").forEach(o => o.setAttribute("aria-selected", o.dataset.lang === code ? "true" : "false"));
        });
    };
    const choose = code => load(code).then(() => apply(code));

    menus.forEach(m => {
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
            const own = PAGES[o.dataset.lang] || (FIXED && o.dataset.lang !== FIXED && PAGES.hi);
            if (own && own !== here) { location.href = own; return; }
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

    let lang = SRC;
    try { const s = localStorage.getItem(KEY); if (CODES.includes(s) && !FIXED) lang = s; } catch (e) {}
    if (GEMS && !FIXED && lang !== "hi" && PAGES[lang]) location.replace(PAGES[lang]);
    else choose(lang);
})();
