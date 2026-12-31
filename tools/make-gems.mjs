// Builds the gemstone pages: gemstones/index.html (every gemstone and astro product, by category) and
// gemstones/<slug>.html (one article per item, ending in "Buy now", which opens that item on the AstroGems store,
// astrogems.astroshrine.in). Same structure and look as the puja pages (tools/make-pujas.mjs). Run:
//
//   node tools/make-gems.mjs
//
// Sources, in tools/gems/: gems.json (items, store link, photo), content/<id>.hi.json (the article, in Hindi),
// content/<id>.<code>.json (the same in another language: it gets a page of its own, /<code>/gemstones/<slug>),
// ui.<code>.json (shared words per language), stubs.hi.json (name + one line for items whose article is not written yet), ui.hi.json (shared words).

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SRC = join(ROOT, "tools", "gems");
const OUT = join(ROOT, "gemstones");
const SITE = "https://www.astroshrine.in";

const json = f => JSON.parse(readFileSync(f, "utf8"));
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const txt = s => esc(s).replace(/&lt;(\/?)b&gt;/g, "<$1b>");
const ld = o => JSON.stringify({ "@context": "https://schema.org", "@graph": o }, null, 2).replace(/</g, "\\u003c");

const { store: STORE, categories: CATS, items: ITEMS } = json(join(SRC, "gems.json"));
const CODES = ["hi", "en", "bn", "mr", "gu", "pa", "or", "as", "ta", "te", "kn", "ml", "ne", "ur", "sa"];
const UI = Object.fromEntries(CODES.map(c => [c, json(join(SRC, `ui.${c}.json`))]));
const ALL = Object.fromEntries(CODES.map(c => [c, Object.fromEntries(ITEMS.map(p => { const f = join(SRC, "content", `${p.id}.${c}.json`); return [p.id, existsSync(f) ? json(f) : null]; }))]));
// the language being written: its words, its articles
let code, U, C, ARTICLES;
const speak = c => { code = c; U = UI[c]; C = ALL[c]; ARTICLES = ITEMS.filter(p => C[p.id]); };
speak("hi");
const STUBS = existsSync(join(SRC, "stubs.hi.json")) ? json(join(SRC, "stubs.hi.json")) : {};
const nameOf = p => C[p.id] ? C[p.id].name : p.hi;
const leadOf = p => C[p.id] ? C[p.id].lead : ((STUBS[p.id] || [])[1] || "");
const shopUrl = p => p.shop ? `${STORE}/${p.shop}` : null;
const listPath = (c = code) => `${c === "hi" ? "" : `/${c}`}/gemstones`;
const pathOf = (p, c = code) => `${listPath(c)}/${p.slug}`;
const codesOf = p => CODES.filter(c => ALL[c][p.id]);
const imgOf = p => p.img ? `/gemstones/img/${p.img[0]}` : null;
const gemIcon = `<span class="gm-noimg" aria-hidden="true"><i class="ph-fill ph-diamond"></i></span>`;
const fill = (s, v) => s.replace(/\{(\w+)\}/g, (_, k) => v[k]);

const panchang = readFileSync(join(ROOT, "panchang.html"), "utf8");
const cut = (a, b) => panchang.slice(panchang.indexOf(a), panchang.indexOf(b) + b.length);
const absolute = s => s.replace(/(href|src)="(?!https?:|\/|#|mailto:|tel:)/g, '$1="/');
// the header's Gemstones link becomes a menu like Pujas (gemstones/gem-menu.js); without JS it still opens /gemstones
const HEADER = absolute(cut('<header class="nav-wrap">', "</header>")).replace(/<li><a class="nav-gems"[^>]*>(.*?)<\/a><\/li>/, '<li class="has-mega" data-gem-menu><a class="nav-gems" href="/gemstones">$1 <i class="ph ph-caret-down" aria-hidden="true"></i></a></li>');
if (!HEADER.includes("data-gem-menu")) throw new Error("panchang.html: the Gemstones link was not found in the header");
const FOOTER = absolute(cut('<footer class="footer">', "</footer>"));
const HEAD_TOP = panchang.slice(panchang.indexOf("<!-- Google tag"), panchang.indexOf("<title>")).trimEnd();
const FONTS = panchang.match(/<link href="https:\/\/fonts\.googleapis\.com[^>]*>/)[0];

const page = ({ path, title, description, body, jsonld, image = "/assets/logo.png", alternates }) => `<!DOCTYPE html>
<html lang="${code}" data-lang-pages${code === "hi" ? "" : " data-lang-fixed"}>
<head>
    ${HEAD_TOP}
    <title>${esc(title)}</title>
    <link rel="icon" type="image/png" href="/assets/logo.png" />
    <meta name="description" content="${esc(description)}">
    <link rel="canonical" href="${SITE}${path}">
    ${[...alternates, ["x-default", (alternates.find(([c]) => c === "en") || alternates[0])[1]]].map(([c, href]) => `<link rel="alternate" hreflang="${c}" href="${SITE}${href}">`).join("\n    ")}
    <meta property="og:type" content="article">
    <meta property="og:site_name" content="AstroShrine">
    <meta property="og:url" content="${SITE}${path}">
    <meta property="og:title" content="${esc(title)}">
    <meta property="og:description" content="${esc(description)}">
    <meta property="og:image" content="${SITE}${image}">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    ${FONTS}
    <script defer src="https://unpkg.com/@phosphor-icons/web"></script>
    <link rel="stylesheet" href="/style.css">
    <link rel="stylesheet" href="/pujas/puja-menu.css">
    <link rel="stylesheet" href="/pujas/puja.css">
    <link rel="stylesheet" href="/gemstones/gems.css">
    <script type="application/ld+json">
${ld(jsonld)}
    </script>
    <script src="/track.js" defer></script>
</head>

<body class="pj-body">

<!-- Generated by tools/make-gems.mjs: edit tools/gems/, then run node tools/make-gems.mjs. -->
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

// Gemstones and crystals: headings and titles use the stone's name, the way people search ("मूंगा रत्न किसे पहनना चाहिए",
// "sunstone in hindi"). Rudraksha, yantras and other items keep the words from their own article.
const nounOf = p => {
    if (code !== "hi") return null;
    const short = C[p.id].name.replace(/\s*\(.*$/, "");
    if (p.cat === "crystal") return /स्टोन|मणि|पिरामिड|क्रिस्टल/.test(short) ? short : `${short} स्टोन`;
    return p.cat === "navratna" || p.cat === "upratna" ? (/रत्न/.test(short) ? short : `${short} रत्न`) : null;
};
const titleOf = p => {
    const c = C[p.id], noun = nounOf(p), en = (c.name.match(/\(([^)]+)\)/) || [])[1];
    if (!noun || !en) return code !== "hi" && c.title.length > 46 ? c.title : `${c.title} | AstroShrine`;
    const [full, brief] = p.cat === "crystal"
        ? [`${noun} (${en}) in Hindi: मतलब, ग्रह, फायदे, उपयोग`, `${noun} (${en}) in Hindi: मतलब, फायदे`]
        : [`${noun} (${en}) किसे पहनना चाहिए? उंगली, विधि, फायदे`, `${noun} (${en}): किसे पहनें, विधि, फायदे`];
    return full.length > 68 ? brief : full;
};
// "किस उंगली में" is asked for every ring stone: answered from the facts table, unless the article already answers it
const faqOf = p => {
    const c = C[p.id], noun = nounOf(p), f = Object.fromEntries(c.facts);
    if (!noun || !f["उंगली"] || c.faq.some(([q]) => q.includes("उंगली"))) return c.faq;
    return [[`${noun} किस उंगली में पहनना चाहिए?`, `परंपरा के अनुसार उंगली: ${f["उंगली"]}।${f["धातु"] ? ` धातु: ${f["धातु"]}।` : ""}${f["दिन"] ? ` दिन: ${f["दिन"]}।` : ""} पहनने से पहले अपनी कुंडली आचार्य को ज़रूर दिखाएँ।`], ...c.faq];
};

const shopIcon = `<i class="ph ph-shopping-bag" aria-hidden="true"></i> `;

const article = p => {
    const c = C[p.id], noun = nounOf(p), h = s => noun && !s.includes(noun) ? `${noun} ${s}` : s;
    const same = ITEMS.filter(x => x.cat === p.cat);
    const i = ARTICLES.indexOf(p), prev = ARTICLES[(i - 1 + ARTICLES.length) % ARTICLES.length], next = ARTICLES[(i + 1) % ARTICLES.length];
    return `<main class="pj"${code === "ur" ? ' dir="rtl"' : ""}>
<section class="pj-hero"><div class="wrap pj-hero-grid"><div>
    <nav class="pj-crumb" aria-label="Breadcrumb"><a href="/">${esc(U.home)}</a> <span>›</span> <a href="${listPath()}">${esc(U.gems)}</a> <span>›</span> <a href="${listPath()}#${p.cat}">${esc(U["cat_" + p.cat])}</a></nav>
    <h1>${txt(c.name)}</h1>
    <p class="pj-lead">${txt(c.lead)}</p>
    <div class="pj-meta">${c.facts.slice(0, 1).map(([k, v]) => `<span>${esc(k)}: ${esc(v)}</span>`).join("")}<span>${esc(c.badge || U.natural)}</span><span>${esc(U.store)}</span></div>
    <a class="pj-book" href="${shopUrl(p)}" target="_blank" rel="noopener">${shopIcon}${esc(U.shopTop)}</a>
</div>
    <figure class="pj-fig"><img src="${imgOf(p)}" alt="${esc(c.name)}" width="${p.img[1]}" height="${p.img[2]}"></figure>
</div></section>
<div class="pj-main">
<article>${code === "hi" && c.answer ? `\n    <p class="gm-answer"><strong>सीधा जवाब:</strong> ${txt(c.answer)}</p>` : ""}
    <h2>${esc(h(U.h_facts))}</h2>
    <table class="gm-facts"><tbody>${c.facts.map(([k, v]) => `<tr><th>${esc(k)}</th><td>${txt(v)}</td></tr>`).join("")}</tbody></table>
    <h2>${esc(noun ? `${noun} क्या है` : U.h_what)}</h2>
    ${c.what.map(s => `<p>${txt(s)}</p>`).join("\n    ")}
    <h2>${txt(h(c.whoHeading))}</h2>
    <ul>${c.who.map(s => `<li>${txt(s)}</li>`).join("")}</ul>
    <h2>${txt(c.vidhiHeading)}</h2>
    <ol class="pj-steps">${c.vidhi.map(s => `<li>${txt(s)}</li>`).join("")}</ol>
    <h2>${esc(noun ? `${noun} के फायदे (मान्यता के अनुसार)` : U.h_benefits)}</h2>
    <ul>${c.benefits.map(s => `<li>${txt(s)}</li>`).join("")}</ul>
    <h2>${esc(U.h_when)}</h2>
    <p>${txt(c.when)}</p>
    <h2>${esc(U.h_faq)}</h2>
    <div class="pj-faq">${faqOf(p).map(([q, a], k) => `<details${k ? "" : " open"}><summary>${txt(q)}</summary><p>${txt(a)}</p></details>`).join("")}</div>
    <div class="pj-band"><div><h3>${esc(fill(U.shopTitle, { name: c.name }))}</h3><p>${esc(U.shopSub)}</p></div>
        <a class="pj-book" href="${shopUrl(p)}" target="_blank" rel="noopener">${shopIcon}${esc(U.shopBtn)}</a></div>
    <nav class="pj-pn" aria-label="More gemstones">
        <a href="${pathOf(prev)}"><span>${esc(U.prev)}</span><small>${txt(nameOf(prev))}</small></a>
        <a class="pj-next" href="${pathOf(next)}"><span>${esc(U.next)}</span><small>${txt(nameOf(next))}</small></a>
    </nav>
    <p class="pj-note">${esc(U.note)}</p>
</article>
<aside class="pj-side"><div class="pj-box">
    <h4>${esc(U["cat_" + p.cat])}</h4>
    ${same.filter(x => C[x.id]).map(x => `<a href="${pathOf(x)}"${x === p ? ' aria-current="page"' : ""}>${txt(nameOf(x))}</a>`).join("\n    ")}
    <a class="pj-all" href="${listPath()}">${esc(U.allGems)}</a>
</div></aside>
</div>
</main>`;
};

// in another language the list holds the items written in it
const listed = () => code === "hi" ? ITEMS : ARTICLES;
const index = () => `<main class="pj"${code === "ur" ? ' dir="rtl"' : ""}>
<section class="pj-hero"><div class="wrap">
    <nav class="pj-crumb" aria-label="Breadcrumb"><a href="/">${esc(U.home)}</a> <span>›</span> <span>${esc(U.gems)}</span></nav>
    <h1>${esc(U.indexH1)}</h1>
    <p class="pj-lead">${esc(U.indexLead)}</p>
    <a class="pj-temple" href="${STORE}" target="_blank" rel="noopener">${esc(U.storeSite)}</a>
</div></section>
<div class="pj-list">
${CATS.filter(([k]) => listed().some(p => p.cat === k)).map(([k]) => `    <section id="${k}">
    <h2>${esc(U["cat_" + k])}</h2>
    <div class="pj-cards">
${listed().filter(p => p.cat === k).map(p => { const art = C[p.id], href = art ? pathOf(p) : shopUrl(p), ext = !art && href;
        const tag = art ? "a" : (href ? "a" : "div");
        return `        <${tag} class="pj-card${art || href ? "" : " gm-info"}"${href ? ` href="${href}"` : ""}${ext ? ' target="_blank" rel="noopener"' : ""}>${p.img ? `<img src="${imgOf(p)}" alt="" width="${p.img[1]}" height="${p.img[2]}" loading="lazy">` : gemIcon}<h3>${txt(nameOf(p))}</h3>${leadOf(p) ? `<p>${txt(leadOf(p))}</p>` : ""}<small><span>${esc(art ? U.readMore : (href ? U.onStore : U.soon))}</span><b>${p.shop ? "AstroGems" : esc(U.infoOnly)}</b></small></${tag}>`; }).join("\n")}
    </div>
    </section>`).join("\n")}
</div>
</main>`;

let pages = 0;
// writes the page served at a path
const put = (path, html) => {
    const file = join(ROOT, path.endsWith("/gemstones") ? `${path}/index.html` : `${path}.html`);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, html);
    pages++;
};
for (const lang of CODES) {
speak(lang);
for (const p of ARTICLES) {
    const c = C[p.id];
    put(pathOf(p), page({
        alternates: codesOf(p).map(x => [x, pathOf(p, x)]),
        path: pathOf(p), title: titleOf(p), description: c.description, body: article(p), image: imgOf(p),
        jsonld: [
            { "@type": "Article", headline: c.title, description: c.description, inLanguage: code, url: SITE + pathOf(p), image: SITE + imgOf(p), author: { "@type": "Organization", name: "AstroShrine" } },
            { "@type": "FAQPage", mainEntity: faqOf(p).map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
        ],
    }));
}
put(listPath(), page({
    alternates: CODES.map(x => [x, listPath(x)]),
    path: listPath(), title: `${U.indexTitle} | AstroShrine`, description: U.indexDesc, body: index(),
    jsonld: [{ "@type": "ItemList", name: U.indexH1, itemListElement: ARTICLES.map((p, k) => ({ "@type": "ListItem", position: k + 1, name: nameOf(p), url: SITE + pathOf(p) })) }],
}));
}
speak("hi");
const en = { navratna: "Navratna", upratna: "Upratna", crystal: "Crystals", jewellery: "Rings, lockets, bracelets", rudraksha: "Rudraksha and malas", yantra: "Yantras", vastu: "Vastu", puja: "Shivlings and idols" };
writeFileSync(join(OUT, "menu.json"), JSON.stringify({
    store: STORE,
    ui: Object.fromEntries([["store", "store"], ["storeOpen", "storeSite"], ["all", "allGems"]].map(([k, w]) => [k, { ...Object.fromEntries(CODES.map(c => [c, UI[c][w]])), ...(k === "storeOpen" ? { hi: "स्टोर खोलें →", en: "Open the store →" } : {}) }])),
    categories: CATS.filter(([k]) => ITEMS.some(p => p.cat === k)).map(([key, hi, ce]) => ({ key, names: { ...Object.fromEntries(CODES.map(c => [c, UI[c][`cat_${key}`]])), hi, en: en[key] || ce } })),
    items: ITEMS.map(p => ({ cat: p.cat, slug: C[p.id] ? p.slug : null, shop: shopUrl(p), names: { ...Object.fromEntries(codesOf(p).map(c => [c, ALL[c][p.id].name])), hi: nameOf(p), en: p.en } })),
}) + "\n");

// sitemap: /gemstones and every article, added once (same way as the puja pages)
{
    const sitemapFile = join(ROOT, "sitemap.xml");
    let sitemap = readFileSync(sitemapFile, "utf8");
    const paths = [...CODES.map(c => listPath(c)), ...ITEMS.flatMap(p => codesOf(p).map(c => pathOf(p, c)))];
    const missing = paths.filter(p => !sitemap.includes(`<loc>${SITE}${p}</loc>`));
    if (missing.length) {
        const nl = sitemap.includes("\r\n") ? "\r\n" : "\n";
        const anchor = `  <url>${nl}    <loc>${SITE}/panchang</loc>`;
        if (!sitemap.includes(anchor)) throw new Error("sitemap.xml: /panchang entry not found, add the gemstone pages by hand");
        const entries = missing.map(p => `  <url>${nl}    <loc>${SITE}${p}</loc>${nl}    <lastmod>2026-12-19</lastmod>${nl}    <changefreq>monthly</changefreq>${nl}    <priority>${p === "/gemstones" ? "0.8" : p.startsWith("/gemstones/") ? "0.7" : "0.6"}</priority>${nl}  </url>${nl}`).join("");
        sitemap = sitemap.replace(anchor, entries + anchor);
        writeFileSync(sitemapFile, sitemap);
    }
    console.log(`gems: ${missing.length} new sitemap entries`);
}
console.log(`gems: wrote ${pages} pages (${ITEMS.length} items listed)`);
