// Builds /horoscope-2027/<sign>: the detailed Hindi yearly horoscope 2027 for each of the 12 Moon signs, linked from the
// rashi cards of /2027-predictions. Text is in tools/horoscope-2027/<sign>.json; the house table and the month table are
// worked out here from the same transits as make-prediction-2027.mjs. Run after changing either:
//
//   npm run services      (runs this script too)
//
// Header and footer are copied from panchang.html. Adds the 12 pages to sitemap.xml. Running it twice changes nothing.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { LANG_CODES, kindPath } from "./rashifal-shell.mjs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://www.astroshrine.in";
const DIR = "/horoscope-2027";
const UPDATED = "2026-12-19";
const AUTHOR = { name: "Archana Dubey", role: "Astrologer · AstroShrine" };

const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const ld = o => JSON.stringify(o, null, 2).replace(/</g, "\\u003c");

const panchang = readFileSync(join(ROOT, "panchang.html"), "utf8");
const cut = (a, b) => panchang.slice(panchang.indexOf(a), panchang.indexOf(b) + b.length);
const absolute = s => s.replace(/(href|src)="(?!https?:|\/|#|mailto:|tel:)/g, '$1="/');
const HEADER = absolute(cut('<header class="nav-wrap">', "</header>"));
const FOOTER = absolute(cut('<footer class="footer">', "</footer>"));
const HEAD_TOP = panchang.slice(panchang.indexOf("<!-- Google tag"), panchang.indexOf("<title>")).trimEnd();
const FONTS = panchang.match(/<link href="https:\/\/fonts\.googleapis\.com[^>]*>/)[0];

const SIGNS = ["मेष", "वृषभ", "मिथुन", "कर्क", "सिंह", "कन्या", "तुला", "वृश्चिक", "धनु", "मकर", "कुंभ", "मीन"];
const EN = ["aries", "taurus", "gemini", "cancer", "leo", "virgo", "libra", "scorpio", "sagittarius", "capricorn", "aquarius", "pisces"];
const LORD = ["मंगल", "शुक्र", "बुध", "चंद्रमा", "सूर्य", "बुध", "शुक्र", "मंगल", "गुरु", "शनि", "शनि", "गुरु"];
const MONTHS = ["जनवरी", "फ़रवरी", "मार्च", "अप्रैल", "मई", "जून", "जुलाई", "अगस्त", "सितंबर", "अक्टूबर", "नवंबर", "दिसंबर"];
// Sign index (0 = मेष) on the 15th of each month of 2027, from the same calculation as /2027-predictions.
const JUP = [4, 3, 3, 3, 3, 3, 4, 4, 4, 4, 4, 5];
const SAT = [11, 11, 11, 11, 11, 0, 0, 0, 0, 0, 11, 11];
const MARS = [4, 4, 3, 3, 4, 4, 5, 5, 6, 7, 7, 8];
const RAHU = 9, KETU = 3;
const house = (planetSign, rashi) => (planetSign - rashi + 12) % 12 + 1;
const SATURN_STATUS = { 12: "साढ़ेसाती, प्रथम चरण", 1: "साढ़ेसाती, मध्य चरण", 2: "साढ़ेसाती, अंतिम चरण", 4: "ढैय्या (चतुर्थ)", 8: "ढैय्या (अष्टम)" };
const PHASES = {
    jup: [["1-25 जनवरी", 4], ["25 जनवरी-26 जून (उच्च)", 3], ["26 जून-26 नवंबर", 4], ["26 नवंबर से", 5]],
    sat: [["1 जनवरी-3 जून", 11], ["3 जून-20 अक्टूबर (नीच)", 0], ["20 अक्टूबर से", 11]],
};

// Classical gochar from the Moon sign: Jupiter is good in 2, 5, 7, 9, 11; Saturn and Mars in 3, 6, 11.
function monthScore(r, m) {
    const j = house(JUP[m], r), s = house(SAT[m], r), ma = house(MARS[m], r);
    let n = [2, 5, 7, 9, 11].includes(j) ? 2 : -1;
    n += [3, 6, 11].includes(s) ? 2 : SATURN_STATUS[s] ? -2 : 0;
    n += [3, 6, 11].includes(ma) ? 1 : [1, 8, 12].includes(ma) ? -1 : 0;
    return n >= 3 ? ["बहुत अनुकूल", "good"] : n >= 1 ? ["अनुकूल", "good"] : n >= -1 ? ["मिश्रित", "mixed"] : ["सावधानी", "care"];
}
assert.deepEqual(monthScore(1, 1), ["अनुकूल", "good"]); // वृषभ, Feb: Jupiter 3rd (-1), Saturn 11th (+2), Mars 4th (0)
assert.equal(house(11, 0), 12); assert.equal(house(0, 0), 1); assert.equal(house(9, 3), 7);

const ord = n => ["पहला", "दूसरा", "तीसरा", "चौथा", "पाँचवाँ", "छठा", "सातवाँ", "आठवाँ", "नौवाँ", "दसवाँ", "ग्यारहवाँ", "बारहवाँ"][n - 1];
const phaseRows = (r, list, label) => list.map(([when, sign]) => {
    const h = house(sign, r);
    const status = label === "शनि" && SATURN_STATUS[h] ? ` · ${SATURN_STATUS[h]}` : "";
    return `<tr><td>${label}</td><td>${when}</td><td>${SIGNS[sign]}</td><td>${ord(h)} भाव${status}</td></tr>`;
}).join("\n            ");

const paras = a => a.map(p => `<p>${esc(p)}</p>`).join("\n    ");
const sec = (id, kicker, h2, html) => `<section class="sv-sec" aria-labelledby="${id}">
    <span class="kicker">&bull; ${kicker}</span>
    <h2 id="${id}">${h2}</h2>
    <div class="sv-prose gc-prose">
    ${html}
    </div>
</section>`;

const sitemapFile = join(ROOT, "sitemap.xml");
let sitemap = readFileSync(sitemapFile, "utf8");
mkdirSync(join(ROOT, DIR.slice(1)), { recursive: true });

// The page shell (head, header, hero, footer), written to <PATH>.html and listed in the sitemap.
// the same sign's 2027 page in the other languages (make-rashifal-periods.mjs); topic pages are in Hindi only
const alternates = path => { const slug = path.split("/").pop(); return !EN.includes(slug) ? "" : [...LANG_CODES.map(c => [c, c]), ["x-default", "en"]].map(([tag, c]) => `<link rel="alternate" hreflang="${tag}" href="${SITE}${kindPath(c, "2027", slug)}">`).join("\n    "); };
function writePage({ PATH, title, description, H1, kicker, buttons, jsonld, body, source }) {
    const html = `<!DOCTYPE html>
<html lang="hi"${alternates(PATH) && " data-lang-pages"} data-default-lang="hi">
<head>
    ${HEAD_TOP}
    <title>${esc(title)}</title>
    <link rel="icon" type="image/png" href="/assets/logo.png" />
    <link rel="apple-touch-icon" href="/assets/logo.png" />
    <meta name="description" content="${esc(description)}">
    <meta name="author" content="${AUTHOR.name}">
    <link rel="canonical" href="${SITE}${PATH}">
    ${alternates(PATH)}
    <meta property="og:type" content="article">
    <meta property="og:site_name" content="AstroShrine">
    <meta property="og:locale" content="hi_IN">
    <meta property="og:url" content="${SITE}${PATH}">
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
    <script type="application/ld+json">
${ld(jsonld)}
    </script>
    <script src="/track.js" defer></script>
</head>

<body>

<!-- Generated by tools/make-horoscope-2027.mjs from ${source}: edit those, then run npm run services. -->
${HEADER}

<main id="top" class="pc-page sv-page">
<section class="pc-hero sv-hero" aria-labelledby="sv-h1" data-accent=".55,.36,.85">
    <canvas class="pc-liquid" aria-hidden="true"></canvas>
    <div class="pc-hero-in">
        <span class="kicker">&bull; ${kicker}</span>
        <h1 id="sv-h1">${H1}</h1>
        <p>${esc(description)}</p>
        <div class="sv-hero-btns">${buttons}</div>
    </div>
</section>

${body}
</main>

${FOOTER}

<script src="/script.js"></script>
<script src="/panchang-hero.js"></script>
<script src="/pujas/puja-menu.js"></script>
<script src="/gemstones/gem-menu.js"></script>
<script src="/i18n.js"></script>
</body>
</html>
`;
    writeFileSync(join(ROOT, `${PATH.slice(1)}.html`), html);

    if (!sitemap.includes(`<loc>${SITE}${PATH}</loc>`)) {
        const anchor = `  <url>\n    <loc>${SITE}/panchang</loc>`;
        assert(sitemap.includes(anchor), "sitemap.xml: /panchang entry not found");
        sitemap = sitemap.replace(anchor, `  <url>\n    <loc>${SITE}${PATH}</loc>\n    <lastmod>${UPDATED}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.7</priority>\n  </url>\n` + anchor);
    }
}

// Topic articles ("2027 में किन राशियों का ..."): order and icon in tools/horoscope-2027/topics.json, text in topics/<slug>.json.
const TOPICS = JSON.parse(readFileSync(join(ROOT, "tools", "horoscope-2027", "topics.json"), "utf8"))
    .map(([slug, icon, short]) => ({ slug, icon, short, ...JSON.parse(readFileSync(join(ROOT, "tools", "horoscope-2027", "topics", `${slug}.json`), "utf8")) }));
const topicChips = (skip) => TOPICS.filter(t => t.slug !== skip).map(t => `<a class="hz-sign" href="${DIR}/${t.slug}"><i class="ph ${t.icon}" aria-hidden="true"></i> ${esc(t.short)}</a>`).join("");

SIGNS.forEach((sign, r) => {
    const t = JSON.parse(readFileSync(join(ROOT, "tools", "horoscope-2027", `${EN[r]}.json`), "utf8"));
    assert.equal(t.en, EN[r]);
    assert(t.title.startsWith(`${sign} राशिफल 2027`) && t.title.length <= 60, `${EN[r]}: title`);
    assert(t.description.length >= 120 && t.description.length <= 165, `${EN[r]}: description ${t.description.length}`);
    assert.equal(t.months.length, 12);
    const PATH = `${DIR}/${EN[r]}`;
    const H1 = `${sign} वार्षिक राशिफल 2027: करियर, प्रमोशन, प्रेम, वाहन सुख और उपाय`;

    const houseTable = `<div class="gc-table-wrap"><table class="gc-table">
        <thead><tr><th>ग्रह</th><th>अवधि</th><th>राशि</th><th>${sign} से भाव</th></tr></thead>
        <tbody>
            ${phaseRows(r, PHASES.sat, "शनि")}
            ${phaseRows(r, PHASES.jup, "गुरु")}
            <tr><td>राहु</td><td>पूरा वर्ष</td><td>${SIGNS[RAHU]}</td><td>${ord(house(RAHU, r))} भाव</td></tr>
            <tr><td>केतु</td><td>पूरा वर्ष</td><td>${SIGNS[KETU]}</td><td>${ord(house(KETU, r))} भाव</td></tr>
        </tbody>
    </table></div>`;

    const monthTable = `<div class="gc-table-wrap"><table class="gc-table hz-months">
        <thead><tr><th>महीना</th><th>गुरु</th><th>शनि</th><th>मंगल</th><th>संकेत</th><th>फल</th></tr></thead>
        <tbody>
            ${MONTHS.map((m, i) => {
                const [label, cls] = monthScore(r, i);
                const note = t.months[i].replace(/^[^:]+:\s*/, "");
                return `<tr><td><b>${m}</b></td><td>${house(JUP[i], r)}</td><td>${house(SAT[i], r)}</td><td>${house(MARS[i], r)}</td><td><span class="hz-tag hz-${cls}">${label}</span></td><td>${esc(note)}</td></tr>`;
            }).join("\n            ")}
        </tbody>
    </table></div>`;

    const others = SIGNS.map((s, i) => i === r ? "" : `<a class="hz-sign" href="${DIR}/${EN[i]}">${s}</a>`).join("");

    const body = `<nav class="sv-crumbs" aria-label="Breadcrumb"><a href="/">होम</a> <span>/</span> <a href="/2027-predictions">2027 भविष्यवाणी</a> <span>/</span> <span>${sign} राशिफल 2027</span></nav>

<section class="sv-sec sv-intro gc-prose">
    ${paras(t.intro)}
    <p class="gc-when"><span><i class="ph ph-sun" aria-hidden="true"></i> अनुकूल: ${esc(t.best)}</span><span><i class="ph ph-warning-circle" aria-hidden="true"></i> सावधानी: ${esc(t.caution)}</span></p>
</section>

${sec("hz-transits", "ग्रह गोचर", `2027 में ${sign} राशि पर ग्रहों की स्थिति`, `<p>भाव आपकी चंद्र राशि ${sign} (स्वामी ${LORD[r]}) से गिने गए हैं। तिथियाँ और राशियाँ <a href="/2027-predictions#gc-calendar">2027 के गोचर पंचांग</a> से हैं।</p>
    ${houseTable}`)}

${sec("hz-career", "करियर", "करियर और व्यवसाय 2027", paras(t.career))}

${sec("hz-promotion", "प्रमोशन", "प्रमोशन और वेतन वृद्धि के योग", paras(t.promotion))}

${sec("hz-money", "धन", "धन और आर्थिक स्थिति", paras(t.money))}

${sec("hz-love", "प्रेम", "प्रेम, विवाह और वैवाहिक जीवन", paras(t.love))}

${sec("hz-vehicle", "वाहन सुख", "नए साल में वाहन सुख: कार कब लें", paras(t.vehicle))}

${sec("hz-family", "परिवार", "परिवार और घर", paras(t.family))}

${sec("hz-education", "शिक्षा", "शिक्षा और प्रतियोगिता", paras(t.education))}

${sec("hz-health", "सेहत", "सेहत और दिनचर्या", paras(t.health))}

${sec("hz-months", "मासिक फल", `${sign} राशिफल 2027: महीने-दर-महीने`, `<p>तालिका में गुरु, शनि और मंगल का भाव हर महीने की 15 तारीख का है। "संकेत" शास्त्रीय गोचर नियम से निकला है: गुरु 2, 5, 7, 9, 11 में और शनि-मंगल 3, 6, 11 में शुभ माने जाते हैं।</p>
    ${monthTable}`)}

${sec("hz-remedies", "उपाय", `${sign} राशि के लिए 2027 के उपाय`, `<ul>
        ${t.remedies.map(x => `<li>${esc(x)}</li>`).join("\n        ")}
    </ul>`)}

<section class="sv-sec">
    <div class="pc-cta sv-cta">
        <div><b>राशिफल से आगे, आपकी अपनी कुंडली</b><p>यह फल चंद्र राशि से है। आपकी दशा और लग्न से 2027 का फल बदल सकता है: अपनी कुंडली बनाएँ या किसी अनुभवी ज्योतिषी से बात करें।</p></div>
        <div class="sv-cta-btns"><a class="btn btn-gold" href="/free-online-kundli"><i class="ph ph-circles-three-plus" aria-hidden="true"></i> मुफ़्त कुंडली</a><a class="btn btn-outline" href="/online-astrologer-consultation"><i class="ph ph-chats-circle" aria-hidden="true"></i> ज्योतिषी से बात करें</a></div>
    </div>
</section>

<section class="sv-sec" aria-labelledby="hz-faq">
    <span class="kicker">&bull; FAQ</span>
    <h2 id="hz-faq">${sign} राशिफल 2027: अक्सर पूछे जाने वाले प्रश्न</h2>
    <div class="sv-faq">
        ${t.faqs.map(([q, a], i) => `<details${i < 2 ? " open" : ""}><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("\n        ")}
    </div>
</section>

<section class="sv-sec gc-prose" aria-labelledby="hz-others">
    <h2 id="hz-topics">2027: विषय अनुसार राशिफल</h2>
    <p class="hz-signs">${topicChips()}</p>
    <h2 id="hz-others">दूसरी राशियों का राशिफल 2027</h2>
    <p class="hz-signs">${others}</p>
    <p class="pc-note"><b>डिस्क्लेमर:</b> यह राशिफल वैदिक ज्योतिष की पारंपरिक व्याख्या पर आधारित है और चंद्र राशि से सामान्य फल बताता है। ज्योतिषीय संकेत निश्चित भविष्यवाणी नहीं हैं और किसी परिणाम की गारंटी नहीं देते। यह चिकित्सा, कानूनी या वित्तीय सलाह नहीं है।</p>
</section>`;

    const jsonld = { "@context": "https://schema.org", "@graph": [
        { "@type": "BreadcrumbList", itemListElement: [["होम", "/"], ["2027 भविष्यवाणी", "/2027-predictions"], [`${sign} राशिफल 2027`, PATH]].map(([name, p], i) => ({ "@type": "ListItem", position: i + 1, name, item: SITE + p })) },
        { "@type": "Article", headline: H1, description: t.description, inLanguage: "hi-IN", url: SITE + PATH, mainEntityOfPage: SITE + PATH, datePublished: UPDATED, dateModified: UPDATED,
            author: { "@type": "Person", name: AUTHOR.name, jobTitle: "Astrologer", worksFor: { "@type": "Organization", name: "AstroShrine" } },
            publisher: { "@type": "Organization", name: "AstroShrine", logo: { "@type": "ImageObject", url: `${SITE}/assets/logo.png` } } },
        { "@type": "FAQPage", mainEntity: t.faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
    ] };

    writePage({ PATH, title: t.title, description: t.description, H1, jsonld, body, source: `tools/horoscope-2027/${EN[r]}.json`,
        kicker: `वार्षिक राशिफल 2027 &bull; ${sign}`,
        buttons: `<a class="btn btn-gold" href="#hz-months"><i class="ph ph-calendar-dots" aria-hidden="true"></i> महीने-दर-महीने</a><a class="btn btn-outline sv-btn-light" href="#hz-remedies"><i class="ph ph-hands-praying" aria-hidden="true"></i> उपाय</a>` });
});
const GROUPS = {
    default: [["favourable", "सबसे अनुकूल राशियाँ", "अनुकूल", "good"], ["mixed", "मिले-जुले संकेत वाली राशियाँ", "मिश्रित", "mixed"], ["care", "धैर्य और सावधानी वाली राशियाँ", "सावधानी", "care"]],
    "challenging-rashis": [["favourable", "सबसे अधिक सावधानी वाली राशियाँ", "अधिक सावधानी", "care"], ["mixed", "कुछ सावधानी वाली राशियाँ", "कुछ सावधानी", "mixed"], ["care", "अपेक्षाकृत सहज राशियाँ", "सहज", "good"]],
};
for (const t of TOPICS) {
    const PATH = `${DIR}/${t.slug}`;
    assert(t.title.includes("2027") && t.title.length <= 60, `${t.slug}: title`);
    assert(t.description.length >= 120 && t.description.length <= 165, `${t.slug}: description ${t.description.length}`);
    const groups = GROUPS[t.slug] ?? GROUPS.default;
    for (const [key] of groups) assert.equal(t[key].length, 4, `${t.slug}: ${key}`);
    const signOf = en => SIGNS[EN.indexOf(en)];
    const summary = `<div class="gc-table-wrap"><table class="gc-table">
        <thead><tr><th>राशि</th><th>2027 में संकेत</th><th>विस्तृत राशिफल</th></tr></thead>
        <tbody>
            ${groups.flatMap(([key, , label, cls]) => t[key].map(x => `<tr><td>${signOf(x.en)}</td><td><span class="hz-tag hz-${cls}">${label}</span></td><td><a href="${DIR}/${x.en}">${signOf(x.en)} राशिफल 2027</a></td></tr>`)).join("\n            ")}
        </tbody>
    </table></div>`;
    const body = `<nav class="sv-crumbs" aria-label="Breadcrumb"><a href="/">होम</a> <span>/</span> <a href="/2027-predictions">2027 भविष्यवाणी</a> <span>/</span> <span>${esc(t.short)}</span></nav>

<section class="sv-sec sv-intro gc-prose">
    ${paras(t.intro)}
    ${summary}
</section>

${groups.map(([key, h2], gi) => sec(`hz-${key}`, `समूह ${gi + 1}`, h2, t[key].map(x => `<h3><a href="${DIR}/${x.en}">${signOf(x.en)}</a></h3>
    ${paras(x.paras)}`).join("\n    "))).join("\n\n")}

${sec("hz-advice", "उपाय", "सभी राशियों के लिए सलाह और उपाय", paras(t.advice))}

<section class="sv-sec">
    <div class="pc-cta sv-cta">
        <div><b>आपकी अपनी कुंडली क्या कहती है?</b><p>यह लेख चंद्र राशि से है। आपकी लग्न और चल रही दशा से फल बदल सकता है: अपनी कुंडली बनाएँ या किसी अनुभवी ज्योतिषी से बात करें।</p></div>
        <div class="sv-cta-btns"><a class="btn btn-gold" href="/free-online-kundli"><i class="ph ph-circles-three-plus" aria-hidden="true"></i> मुफ़्त कुंडली</a><a class="btn btn-outline" href="/online-astrologer-consultation"><i class="ph ph-chats-circle" aria-hidden="true"></i> ज्योतिषी से बात करें</a></div>
    </div>
</section>

<section class="sv-sec" aria-labelledby="hz-faq">
    <span class="kicker">&bull; FAQ</span>
    <h2 id="hz-faq">अक्सर पूछे जाने वाले प्रश्न</h2>
    <div class="sv-faq">
        ${t.faqs.map(([q, a], i) => `<details${i < 2 ? " open" : ""}><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("\n        ")}
    </div>
</section>

<section class="sv-sec gc-prose" aria-labelledby="hz-topics">
    <h2 id="hz-topics">2027: दूसरे विषय</h2>
    <p class="hz-signs">${topicChips(t.slug)}</p>
    <h2 id="hz-others">राशि अनुसार वार्षिक राशिफल 2027</h2>
    <p class="hz-signs">${SIGNS.map((s, i) => `<a class="hz-sign" href="${DIR}/${EN[i]}">${s}</a>`).join("")}</p>
    <p class="pc-note"><b>डिस्क्लेमर:</b> यह लेख वैदिक ज्योतिष की पारंपरिक व्याख्या पर आधारित है और चंद्र राशि से सामान्य संकेत बताता है। ज्योतिषीय संकेत निश्चित भविष्यवाणी नहीं हैं और किसी परिणाम की गारंटी नहीं देते। यह चिकित्सा, कानूनी या वित्तीय सलाह नहीं है।</p>
</section>`;
    const jsonld = { "@context": "https://schema.org", "@graph": [
        { "@type": "BreadcrumbList", itemListElement: [["होम", "/"], ["2027 भविष्यवाणी", "/2027-predictions"], [t.short, PATH]].map(([name, p], i) => ({ "@type": "ListItem", position: i + 1, name, item: SITE + p })) },
        { "@type": "Article", headline: t.h1, description: t.description, inLanguage: "hi-IN", url: SITE + PATH, mainEntityOfPage: SITE + PATH, datePublished: UPDATED, dateModified: UPDATED,
            author: { "@type": "Person", name: AUTHOR.name, jobTitle: "Astrologer", worksFor: { "@type": "Organization", name: "AstroShrine" } },
            publisher: { "@type": "Organization", name: "AstroShrine", logo: { "@type": "ImageObject", url: `${SITE}/assets/logo.png` } } },
        { "@type": "FAQPage", mainEntity: t.faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
    ] };
    writePage({ PATH, title: t.title, description: t.description, H1: esc(t.h1), jsonld, body, source: `tools/horoscope-2027/topics/${t.slug}.json`,
        kicker: `2027 राशिफल &bull; ${esc(t.short)}`,
        buttons: `<a class="btn btn-gold" href="#hz-favourable"><i class="ph ${t.icon}" aria-hidden="true"></i> राशियाँ देखें</a><a class="btn btn-outline sv-btn-light" href="#hz-advice"><i class="ph ph-hands-praying" aria-hidden="true"></i> उपाय</a>` });
}
writeFileSync(sitemapFile, sitemap);
console.log(`horoscope-2027: wrote 12 sign pages and ${TOPICS.length} topic pages in ${DIR}/`);
