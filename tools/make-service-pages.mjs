// Builds the service landing pages listed in the header's Services menu, one per module in tools/service-pages/.
// Run after changing a module or the site header/footer:
//
//   npm run services      (this script, then make-rashifal and make-pujas so every header gets the new menu)
//
// For each module it writes /<slug>.html, keeps the Services menu in index.html and panchang.html in step with the
// modules, adds sitemap entries and writes docs/seo/service-pages.md (keywords, hashtags, image prompts and alt text
// for the editors). Running it twice changes nothing. Everything a page says must stay true of the app: no ratings,
// rankings or results we cannot show, nothing presented as medical, legal or financial advice.

import { readFileSync, writeFileSync, readdirSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import assert from "node:assert/strict";
import { FIGURES, SVGS } from "./service-figures.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://www.astroshrine.in";
const APP = "https://app.astroshrine.in/en";
const PLAY = "https://play.google.com/store/apps/details?id=com.astroshrine";
const GEMS = "https://astrogems.astroshrine.in";
const TEMPLE = "https://shrimahakaldham.com/front_controller";

const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const plain = s => String(s).replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&[a-z]+;/g, " ");
const ld = o => JSON.stringify(o, null, 2).replace(/</g, "\\u003c");
const ext = href => href.startsWith("http") ? ' target="_blank" rel="noopener"' : "";

// ─── helpers handed to every module ─────────────────────────────────────────────────────
const btn = (href, icon, text, cls = "btn-gold") => `<a class="btn ${cls}" href="${href}"${ext(href)}><i class="ph ph-${icon}" aria-hidden="true"></i> ${text}</a>`;
/** Hero's second button: outlined, light on the dark hero. */
const btnLight = (href, icon, text) => btn(href, icon, text, "btn-outline sv-btn-light");
/** CTA's second button: outlined on a light background. */
const btnOutline = (href, icon, text) => btn(href, icon, text, "btn-outline");
/** items: [icon, h3 title, text, href?, link text?] */
const cards = items => `<div class="sv-cards">
        ${items.map(([icon, title, text, href, link]) => `<div class="sv-card"><span class="sv-ic"><i class="ph ph-${icon}" aria-hidden="true"></i></span><h3>${title}</h3><p>${text}</p>${href ? `<a class="sv-link" href="${href}"${ext(href)}>${link} <i class="ph ph-arrow-right" aria-hidden="true"></i></a>` : ""}</div>`).join("\n        ")}
    </div>`;
/** items: [bold title, text] */
const steps = items => `<ol class="sv-steps">
        ${items.map(([title, text]) => `<li><b>${title}</b><span>${text}</span></li>`).join("\n        ")}
    </ol>`;
/** Prose block: paragraphs, then optional H3 sub-sections [[h3, [paragraphs]]]. */
const prose = (paras = [], subs = []) => `<div class="sv-prose">
        ${paras.map(p => `<p>${p}</p>`).join("\n        ")}
        ${subs.map(([h3, ps]) => `<h3>${h3}</h3>\n        ${ps.map(p => `<p>${p}</p>`).join("\n        ")}`).join("\n        ")}
    </div>`;
/** A notice box (medical or safety note). */
const notice = (icon, html) => `<div class="sv-notice"><i class="ph ph-${icon}" aria-hidden="true"></i><p>${html}</p></div>`;
const section = (id, kicker, title, lead, inner) => `<section class="sv-sec" aria-labelledby="${id}">
    <span class="kicker">&bull; ${kicker}</span>
    <h2 id="${id}">${title}</h2>
    ${lead ? `<p class="sv-lead">${lead}</p>` : ""}
    ${inner}
</section>`;
const faqBlock = items => `<div class="sv-faq">
        ${items.map(([q, a], i) => `<details${i < 2 ? " open" : ""}><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("\n        ")}
    </div>`;

const MENU = JSON.parse(readFileSync(join(ROOT, "pujas/menu.json"), "utf8"));
/** The pujas on this site: { slug, cat, price, name } with English names; PUJA_CATS: { key: English name }. */
const PUJAS = MENU.pujas.map(p => ({ slug: p.slug, cat: p.cat, price: p.price, name: p.names.en }));
const PUJA_CATS = Object.fromEntries(MENU.categories.map(c => [c.key, c.names.en ?? c.names]));

const H = { SITE, APP, PLAY, GEMS, TEMPLE, btn, btnLight, btnOutline, cards, steps, prose, notice, section, PUJAS, PUJA_CATS };

// ─── modules ────────────────────────────────────────────────────────────────────────────
const DIR = join(ROOT, "tools/service-pages");
const PAGES = [];
for (const f of readdirSync(DIR).filter(f => f.endsWith(".mjs")).sort()) {
    const mod = await import(pathToFileURL(join(DIR, f)).href);
    PAGES.push({ file: f, ...mod.default(H) });
}
PAGES.sort((a, b) => a.order - b.order);

// Self-check: the SEO brief's limits, and no heading, intro or conclusion reused across pages.
const seen = new Map();
const once = (kind, text, file) => {
    const k = `${kind}:${plain(text).toLowerCase().trim()}`;
    assert(!seen.has(k), `${file}: ${kind} "${plain(text)}" is also used by ${seen.get(k)}`);
    seen.set(k, file);
};
for (const p of PAGES) {
    const f = p.file;
    assert.equal(p.path, `/${f.replace(/\.mjs$/, "")}`, `${f}: path must be /<file name>`);
    for (const k of ["order", "nav", "icon", "title", "description", "kicker", "h1", "sub", "accent", "heroButtons", "intro", "body", "examples", "cta", "faqs", "outro", "seo"]) assert(p[k] != null, `${f}: missing ${k}`);
    assert(p.title.length >= 50 && p.title.length <= 60, `${f}: SEO title is ${p.title.length} characters, needs 50-60: ${p.title}`);
    assert(p.description.length >= 140 && p.description.length <= 165, `${f}: meta description is ${p.description.length} characters, needs 140-165`);
    assert(p.faqs.length >= 4 && p.faqs.length <= 6, `${f}: needs 4-6 FAQs`);
    assert(p.examples.items.length >= 2, `${f}: needs at least 2 practical examples`);
    assert(p.seo.images.length >= 2 && p.seo.images.length <= 3, `${f}: needs 2-3 image prompts`);
    for (const im of p.seo.images) for (const k of ["placement", "prompt", "alt", "ratio"]) assert(im[k], `${f}: image needs ${k}`);
    assert(p.seo.primary && p.seo.secondary.length && p.seo.longtail.length && p.seo.hashtags.length, `${f}: seo needs primary, secondary, longtail, hashtags`);
    once("intro", p.intro[0], f);
    once("outro", p.outro.text[0], f);
    for (const h of [...p.body.join("\n").matchAll(/<h2[^>]*>(.*?)<\/h2>/g)].map(m => m[1]).concat(p.examples.h2, p.outro.h2)) once("h2", h, f);
    assert(!/live video/i.test(p.body.join("") + p.faqs.flat().join("") + p.sub), `${f}: pujas send photos and video afterwards, not live video`);
}

// ─── Services menu in the two hand-written headers: the link goes to the /services hub ──
const SUB = `<ul class="nav-sub nav-sub-wide">
${PAGES.filter(p => p.inMenu !== false).map(p => `                    <li><a href="${p.path}"><i class="ph ph-${p.icon}" aria-hidden="true"></i>${p.nav}</a></li>`).join("\n")}
                    <li><a href="/services"><i class="ph ph-squares-four" aria-hidden="true"></i>All Services</a></li>
                </ul>`;
for (const file of ["index.html", "panchang.html"]) {
    const fp = join(ROOT, file);
    const s = readFileSync(fp, "utf8");
    const m = [...s.matchAll(/<li class="nav-drop"><a href="(?:\/?#services|\/services)">Services<\/a>\n {16}/g)];
    assert.equal(m.length, 1, `${file}: Services menu item not found once`);
    const from = m[0].index + m[0][0].length, to = s.indexOf("</ul>", from) + "</ul>".length;
    writeFileSync(fp, s.slice(0, m[0].index) + `<li class="nav-drop"><a href="/services">Services</a>\n                ` + SUB + s.slice(to));
}

// ─── shared header and footer, from panchang.html (read after the menu above is updated) ─
const panchang = readFileSync(join(ROOT, "panchang.html"), "utf8");
const cut = (a, b) => panchang.slice(panchang.indexOf(a), panchang.indexOf(b) + b.length);
const absolute = s => s.replace(/(href|src)="(?!https?:|\/|#|mailto:|tel:)/g, '$1="/');
const HEADER = absolute(cut('<header class="nav-wrap">', "</header>"));
const FOOTER = absolute(cut('<footer class="footer">', "</footer>"));
const HEAD_TOP = panchang.slice(panchang.indexOf("<!-- Google tag"), panchang.indexOf("<title>")).trimEnd();
const FONTS = panchang.match(/<link href="https:\/\/fonts\.googleapis\.com[^>]*>/)[0];

const related = current => `<nav class="sv-related" aria-label="More from AstroShrine">
        <b>Explore AstroShrine</b>
        ${PAGES.filter(p => p.path !== current).map(p => `<a href="${p.path}">${p.nav}</a>`).join("")}
    </nav>`;

/** The live orrery for the right of the hero (panchang.js + panchang-hero.js draw it). */
const ORRERY = `    <!-- live orrery: the Sun and Moon where they are in the sidereal zodiac now (panchang.js + panchang-hero.js) -->
    <div class="pc-orrery" aria-hidden="true">
        <div class="orb-tilt">
            <div class="orb-halo"></div>
            <div class="orb-wheel">
                <svg class="orb-layer orb-zodiac" viewBox="0 0 600 600"></svg>
                <div class="orb-layer orb-glyphs"></div>
            </div>
            <svg class="orb-layer orb-nak" viewBox="0 0 600 600"></svg>
            <div class="orb-core"><svg viewBox="0 0 200 200"></svg></div>
            <div class="orb-label"><b class="orb-tithi"></b><small class="orb-moonsign"></small></div>
        </div>
    </div>`;

/** A whole page: head, header, hero, the given sections, footer and scripts. */
const doc = ({ path, title, description, ogType, graph, source, hero, main }) => `<!DOCTYPE html>
<html lang="en">
<head>
    ${HEAD_TOP}
    <title>${esc(title)}</title>
    <link rel="icon" type="image/png" href="/assets/logo.png" />
    <link rel="apple-touch-icon" href="/assets/logo.png" />
    <meta name="description" content="${esc(description)}">
    <link rel="canonical" href="${SITE}${path}">
    <meta property="og:type" content="${ogType}">
    <meta property="og:site_name" content="AstroShrine">
    <meta property="og:url" content="${SITE}${path}">
    <meta property="og:title" content="${esc(title)}">
    <meta property="og:description" content="${esc(description)}">
    <meta property="og:image" content="${SITE}/assets/logo.png">
    <meta name="twitter:card" content="summary">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    ${FONTS}
    <script defer src="https://unpkg.com/@phosphor-icons/web"></script>
    <link rel="stylesheet" href="/style.css">
    <link rel="stylesheet" href="/panchang.css">
    <link rel="stylesheet" href="/pujas/puja-menu.css">
    <link rel="stylesheet" href="/services.css">
    <!-- hide the hero until GSAP plays its entrance; shown anyway after 2.5 s if the script never runs -->
    <script>document.documentElement.classList.add("pc-anim");setTimeout(function(){document.documentElement.classList.remove("pc-anim")},2500)</script>
    <script type="application/ld+json">
${ld({ "@context": "https://schema.org", "@graph": graph })}
    </script>
    <script src="/track.js" defer></script>
</head>

<body>

<!-- Generated by tools/make-service-pages.mjs${source ? ` from tools/service-pages/${source}: edit that file` : ": edit it"}, then run npm run services. -->
${HEADER}

<main id="top" class="pc-page sv-page">
<section class="pc-hero sv-hero" aria-labelledby="sv-h1" data-accent="${hero.accent}">
    <canvas class="pc-liquid" aria-hidden="true"></canvas>
    <div class="pc-hero-in">
        <span class="kicker">&bull; ${hero.kicker}</span>
        <h1 id="sv-h1">${hero.h1}</h1>
        <p>${hero.sub}</p>
        <div class="sv-hero-btns">${hero.buttons.join("")}</div>
    </div>
${ORRERY}
</section>

${main}
</main>

${FOOTER}

<script src="/script.js"></script>
<script src="/assets/gsap.min.js"></script>
<script src="/assets/astronomy.min.js"></script>
<script src="/panchang.js"></script>
<script src="/panchang-hero.js"></script>
<script src="/pujas/puja-menu.js"></script>
<script src="/gemstones/gem-menu.js"></script>
<script src="/i18n.js"></script>
</body>
</html>
`;
const crumbsLd = (name, path) => ({ "@type": "BreadcrumbList", itemListElement: [["Home", "/"], [name, path]].map(([n, u], i) => ({ "@type": "ListItem", position: i + 1, name: n, item: SITE + u })) });
const crumbs = name => `<nav class="sv-crumbs" aria-label="Breadcrumb"><a href="/">Home</a> <span>/</span> <span>${name}</span></nav>`;

// images placed at the end of a body section (tools/service-figures.mjs)
const figure = f => `<figure class="sv-fig sv-fig--${f.kind}">
        <img src="${f.src}" alt="${f.alt}"${f.w ? ` width="${f.w}" height="${f.h}"` : ""} loading="lazy" decoding="async">
        <figcaption>${f.caption}</figcaption>
    </figure>`;
const withFigures = p => p.body.map((sec, i) => {
    const figs = (FIGURES[p.path] ?? []).filter(f => f.after === i);
    if (!figs.length) return sec;
    assert(/<\/section>\s*$/.test(sec), `${p.path}: body section ${i} does not end in </section>`);
    return sec.replace(/<\/section>\s*$/, `    <div class="sv-figs">${figs.map(figure).join("")}</div>\n</section>`);
});
mkdirSync(join(ROOT, "assets/services"), { recursive: true });
for (const [name, svg] of Object.entries(SVGS)) writeFileSync(join(ROOT, `assets/services/${name}.svg`), svg);
for (const [path, figs] of Object.entries(FIGURES)) {
    const p = PAGES.find(p => p.path === path);
    assert(p, `service-figures: no page ${path}`);
    for (const f of figs) {
        assert(f.after < p.body.length, `${path}: no body section ${f.after}`);
        assert(!f.svg || SVGS[f.svg], `${path}: no diagram ${f.svg}`);
        if (!f.svg) readFileSync(join(ROOT, f.src.slice(1))); // the image exists
    }
}

const page = p => {
    const name = plain(p.nav); // breadcrumb and FAQ heading: the short menu name, not the long headline
    const slug = p.path.slice(1);
    return doc({
        path: p.path, title: p.title, description: p.description, ogType: "article", source: p.file,
        graph: [crumbsLd(name, p.path), { "@type": "FAQPage", mainEntity: p.faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }, ...(p.extraLd ?? [])],
        hero: { accent: p.accent, kicker: p.kicker, h1: p.h1, sub: p.sub, buttons: p.heroButtons },
        main: `${crumbs(name)}

<section class="sv-sec sv-intro">
    ${p.intro.map(t => `<p>${t}</p>`).join("\n    ")}
</section>

${withFigures(p).join("\n\n")}

${section(`${slug}-examples`, p.examples.kicker, p.examples.h2, p.examples.lead ?? "", `<div class="sv-examples">
        ${p.examples.items.map(([t, x]) => `<div class="sv-example"><b>${t}</b><p>${x}</p></div>`).join("\n        ")}
    </div>`)}

<section class="sv-sec">
    <div class="pc-cta sv-cta">
        <div><b>${p.cta.title}</b><p>${p.cta.text}</p></div>
        <div class="sv-cta-btns">${p.cta.buttons.join("")}</div>
    </div>
</section>

${section(`${slug}-faq`, "FAQs", `${name}: questions people ask`, "", faqBlock(p.faqs))}

${section(`${slug}-outro`, p.outro.kicker ?? "In short", p.outro.h2, "", p.outro.text.map(t => `<p class="sv-lead">${t}</p>`).join("\n    "))}

<section class="sv-sec">
    ${related(p.path)}
    <p class="pc-note">Astrology, palmistry, numerology, Vastu and Vedic remedies are traditional guidance for reflection. They are not medical, legal or financial advice, and no result is guaranteed.</p>
</section>`,
    });
};

for (const p of PAGES) writeFileSync(join(ROOT, `${p.path.slice(1)}.html`), page(p));

// ─── /services: the hub the menu's "Services" link opens ────────────────────────────────
const GROUPS = [
    ["consult", "Talk to an expert", "Consultations", "Astrologers, palmists, numerologists, tarot readers and Vastu experts on chat or call, with the per-minute rate shown before you start.",
        ["/astrologer-in-raipur", "/online-astrologer-consultation", "/online-palmistry-consultation", "/online-numerology-consultation", "/tarot-reading", "/online-vastu-consultant"]],
    ["charts", "Kundli &amp; horoscope", "Your chart and your day", "Make your birth chart, understand what it says, and read the day ahead for your rashi.",
        ["/free-online-kundli", "/kundli-milan", "/kundli-analysis", "/daily-horoscope-rashifal", "/panchang-shubh-muhurat"]],
    ["puja", "Puja &amp; spiritual", "Pujas and spiritual practice", "Pujas performed by Vedic pundits in your name and gotra, and practices for a steadier mind.",
        ["/online-puja-booking", "/rudrabhishek-puja-booking", "/vedic-healers", "/spiritual-guidance"]],
    ["apps", "Compare apps", "Which app should you use?", "Astrology, Kundli and Panchang apps side by side, from what each app's own Google Play listing says. Ours are marked as ours.",
        ["/best-astrology-app-india", "/best-kundli-app", "/best-kundli-matching-app", "/best-app-to-talk-to-astrologer", "/best-panchang-app"]],
];
{
    const grouped = GROUPS.flatMap(g => g[4]);
    for (const p of PAGES) assert(grouped.includes(p.path), `/services: ${p.path} is in no group; add it to GROUPS`);
    const by = Object.fromEntries(PAGES.map(p => [p.path, p]));
    const card = p => `<a class="sv-card sv-hub-card" href="${p.path}"><span class="sv-ic"><i class="ph ph-${p.icon}" aria-hidden="true"></i></span><h3>${p.nav}</h3><p>${p.description}</p><span class="sv-link">Read more <i class="ph ph-arrow-right" aria-hidden="true"></i></span></a>`;
    const main = `${crumbs("Services")}

<section class="sv-sec sv-intro">
    <p>Some questions need a person, some need a chart, and some need a quiet half hour with a mantra. AstroShrine brings these together: consultations with astrologers, free Kundli and daily rashifal, and pujas performed at Shri Mahakal Dham.</p>
    <p>Each page below explains one service in plain words, what it can and cannot do, and how to use it on AstroShrine.</p>
</section>

${GROUPS.map(([id, kicker, h2, lead, paths]) => section(`services-${id}`, kicker, h2, lead, `<div class="sv-cards sv-hub-cards">
        ${paths.map(p => card(by[p])).join("\n        ")}
    </div>`)).join("\n\n")}

<section class="sv-sec">
    <div class="pc-cta sv-cta">
        <div><b>Not sure where to start?</b><p>Make your free Kundli, then talk to an astrologer about it. You see each astrologer's rate before the chat or call begins.</p></div>
        <div class="sv-cta-btns">${btn(`${APP}/login?next=/kundli`, "circles-three-plus", "Free Kundli")}${btnOutline(`${APP}/astrologers`, "chats-circle", "Talk to an astrologer")}</div>
    </div>
    <p class="pc-note">Astrology, palmistry, numerology, Vastu and Vedic remedies are traditional guidance for reflection. They are not medical, legal or financial advice, and no result is guaranteed.</p>
</section>`;
    writeFileSync(join(ROOT, "services.html"), doc({
        path: "/services",
        title: "AstroShrine Services: Astrology, Kundli, Vastu & Pujas",
        description: "All AstroShrine services in one place: astrologer consultation, free Kundli, daily rashifal, palmistry, numerology, Vastu, Panchang, puja booking and Vedic remedies.",
        ogType: "website",
        graph: [crumbsLd("Services", "/services"), { "@type": "ItemList", itemListElement: grouped.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: plain(by[p].nav), url: SITE + p })) }],
        hero: { accent: ".86,.55,.12", kicker: "Services &bull; AstroShrine", h1: "Everything AstroShrine Offers", sub: "Consultations, charts, daily guidance and pujas: pick what you need, read how it works, then try it in the app.", buttons: [btn(`${APP}/astrologers`, "chats-circle", "Talk to an astrologer"), btnLight("/pujas", "flame", "Book a puja")] },
        main,
    }));
}

// ─── sitemap ────────────────────────────────────────────────────────────────────────────
const sitemapFile = join(ROOT, "sitemap.xml");
let sitemap = readFileSync(sitemapFile, "utf8");
const today = new Date().toISOString().slice(0, 10);
const missing = ["/services", ...PAGES.map(p => p.path)].filter(p => !sitemap.includes(`<loc>${SITE}${p}</loc>`));
if (missing.length) {
    const anchor = `  <url>\n    <loc>${SITE}/panchang</loc>`;
    assert(sitemap.includes(anchor), "sitemap.xml: /panchang entry not found, add the service pages by hand");
    sitemap = sitemap.replace(anchor, missing.map(p => `  <url>\n    <loc>${SITE}${p}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.8</priority>\n  </url>\n`).join("") + anchor);
    writeFileSync(sitemapFile, sitemap);
}

// ─── SEO brief for editors ──────────────────────────────────────────────────────────────
const links = p => [...new Set((p.body.join("") + p.cta.buttons.join("") + p.heroButtons.join("")).match(/href="[^"]+"/g)?.map(h => h.slice(6, -1)) ?? [])];
const brief = `# Service landing pages: SEO brief

Generated by \`tools/make-service-pages.mjs\` from \`tools/service-pages/\`. Do not edit by hand.

${PAGES.map(p => `## ${plain(p.h1)}

- **URL slug:** \`${p.path}\`
- **SEO title** (${p.title.length} chars): ${p.title}
- **Meta description** (${p.description.length} chars): ${p.description}
- **Primary keyword:** ${p.seo.primary}
- **Secondary keywords:** ${p.seo.secondary.join(", ")}
- **Long-tail keywords:** ${p.seo.longtail.join("; ")}
- **Hashtags:** ${p.seo.hashtags.join(" ")}
- **Internal links on the page:** ${links(p).map(l => `\`${l}\``).join(", ")}; plus every other service page in the "Explore AstroShrine" row.

### Images

${p.seo.images.map((im, i) => `${i + 1}. **${im.placement}** (${im.ratio})
   - Prompt: ${im.prompt}
   - Alt text: ${im.alt}`).join("\n")}
`).join("\n")}`;
mkdirSync(join(ROOT, "docs/seo"), { recursive: true });
writeFileSync(join(ROOT, "docs/seo/service-pages.md"), brief);

console.log(`services: wrote ${PAGES.length} pages, ${missing.length} new sitemap entries, docs/seo/service-pages.md`);
