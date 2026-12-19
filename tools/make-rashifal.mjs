// Builds the Rashifal pages: rashifal/index.html (all 12 signs) and rashifal/<sign>.html (one per sign, for searches
// like "aaj ka mesh rashifal" / "aries horoscope today"), and the same for tomorrow: rashifal/tomorrow.html and
// rashifal/<sign>-tomorrow.html ("kal ka mesh rashifal" / "aries horoscope tomorrow"). Run after changing this file or the site header/footer:
//
//   npm run rashifal
//
// The pages are static (title, description, the sign's facts and FAQs are in the HTML for search engines); the day's
// reading is filled in by rashifal/rashifal.js from the backend's /v1/horoscope/daily, so nothing is written by hand
// each day. Header and footer are copied from panchang.html with paths made absolute. Also adds the pages to
// sitemap.xml. Running it twice changes nothing.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://www.astroshrine.in";
const OUT = join(ROOT, "rashifal");

// [slug, English, Hinglish, Hindi, glyph, lord, element, Sun in the sign (sidereal, about)]
const SIGNS = [
    ["aries", "Aries", "Mesh", "मेष", "♈", "Mars (Mangal)", "Fire", "14 April – 14 May"],
    ["taurus", "Taurus", "Vrishabh", "वृषभ", "♉", "Venus (Shukra)", "Earth", "15 May – 14 June"],
    ["gemini", "Gemini", "Mithun", "मिथुन", "♊", "Mercury (Budh)", "Air", "15 June – 16 July"],
    ["cancer", "Cancer", "Kark", "कर्क", "♋", "Moon (Chandra)", "Water", "17 July – 16 August"],
    ["leo", "Leo", "Simha", "सिंह", "♌", "Sun (Surya)", "Fire", "17 August – 16 September"],
    ["virgo", "Virgo", "Kanya", "कन्या", "♍", "Mercury (Budh)", "Earth", "17 September – 16 October"],
    ["libra", "Libra", "Tula", "तुला", "♎", "Venus (Shukra)", "Air", "17 October – 15 November"],
    ["scorpio", "Scorpio", "Vrishchik", "वृश्चिक", "♏", "Mars (Mangal)", "Water", "16 November – 15 December"],
    ["sagittarius", "Sagittarius", "Dhanu", "धनु", "♐", "Jupiter (Guru)", "Fire", "16 December – 13 January"],
    ["capricorn", "Capricorn", "Makar", "मकर", "♑", "Saturn (Shani)", "Earth", "14 January – 12 February"],
    ["aquarius", "Aquarius", "Kumbh", "कुंभ", "♒", "Saturn (Shani)", "Air", "13 February – 13 March"],
    ["pisces", "Pisces", "Meen", "मीन", "♓", "Jupiter (Guru)", "Water", "14 March – 13 April"],
];
// per element: the liquid sky's second colour (r,g,b 0..1)
const ACCENT = { Fire: ".80,.36,.14", Earth: ".42,.58,.22", Air: ".30,.52,.90", Water: ".10,.55,.62" };
const PLANET = { Mars: "♂", Venus: "♀", Mercury: "☿", Moon: "☽", Sun: "☉", Jupiter: "♃", Saturn: "♄" };
const NAK = ["Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Ardra", "Punarvasu", "Pushya", "Ashlesha", "Magha", "Purva Phalguni", "Uttara Phalguni", "Hasta", "Chitra", "Swati", "Vishakha", "Anuradha", "Jyeshtha", "Mula", "Purva Ashadha", "Uttara Ashadha", "Shravana", "Dhanishta", "Shatabhisha", "Purva Bhadrapada", "Uttara Bhadrapada", "Revati"];

// each rashi holds 9 of the 108 nakshatra padas (2¼ nakshatras)
const nakshatrasOf = i => {
    const out = [];
    for (let p = i * 9; p < i * 9 + 9; p++) {
        const n = NAK[Math.floor(p / 4)], pada = (p % 4) + 1;
        const last = out[out.length - 1];
        if (last && last.n === n) last.padas.push(pada); else out.push({ n, padas: [pada] });
    }
    return out.map(({ n, padas }) => padas.length === 4 ? `${n} (all 4 padas)` : `${n} (pada ${padas.join(", ")})`);
};

// per sign: [symbol, nature in two sentences] (our own words; the Vedic sign, by the Moon)
const NATURE = {
    aries: ["The Ram", "Mesh people tend to be direct, brave and quick to start things. They do best with a clear goal and some patience for the finishing work."],
    taurus: ["The Bull", "Vrishabh people are steady, loyal and fond of comfort and good food. They build slowly and hold on to what they build, sometimes too firmly."],
    gemini: ["The Twins", "Mithun people are curious, talkative and quick to learn. They enjoy variety and need a little focus to turn ideas into results."],
    cancer: ["The Crab", "Kark people are caring, protective and deeply tied to home and family. Their moods follow the Moon, their ruling planet, more than most."],
    leo: ["The Lion", "Simha people are generous, proud and natural leaders. They shine when appreciated and need to watch for ego in close relationships."],
    virgo: ["The Maiden", "Kanya people are practical, careful and good with detail. They are helpful by nature and can be hard on themselves."],
    libra: ["The Scales", "Tula people value balance, fairness and beauty. They are good partners and diplomats and can take time to decide."],
    scorpio: ["The Scorpion", "Vrishchik people are intense, private and determined. They feel deeply, stay loyal and rarely forget a hurt."],
    sagittarius: ["The Archer", "Dhanu people are optimistic, honest and drawn to learning, travel and faith. They need freedom and speak their mind."],
    capricorn: ["The Crocodile (Makara)", "Makar people are disciplined, patient and ambitious. They work hard for long-term results and can seem reserved."],
    aquarius: ["The Water-bearer", "Kumbh people are independent, thoughtful and often ahead of their time. They care about causes and friends, and keep some distance."],
    pisces: ["The Fish", "Meen people are gentle, imaginative and spiritual. They are kind and intuitive and do best with some practical structure."],
};
// by the sign's ruling planet: its day and its traditional gemstone
const LORD = {
    Sun: ["Sunday", "Ruby (Manik)"], Moon: ["Monday", "Pearl (Moti)"], Mars: ["Tuesday", "Red Coral (Moonga)"], Mercury: ["Wednesday", "Emerald (Panna)"],
    Jupiter: ["Thursday", "Yellow Sapphire (Pukhraj)"], Venus: ["Friday", "Diamond (Heera)"], Saturn: ["Saturday", "Blue Sapphire (Neelam)"],
};
// Rashi match (Bhakoot, one of the eight Guna Milan checks): count from one rashi to the other. 2/12, 6/8 and 5/9 are
// Bhakoot dosha (0 of 7 points); 1/1, 1/7, 3/11 and 4/10 are free of it (7 of 7).
const bhakoot = (i, j) => {
    const a = ((j - i + 12) % 12) + 1, b = ((i - j + 12) % 12) + 1;
    const pair = [a, b].sort((x, y) => x - y).join("/");
    return ["2/12", "6/8", "5/9"].includes(pair) ? { ok: false, pair } : { ok: true, pair: a === 1 ? "1/1" : a === 7 ? "1/7" : pair };
};

// the words that change between yesterday's, today's and tomorrow's pages
const DAYS = [
    { key: "yesterday", sfx: "-yesterday", index: "/rashifal/yesterday", Day: "Yesterday", day: "yesterday", Hing: "Beete kal ka", hing: "beete kal ka", hiKa: "बीते कल का", hiKe: "बीते कल के", hiKaUpay: "बीते कल का उपाय", Days: "Yesterday&rsquo;s", days: "yesterday&rsquo;s", daysPlain: "yesterday's" },
    { key: "today", sfx: "", index: "/rashifal", Day: "Today", day: "today", Hing: "Aaj ka", hing: "aaj ka", hiKa: "आज का", hiKe: "आज के", hiKaUpay: "आज का उपाय", Days: "Today&rsquo;s", days: "today&rsquo;s", daysPlain: "today's" },
    { key: "tomorrow", sfx: "-tomorrow", index: "/rashifal/tomorrow", Day: "Tomorrow", day: "tomorrow", Hing: "Kal ka", hing: "kal ka", hiKa: "कल का", hiKe: "कल के", hiKaUpay: "कल का उपाय", Days: "Tomorrow&rsquo;s", days: "tomorrow&rsquo;s", daysPlain: "tomorrow's" },
];
// Yesterday / Today / Tomorrow switch under the hero title
const dayTabs = (D, today, tomorrow, yesterday) => `<nav class="rs-days" aria-label="Day">
            <a href="${yesterday}"${D.key === "yesterday" ? ' aria-current="page"' : ""}><i class="ph ph-clock-counter-clockwise" aria-hidden="true"></i>Yesterday</a>
            <a href="${today}"${D.key === "today" ? ' aria-current="page"' : ""}><i class="ph ph-sun" aria-hidden="true"></i>Today</a>
            <a href="${tomorrow}"${D.key === "tomorrow" ? ' aria-current="page"' : ""}><i class="ph ph-moon-stars" aria-hidden="true"></i>Tomorrow</a>
        </nav>`;

const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const ld = o => JSON.stringify(o, null, 2).replace(/</g, "\\u003c");

// shared header and footer, from panchang.html; relative paths made absolute so they work from /rashifal/
const panchang = readFileSync(join(ROOT, "panchang.html"), "utf8");
const cut = (a, b) => panchang.slice(panchang.indexOf(a), panchang.indexOf(b) + b.length);
const absolute = s => s.replace(/(href|src)="(?!https?:|\/|#|mailto:|tel:)/g, '$1="/');
const HEADER = absolute(cut('<header class="nav-wrap">', "</header>"));
const FOOTER = absolute(cut('<footer class="footer">', "</footer>"));
const HEAD_TOP = panchang.slice(panchang.indexOf("<!-- Google tag"), panchang.indexOf("<title>")).trimEnd();
const FONTS = panchang.match(/<link href="https:\/\/fonts\.googleapis\.com[^>]*>/)[0];

const page = ({ path, title, description, body, jsonld, sky }) => `<!DOCTYPE html>
<html lang="en">
<head>
    ${HEAD_TOP}
    <title>${esc(title)}</title>
    <link rel="icon" type="image/png" href="/assets/logo.png" />
    <link rel="apple-touch-icon" href="/assets/logo.png" />
    <meta name="description" content="${esc(description)}">
    <link rel="canonical" href="${SITE}${path}">
    <meta property="og:type" content="website">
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
    <link rel="stylesheet" href="/rashifal/rashifal.css">
    <!-- hide the hero until GSAP plays its entrance; shown anyway after 2.5 s if the script never runs -->
    <script>document.documentElement.classList.add("pc-anim");setTimeout(function(){document.documentElement.classList.remove("pc-anim")},2500)</script>
    <script type="application/ld+json">
${ld(jsonld)}
    </script>
</head>

<body>

<!-- Generated by tools/make-rashifal.mjs: edit that file, then run npm run rashifal. -->
${HEADER}

<main id="top" class="pc-page">
${body}
</main>

${FOOTER}

<script src="/script.js"></script>
<script src="/assets/gsap.min.js"></script>
<script src="/panchang-hero.js"></script>
${sky ? '<script src="/assets/astronomy.min.js"></script>\n' : ""}<script src="/rashifal/rashifal.js"></script>
<script src="/pujas/puja-menu.js"></script>
<script src="/i18n.js"></script>
</body>
</html>
`;

const crumbs = (items) => ({
    "@type": "BreadcrumbList",
    itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: SITE + path })),
});
const signLinks = (current, D) => `<nav class="rs-others" aria-label="Other rashis">
        ${SIGNS.map(([slug, en, hing, , glyph]) => `<a href="/rashifal/${slug}${D.sfx}"${slug === current ? ' aria-current="page"' : ""}><span class="rf-glyph">${glyph}&#xFE0E;</span><b>${en}</b><small>${hing}</small></a>`).join("\n        ")}
    </nav>`;
const CTA = D => `<div class="pc-cta">
        <div>
            <b>Want guidance for your own chart?</b>
            <p>A daily rashifal is the same for everyone of a sign. Your Kundli shows what ${D.day} means for you.</p>
        </div>
        <div class="pc-cta-btns">
            <a class="btn btn-gold" href="https://app.astroshrine.in/en/login?next=/kundli" target="_blank" rel="noopener"><i class="ph ph-sparkle" aria-hidden="true"></i> See my Kundli on AstroShrine</a>
            <a class="btn btn-outline" href="https://app.astroshrine.in/en/astrologers" target="_blank" rel="noopener"><i class="ph ph-chats-circle" aria-hidden="true"></i> Talk to an astrologer</a>
        </div>
    </div>`;
const NOTE = `<p class="pc-note">Rashifal is traditional guidance for reflection, not medical, legal or financial advice. Readings follow your Moon sign (rashi).</p>`;

for (const D of DAYS) {
// ─── one page per sign ────────────────────────────────────────────────────────────────
SIGNS.forEach(([slug, en, hing, hi, glyph, lord, element, sunDates], i) => {
    const naks = nakshatrasOf(i);
    const planet = lord.split(" ")[0];
    const [symbol, nature] = NATURE[slug];
    const [luckyDay, stone] = LORD[planet];
    const staticFaq = [
        [`Why is my rashifal by Moon sign and not Sun sign?`, `Vedic astrology reads the day from the Moon, which changes sign every two to two and a half days and sets the mood of the day. Your rashi is the sign the Moon was in when you were born. That is why AstroShrine's ${hing} rashifal can differ from a Western ${en} horoscope.`],
        [`Is the ${hing} rashifal the same for every ${hing} person?`, `Yes. A rashifal is general guidance for everyone born with the Moon in ${hing}. Your own Kundli, with your dasha and the planets' exact places, shows how the day works for you.`],
        [`When does the ${hing} rashifal change?`, `A new rashifal is written for every day at midnight Indian time (IST), from that day's real planet positions. Yesterday's and tomorrow's are on this page too.`],
        [`Which planet rules ${hing} Rashi (${en})?`, `${hing} Rashi (${hi}) is ruled by ${lord}. It is a ${element.toLowerCase()} sign, the ${["1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th", "9th", "10th", "11th", "12th"][i]} sign of the zodiac.`],
        [`Which nakshatras fall in ${hing} Rashi?`, `${hing} Rashi holds ${naks.join(", ")}. If your Moon was in one of these at birth, ${hing} is your rashi.`],
        [`How do I know if my rashi is ${hing}?`, `In Vedic astrology your rashi is the sign the Moon was in when you were born, not your Sun sign. Make your free Kundli on AstroShrine with your birth date, time and place to see it.`],
    ];
    const body = `
<section class="pc-hero rs-hero" aria-labelledby="rs-h1" data-accent="${ACCENT[element]}">
    <canvas class="pc-liquid" aria-hidden="true"></canvas>
    <div class="pc-hero-in">
        <span class="kicker">&bull; Daily Horoscope &bull; <span id="clock" data-no-i18n></span></span>
        <h1 id="rs-h1">${en} Horoscope ${D.Day} <span class="rs-hi" lang="hi">${D.hiKa} ${hi} राशिफल</span></h1>
        <p><span class="rs-date" data-no-i18n>${D.Day}</span>: ${D.Hing} ${hing} rashifal for love, career, money and health, with ${D.days} lucky number, colour, time and a simple remedy.</p>
        ${dayTabs(D, `/rashifal/${slug}`, `/rashifal/${slug}-tomorrow`, `/rashifal/${slug}-yesterday`)}
    </div>
    <!-- sign medallion: drawn and animated by /panchang-hero.js -->
    <div class="pc-orrery rs-medal" aria-hidden="true" data-index="${i}" data-naks="${naks.map(n => n.split(" (")[0]).join("|")}">
        <div class="orb-tilt">
            <div class="orb-halo"></div>
            <svg class="orb-layer md-scale" viewBox="0 0 600 600"></svg>
            <svg class="orb-layer md-naks" viewBox="0 0 600 600"></svg>
            <div class="orb-layer md-orbit"><span class="md-lord">${PLANET[lord.split(" ")[0]]}&#xFE0E;</span></div>
            <div class="md-glyph">${glyph}&#xFE0E;</div>
            <div class="orb-label"><b>${hing} &middot; ${hi}</b><small>Ruled by ${lord.split(" ")[0]} &middot; ${element} sign</small></div>
        </div>
    </div>
</section>

<nav class="rs-crumbs" aria-label="Breadcrumb"><a href="/">Home</a> <span>/</span> <a href="/rashifal">Rashifal</a> <span>/</span> <span>${en} (${hing})${D.key === "today" ? "" : " " + D.day}</span></nav>

<article class="rs-reading" data-day="${D.key}" data-index="${i}" data-sign="${en}" data-hinglish="${hing}" data-hindi="${hi}" aria-live="polite">
    <h2>Overview: ${en} Horoscope ${D.Day} (<span class="rs-date" data-no-i18n>${D.day}</span>)</h2>
    <div class="rs-fill" data-field="overview" data-no-i18n><div class="rf-skel"></div><div class="rf-skel rf-skel--short"></div></div>

    <div class="rs-grid">
        <section class="rs-box"><h3><i class="ph ph-briefcase" aria-hidden="true"></i> Career &amp; Finance <span lang="hi">(करियर और धन)</span></h3><div class="rs-fill" data-field="career" data-no-i18n><div class="rf-skel"></div></div></section>
        <section class="rs-box"><h3><i class="ph ph-heart" aria-hidden="true"></i> Love &amp; Relationships <span lang="hi">(प्रेम और संबंध)</span></h3><div class="rs-fill" data-field="love" data-no-i18n><div class="rf-skel"></div></div></section>
        <section class="rs-box"><h3><i class="ph ph-heartbeat" aria-hidden="true"></i> Health &amp; Wellness <span lang="hi">(स्वास्थ्य)</span></h3><div class="rs-fill" data-field="health" data-no-i18n><div class="rf-skel"></div></div></section>
    </div>

    <section class="rs-lucky">
        <h3>${D.Days} Lucky Insights <span lang="hi">(${D.hiKe} शुभ संकेत)</span></h3>
        <ul>
            <li><small>Lucky Color <span lang="hi">(शुभ रंग)</span></small><b class="rs-fill" data-field="luckyColor" data-no-i18n>&hellip;</b></li>
            <li><small>Lucky Number <span lang="hi">(शुभ अंक)</span></small><b class="rs-fill" data-field="luckyNumber" data-no-i18n>&hellip;</b></li>
            <li><small>Auspicious Time (IST) <span lang="hi">(शुभ समय)</span></small><b class="rs-fill" data-field="luckyTime" data-no-i18n>&hellip;</b></li>
            <li><small>Mood <span lang="hi">(मनोदशा)</span></small><b class="rs-fill" data-field="mood" data-no-i18n>&hellip;</b></li>
            <li><small>Ruling Planet <span lang="hi">(स्वामी ग्रह)</span></small><b>${PLANET[planet]}&#xFE0E; ${lord}</b></li>
            <li><small>Lucky Day <span lang="hi">(शुभ दिन)</span></small><b>${luckyDay}</b></li>
            <li><small>Symbol <span lang="hi">(प्रतीक)</span></small><b>${glyph}&#xFE0E; ${symbol}</b></li>
            <li><small>Gemstone <span lang="hi">(रत्न)</span></small><b><a href="https://astrogems.astroshrine.in" target="_blank" rel="noopener">${stone}</a></b></li>
            <li class="rs-remedy"><small>AstroShrine Remedy <span lang="hi">(${D.hiKaUpay})</span></small><b class="rs-fill" data-field="remedy" data-no-i18n>&hellip;</b></li>
        </ul>
        <p class="rs-small">The gemstone is the traditional one for ${planet}, ${hing}'s ruling planet. Have your own chart checked before wearing any gemstone.</p>
    </section>

    <section class="rs-moon" aria-labelledby="rs-moon-h-${slug}">
        <h2 id="rs-moon-h-${slug}">Moon transit for ${hing} <span lang="hi">(चंद्र गोचर)</span></h2>
        <p class="rs-moon-lead">Where the Moon moves ${D.day}, counted from ${hing}, is the main key to a Vedic day reading. Worked out from the real sky for India (Lahiri ayanamsa).</p>
        <div class="rs-fill rs-moon-box" data-field="moon" data-no-i18n><div class="rf-skel"></div><div class="rf-skel rf-skel--short"></div></div>
    </section>

    <section class="rs-faq">
        <h2>Frequently Asked Questions (FAQs)</h2>
        <details open><summary>What is the lucky color for ${en} ${D.day}?</summary><p class="rs-fill" data-field="faqColor" data-no-i18n>&hellip;</p></details>
        <details open><summary>How will ${D.day} be for ${hing} Rashi in terms of career?</summary><p class="rs-fill" data-field="faqCareer" data-no-i18n>&hellip;</p></details>
        ${staticFaq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("\n        ")}
    </section>
</article>

<section class="rs-about" aria-labelledby="rs-about-h">
    <h2 id="rs-about-h">About ${hing} Rashi <span lang="hi">(${hi} राशि)</span></h2>
    <p class="rs-nature">${esc(nature)}</p>
    <dl>
        <div><dt>Symbol</dt><dd>${glyph}&#xFE0E; ${en}</dd></div>
        <div><dt>Ruling planet</dt><dd>${lord}</dd></div>
        <div><dt>Element</dt><dd>${element}</dd></div>
        <div><dt>Sun in ${hing}</dt><dd>About ${sunDates}</dd></div>
        <div class="rs-wide"><dt>Nakshatras</dt><dd>${naks.join(" · ")}</dd></div>
    </dl>
</section>

<section class="rs-match" aria-labelledby="rs-match-h">
    <h2 id="rs-match-h">${hing} rashi match <span lang="hi">(भकूट मिलान)</span></h2>
    <p>Bhakoot is the Guna Milan check that compares two Moon signs (7 of the 36 points). Pairs that sit 2/12, 6/8 or 5/9 from each other have Bhakoot dosha; the others score full points. It is one check of eight: a full match also looks at both nakshatras, and some doshas are cancelled.</p>
    <ul class="rs-match-grid">
        ${SIGNS.map(([s2, en2, hing2, , g2], j) => { const m = bhakoot(i, j); return `<li class="${m.ok ? "ok" : "no"}"><a href="/rashifal/${s2}${D.sfx}"><span class="rf-glyph">${g2}&#xFE0E;</span><b>${hing2}</b><small>${m.ok ? `7/7 &middot; ${m.pair}` : `Dosha &middot; ${m.pair}`}</small></a></li>`; }).join("\n        ")}
    </ul>
    <a class="btn btn-outline btn-sm" href="https://app.astroshrine.in/en/login?next=/kundli" target="_blank" rel="noopener"><i class="ph ph-heart" aria-hidden="true"></i> Full Kundli matching on AstroShrine</a>
</section>

<section class="rs-more" aria-label="All rashis">
    <h2>${D.Days} rashifal for other signs</h2>
    ${signLinks(slug, D)}
    <div class="rs-today-links">
        <b>More for ${D.key === "yesterday" ? "today" : D.day}</b>
        <a href="/panchang">Panchang</a><a href="/panchang">Rahu Kaal</a><a href="/panchang">Tithi &amp; Nakshatra</a><a href="/panchang">Abhijit Muhurat</a>
    </div>
    ${CTA(D)}
    ${NOTE}
</section>
`;
    writeFileSync(join(OUT, `${slug}${D.sfx}.html`), page({
        path: `/rashifal/${slug}${D.sfx}`,
        title: `${en} Horoscope ${D.Day}: ${D.Hing} ${hing} Rashifal | AstroShrine`,
        description: `${en} horoscope for ${D.day} (${D.hing} ${hing} rashifal, ${D.hiKa} ${hi} राशिफल): ${D.daysPlain} career, money, love and health, with lucky number, colour, time and a simple Vedic remedy.`,
        body,
        sky: true,
        jsonld: {
            "@context": "https://schema.org",
            "@graph": [
                crumbs([["Home", "/"], ["Rashifal", D.index], [`${en} (${hing})`, `/rashifal/${slug}${D.sfx}`]]),
                { "@type": "FAQPage", mainEntity: staticFaq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
            ],
        },
    }));
});

// ─── index: all 12 signs ──────────────────────────────────────────────────────────────
writeFileSync(join(OUT, D.key === "today" ? "index.html" : `${D.key}.html`), page({
    path: D.index,
    title: { today: "Aaj ka Rashifal: Daily Horoscope for All 12 Rashis | AstroShrine", tomorrow: "Kal ka Rashifal: Tomorrow's Horoscope for All 12 Rashis | AstroShrine", yesterday: "Yesterday's Horoscope for All 12 Rashis | AstroShrine" }[D.key],
    description: `${D.Hing} rashifal (${D.hiKa} राशिफल): ${D.daysPlain} horoscope for Mesh, Vrishabh, Mithun, Kark, Simha, Kanya, Tula, Vrishchik, Dhanu, Makar, Kumbh and Meen, with lucky number, colour and time.`,
    body: `
<section class="pc-hero rs-hero" aria-labelledby="rs-h1">
    <canvas class="pc-liquid" aria-hidden="true"></canvas>
    <div class="pc-hero-in">
        <span class="kicker">&bull; Daily Horoscope &bull; <span id="clock" data-no-i18n></span></span>
        <h1 id="rs-h1">${D.Hing} Rashifal <span class="rs-hi" lang="hi">${D.hiKa} राशिफल</span></h1>
        <p><span class="rs-date" data-no-i18n>${D.Day}</span>: pick your rashi (Moon sign) for ${D.days} love, career, money and health reading.</p>
        ${dayTabs(D, "/rashifal", "/rashifal/tomorrow", "/rashifal/yesterday")}
    </div>
</section>

<section class="rs-index" data-day="${D.key}" aria-label="Choose your rashi" data-no-i18n>
    ${SIGNS.map(([slug, en, hing, hi, glyph]) => `<a class="rs-card" href="/rashifal/${slug}${D.sfx}" data-sign="${en}">
        <span class="rs-card-glyph" aria-hidden="true">${glyph}&#xFE0E;</span>
        <b>${en} <span lang="hi">${hi}</span></b>
        <small>${hing} Rashi</small>
        <p class="rs-teaser"></p>
        <span class="rs-go">Read ${D.days} ${hing} rashifal <i class="ph ph-arrow-right" aria-hidden="true"></i></span>
    </a>`).join("\n    ")}
</section>

<section class="rs-more">
    ${CTA(D)}
    ${NOTE}
</section>
`,
    jsonld: {
        "@context": "https://schema.org",
        "@graph": [
            crumbs([["Home", "/"], ["Rashifal", D.index]]),
            { "@type": "ItemList", itemListElement: SIGNS.map(([slug, en, hing], i) => ({ "@type": "ListItem", position: i + 1, name: `${en} (${hing}) horoscope ${D.day}`, url: `${SITE}/rashifal/${slug}${D.sfx}` })) },
        ],
    },
}));
}

// ─── sitemap ──────────────────────────────────────────────────────────────────────────
const sitemapFile = join(ROOT, "sitemap.xml");
let sitemap = readFileSync(sitemapFile, "utf8");
const today = new Date().toISOString().slice(0, 10);
const paths = DAYS.flatMap(D => [D.index, ...SIGNS.map(s => `/rashifal/${s[0]}${D.sfx}`)]);
const missing = paths.filter(p => !sitemap.includes(`<loc>${SITE}${p}</loc>`));
if (missing.length) {
    const anchor = `  <url>\n    <loc>${SITE}/panchang</loc>`;
    if (!sitemap.includes(anchor)) throw new Error("sitemap.xml: /panchang entry not found, add the rashifal pages by hand");
    const entries = missing.map(p => `  <url>\n    <loc>${SITE}${p}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>daily</changefreq>\n    <priority>${p === "/rashifal" ? "0.8" : /tomorrow|yesterday/.test(p) ? "0.6" : "0.7"}</priority>\n  </url>\n`).join("");
    sitemap = sitemap.replace(anchor, entries + anchor);
    writeFileSync(sitemapFile, sitemap);
}
console.log(`rashifal: wrote ${(SIGNS.length + 1) * DAYS.length} pages, ${missing.length} new sitemap entries`);
