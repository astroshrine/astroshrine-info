// Builds the Hindi rashi matching pages and the "rashi from the name" page:
//
//   npm run rashi-milan
//
//   /rashi-milan                  12 x 12 table, links to the 144 pages
//   /rashi-milan/<boy>-<girl>     one page per pair (the order matters: varna, vashya and gana are not symmetric)
//   /naam-se-rashi                the 108 name syllables by rashi, with a small finder (rashi-milan/naam.js)
//
// Every number is worked out here from tools/rashi-milan/koots.mjs, the same rules as the Kundli Milan in the apps.
// Header and footer are copied from panchang.html. Adds the pages to sitemap.xml. Running it twice changes nothing.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import assert from "node:assert/strict";
import { ROOT, SITE, APP, SIGNS, NAK_HI, HEADER, FOOTER, HEAD_TOP, FONTS, NATURE_HI, ELEMENT_HI, esc, ld, crumbs, faqLd, nakshatrasOf } from "./rashifal-shell.mjs";
import { koots, mutualFriends, SIGN_LORD, VARNA, vashyaOf } from "./rashi-milan/koots.mjs";

const UPDATED = "2027-01-02";
const HI = SIGNS.map(s => s[3]), SLUG = SIGNS.map(s => s[2].toLowerCase()), HING = SIGNS.map(s => s[2]), EN = SIGNS.map(s => s[0]);
const ELEMENT = SIGNS.map(s => s[6]);
const LORD = { Su: "सूर्य", Mo: "चंद्रमा", Ma: "मंगल", Me: "बुध", Ju: "गुरु", Ve: "शुक्र", Sa: "शनि" };
const VARNA_HI = ["ब्राह्मण", "क्षत्रिय", "वैश्य", "शूद्र"];
const VASHYA_HI = { C: "चतुष्पद", M: "मानव", J: "जलचर", V: "वनचर", K: "कीट" };
// the 108 syllables, pada 1 of Ashwini to pada 4 of Revati (the same table as /blog/nakshatra-anusar-naam-akshar)
const AKSHAR = "चु चे चो ला ली लू ले लो अ इ उ ए ओ वा वी वू वे वो का की कू घ ङ छ के को हा ही हु हे हो डा डी डू डे डो मा मी मू मे मो टा टी टू टे टो पा पी पू ष ण ठ पे पो रा री रू रे रो ता ती तू ते तो ना नी नू ने नो या यी यू ये यो भा भी भू धा फा ढा भे भो जा जी खी खू खे खो गा गी गू गे गो सा सी सू से सो दा दी दू थ झ ञ दे दो चा ची".split(" ");
assert.equal(AKSHAR.length, 108);
const lettersOf = r => AKSHAR.slice(r * 9, r * 9 + 9);
assert.deepEqual([lettersOf(0)[0], lettersOf(1)[0], lettersOf(11)[8]], ["चु", "इ", "ची"]);

const n = x => String(x).replace(".5", "½").replace(/^0½/, "½");
const span = (a, b) => a === b ? n(a) : `${n(a)} से ${n(b)}`;
const range = xs => [Math.min(...xs), Math.max(...xs)];

/** Everything the page says about one pair. */
function pairOf(v, k) {
    const all = [];
    for (let b = v * 9; b < v * 9 + 9; b++) for (let g = k * 9; g < k * 9 + 9; g++) all.push(koots(b, g));
    const cells = nakshatrasOf(v).map(bn => nakshatrasOf(k).map(gn => {
        const xs = all.filter(x => x.vn === bn.k && x.kn === gn.k);
        return { vn: bn.k, kn: gn.k, range: range(xs.map(x => x.total)), nadi: xs[0].nadi, gana: xs[0].gana, yoni: xs[0].yoni };
    }));
    const flat = cells.flat();
    const best = flat.reduce((a, c) => c.range[1] > a.range[1] ? c : a), low = flat.reduce((a, c) => c.range[0] < a.range[0] ? c : a);
    const ok = all.filter(x => x.total >= 18).length;
    return { all, cells, best, low, ok, total: range(all.map(x => x.total)), of: key => range(all.map(x => x[key])), x: all[0], vl: SIGN_LORD[v], kl: SIGN_LORD[k] };
}
const level = p => p.ok / 81 >= 0.7 ? ["ज़्यादातर नक्षत्रों में 18 या अधिक", "good"] : p.ok / 81 >= 0.3 ? ["नक्षत्र पर निर्भर", "mixed"] : ["कम नक्षत्रों में 18 या अधिक", "care"];

// how the two elements are traditionally read together (our own words)
const TATTVA = {
    "Fire/Fire": "दोनों अग्नि तत्व की राशियाँ हैं। ऊर्जा, जोश और पहल दोनों में है, इसलिए साथ में काम तेज़ चलता है। बहस भी जल्दी गर्म हो सकती है, तो एक समय पर एक ही व्यक्ति आगे बढ़े तो बात संभली रहती है।",
    "Earth/Earth": "दोनों पृथ्वी तत्व की राशियाँ हैं। स्थिरता, बचत और घर की ज़िम्मेदारी दोनों के लिए अहम है। रोज़मर्रा में तालमेल आसान रहता है; कभी-कभी नया कुछ साथ करने की योजना बनानी पड़ती है।",
    "Air/Air": "दोनों वायु तत्व की राशियाँ हैं। बातचीत, विचार और दोस्ती इस जोड़ी की ताक़त है। फ़ैसले लेने और उन पर टिकने में दोनों को थोड़ी मेहनत करनी पड़ सकती है।",
    "Water/Water": "दोनों जल तत्व की राशियाँ हैं। भावनाएँ बिना कहे समझ में आती हैं और परिवार दोनों के लिए पहले आता है। मन की बात दबाने के बजाय कह देना इस जोड़ी के लिए अच्छा रहता है।",
    "Air/Fire": "एक राशि अग्नि तत्व की है और दूसरी वायु की। पारंपरिक रूप से ये एक-दूसरे को बढ़ाने वाले तत्व हैं: एक विचार लाता है, दूसरा उसे शुरू करता है। शुरू किए काम पूरे करने की ज़िम्मेदारी बाँट लेना अच्छा रहता है।",
    "Earth/Water": "एक राशि पृथ्वी तत्व की है और दूसरी जल की। पारंपरिक रूप से ये मेल खाने वाले तत्व हैं: एक स्थिरता देता है, दूसरा अपनापन। व्यावहारिक और भावुक नज़रिए, दोनों को जगह मिले तो जोड़ी मज़बूत रहती है।",
    "Earth/Fire": "एक राशि अग्नि तत्व की है और दूसरी पृथ्वी की। एक को तेज़ी पसंद है, दूसरे को सोच-समझकर चलना। बड़े फ़ैसलों से पहले समय तय कर लेना दोनों की रफ़्तार को मिला देता है।",
    "Fire/Water": "एक राशि अग्नि तत्व की है और दूसरी जल की। एक सीधे बोलता है, दूसरा गहराई से महसूस करता है। बोलने का लहजा और चुप्पी का कारण, दोनों पर खुलकर बात करना यहाँ सबसे काम आता है।",
    "Air/Earth": "एक राशि वायु तत्व की है और दूसरी पृथ्वी की। एक को बदलाव और बातचीत चाहिए, दूसरे को ठोस योजना। घर और पैसों की बातें लिखकर तय कर लेना इस जोड़ी के लिए आसान रास्ता है।",
    "Air/Water": "एक राशि वायु तत्व की है और दूसरी जल की। एक तर्क से सोचता है, दूसरा भावना से। जवाब देने से पहले पूरी बात सुन लेना और बीच-बीच में अकेले समय देना दोनों को राहत देता है।",
};
const MAITRI = {
    same: l => `दोनों राशियों का स्वामी एक ही ग्रह ${l} है, इसलिए ग्रह मैत्री के पूरे 5 में से 5 गुण मिलते हैं। इसे सोच और स्वभाव के अच्छे तालमेल का संकेत माना जाता है।`,
    5: (a, b) => `${a} और ${b} आपस में मित्र हैं, इसलिए ग्रह मैत्री के पूरे 5 में से 5 गुण मिलते हैं।`,
    4: (a, b) => `${a} और ${b} में एक ओर से मित्रता और दूसरी ओर से समभाव है, इसलिए ग्रह मैत्री के 5 में से 4 गुण मिलते हैं।`,
    3: (a, b) => `${a} और ${b} एक-दूसरे के लिए सम (न मित्र, न शत्रु) हैं, इसलिए ग्रह मैत्री के 5 में से 3 गुण मिलते हैं।`,
    1: (a, b) => `${a} और ${b} में एक ओर से मित्रता और दूसरी ओर से शत्रुता मानी जाती है, इसलिए ग्रह मैत्री का 5 में से 1 गुण मिलता है।`,
    0.5: (a, b) => `${a} और ${b} में एक ओर से समभाव और दूसरी ओर से शत्रुता मानी जाती है, इसलिए ग्रह मैत्री का 5 में से ½ गुण मिलता है।`,
    0: (a, b) => `${a} और ${b} आपस में शत्रु माने जाते हैं, इसलिए ग्रह मैत्री के 5 में से 0 गुण मिलते हैं। दूसरे कूट और पूरी कुंडली यहाँ ज़्यादा मायने रखते हैं।`,
};
const COUNT = ["", "पहली", "दूसरी", "तीसरी", "चौथी", "पाँचवीं", "छठी", "सातवीं", "आठवीं", "नौवीं", "दसवीं", "ग्यारहवीं", "बारहवीं"];
function bhakootText(v, k, p) {
    const d1 = (k - v + 12) % 12 + 1, d2 = (v - k + 12) % 12 + 1;
    if (v === k) return ["दोनों की राशि एक ही है, इसलिए भकूट शुद्ध है और 7 में से 7 गुण मिलते हैं।", "एक ही राशि में नक्षत्र अलग हों तो परंपरा इसे अच्छा मानती है। नक्षत्र और चरण भी एक ही हों तो नाड़ी दोष की जाँच ज़रूर कराई जाती है।"];
    const where = `लड़के की ${HI[v]} से गिनें तो लड़की की ${HI[k]} ${COUNT[d1]} राशि है, और ${HI[k]} से ${HI[v]} ${COUNT[d2]}।`;
    if (p.x.bhakoot) return [`${where} यह ${p.x.pair} का संबंध है, जिसमें भकूट दोष नहीं बनता और 7 में से 7 गुण मिलते हैं।`, p.x.pair === "1/7" ? "आमने-सामने की राशियों (सम-सप्तक) को विवाह के लिए पारंपरिक रूप से अच्छा माना जाता है।" : ""];
    const name = { "2/12": "द्विर्द्वादश", "6/8": "षडाष्टक", "5/9": "नवपंचम" }[p.x.pair];
    const why = p.vl === p.kl ? `पर दोनों राशियों का स्वामी एक ही ग्रह ${LORD[p.vl]} है, और यह भकूट दोष का सबसे मान्य परिहार (कटना) है।`
        : mutualFriends(p.vl, p.kl) ? `पर दोनों के राशि स्वामी ${LORD[p.vl]} और ${LORD[p.kl]} आपस में मित्र हैं, और यह भकूट दोष का मान्य परिहार (कटना) है।`
        : p.x.pair === "5/9" ? "कई आचार्य नवपंचम को दोष में गिनते ही नहीं। अंतिम राय दोनों कुंडलियाँ देखकर ही बनती है।"
        : "राशि स्वामियों से यहाँ परिहार नहीं मिलता। नाड़ी शुद्ध हो और कुल गुण 18 या अधिक हों तो कई ज्योतिषी इसे गौण मानते हैं।";
    return [`${where} यह ${p.x.pair} (${name}) का संबंध है, जिसमें भकूट के 7 में से 0 गुण मिलते हैं।`, why];
}

const sec = (id, kicker, h2, html) => `<section class="sv-sec" aria-labelledby="${id}">
    <span class="kicker">&bull; ${kicker}</span>
    <h2 id="${id}">${h2}</h2>
    <div class="sv-prose gc-prose">
    ${html}
    </div>
</section>`;
const table = (head, rows, cls = "") => `<div class="gc-table-wrap"><table class="gc-table${cls}">
        <thead><tr>${head.map(h => `<th>${h}</th>`).join("")}</tr></thead>
        <tbody>
            ${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join("")}</tr>`).join("\n            ")}
        </tbody>
    </table></div>`;
const tag = ([text, cls]) => `<span class="hz-tag hz-${cls}">${text}</span>`;
const faq = (title, list) => `<section class="sv-sec" aria-labelledby="rm-faq">
    <span class="kicker">&bull; FAQ</span>
    <h2 id="rm-faq">${title}</h2>
    <div class="sv-faq">
        ${list.map(([q, a], i) => `<details${i < 2 ? " open" : ""}><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("\n        ")}
    </div>
</section>`;
const MATCH = `${APP}/hi/login?next=/kundli/milan`;
const cta = (title, text) => `<section class="sv-sec">
    <div class="pc-cta sv-cta">
        <div><b>${title}</b><p>${text}</p></div>
        <div class="sv-cta-btns"><a class="btn btn-gold" href="${MATCH}" target="_blank" rel="noopener"><i class="ph ph-heart" aria-hidden="true"></i> मुफ़्त कुंडली मिलान</a><a class="btn btn-outline" href="/online-astrologer-consultation"><i class="ph ph-chats-circle" aria-hidden="true"></i> ज्योतिषी से पूछें</a></div>
    </div>
</section>`;
const NOTE = `<p class="pc-note"><b>डिस्क्लेमर:</b> राशि मिलान वैदिक ज्योतिष की पारंपरिक गणना है और सामान्य मार्गदर्शन के लिए है। यह विवाह की सफलता या असफलता का दावा नहीं है। फ़ैसला दोनों लोगों और परिवारों का है।</p>`;

let sitemap = readFileSync(join(ROOT, "sitemap.xml"), "utf8"), made = 0;
function write({ path, title, description, h1, sub, kicker, buttons, body, trail, faqs, scripts = "" }) {
    assert(title.length <= 75, `${path}: title ${title.length}`);
    assert(description.length >= 110 && description.length <= 175, `${path}: description ${description.length}`);
    const jsonld = { "@context": "https://schema.org", "@graph": [
        crumbs(trail),
        { "@type": "Article", headline: h1, description, inLanguage: "hi-IN", url: SITE + path, mainEntityOfPage: SITE + path, datePublished: UPDATED, dateModified: UPDATED,
            author: { "@type": "Organization", name: "AstroShrine", url: SITE }, publisher: { "@type": "Organization", name: "AstroShrine", logo: { "@type": "ImageObject", url: `${SITE}/assets/logo.png` } } },
        faqLd(faqs),
    ] };
    writeFileSync(join(ROOT, `${path.slice(1)}.html`), `<!DOCTYPE html>
<html lang="hi" data-default-lang="hi">
<head>
    ${HEAD_TOP}
    <title>${esc(title)}</title>
    <link rel="icon" type="image/png" href="/assets/logo.png" />
    <link rel="apple-touch-icon" href="/assets/logo.png" />
    <meta name="description" content="${esc(description)}">
    <link rel="canonical" href="${SITE}${path}">
    <meta property="og:type" content="article">
    <meta property="og:site_name" content="AstroShrine">
    <meta property="og:locale" content="hi_IN">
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
    <link rel="stylesheet" href="/rashi-milan/milan.css">
    <script type="application/ld+json">
${ld(jsonld)}
    </script>
    <script src="/track.js" defer></script>
</head>

<body>

<!-- Generated by tools/make-rashi-milan.mjs: edit that file, then run npm run rashi-milan. -->
${HEADER}

<main id="top" class="pc-page sv-page">
<section class="pc-hero sv-hero" aria-labelledby="sv-h1" data-accent=".86,.32,.42">
    <canvas class="pc-liquid" aria-hidden="true"></canvas>
    <div class="pc-hero-in">
        <span class="kicker">&bull; ${kicker}</span>
        <h1 id="sv-h1">${h1}</h1>
        <p>${sub}</p>
        <div class="sv-hero-btns">${buttons}</div>
    </div>
</section>

<nav class="sv-crumbs" aria-label="Breadcrumb">${trail.map(([name, p], i) => i === trail.length - 1 ? `<span>${name}</span>` : `<a href="${p}">${name}</a> <span>/</span> `).join("")}</nav>

${body}
</main>

${FOOTER}

<script src="/script.js"></script>
<script src="/panchang-hero.js"></script>
<script src="/pujas/puja-menu.js"></script>
<script src="/gemstones/gem-menu.js"></script>
<script src="/i18n.js"></script>
${scripts}</body>
</html>
`);
    made++;
    if (!sitemap.includes(`<loc>${SITE}${path}</loc>`)) {
        const anchor = `  <url>\n    <loc>${SITE}/panchang</loc>`, text = sitemap.replace(/\r\n/g, "\n");
        assert(text.includes(anchor), "sitemap.xml: /panchang entry not found");
        sitemap = text.replace(anchor, `  <url>\n    <loc>${SITE}${path}</loc>\n    <lastmod>${UPDATED}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.6</priority>\n  </url>\n` + anchor);
    }
}

const gold = (href, icon, text) => `<a class="btn btn-gold" href="${href}"${href.startsWith("http") ? ' target="_blank" rel="noopener"' : ""}><i class="ph ph-${icon}" aria-hidden="true"></i> ${text}</a>`;
const light = (href, icon, text) => `<a class="btn btn-outline sv-btn-light" href="${href}"><i class="ph ph-${icon}" aria-hidden="true"></i> ${text}</a>`;
const chips = list => `<p class="hz-signs">${list.map(([href, text]) => `<a class="hz-sign" href="${href}">${text}</a>`).join("")}</p>`;
const url = (v, k) => `/rashi-milan/${SLUG[v]}-${SLUG[k]}`;
mkdirSync(join(ROOT, "rashi-milan"), { recursive: true });

// ─── the 144 pair pages ─────────────────────────────────────────────────────────────────
const P = HI.map((_, v) => HI.map((_, k) => pairOf(v, k)));
HI.forEach((V, v) => HI.forEach((K, k) => {
    const p = P[v][k], x = p.x, lev = level(p);
    const [bh, bhMore] = bhakootText(v, k, p);
    const pct = Math.round(p.ok / 81 * 100);
    const fixedScore = x.varna + x.maitri + x.bhakoot;
    const vb = [...new Set(Array.from({ length: 9 }, (_, i) => VASHYA_HI[vashyaOf(v * 9 + i + 0.5)]))].join("/"), gb = [...new Set(Array.from({ length: 9 }, (_, i) => VASHYA_HI[vashyaOf(k * 9 + i + 0.5)]))].join("/");
    const maitri = p.vl === p.kl ? MAITRI.same(LORD[p.vl]) : MAITRI[x.maitri](LORD[p.vl], LORD[p.kl]);
    const tat = TATTVA[[ELEMENT[v], ELEMENT[k]].sort().join("/")];
    const nadiBad = p.cells.flat().filter(c => c.nadi === 0);
    const who = `${V} राशि का लड़का और ${K} राशि की लड़की`;
    const faqs = [
        [`${who}: कितने गुण मिलते हैं?`, `36 में से ${span(...p.total)} तक। सही अंक दोनों के नक्षत्र से तय होता है। सबसे अधिक गुण तब बनते हैं जब लड़के का नक्षत्र ${NAK_HI[p.best.vn]} और लड़की का ${NAK_HI[p.best.kn]} हो।`],
        [`क्या ${V} और ${K} राशि में भकूट दोष है?`, x.bhakoot ? `नहीं। यह ${x.pair} का संबंध है और भकूट के पूरे 7 गुण मिलते हैं।` : `हाँ, यह ${x.pair} का संबंध है और भकूट के 0 गुण मिलते हैं। ${bhMore}`],
        [`क्या ${V} और ${K} राशि की शादी हो सकती है?`, `हाँ। राशि मिलान अकेले न शादी तय करता है, न रोकता है। दोनों की पूरी कुंडली, नाड़ी, मंगल और सातवाँ भाव देखकर, और एक-दूसरे को समझकर फ़ैसला लें।`],
        ["जन्म समय नहीं पता तो राशि कैसे जानें?", "जन्म तारीख़ से चंद्र राशि अक्सर पता चल जाती है। वह भी न हो तो नाम के पहले अक्षर से नाम राशि देखी जाती है, पर वह केवल अनुमान है।"],
    ];
    const body = `<section class="sv-sec sv-intro gc-prose">
    <p><b>सीधा जवाब:</b> ${who} हों तो अष्टकूट मिलान में 36 में से <b>${span(...p.total)} गुण</b> मिलते हैं। सही अंक दोनों के जन्म नक्षत्र से तय होता है। इन दो राशियों के 81 नक्षत्र-चरण जोड़ों में से ${p.ok} (${pct}%) में 18 या उससे ज़्यादा गुण बनते हैं। ${tag(lev)}</p>
    <p>केवल राशि से तीन कूट पक्के हो जाते हैं: वर्ण, ग्रह मैत्री और भकूट। इस जोड़ी में इनके 13 में से <b>${n(fixedScore)}</b> गुण हैं। बाक़ी गुण नक्षत्र बताता है, इसलिए नीचे नक्षत्र की पूरी तालिका दी है।</p>
</section>

${sec("rm-table", "नक्षत्र से गुण", `${V} और ${K}: किस नक्षत्र में कितने गुण`, `<p>पहले कॉलम में लड़के का नक्षत्र है, पहली लाइन में लड़की का। अंक 36 में से हैं। <span class="rm-key">नाड़ी 0</span> वाले खानों में दोनों की नाड़ी एक है, जिसकी अलग से जाँच की जाती है।</p>` + "\n    " + table(
        [`लड़का (${V}) \\ लड़की (${K})`, ...nakshatrasOf(k).map(({ k: q, padas }) => `${NAK_HI[q]}${padas.length < 4 ? ` <small>चरण ${padas.join(", ")}</small>` : ""}`)],
        p.cells.map((row, i) => { const { k: q, padas } = nakshatrasOf(v)[i]; return [`${NAK_HI[q]}${padas.length < 4 ? ` <small>चरण ${padas.join(", ")}</small>` : ""}`, ...row.map(c => `<b class="rm-n${c.range[1] >= 18 ? " rm-ok" : ""}">${span(...c.range)}</b>${c.nadi ? "" : ' <span class="rm-key">नाड़ी 0</span>'}`)]; }), " rm-grid") + `
    <p>सबसे ज़्यादा: लड़का ${NAK_HI[p.best.vn]}, लड़की ${NAK_HI[p.best.kn]} (${n(p.best.range[1])} गुण)। सबसे कम: लड़का ${NAK_HI[p.low.vn]}, लड़की ${NAK_HI[p.low.kn]} (${n(p.low.range[0])} गुण)।${nadiBad.length ? ` ${nadiBad.length} जोड़ों में नाड़ी एक है; ${v === k ? "एक ही राशि में नक्षत्र या चरण अलग हो तो परंपरा में इसका परिहार माना जाता है।" : "परिहार लागू है या नहीं, यह दोनों कुंडलियों से पता चलता है।"}` : " इस जोड़ी के किसी भी नक्षत्र में नाड़ी दोष नहीं बनता।"}</p>`)}

${sec("rm-koot", "आठ कूट", `${V} और ${K} का कूट-दर-कूट मिलान`, table(["कूट", "पूरे गुण", "इस जोड़ी में", "क्यों"], [
        ["वर्ण", 1, n(x.varna), `लड़का ${VARNA_HI[VARNA[v]]}, लड़की ${VARNA_HI[VARNA[k]]} वर्ण`],
        ["वश्य", 2, span(...p.of("vashya")), `लड़का ${vb}, लड़की ${gb}`],
        ["तारा", 3, span(...p.of("tara")), "नक्षत्र से तय होता है"],
        ["योनि", 4, span(...p.of("yoni")), "नक्षत्र से तय होता है"],
        ["ग्रह मैत्री", 5, n(x.maitri), `राशि स्वामी ${LORD[p.vl]}${p.vl === p.kl ? " (दोनों का एक)" : ` और ${LORD[p.kl]}`}`],
        ["गण", 6, span(...p.of("gana")), "नक्षत्र से तय होता है"],
        ["भकूट", 7, n(x.bhakoot), `${x.pair} का संबंध`],
        ["नाड़ी", 8, span(...p.of("nadi")), "नक्षत्र से तय होता है"],
    ], " rm-koot"))}

${sec("rm-bhakoot", "भकूट और ग्रह मैत्री", x.bhakoot ? "भकूट शुद्ध है" : "भकूट दोष और उसका परिहार", `<p>${bh}</p>${bhMore ? `\n    <p>${bhMore}</p>` : ""}
    <p>${maitri}</p>`)}

${sec("rm-nature", "स्वभाव", `${V} और ${K}: दोनों का स्वभाव और तालमेल`, `<p>${NATURE_HI[EN[v]][1]}</p>${v === k ? "" : `
    <p>${NATURE_HI[EN[k]][1]}</p>`}
    <p>${v === k ? `दोनों की राशि एक होने से ख़ूबियाँ भी एक जैसी हैं और कमियाँ भी। ` : ""}${tat}</p>`)}

${cta("राशि नहीं, पूरी कुंडली मिलाएँ", "दोनों की जन्म तारीख़, समय और स्थान डालें: आठों कूट, 36 में से सही अंक, और नाड़ी, भकूट व मंगल दोष परिहार के साथ देखें।")}

${faq(`${V} और ${K} राशि मिलान: सवाल-जवाब`, faqs)}

<section class="sv-sec gc-prose" aria-labelledby="rm-more">
    <h2 id="rm-more">और राशि मिलान देखें</h2>
    ${v === k ? "" : `<p>उल्टी जोड़ी: <a href="${url(k, v)}">${K} लड़का और ${V} लड़की</a></p>
    `}<h3>${V} लड़के का दूसरी राशियों से मिलान</h3>
    ${chips(HI.map((h, i) => [url(v, i), h]).filter((_, i) => i !== k))}
    <h3>${K} लड़की का दूसरी राशियों से मिलान</h3>
    ${chips(HI.map((h, i) => [url(i, k), h]).filter((_, i) => i !== v))}
    ${chips([["/rashi-milan", "सभी 144 राशि मिलान"], ["/naam-se-rashi", "नाम से राशि जानें"], ["/kundli-milan", "कुंडली मिलान क्या है"], [`/rashifal/${EN[v]}`, `${V} राशिफल`], ...(v === k ? [] : [[`/rashifal/${EN[k]}`, `${K} राशिफल`]])])}
    ${NOTE}
</section>`;
    write({ path: url(v, k), faqs, body,
        title: `${V} और ${K} राशि मिलान: लड़का ${V}, लड़की ${K} | AstroShrine`,
        description: `${HING[v]} ladka aur ${HING[k]} ladki ka rashi milan: 36 में से ${span(...p.total)} गुण। नक्षत्र की तालिका, भकूट, ग्रह मैत्री और नाड़ी के साथ आसान हिंदी में।`,
        h1: `${V} लड़का और ${K} लड़की: राशि मिलान`,
        sub: `36 में से ${span(...p.total)} गुण, नक्षत्र के हिसाब से। भकूट, ग्रह मैत्री और स्वभाव आसान भाषा में।`,
        kicker: `राशि मिलान &bull; ${HING[v]} + ${HING[k]}`,
        buttons: gold(MATCH, "heart", "मुफ़्त कुंडली मिलान") + light("#rm-table", "table", "नक्षत्र तालिका"),
        trail: [["होम", "/"], ["राशि मिलान", "/rashi-milan"], [`${V} और ${K}`, url(v, k)]] });
}));

// ─── the 12 x 12 table ──────────────────────────────────────────────────────────────────
{
    const faqs = [
        ["राशि मिलान और कुंडली मिलान में क्या फ़र्क़ है?", "राशि मिलान में केवल दोनों की चंद्र राशि देखी जाती है। कुंडली मिलान में नक्षत्र, चरण, मंगल और पूरी कुंडली भी देखी जाती है, इसलिए वह ज़्यादा सटीक है।"],
        ["शादी के लिए कितने गुण मिलने चाहिए?", "परंपरा में 36 में से 18 या उससे ज़्यादा गुण ठीक माने जाते हैं। साथ में यह भी देखा जाता है कि नाड़ी और भकूट के गुण मिले या नहीं।"],
        ["कौन सी राशि लेनी है, चंद्र या सूर्य?", "वैदिक मिलान में चंद्र राशि ली जाती है, यानी जन्म के समय चंद्रमा जिस राशि में था। अंग्रेज़ी अख़बार वाली सूर्य राशि से यह अलग हो सकती है।"],
        ["लड़का और लड़की की राशि बदलने से गुण क्यों बदलते हैं?", "वर्ण, वश्य और गण में लड़के और लड़की के अंक अलग गिने जाते हैं। इसलिए मेष लड़का और वृषभ लड़की का अंक, वृषभ लड़का और मेष लड़की से अलग हो सकता है।"],
    ];
    const body = `<section class="sv-sec sv-intro gc-prose">
    <p>लड़के की राशि पहले कॉलम से और लड़की की राशि ऊपर की लाइन से चुनें। हर खाने में 36 में से कम से कम और ज़्यादा से ज़्यादा गुण लिखे हैं, क्योंकि सही अंक नक्षत्र से तय होता है। खाने पर दबाएँ तो उस जोड़ी का पूरा मिलान खुलेगा।</p>
    <p>${tag(["ज़्यादातर नक्षत्रों में 18 या अधिक", "good"])} ${tag(["नक्षत्र पर निर्भर", "mixed"])} ${tag(["कम नक्षत्रों में 18 या अधिक", "care"])}</p>
</section>

${sec("rm-all", "144 जोड़ियाँ", "सभी राशियों का मिलान", `<div class="gc-table-wrap"><table class="gc-table rm-all">
        <thead><tr><th>लड़का \\ लड़की</th>${HI.map(h => `<th>${h}</th>`).join("")}</tr></thead>
        <tbody>
            ${HI.map((h, v) => `<tr><td>${h}</td>${HI.map((g, k) => `<td class="hz-${level(P[v][k])[1]}"><a href="${url(v, k)}" aria-label="${h} लड़का और ${g} लड़की: ${span(...P[v][k].total)} गुण">${P[v][k].total.map(n).join("–")}</a></td>`).join("")}</tr>`).join("\n            ")}
        </tbody>
    </table></div>`)}

${sec("rm-how", "कैसे पढ़ें", "राशि मिलान कैसे होता है", `<p>अष्टकूट मिलान में आठ कूट और 36 गुण होते हैं। इनमें वर्ण (1), ग्रह मैत्री (5) और भकूट (7) केवल राशि से तय होते हैं। वश्य (2) ज़्यादातर राशि से, और तारा (3), योनि (4), गण (6) व नाड़ी (8) नक्षत्र से तय होते हैं।</p>
    <p>इसी वजह से "मेष और वृषभ में कितने गुण" का एक अंक नहीं होता। हर पेज पर हमने उस जोड़ी के सभी नक्षत्रों का अंक अलग-अलग दिया है। यह गणना वही है जो AstroShrine ऐप के कुंडली मिलान में होती है।</p>`)}

${cta("जन्म तारीख़ और समय पता है?", "तो सीधे कुंडली मिलान करें: सही नक्षत्र से 36 में से सही अंक, दोष और परिहार के साथ।")}

${faq("राशि मिलान: सवाल-जवाब", faqs)}

<section class="sv-sec gc-prose" aria-labelledby="rm-more">
    <h2 id="rm-more">यह भी देखें</h2>
    ${chips([["/naam-se-rashi", "नाम से राशि जानें"], ["/kundli-milan", "कुंडली मिलान क्या है"], ["/blog/naam-se-kundli-milan", "नाम से कुंडली मिलान"], ["/blog/bhakoot-dosh", "भकूट दोष"], ["/blog/nadi-dosh", "नाड़ी दोष"], ["/rashifal", "आज का राशिफल"]])}
    ${NOTE}
</section>`;
    write({ path: "/rashi-milan", faqs, body,
        title: "राशि मिलान: लड़का-लड़की की राशि से 36 गुण की तालिका | AstroShrine",
        description: "Rashi milan: लड़के और लड़की की राशि चुनें और देखें 36 में से कितने गुण मिलते हैं। सभी 144 जोड़ियाँ, नक्षत्र तालिका, भकूट और नाड़ी के साथ, हिंदी में मुफ़्त।",
        h1: "राशि मिलान: किस राशि की जोड़ी में कितने गुण", sub: "सभी 144 जोड़ियाँ एक तालिका में। लड़के और लड़की की चंद्र राशि चुनें।", kicker: "राशि मिलान &bull; Rashi Milan",
        buttons: gold(MATCH, "heart", "मुफ़्त कुंडली मिलान") + light("/naam-se-rashi", "text-aa", "नाम से राशि जानें"), trail: [["होम", "/"], ["राशि मिलान", "/rashi-milan"]] });
}

// ─── rashi from the name ────────────────────────────────────────────────────────────────
{
    const faqs = [
        ["नाम से राशि कैसे पता करें?", "नाम का पहला अक्षर (मात्रा के साथ) लें और तालिका में देखें वह किस राशि में है। जैसे \"राहुल\" का \"रा\" तुला में है और \"अमित\" का \"अ\" मेष में।"],
        ["नाम राशि और जन्म राशि में क्या फ़र्क़ है?", "जन्म राशि जन्म के समय चंद्रमा की राशि है। नाम राशि नाम के पहले अक्षर से निकलती है। नाम जन्म नक्षत्र के अक्षर से रखा गया हो तो दोनों एक होती हैं, नहीं तो अलग हो सकती हैं।"],
        ["कुंडली और शादी के लिए कौन सी राशि लें?", "जन्म तारीख़, समय और स्थान पता हो तो हमेशा जन्म राशि लें। नाम राशि तब काम आती है जब जन्म का विवरण न हो।"],
        ["श और ब से शुरू होने वाले नामों की राशि क्या है?", "पुरानी तालिका में श और ब अलग से नहीं हैं। आम तौर पर श को स की तरह और ब को व की तरह पढ़ा जाता है। कुछ पंडित इसे अलग मानते हैं।"],
    ];
    const body = `<section class="sv-sec sv-intro gc-prose">
    <form class="rm-find" id="naam-form" autocomplete="off">
        <label for="naam">अपना नाम लिखें (हिंदी या English में)</label>
        <div><input id="naam" name="naam" type="text" maxlength="40" placeholder="जैसे: राहुल या Rahul"><button class="btn btn-gold" type="submit">राशि देखें</button></div>
        <p class="rm-out" id="naam-out" role="status" aria-live="polite"></p>
        <small>नाम आपके फ़ोन में ही पढ़ा जाता है, कहीं भेजा नहीं जाता।</small>
    </form>
</section>

${sec("nr-table", "अक्षर और राशि", "नाम के पहले अक्षर से राशि: पूरी तालिका", table(["राशि", "नाम के पहले अक्षर", "राशि स्वामी", "नक्षत्र"], HI.map((h, r) => [`<a href="/rashifal/${EN[r]}">${h}</a> <small>(${HING[r]})</small>`, lettersOf(r).join(", "), LORD[SIGN_LORD[r]], nakshatrasOf(r).map(({ k }) => NAK_HI[k]).join(", ")])))}

${sec("nr-how", "तरीक़ा", "नाम से राशि कैसे निकलती है", `<p>27 नक्षत्रों के चार-चार चरण होते हैं, यानी कुल 108 चरण। परंपरा में हर चरण का एक अक्षर तय है। एक राशि में नौ चरण आते हैं, इसलिए हर राशि के नौ अक्षर हैं। बच्चे का नाम जन्म नक्षत्र के अक्षर से रखा जाता है, और उसी तालिका को उल्टा पढ़ें तो नाम से राशि मिलती है।</p>
    <p>छोटी और बड़ी मात्रा (जैसे वि और वी) एक ही मानी जाती है। आधे अक्षर वाले नाम में पहला व्यंजन लिया जाता है, जैसे "प्रिया" में "प"। पूरी 27 नक्षत्रों की तालिका <a href="/blog/nakshatra-anusar-naam-akshar">नक्षत्र अनुसार नाम अक्षर</a> में है।</p>`)}

${sec("nr-true", "ध्यान दें", "नाम राशि कितनी सही है", `<p>आज ज़्यादातर नाम पसंद से रखे जाते हैं, नक्षत्र से नहीं। तब नाम राशि और जन्म राशि अलग निकलती है। राशिफल, साढ़ेसाती और कुंडली मिलान जन्म राशि से ही देखें। जन्म तारीख़ और समय पता हो तो मुफ़्त कुंडली में चंद्र राशि तुरंत दिख जाती है।</p>
    ${chips([["/free-online-kundli", "मुफ़्त कुंडली से जन्म राशि देखें"], ["/rashi-milan", "राशि मिलान की तालिका"], ["/blog/naam-se-kundli-milan", "नाम से कुंडली मिलान"]])}`)}

${faq("नाम से राशि: सवाल-जवाब", faqs)}

<section class="sv-sec gc-prose" aria-labelledby="nr-more">
    <h2 id="nr-more">अपनी राशि का आज का राशिफल</h2>
    ${chips(HI.map((h, r) => [`/rashifal/${EN[r]}`, h]))}
    <p class="pc-note"><b>डिस्क्लेमर:</b> नाम राशि पारंपरिक अक्षर तालिका पर आधारित एक अनुमान है। सटीक राशि जन्म तारीख़, समय और स्थान से ही निकलती है।</p>
</section>`;
    write({ path: "/naam-se-rashi", faqs, body, scripts: '<script src="/rashi-milan/naam-data.js"></script>\n<script src="/rashi-milan/naam.js"></script>\n',
        title: "नाम से राशि जानें: नाम के पहले अक्षर से राशि | AstroShrine",
        description: "Naam se rashi: अपना नाम लिखें और नाम के पहले अक्षर से राशि, राशि स्वामी और नक्षत्र जानें। सभी 12 राशियों के 108 अक्षरों की पूरी तालिका हिंदी में।",
        h1: "नाम से राशि जानें", sub: "नाम लिखते ही पहले अक्षर से राशि, नक्षत्र और राशि स्वामी। साथ में 12 राशियों के सभी अक्षर।", kicker: "नाम राशि &bull; Naam se Rashi",
        buttons: gold("#naam-form", "text-aa", "नाम लिखें") + light("/free-online-kundli", "circles-three-plus", "जन्म राशि देखें"), trail: [["होम", "/"], ["नाम से राशि", "/naam-se-rashi"]] });
    // the finder's data: [syllable, rashi, nakshatra] in order
    writeFileSync(join(ROOT, "rashi-milan", "naam-data.js"), `/* Made by tools/make-rashi-milan.mjs */\nwindow.NAAM=${JSON.stringify({ a: AKSHAR, r: HI, s: EN, n: NAK_HI, l: SIGN_LORD.map(l => LORD[l]) })};\n`);
}
writeFileSync(join(ROOT, "sitemap.xml"), sitemap);
console.log(`rashi-milan: wrote ${made} pages`);
