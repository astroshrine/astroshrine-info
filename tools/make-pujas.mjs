// Builds the puja pages: pujas/index.html (every puja bookable at Shri Mahakal Dham, by category) and
// pujas/<slug>.html (one article per puja, ending in "Book your puja", which opens that puja's booking page on
// shrimahakaldham.com). Run after changing anything in tools/pujas/ or the site header/footer:
//
//   npm run pujas
//
// Sources, in tools/pujas/:
//   pujas.json            the pujas live on shrimahakaldham.com: id + mahakalSlug (booking link), category, price
//   content/<id>.hi.json  the article, in Hindi (the pages' own language)
//                         (optional "beforeHeading" + "before": [[q, a]]: the owner's "before you book" questions, answered)
//                         (optional "answer": the short answer shown first; "more": [[q, a]]: extra questions people search.
//                         Both are shown only while the page is read in Hindi)
//   content/<id>.<code>.json  the same article in another of the site's 12 languages
//   ui.<code>.json        the pages' shared words (headings, buttons, menu) per language
// Every language an article is written in also gets a page of its own, /<code>/pujas/<slug> (and /<code>/pujas, the list),
// so search engines can find it; the pages of one puja point to each other (hreflang).
// It writes the pages, their translations pujas/i18n/<page>.<code>.json (read by pujas/puja-i18n.js), the header
// menu's data pujas/menu.json (read by pujas/puja-menu.js on every page with the Pujas menu), and adds the pages to
// sitemap.xml. Header and footer are copied from panchang.html with paths made absolute. Running it twice changes nothing.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SRC = join(ROOT, "tools", "pujas");
const OUT = join(ROOT, "pujas");
const SITE = "https://www.astroshrine.in";
const CODES = ["hi", "en", "bn", "mr", "gu", "pa", "or", "as", "ta", "te", "kn", "ml", "ne", "ur", "sa"];

const json = f => JSON.parse(readFileSync(f, "utf8"));
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
// article text may hold <b>…</b>; everything else is escaped
const txt = s => esc(s).replace(/&lt;(\/?)b&gt;/g, "<$1b>");
const rs = n => "₹" + Number(n).toLocaleString("en-IN");
const ld = o => JSON.stringify({ "@context": "https://schema.org", "@graph": o }, null, 2).replace(/</g, "\\u003c");

const { pujas: BOOKABLE, categories: CATS, info: INFO_ALL = [] } = json(join(SRC, "pujas.json"));
const UI = Object.fromEntries(CODES.filter(c => existsSync(join(SRC, `ui.${c}.json`))).map(c => [c, json(join(SRC, `ui.${c}.json`))]));
const content = (id, code) => { const f = join(SRC, "content", `${id}.${code}.json`); return existsSync(f) ? json(f) : null; };
// information pages (not bookable) are built once their Hindi article exists
const INFO = INFO_ALL.filter(p => existsSync(join(SRC, "content", `${p.id}.hi.json`)));
const PUJAS = [...BOOKABLE, ...INFO];
const isInfo = p => p.related !== undefined;
const C = Object.fromEntries(PUJAS.map(p => [p.id, Object.fromEntries(CODES.map(c => [c, content(p.id, c)]).filter(([, v]) => v))]));
for (const p of PUJAS) if (!C[p.id].hi) throw new Error(`tools/pujas/content/${p.id}.hi.json is missing (${p.en})`);
// a puja's name in a language: its article's, else the Hindi one
const nameOf = (p, code) => (C[p.id][code] || C[p.id].hi).name;
const bookUrl = p => `https://shrimahakaldham.com/product_details/${p.id}/${p.mahakalSlug}`;
const pathOf = (p, code = "hi") => `${code === "hi" ? "" : `/${code}`}/pujas/${p.slug}`;
const listPath = code => `${code === "hi" ? "" : `/${code}`}/pujas`;
// languages that have a page of this puja, and of the list
const codesOf = p => CODES.filter(c => C[p.id][c] && UI[c]);
const LIST_CODES = CODES.filter(c => UI[c]);
// on a page of its own, a puja not written in that language yet is linked in English (in Hindi on the Marathi pages)
const other = (p, code) => C[p.id][code] ? code : code !== "mr" && C[p.id].en ? "en" : "hi";
// the puja's photo, from Shri Mahakal Dham's own product images (tools/pujas/pujas.json has its size)
const imgOf = p => `/pujas/img/${p.photo || p.slug}.jpg`;

// ─── shared header and footer, from panchang.html ────────────────────────────────────
const panchang = readFileSync(join(ROOT, "panchang.html"), "utf8");
const cut = (a, b) => panchang.slice(panchang.indexOf(a), panchang.indexOf(b) + b.length);
const absolute = s => s.replace(/(href|src)="(?!https?:|\/|#|mailto:|tel:)/g, '$1="/');
const HEADER = absolute(cut('<header class="nav-wrap">', "</header>"));
const FOOTER = absolute(cut('<footer class="footer">', "</footer>"));
const HEAD_TOP = panchang.slice(panchang.indexOf("<!-- Google tag"), panchang.indexOf("<title>")).trimEnd();
const FONTS = panchang.match(/<link href="https:\/\/fonts\.googleapis\.com[^>]*>/)[0];
if (!HEADER.includes("data-puja-menu")) throw new Error("panchang.html: the header has no Pujas menu (li data-puja-menu)");

const page = ({ path, title, description, body, jsonld, image = "/assets/logo.png", code = "hi", alternates }) => `<!DOCTYPE html>
<html lang="${code}" data-lang-pages${code === "hi" ? "" : " data-lang-fixed"}>
<head>
    ${HEAD_TOP}
    <title>${esc(title)}</title>
    <link rel="icon" type="image/png" href="/assets/logo.png" />
    <link rel="apple-touch-icon" href="/assets/logo.png" />
    <meta name="description" content="${esc(description)}">
    <link rel="canonical" href="${SITE}${path}">
    ${[...alternates, ["x-default", (alternates.find(([c]) => c === "en") || alternates[0])[1]]].map(([c, href]) => `<link rel="alternate" hreflang="${c}" href="${SITE}${href}">`).join("\n    ")}
    <meta property="og:type" content="article">
    <meta property="og:site_name" content="AstroShrine">
    <meta property="og:url" content="${SITE}${path}">
    <meta property="og:title" content="${esc(title)}">
    <meta property="og:description" content="${esc(description)}">
    <meta property="og:image" content="${SITE}${image}">
    <meta name="twitter:card" content="${image.endsWith(".jpg") ? "summary_large_image" : "summary"}">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    ${FONTS}
    <script defer src="https://unpkg.com/@phosphor-icons/web"></script>
    <link rel="stylesheet" href="/style.css">
    <link rel="stylesheet" href="/pujas/puja-menu.css">
    <link rel="stylesheet" href="/pujas/puja.css">
    <script type="application/ld+json">
${ld(jsonld)}
    </script>
    <script src="/track.js" defer></script>
</head>

<body class="pj-body">

<!-- Generated by tools/make-pujas.mjs: edit tools/pujas/, then run npm run pujas. -->
${HEADER}

${body}

${FOOTER}

<script src="/script.js"></script>
<script src="/pujas/puja-menu.js"></script>
<script src="/gemstones/gem-menu.js"></script>
<script src="/pujas/puja-i18n.js"></script>
</body>
</html>
`;

// A renderer for one language. t(key, tag, inner, attrs) writes a translatable block and keeps its HTML under key, so
// rendering a page in another language gives that page's translation file.
const renderer = () => {
    const blocks = {};
    const t = (key, tag, inner, attrs = "") => { blocks[key] = inner; return `<${tag}${attrs} data-t="${key}">${inner}</${tag}>`; };
    return { blocks, t };
};
const fill = (s, vars) => s.replace(/\{(\w+)\}/g, (_, k) => vars[k]);

// The heading names the puja or dosha itself ("विष योग क्या है"), the way people search, not "यह पूजा क्या है"
const shortName = p => C[p.id].hi.name.replace(/\s*\([^)]*\)/g, "").trim();
const topicOf = p => p.cat === "info_nakshatra" || p.cat === "info_dosh" || /दोष शांति पूजा$/.test(shortName(p)) && isInfo(p)
    ? shortName(p).replace(/ शांति( पूजा)?$/, "") : shortName(p);
const whatHeading = (p, code) => code === "hi" ? `${topicOf(p)} क्या है` : code === "en" ? `What is ${C[p.id].en.name}?` : UI[code].h_what;
// "लक्षण एवं संकेत" and "शांति के पारंपरिक उपाय" on a dosha page also name the dosha
const named = (p, code, h) => code === "hi" && p.cat === "info_dosh" && /^(लक्षण|शांति के)/.test(h) ? `${topicOf(p)} ${h.startsWith("लक्षण") ? "के " : "की "}${h}` : h;
// the brand is added only when Google can still show the whole title
const titleOf = c => c.title.length > 46 ? c.title : `${c.title} | AstroShrine`;

// ─── one puja's article ──────────────────────────────────────────────────────────────
// own: for the language's own page, whose links stay in that language; otherwise the blocks swapped in on the Hindi page
const article = (p, code, own = false) => {
    const c = C[p.id][code], u = UI[code], { blocks, t } = renderer();
    const cat = CATS.find(x => x[0] === p.cat);
    // the side list: the whole category, or the 20 around this puja when it is a long one
    const LIST = own ? PUJAS.filter(x => C[x.id][code]) : PUJAS, link = x => pathOf(x, own ? other(x, code) : "hi"), label = x => nameOf(x, own ? other(x, code) : code), list = listPath(own ? code : "hi");
    const all = LIST.filter(x => x.cat === p.cat), from = Math.max(0, Math.min(all.indexOf(p) - 9, all.length - 20));
    const same = all.length > 45 ? all.slice(from, from + 20) : all;
    const rel = isInfo(p) ? BOOKABLE.find(x => x.id === p.related) : null;
    const i = LIST.indexOf(p), prev = LIST[(i - 1 + LIST.length) % LIST.length], next = LIST[(i + 1) % LIST.length];
    const name = txt(c.name), price = rs(p.price);
    const bookIcon = `<i class="ph ph-calendar-check" aria-hidden="true"></i> `;
    const body = `<main class="pj"${code === "ur" ? ' dir="rtl"' : ""}>
<section class="pj-hero"><div class="wrap pj-hero-grid"><div>
    <nav class="pj-crumb" aria-label="Breadcrumb">${t("cr.home", "a", esc(u.home), ' href="/"')} <span>›</span> ${t("cr.pujas", "a", esc(u.pujas), ` href="${list}"`)} <span>›</span> ${t("cr.cat", "a", esc(u["cat_" + p.cat]), ` href="${list}#${p.cat}"`)}</nav>
    ${t("h1", "h1", name)}
    ${t("lead", "p", txt(c.lead), ' class="pj-lead"')}
    ${isInfo(p) ? `<div class="pj-meta">${t("m.info", "span", esc(u.infoPill))}</div>` : `<div class="pj-meta">${t("m.price", "span", `${esc(u.dakshina)} ${price}`)}${p.plain ? "" : t("m.temple", "span", esc(u.temple))}${t("m.pv", "span", esc(u.photoVideo))}</div>
    ${t("book1", "a", bookIcon + esc(u.bookTop), ` class="pj-book" href="${bookUrl(p)}" target="_blank" rel="noopener"`)}`}
</div>
    <figure class="pj-fig"><img src="${imgOf(p)}" alt="${esc(c.name)}" width="${p.img[0]}" height="${p.img[1]}"></figure>
</div></section>
<div class="pj-main">
<article>${code === "hi" && c.answer ? `
    <p class="pj-answer" data-hi-only><strong>सीधा जवाब:</strong> ${txt(c.answer)}</p>` : ""}
    ${t("h.what", "h2", esc(whatHeading(p, code)))}
    ${c.what.map((s, k) => t(`what.${k}`, "p", txt(s))).join("\n    ")}${c.before ? `
    ${t("h.before", "h2", txt(c.beforeHeading))}
    <div class="pj-faq pj-before">${c.before.map(([q, a], k) => `<details${k ? "" : " open"}>${t(`before.${k}.q`, "summary", txt(q))}${t(`before.${k}.a`, "p", txt(a))}</details>`).join("")}</div>` : ""}
${c.who ? `    ${t("h.who", "h2", txt(named(p, code, c.whoHeading)))}
    <ul>${c.who.map((s, k) => t(`who.${k}`, "li", txt(s))).join("")}</ul>
` : ""}    ${t("h.vidhi", "h2", isInfo(p) ? txt(named(p, code, c.vidhiHeading)) : esc(p.plain ? u.h_vidhiPlain : u.h_vidhi))}
    <ol class="pj-steps">${c.vidhi.map((s, k) => t(`vidhi.${k}`, "li", txt(s))).join("")}</ol>
    ${t("h.benefits", "h2", esc(u.h_benefits))}
    <ul>${c.benefits.map((s, k) => t(`ben.${k}`, "li", txt(s))).join("")}</ul>
    ${t("h.when", "h2", esc(u.h_when))}
    ${t("when", "p", txt(c.when))}
    ${t("h.faq", "h2", esc(u.h_faq))}
    <div class="pj-faq">${code === "hi" ? (c.more || []).map(([q, a]) => `<details open data-hi-only><summary>${txt(q)}</summary><p>${txt(a)}</p></details>`).join("") : ""}${c.faq.map(([q, a], k) => `<details${k ? "" : " open"}>${t(`faq.${k}.q`, "summary", txt(q))}${t(`faq.${k}.a`, "p", txt(a))}</details>`).join("")}</div>${code === "hi" && c.read ? `
    <p class="pj-read" data-hi-only><strong>यह भी पढ़ें:</strong> ${c.read.map(([href, label]) => `<a href="${href}">${esc(label)}</a>`).join(" · ")}</p>` : ""}
    ${isInfo(p) ? `${p.bookable ? "" : t("infoNote", "p", esc(u.infoNote), ' class="pj-note pj-info-note"')}
    <div class="pj-band"><div>${t("band.h", "h3", esc(u.relatedTitle))}${t("band.p", "p", txt(label(rel)))}</div>
        ${t("rel", "a", esc(u.relatedBtn), ` class="pj-book" href="${link(rel)}"`)}</div>` : `<div class="pj-band"><div>${t("band.h", "h3", esc(fill(u.bookTitle, { name: c.name })))}${t("band.p", "p", esc(fill(u.bookSub, { price })))}</div>
        ${t("book2", "a", bookIcon + esc(u.bookBtn), ` class="pj-book" href="${bookUrl(p)}" target="_blank" rel="noopener"`)}</div>`}
    <nav class="pj-pn" aria-label="More pujas">
        <a href="${link(prev)}">${t("pn.prev", "span", esc(u.prev))}${t("pn.prevName", "small", txt(label(prev)))}</a>
        <a class="pj-next" href="${link(next)}">${t("pn.next", "span", esc(u.next))}${t("pn.nextName", "small", txt(label(next)))}</a>
    </nav>
    ${t("note", "p", esc(u.note), ' class="pj-note"')}
</article>
<aside class="pj-side"><div class="pj-box">
    ${t("side.h", "h4", esc(u["cat_" + p.cat]))}
    ${same.map(x => t(`side.${x.id}`, "a", txt(label(x)), ` href="${link(x)}"${x === p ? ' aria-current="page"' : ""}`)).join("\n    ")}
    ${t("side.all", "a", esc(u.allPujas), ` class="pj-all" href="${list}"`)}
</div></aside>
</div>
</main>`;
    blocks._title = `${c.title} | AstroShrine`;
    blocks._desc = c.description;
    return { body, blocks, c, cat };
};

// ─── the list of pujas ───────────────────────────────────────────────────────────────
const index = (code, own = false) => {
    const LIST = own ? PUJAS.filter(p => C[p.id][code]) : PUJAS;
    const u = UI[code], { blocks, t } = renderer();
    const body = `<main class="pj"${code === "ur" ? ' dir="rtl"' : ""}>
<section class="pj-hero"><div class="wrap">
    <nav class="pj-crumb" aria-label="Breadcrumb">${t("cr.home", "a", esc(u.home), ' href="/"')} <span>›</span> ${t("cr.pujas", "span", esc(u.pujas))}</nav>
    ${t("h1", "h1", esc(u.indexH1))}
    ${t("lead", "p", esc(u.indexLead), ' class="pj-lead"')}
    ${t("temple", "a", esc(u.templeSite), ' class="pj-temple" href="https://shrimahakaldham.com/temple" target="_blank" rel="noopener"')}
    <a class="pj-temple pj-blogs-link" href="/pujas/blogs" data-no-i18n>${code === "ur" ? "پوجا بلاگ / Puja Blogs ←" : "पूजा ब्लॉग / Puja Blogs →"}</a>
</div></section>
<div class="pj-list">
${CATS.filter(([key]) => LIST.some(p => p.cat === key)).map(([key]) => `    <section id="${key}">
    ${t(`h.${key}`, "h2", esc(u["cat_" + key]))}
    <div class="pj-cards">
${LIST.filter(p => p.cat === key).map(p => {
        const c = C[p.id][code] || C[p.id].hi;
        return `        <a class="pj-card" href="${pathOf(p, own ? code : "hi")}"><img src="${imgOf(p)}" alt="" width="${p.img[0]}" height="${p.img[1]}" loading="lazy">${t(`n.${p.id}`, "h3", txt(c.name))}${t(`l.${p.id}`, "p", txt(c.lead))}<small>${t(`more.${p.id}`, "span", esc(u.readMore))}${isInfo(p) ? t(`info.${p.id}`, "b", esc(u.infoPill)) : `<b>${rs(p.price)}</b>`}</small></a>`;
    }).join("\n")}
    </div>
    </section>`).join("\n")}
</div>
</main>`;
    blocks._title = `${u.indexTitle} | AstroShrine`;
    blocks._desc = u.indexDesc;
    return { body, blocks };
};

// ─── write ───────────────────────────────────────────────────────────────────────────
mkdirSync(join(OUT, "i18n"), { recursive: true });
const writeDict = (name, code, blocks) => writeFileSync(join(OUT, "i18n", `${name}.${code}.json`), JSON.stringify(blocks, null, 1) + "\n");
let dicts = 0, pages = 0;
// writes the page served at a path
const put = (path, html) => {
    const file = join(ROOT, path.endsWith("/pujas") ? `${path}/index.html` : `${path}.html`);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, html);
    pages++;
};

for (const p of PUJAS) {
    for (const code of codesOf(p)) {
    const { body, c } = article(p, code, code !== "hi");
    const path = pathOf(p, code), u = UI[code], hi = code === "hi";
    put(path, page({
        code, alternates: codesOf(p).map(x => [x, pathOf(p, x)]), path, title: titleOf(c), description: c.description, body, image: imgOf(p),
        jsonld: [
            { "@type": "Article", headline: c.title, description: c.description, inLanguage: code, url: SITE + path, image: SITE + imgOf(p),
              author: { "@type": "Organization", name: "AstroShrine" }, publisher: { "@type": "Organization", name: "AstroShrine", logo: { "@type": "ImageObject", url: `${SITE}/assets/logo.png` } } },
            { "@type": "BreadcrumbList", itemListElement: [[hi ? "होम" : u.home, "/"], [hi ? "पूजा" : u.pujas, listPath(code)], [c.name, path]].map(([name, item], k) => ({ "@type": "ListItem", position: k + 1, name, item: SITE + item })) },
            { "@type": "FAQPage", mainEntity: [...(c.before || []), ...(hi && c.more || []), ...c.faq].map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
        ],
    }));
    }
    for (const code of CODES) if (code !== "hi" && C[p.id][code] && UI[code]) { writeDict(p.slug, code, article(p, code).blocks); dicts++; }
}
{
    for (const code of LIST_CODES) {
        const { body } = index(code, code !== "hi"), u = UI[code];
        put(listPath(code), page({
            code, alternates: LIST_CODES.map(x => [x, listPath(x)]),
            path: listPath(code), title: `${u.indexTitle} | AstroShrine`, description: u.indexDesc, body,
            jsonld: [{ "@type": "ItemList", name: u.indexH1, itemListElement: PUJAS.filter(p => C[p.id][code]).map((p, k) => ({ "@type": "ListItem", position: k + 1, name: C[p.id][code].name, url: SITE + pathOf(p, code) })) }],
        }));
    }
    for (const code of CODES) if (code !== "hi" && UI[code]) { writeDict("index", code, index(code).blocks); dicts++; }
}

// the header menu's data, in every language there is
const per = f => Object.fromEntries(CODES.map(code => [code, f(code)]).filter(([, v]) => v));
writeFileSync(join(OUT, "menu.json"), JSON.stringify({
    ui: Object.fromEntries(["temple", "menuTempleOpen", "allPujas"].map(k => [k, per(code => UI[code] && UI[code][k])])),
    categories: CATS.filter(([key]) => PUJAS.some(p => p.cat === key)).map(([key]) => ({ key, names: per(code => UI[code] && UI[code]["cat_" + key]) })),
    pujas: PUJAS.map(p => ({ slug: p.slug, cat: p.cat, price: p.price || null, names: per(code => C[p.id][code] && C[p.id][code].name) })),
}) + "\n");

// ─── sitemap ─────────────────────────────────────────────────────────────────────────
const sitemapFile = join(ROOT, "sitemap.xml");
let sitemap = readFileSync(sitemapFile, "utf8");
const paths = [...LIST_CODES.map(listPath), ...PUJAS.flatMap(p => codesOf(p).map(c => pathOf(p, c)))];
const missing = paths.filter(p => !sitemap.includes(`<loc>${SITE}${p}</loc>`));
if (missing.length) {
    const nl = sitemap.includes("\r\n") ? "\r\n" : "\n";
    const anchor = `  <url>${nl}    <loc>${SITE}/panchang</loc>`;
    if (!sitemap.includes(anchor)) throw new Error("sitemap.xml: /panchang entry not found, add the puja pages by hand");
    const entries = missing.map(p => `  <url>${nl}    <loc>${SITE}${p}</loc>${nl}    <lastmod>2026-12-22</lastmod>${nl}    <changefreq>monthly</changefreq>${nl}    <priority>${p === "/pujas" ? "0.8" : p.startsWith("/pujas/") ? "0.7" : "0.6"}</priority>${nl}  </url>${nl}`).join("");
    sitemap = sitemap.replace(anchor, entries + anchor);
    writeFileSync(sitemapFile, sitemap);
}
const langs = Object.fromEntries(CODES.map(code => [code, PUJAS.filter(p => C[p.id][code]).length]));
console.log(`pujas: wrote ${pages} pages, ${dicts} translation files, ${missing.length} new sitemap entries; articles per language:`, langs);
