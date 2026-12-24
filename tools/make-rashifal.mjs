// Builds the daily horoscope pages in two languages, each with an index (all 12 signs) and one page per sign, for
// yesterday, today and tomorrow:
//   English "Horoscope":  /horoscope, /horoscope/tomorrow, /horoscope/yesterday, /horoscope/<sign>[-tomorrow|-yesterday]
//   Hindi "Rashifal":     /rashifal,  /rashifal/tomorrow,  /rashifal/yesterday,  /rashifal/<sign>[-tomorrow|-yesterday]
// Run after changing this file or the site header/footer:
//
//   npm run rashifal
//
// The pages are static (title, description, the sign's facts and FAQs are in the HTML for search engines); the day's
// reading is filled in by rashifal/rashifal.js from the backend's /v1/horoscope/daily, so nothing is written by hand
// each day. Hindi pages always load the Hindi readings; English pages follow the language menu. Each page names its
// other-language twin (hreflang). Header and footer are copied from panchang.html with paths made absolute. Also adds
// the pages to sitemap.xml. Running it twice changes nothing.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://www.astroshrine.in";
const APP = "https://app.astroshrine.in";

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
const NAK_HI = ["अश्विनी", "भरणी", "कृत्तिका", "रोहिणी", "मृगशिरा", "आर्द्रा", "पुनर्वसु", "पुष्य", "आश्लेषा", "मघा", "पूर्वा फाल्गुनी", "उत्तरा फाल्गुनी", "हस्त", "चित्रा", "स्वाती", "विशाखा", "अनुराधा", "ज्येष्ठा", "मूल", "पूर्वाषाढ़ा", "उत्तराषाढ़ा", "श्रवण", "धनिष्ठा", "शतभिषा", "पूर्वा भाद्रपद", "उत्तरा भाद्रपद", "रेवती"];

// each rashi holds 9 of the 108 nakshatra padas (2¼ nakshatras): [{ k: nakshatra index, padas }]
const nakshatrasOf = i => {
    const out = [];
    for (let p = i * 9; p < i * 9 + 9; p++) {
        const k = Math.floor(p / 4), pada = (p % 4) + 1;
        const last = out[out.length - 1];
        if (last && last.k === k) last.padas.push(pada); else out.push({ k, padas: [pada] });
    }
    return out;
};
const naksEn = i => nakshatrasOf(i).map(({ k, padas }) => padas.length === 4 ? `${NAK[k]} (all 4 padas)` : `${NAK[k]} (pada ${padas.join(", ")})`);
const naksHi = i => nakshatrasOf(i).map(({ k, padas }) => padas.length === 4 ? `${NAK_HI[k]} (चारों चरण)` : `${NAK_HI[k]} (चरण ${padas.join(", ")})`);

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
const NATURE_HI = {
    aries: ["मेढ़ा", "मेष राशि के लोग सीधे, साहसी और नया काम जल्दी शुरू करने वाले होते हैं। साफ़ लक्ष्य और काम पूरा करने का थोड़ा धैर्य इन्हें सबसे अच्छे नतीजे देता है।"],
    taurus: ["बैल", "वृषभ राशि के लोग स्थिर, वफ़ादार और आराम व अच्छे भोजन के शौक़ीन होते हैं। ये धीरे-धीरे बनाते हैं और जो बनाते हैं उसे मज़बूती से, कभी-कभी ज़रूरत से ज़्यादा, थामे रहते हैं।"],
    gemini: ["जुड़वाँ (युगल)", "मिथुन राशि के लोग जिज्ञासु, बातूनी और जल्दी सीखने वाले होते हैं। इन्हें विविधता पसंद है, और विचारों को नतीजों में बदलने के लिए थोड़ा ध्यान चाहिए।"],
    cancer: ["केकड़ा", "कर्क राशि के लोग देखभाल करने वाले, रक्षा करने वाले और घर-परिवार से गहराई से जुड़े होते हैं। इनका मन अपने स्वामी चंद्रमा के साथ औरों से ज़्यादा बदलता है।"],
    leo: ["सिंह", "सिंह राशि के लोग उदार, स्वाभिमानी और स्वभाव से नेतृत्व करने वाले होते हैं। सराहना मिलने पर ये खिल उठते हैं, और क़रीबी रिश्तों में अहंकार से बचना इनके लिए ज़रूरी है।"],
    virgo: ["कन्या", "कन्या राशि के लोग व्यावहारिक, सावधान और बारीकियों में अच्छे होते हैं। ये स्वभाव से मददगार होते हैं और ख़ुद पर सख़्त भी हो सकते हैं।"],
    libra: ["तराज़ू", "तुला राशि के लोग संतुलन, न्याय और सुंदरता को महत्व देते हैं। ये अच्छे साथी और मध्यस्थ होते हैं, पर फ़ैसला लेने में समय ले सकते हैं।"],
    scorpio: ["बिच्छू", "वृश्चिक राशि के लोग गहरे, निजी स्वभाव के और दृढ़ निश्चयी होते हैं। ये गहराई से महसूस करते हैं, वफ़ादार रहते हैं और चोट को आसानी से नहीं भूलते।"],
    sagittarius: ["धनुर्धर", "धनु राशि के लोग आशावादी, ईमानदार और ज्ञान, यात्रा व आस्था की ओर खिंचने वाले होते हैं। इन्हें स्वतंत्रता चाहिए और ये मन की बात कह देते हैं।"],
    capricorn: ["मगर (मकर)", "मकर राशि के लोग अनुशासित, धैर्यवान और महत्वाकांक्षी होते हैं। ये लंबे समय के नतीजों के लिए मेहनत करते हैं और कुछ संकोची लग सकते हैं।"],
    aquarius: ["कुंभ (घड़ा)", "कुंभ राशि के लोग स्वतंत्र, विचारशील और अक्सर अपने समय से आगे होते हैं। ये अपने उद्देश्यों और मित्रों की परवाह करते हैं, पर थोड़ी दूरी बनाए रखते हैं।"],
    pisces: ["मछलियाँ", "मीन राशि के लोग कोमल, कल्पनाशील और आध्यात्मिक होते हैं। ये दयालु और अंतर्ज्ञानी होते हैं, और थोड़े व्यावहारिक ढाँचे के साथ सबसे अच्छा करते हैं।"],
};
// by the sign's ruling planet: its day and its traditional gemstone
const LORD = {
    Sun: ["Sunday", "Ruby (Manik)"], Moon: ["Monday", "Pearl (Moti)"], Mars: ["Tuesday", "Red Coral (Moonga)"], Mercury: ["Wednesday", "Emerald (Panna)"],
    Jupiter: ["Thursday", "Yellow Sapphire (Pukhraj)"], Venus: ["Friday", "Diamond (Heera)"], Saturn: ["Saturday", "Blue Sapphire (Neelam)"],
};
const LORD_HI = {
    Sun: ["सूर्य", "रविवार", "माणिक्य"], Moon: ["चंद्रमा", "सोमवार", "मोती"], Mars: ["मंगल", "मंगलवार", "मूंगा"], Mercury: ["बुध", "बुधवार", "पन्ना"],
    Jupiter: ["गुरु (बृहस्पति)", "गुरुवार", "पुखराज"], Venus: ["शुक्र", "शुक्रवार", "हीरा"], Saturn: ["शनि", "शनिवार", "नीलम"],
};
const ELEMENT_HI = { Fire: "अग्नि", Earth: "पृथ्वी", Air: "वायु", Water: "जल" };
const MONTH_HI = { January: "जनवरी", February: "फ़रवरी", March: "मार्च", April: "अप्रैल", May: "मई", June: "जून", July: "जुलाई", August: "अगस्त", September: "सितंबर", October: "अक्टूबर", November: "नवंबर", December: "दिसंबर" };
const datesHi = s => s.replace(/[A-Z][a-z]+/g, m => MONTH_HI[m] ?? m);
const ORD = ["1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th", "9th", "10th", "11th", "12th"];
const ORD_HI = ["पहली", "दूसरी", "तीसरी", "चौथी", "पाँचवीं", "छठी", "सातवीं", "आठवीं", "नौवीं", "दसवीं", "ग्यारहवीं", "बारहवीं"];
// Rashi match (Bhakoot, one of the eight Guna Milan checks): count from one rashi to the other. 2/12, 6/8 and 5/9 are
// Bhakoot dosha (0 of 7 points); 1/1, 1/7, 3/11 and 4/10 are free of it (7 of 7).
const bhakoot = (i, j) => {
    const a = ((j - i + 12) % 12) + 1, b = ((i - j + 12) % 12) + 1;
    const pair = [a, b].sort((x, y) => x - y).join("/");
    return ["2/12", "6/8", "5/9"].includes(pair) ? { ok: false, pair } : { ok: true, pair: a === 1 ? "1/1" : a === 7 ? "1/7" : pair };
};

// the words that change between yesterday's, today's and tomorrow's pages
const DAYS = [
    { key: "yesterday", sfx: "-yesterday", Day: "Yesterday", day: "yesterday", Hing: "Beete kal ka", hing: "beete kal ka", hiKa: "बीते कल का", hiKe: "बीते कल के", hiKaUpay: "बीते कल का उपाय", hiDay: "बीता कल", hiDin: "बीता दिन", Days: "Yesterday&rsquo;s", days: "yesterday&rsquo;s", daysPlain: "yesterday's" },
    { key: "today", sfx: "", Day: "Today", day: "today", Hing: "Aaj ka", hing: "aaj ka", hiKa: "आज का", hiKe: "आज के", hiKaUpay: "आज का उपाय", hiDay: "आज", hiDin: "आज का दिन", Days: "Today&rsquo;s", days: "today&rsquo;s", daysPlain: "today's" },
    { key: "tomorrow", sfx: "-tomorrow", Day: "Tomorrow", day: "tomorrow", Hing: "Kal ka", hing: "kal ka", hiKa: "कल का", hiKe: "कल के", hiKaUpay: "कल का उपाय", hiDay: "कल", hiDin: "कल का दिन", Days: "Tomorrow&rsquo;s", days: "tomorrow&rsquo;s", daysPlain: "tomorrow's" },
];
const indexPath = (base, D) => D.key === "today" ? base : `${base}/${D.key}`;

const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const ld = o => JSON.stringify(o, null, 2).replace(/</g, "\\u003c");

// ─── shared header and footer, from panchang.html ────────────────────────────────────
const panchang = readFileSync(join(ROOT, "panchang.html"), "utf8");
const cut = (a, b) => panchang.slice(panchang.indexOf(a), panchang.indexOf(b) + b.length);
const absolute = s => s.replace(/(href|src)="(?!https?:|\/|#|mailto:|tel:)/g, '$1="/');
const HEADER = absolute(cut('<header class="nav-wrap">', "</header>"));
const FOOTER = absolute(cut('<footer class="footer">', "</footer>"));
const HEAD_TOP = panchang.slice(panchang.indexOf("<!-- Google tag"), panchang.indexOf("<title>")).trimEnd();
const FONTS = panchang.match(/<link href="https:\/\/fonts\.googleapis\.com[^>]*>/)[0];
if (!HEADER.includes('href="/horoscope"') || !HEADER.includes('href="/rashifal"')) throw new Error("panchang.html: the header needs both the Horoscope (/horoscope) and Rashifal (/rashifal) menu items");

// Hindi pages open with the header in Hindi (data-default-lang, read by i18n.js) unless a language was chosen before
const page = ({ L, path, twin, title, description, body, jsonld, sky }) => `<!DOCTYPE html>
<html lang="${L.code}"${L.code === "hi" ? ' data-default-lang="hi"' : ""}>
<head>
    ${HEAD_TOP}
    <title>${esc(title)}</title>
    <link rel="icon" type="image/png" href="/assets/logo.png" />
    <link rel="apple-touch-icon" href="/assets/logo.png" />
    <meta name="description" content="${esc(description)}">
    <link rel="canonical" href="${SITE}${path}">
    <link rel="alternate" hreflang="${L.code}" href="${SITE}${path}">
    <link rel="alternate" hreflang="${L.code === "en" ? "hi" : "en"}" href="${SITE}${twin}">
    <link rel="alternate" hreflang="x-default" href="${SITE}${L.code === "en" ? path : twin}">
    <meta property="og:type" content="website">
    <meta property="og:site_name" content="AstroShrine">
    <meta property="og:locale" content="${L.code === "en" ? "en_IN" : "hi_IN"}">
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
    <script src="/track.js" defer></script>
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
<script src="/assets/astronomy.min.js"></script>
${sky ? '<script src="/panchang.js"></script>\n' : ""}<script src="/panchang-hero.js"></script>
<script src="/rashifal/rashifal.js"></script>
<script src="/pujas/puja-menu.js"></script>
<script src="/gemstones/gem-menu.js"></script>
<script src="/i18n.js"></script>
</body>
</html>
`;

const crumbs = items => ({
    "@type": "BreadcrumbList",
    itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: SITE + path })),
});
const faqLd = list => ({ "@type": "FAQPage", mainEntity: list.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) });
const dayTabs = (L, D, today, tomorrow, yesterday) => `<nav class="rs-days" aria-label="${L.code === "hi" ? "दिन" : "Day"}">
            <a href="${yesterday}"${D.key === "yesterday" ? ' aria-current="page"' : ""}><i class="ph ph-clock-counter-clockwise" aria-hidden="true"></i>${L.code === "hi" ? "बीता कल" : "Yesterday"}</a>
            <a href="${today}"${D.key === "today" ? ' aria-current="page"' : ""}><i class="ph ph-sun" aria-hidden="true"></i>${L.code === "hi" ? "आज" : "Today"}</a>
            <a href="${tomorrow}"${D.key === "tomorrow" ? ' aria-current="page"' : ""}><i class="ph ph-moon-stars" aria-hidden="true"></i>${L.code === "hi" ? "कल" : "Tomorrow"}</a>
        </nav>`;
// live orrery on the right of an index page's hero: the Sun and Moon where they are now (panchang.js + panchang-hero.js)
const ORRERY = `<div class="pc-orrery" aria-hidden="true">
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
// sign medallion on the right of a sign page's hero: drawn and animated by /panchang-hero.js
const medal = (i, naks, label, small) => `<div class="pc-orrery rs-medal" aria-hidden="true" data-index="${i}" data-naks="${naks}">
        <div class="orb-tilt">
            <div class="orb-halo"></div>
            <svg class="orb-layer md-scale" viewBox="0 0 600 600"></svg>
            <svg class="orb-layer md-naks" viewBox="0 0 600 600"></svg>
            <div class="orb-layer md-orbit"><span class="md-lord">${PLANET[SIGNS[i][5].split(" ")[0]]}&#xFE0E;</span></div>
            <div class="md-glyph">${SIGNS[i][4]}&#xFE0E;</div>
            <div class="orb-label"><b>${label}</b><small>${small}</small></div>
        </div>
    </div>`;

// ─── English: Horoscope ───────────────────────────────────────────────────────────────
const EN = {
    code: "en", base: "/horoscope", dir: "horoscope",
    signPage(D, [slug, en, hing, hi, glyph, lord, element, sunDates], i) {
        const B = this.base, naks = naksEn(i), planet = lord.split(" ")[0];
        const [symbol, nature] = NATURE[slug];
        const [luckyDay, stone] = LORD[planet];
        const faq = [
            [`Why is my rashifal by Moon sign and not Sun sign?`, `Vedic astrology reads the day from the Moon, which changes sign every two to two and a half days and sets the mood of the day. Your rashi is the sign the Moon was in when you were born. That is why AstroShrine's ${hing} rashifal can differ from a Western ${en} horoscope.`],
            [`Is the ${hing} rashifal the same for every ${hing} person?`, `Yes. A rashifal is general guidance for everyone born with the Moon in ${hing}. Your own Kundli, with your dasha and the planets' exact places, shows how the day works for you.`],
            [`When does the ${hing} rashifal change?`, `A new rashifal is written for every day at midnight Indian time (IST), from that day's real planet positions. Yesterday's and tomorrow's are on this page too.`],
            [`Which planet rules ${hing} Rashi (${en})?`, `${hing} Rashi (${hi}) is ruled by ${lord}. It is a ${element.toLowerCase()} sign, the ${ORD[i]} sign of the zodiac.`],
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
        ${dayTabs(this, D, `${B}/${slug}`, `${B}/${slug}-tomorrow`, `${B}/${slug}-yesterday`)}
        <a class="rs-twin" href="/rashifal/${slug}${D.sfx}" lang="hi" hreflang="hi" data-no-i18n>हिंदी में पढ़ें: ${D.hiKa} ${hi} राशिफल</a>
    </div>
    ${medal(i, naks.map(n => n.split(" (")[0]).join("|"), `${hing} &middot; ${hi}`, `Ruled by ${planet} &middot; ${element} sign`)}
</section>

<nav class="rs-crumbs" aria-label="Breadcrumb"><a href="/">Home</a> <span>/</span> <a href="${B}">Horoscope</a> <span>/</span> <span>${en} (${hing})${D.key === "today" ? "" : " " + D.day}</span></nav>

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
        <details open><summary>What is the ${hing} rashi lucky number ${D.day}?</summary><p class="rs-fill" data-field="faqNumber" data-no-i18n>&hellip;</p></details>
        <details open><summary>What is the lucky color for ${en} ${D.day}?</summary><p class="rs-fill" data-field="faqColor" data-no-i18n>&hellip;</p></details>
        <details open><summary>How will ${D.day} be for ${hing} Rashi in terms of career?</summary><p class="rs-fill" data-field="faqCareer" data-no-i18n>&hellip;</p></details>
        ${faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("\n        ")}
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
        ${SIGNS.map(([s2, , hing2, , g2], j) => { const m = bhakoot(i, j); return `<li class="${m.ok ? "ok" : "no"}"><a href="${B}/${s2}${D.sfx}"><span class="rf-glyph">${g2}&#xFE0E;</span><b>${hing2}</b><small>${m.ok ? `7/7 &middot; ${m.pair}` : `Dosha &middot; ${m.pair}`}</small></a></li>`; }).join("\n        ")}
    </ul>
    <a class="btn btn-outline btn-sm" href="${APP}/en/login?next=/kundli" target="_blank" rel="noopener"><i class="ph ph-heart" aria-hidden="true"></i> Full Kundli matching on AstroShrine</a>
</section>

<section class="rs-more" aria-label="All signs">
    <h2>${D.Days} horoscope for other signs</h2>
    ${this.signLinks(slug, D)}
    <div class="rs-today-links">
        <b>More for ${D.key === "yesterday" ? "today" : D.day}</b>
        <a href="/panchang">Panchang</a><a href="/panchang">Rahu Kaal</a><a href="/panchang">Tithi &amp; Nakshatra</a><a href="/panchang">Abhijit Muhurat</a>
    </div>
    ${this.cta(D)}
    ${this.note}
</section>
`;
        return {
            title: `${en} Horoscope ${D.Day}: ${hing} Rashi Lucky Number, Rashifal`,
            description: `${en} horoscope for ${D.day} (${D.hing} ${hing} rashifal): ${D.daysPlain} career, money, love and health, with lucky number, colour, time and a simple Vedic remedy.`,
            body,
            jsonld: { "@context": "https://schema.org", "@graph": [crumbs([["Home", "/"], ["Horoscope", indexPath(B, D)], [`${en} (${hing})`, `${B}/${slug}${D.sfx}`]]), faqLd(faq)] },
        };
    },
    indexPage(D) {
        const B = this.base;
        return {
            title: `${D.Days.replace("&rsquo;", "'")} Horoscope for All 12 Zodiac Signs | AstroShrine`,
            description: `${D.Days.replace("&rsquo;", "'")} horoscope for Aries, Taurus, Gemini, Cancer, Leo, Virgo, Libra, Scorpio, Sagittarius, Capricorn, Aquarius and Pisces, by Vedic Moon sign, with lucky number, colour and time.`,
            body: `
<section class="pc-hero rs-hero" aria-labelledby="rs-h1">
    <canvas class="pc-liquid" aria-hidden="true"></canvas>
    <div class="pc-hero-in">
        <span class="kicker">&bull; Daily Horoscope &bull; <span id="clock" data-no-i18n></span></span>
        <h1 id="rs-h1">${D.Days} Horoscope</h1>
        <p><span class="rs-date" data-no-i18n>${D.Day}</span>: pick your sign (your Vedic Moon sign) for ${D.days} love, career, money and health reading.</p>
        ${dayTabs(this, D, B, `${B}/tomorrow`, `${B}/yesterday`)}
        <a class="rs-twin" href="${indexPath("/rashifal", D)}" lang="hi" hreflang="hi" data-no-i18n>हिंदी में पढ़ें: ${D.hiKa} राशिफल</a>
    </div>
    ${ORRERY}
</section>

<section class="rs-index" data-day="${D.key}" aria-label="Choose your sign" data-no-i18n>
    ${SIGNS.map(([slug, en, hing, hi, glyph]) => `<a class="rs-card" href="${B}/${slug}${D.sfx}" data-sign="${en}">
        <span class="rs-card-glyph" aria-hidden="true">${glyph}&#xFE0E;</span>
        <b>${en} <span lang="hi">${hi}</span></b>
        <small>${hing} Rashi</small>
        <p class="rs-teaser"></p>
        <span class="rs-go">Read ${D.days} ${en} horoscope <i class="ph ph-arrow-right" aria-hidden="true"></i></span>
    </a>`).join("\n    ")}
</section>

<section class="rs-more">
    ${this.cta(D)}
    ${this.note}
</section>
`,
            jsonld: { "@context": "https://schema.org", "@graph": [crumbs([["Home", "/"], ["Horoscope", indexPath(B, D)]]), { "@type": "ItemList", itemListElement: SIGNS.map(([slug, en, hing], i) => ({ "@type": "ListItem", position: i + 1, name: `${en} (${hing}) horoscope ${D.day}`, url: `${SITE}${B}/${slug}${D.sfx}` })) }] },
        };
    },
    signLinks(current, D) {
        return `<nav class="rs-others" aria-label="Other signs">
        ${SIGNS.map(([slug, en, hing, , glyph]) => `<a href="${this.base}/${slug}${D.sfx}"${slug === current ? ' aria-current="page"' : ""}><span class="rf-glyph">${glyph}&#xFE0E;</span><b>${en}</b><small>${hing}</small></a>`).join("\n        ")}
    </nav>`;
    },
    cta: D => `<div class="pc-cta">
        <div>
            <b>Want guidance for your own chart?</b>
            <p>A daily horoscope is the same for everyone of a sign. Your Kundli shows what ${D.day} means for you.</p>
        </div>
        <div class="pc-cta-btns">
            <a class="btn btn-gold" href="${APP}/en/login?next=/kundli" target="_blank" rel="noopener"><i class="ph ph-sparkle" aria-hidden="true"></i> See my Kundli on AstroShrine</a>
            <a class="btn btn-outline" href="${APP}/en/astrologers" target="_blank" rel="noopener"><i class="ph ph-chats-circle" aria-hidden="true"></i> Talk to an astrologer</a>
        </div>
    </div>`,
    note: `<p class="pc-note">A horoscope is traditional guidance for reflection, not medical, legal or financial advice. Readings follow your Moon sign (rashi).</p>`,
};

// ─── Hindi: Rashifal (the whole page is Hindi, so the language menu leaves it alone: data-no-i18n on main's parts) ─
const HI = {
    code: "hi", base: "/rashifal", dir: "rashifal",
    signPage(D, [slug, en, hing, hi, glyph, lord, element, sunDates], i) {
        const B = this.base, naks = naksHi(i), planet = lord.split(" ")[0];
        const [symbol, nature] = NATURE_HI[slug];
        const [lordHi, luckyDay, stone] = LORD_HI[planet];
        const el = ELEMENT_HI[element];
        const faq = [
            ["राशिफल सूर्य राशि से नहीं, चंद्र राशि से क्यों देखा जाता है?", `वैदिक ज्योतिष में दिन का फल चंद्रमा से देखा जाता है, जो लगभग सवा दो दिन में राशि बदलता है और दिन के मन-मिज़ाज को तय करता है। आपकी राशि वह है जिसमें आपके जन्म के समय चंद्रमा था। इसीलिए AstroShrine का ${hi} राशिफल पश्चिमी ${en} होरोस्कोप से अलग हो सकता है।`],
            [`क्या ${hi} राशिफल हर ${hi} राशि वाले के लिए एक जैसा है?`, `हाँ। राशिफल उन सभी के लिए सामान्य मार्गदर्शन है जिनके जन्म के समय चंद्रमा ${hi} राशि में था। आपकी अपनी कुंडली, आपकी दशा और ग्रहों की सटीक स्थिति बताती है कि दिन आपके लिए कैसा रहेगा।`],
            [`${hi} राशिफल कब बदलता है?`, "हर दिन का नया राशिफल भारतीय समय (IST) के अनुसार आधी रात को, उस दिन की वास्तविक ग्रह स्थिति से बनता है। बीते कल और आने वाले कल का राशिफल भी इसी पेज पर है।"],
            [`${hi} राशि का स्वामी ग्रह कौन है?`, `${hi} राशि (${en}) का स्वामी ${lordHi} है। यह ${el} तत्व की राशि है और राशिचक्र की ${ORD_HI[i]} राशि है।`],
            [`${hi} राशि में कौन-से नक्षत्र आते हैं?`, `${hi} राशि में ${naks.join(", ")} आते हैं। अगर जन्म के समय आपका चंद्रमा इनमें से किसी नक्षत्र में था, तो आपकी राशि ${hi} है।`],
            [`कैसे जानें कि मेरी राशि ${hi} है?`, "वैदिक ज्योतिष में आपकी राशि वह है जिसमें जन्म के समय चंद्रमा था, आपकी सूर्य राशि नहीं। अपनी जन्म तिथि, समय और स्थान से AstroShrine पर मुफ़्त कुंडली बनाकर इसे देखें।"],
        ];
        const body = `
<section class="pc-hero rs-hero" aria-labelledby="rs-h1" data-accent="${ACCENT[element]}">
    <canvas class="pc-liquid" aria-hidden="true"></canvas>
    <div class="pc-hero-in" data-no-i18n>
        <span class="kicker">&bull; दैनिक राशिफल &bull; <span id="clock"></span></span>
        <h1 id="rs-h1">${D.hiKa} ${hi} राशिफल</h1>
        <p><span class="rs-date">${D.hiDay}</span>: ${hi} राशि के लिए प्रेम, करियर, धन और स्वास्थ्य का हाल, साथ में ${D.hiKe} शुभ अंक, शुभ रंग, शुभ समय और एक सरल उपाय।</p>
        ${dayTabs(this, D, `${B}/${slug}`, `${B}/${slug}-tomorrow`, `${B}/${slug}-yesterday`)}
        <a class="rs-twin" href="/horoscope/${slug}${D.sfx}" lang="en" hreflang="en">Read in English: ${en} Horoscope ${D.Day}</a>
    </div>
    ${medal(i, nakshatrasOf(i).map(n => NAK_HI[n.k]).join("|"), `${hi} &middot; ${hing}`, `स्वामी ${lordHi} &middot; ${el} तत्व`)}
</section>

<div data-no-i18n>
<nav class="rs-crumbs" aria-label="ब्रेडक्रंब"><a href="/">होम</a> <span>/</span> <a href="${B}">राशिफल</a> <span>/</span> <span>${hi} राशि${D.key === "today" ? "" : ` (${D.hiDay})`}</span></nav>

<article class="rs-reading" data-day="${D.key}" data-lang="hi" data-index="${i}" data-sign="${en}" data-hinglish="${hing}" data-hindi="${hi}" aria-live="polite">
    <h2>${D.hiKa} ${hi} राशिफल: एक नज़र में (<span class="rs-date">${D.hiDay}</span>)</h2>
    <div class="rs-fill" data-field="overview"><div class="rf-skel"></div><div class="rf-skel rf-skel--short"></div></div>

    <div class="rs-grid">
        <section class="rs-box"><h3><i class="ph ph-briefcase" aria-hidden="true"></i> करियर और धन</h3><div class="rs-fill" data-field="career"><div class="rf-skel"></div></div></section>
        <section class="rs-box"><h3><i class="ph ph-heart" aria-hidden="true"></i> प्रेम और संबंध</h3><div class="rs-fill" data-field="love"><div class="rf-skel"></div></div></section>
        <section class="rs-box"><h3><i class="ph ph-heartbeat" aria-hidden="true"></i> स्वास्थ्य</h3><div class="rs-fill" data-field="health"><div class="rf-skel"></div></div></section>
    </div>

    <section class="rs-lucky">
        <h3>${D.hiKe} शुभ संकेत</h3>
        <ul>
            <li><small>शुभ रंग</small><b class="rs-fill" data-field="luckyColor">&hellip;</b></li>
            <li><small>शुभ अंक</small><b class="rs-fill" data-field="luckyNumber">&hellip;</b></li>
            <li><small>शुभ समय (IST)</small><b class="rs-fill" data-field="luckyTime">&hellip;</b></li>
            <li><small>मनोदशा</small><b class="rs-fill" data-field="mood">&hellip;</b></li>
            <li><small>स्वामी ग्रह</small><b>${PLANET[planet]}&#xFE0E; ${lordHi}</b></li>
            <li><small>शुभ दिन</small><b>${luckyDay}</b></li>
            <li><small>प्रतीक</small><b>${glyph}&#xFE0E; ${symbol}</b></li>
            <li><small>रत्न</small><b><a href="https://astrogems.astroshrine.in" target="_blank" rel="noopener">${stone}</a></b></li>
            <li class="rs-remedy"><small>AstroShrine उपाय (${D.hiKaUpay})</small><b class="rs-fill" data-field="remedy">&hellip;</b></li>
        </ul>
        <p class="rs-small">यह रत्न ${hi} राशि के स्वामी ${lordHi} का पारंपरिक रत्न है। कोई भी रत्न पहनने से पहले अपनी कुंडली ज़रूर दिखाएँ।</p>
    </section>

    <section class="rs-moon" aria-labelledby="rs-moon-h-${slug}">
        <h2 id="rs-moon-h-${slug}">${hi} राशि के लिए चंद्र गोचर</h2>
        <p class="rs-moon-lead">${D.hiDay} चंद्रमा ${hi} राशि से गिनकर किस भाव में है, यही वैदिक दैनिक फल की मुख्य कुंजी है। भारत के लिए वास्तविक आकाश से गणना (लाहिड़ी अयनांश)।</p>
        <div class="rs-fill rs-moon-box" data-field="moon"><div class="rf-skel"></div><div class="rf-skel rf-skel--short"></div></div>
    </section>

    <section class="rs-faq">
        <h2>अक्सर पूछे जाने वाले प्रश्न</h2>
        <details open><summary>${D.hiKa} ${hi} राशि का शुभ अंक (${hing} rashi lucky number ${D.day}) क्या है?</summary><p class="rs-fill" data-field="faqNumber">&hellip;</p></details>
        <details open><summary>${D.hiKa} ${hi} राशि का शुभ रंग क्या है?</summary><p class="rs-fill" data-field="faqColor">&hellip;</p></details>
        <details open><summary>करियर के लिहाज़ से ${D.hiDin} ${hi} राशि के लिए कैसा है?</summary><p class="rs-fill" data-field="faqCareer">&hellip;</p></details>
        ${faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("\n        ")}
    </section>
</article>

<section class="rs-about" aria-labelledby="rs-about-h">
    <h2 id="rs-about-h">${hi} राशि के बारे में</h2>
    <p class="rs-nature">${esc(nature)}</p>
    <dl>
        <div><dt>प्रतीक</dt><dd>${glyph}&#xFE0E; ${symbol}</dd></div>
        <div><dt>स्वामी ग्रह</dt><dd>${lordHi}</dd></div>
        <div><dt>तत्व</dt><dd>${el}</dd></div>
        <div><dt>सूर्य ${hi} राशि में</dt><dd>लगभग ${datesHi(sunDates)}</dd></div>
        <div class="rs-wide"><dt>नक्षत्र</dt><dd>${naks.join(" · ")}</dd></div>
    </dl>
</section>

<section class="rs-match" aria-labelledby="rs-match-h">
    <h2 id="rs-match-h">${hi} राशि का भकूट मिलान</h2>
    <p>भकूट गुण मिलान की वह जाँच है जो दो चंद्र राशियों की तुलना करती है (36 में से 7 गुण)। जो राशियाँ एक-दूसरे से 2/12, 6/8 या 5/9 पर हों, उनमें भकूट दोष होता है; बाकी को पूरे अंक मिलते हैं। यह आठ जाँचों में से एक है: पूरे मिलान में दोनों के नक्षत्र भी देखे जाते हैं, और कुछ दोषों का परिहार भी होता है।</p>
    <ul class="rs-match-grid">
        ${SIGNS.map(([s2, , , hi2, g2], j) => { const m = bhakoot(i, j); return `<li class="${m.ok ? "ok" : "no"}"><a href="${B}/${s2}${D.sfx}"><span class="rf-glyph">${g2}&#xFE0E;</span><b>${hi2}</b><small>${m.ok ? `7/7 &middot; ${m.pair}` : `दोष &middot; ${m.pair}`}</small></a></li>`; }).join("\n        ")}
    </ul>
    <a class="btn btn-outline btn-sm" href="${APP}/hi/login?next=/kundli" target="_blank" rel="noopener"><i class="ph ph-heart" aria-hidden="true"></i> AstroShrine पर पूरा कुंडली मिलान</a>
</section>

<section class="rs-more" aria-label="सभी राशियाँ">
    <h2>दूसरी राशियों का ${D.hiKa} राशिफल</h2>
    ${this.signLinks(slug, D)}
    <div class="rs-today-links">
        <b>${D.key === "yesterday" ? "आज" : D.hiDay} के लिए और</b>
        <a href="/panchang">पंचांग</a><a href="/panchang">राहु काल</a><a href="/panchang">तिथि और नक्षत्र</a><a href="/panchang">अभिजित मुहूर्त</a>
    </div>
    ${this.cta(D)}
    ${this.note}
</section>
</div>
`;
        return {
            title: `${D.hiKa} ${hi} राशिफल, Lucky Number | ${hing} Rashi ${D.Day}`,
            description: `${D.hiKa} ${hi} राशिफल (${hing} rashifal ${D.hing}): करियर, धन, प्रेम और स्वास्थ्य का हाल, शुभ अंक, शुभ रंग, शुभ समय और एक सरल वैदिक उपाय।`,
            body,
            jsonld: { "@context": "https://schema.org", "@graph": [crumbs([["होम", "/"], ["राशिफल", indexPath(B, D)], [`${hi} राशि`, `${B}/${slug}${D.sfx}`]]), faqLd(faq)] },
        };
    },
    indexPage(D) {
        const B = this.base;
        return {
            title: `${D.hiKa} राशिफल: सभी 12 राशियों का दैनिक राशिफल | AstroShrine`,
            description: `${D.hiKa} राशिफल: मेष, वृषभ, मिथुन, कर्क, सिंह, कन्या, तुला, वृश्चिक, धनु, मकर, कुंभ और मीन राशि का हाल, शुभ अंक, शुभ रंग और शुभ समय के साथ।`,
            body: `
<section class="pc-hero rs-hero" aria-labelledby="rs-h1">
    <canvas class="pc-liquid" aria-hidden="true"></canvas>
    <div class="pc-hero-in" data-no-i18n>
        <span class="kicker">&bull; दैनिक राशिफल &bull; <span id="clock"></span></span>
        <h1 id="rs-h1">${D.hiKa} राशिफल</h1>
        <p><span class="rs-date">${D.hiDay}</span>: अपनी राशि (चंद्र राशि) चुनें और पढ़ें ${D.hiKa} प्रेम, करियर, धन और स्वास्थ्य का हाल।</p>
        ${dayTabs(this, D, B, `${B}/tomorrow`, `${B}/yesterday`)}
        <a class="rs-twin" href="${indexPath("/horoscope", D)}" lang="en" hreflang="en">Read in English: ${D.Days} Horoscope</a>
    </div>
    ${ORRERY}
</section>

<section class="rs-index" data-day="${D.key}" data-lang="hi" aria-label="अपनी राशि चुनें" data-no-i18n>
    ${SIGNS.map(([slug, en, , hi, glyph]) => `<a class="rs-card" href="${B}/${slug}${D.sfx}" data-sign="${en}">
        <span class="rs-card-glyph" aria-hidden="true">${glyph}&#xFE0E;</span>
        <b>${hi} <span lang="en">${en}</span></b>
        <small>${hi} राशि</small>
        <p class="rs-teaser"></p>
        <span class="rs-go">${D.hiKa} ${hi} राशिफल पढ़ें <i class="ph ph-arrow-right" aria-hidden="true"></i></span>
    </a>`).join("\n    ")}
</section>

<section class="rs-more" data-no-i18n>
    ${this.cta(D)}
    ${this.note}
</section>
`,
            jsonld: { "@context": "https://schema.org", "@graph": [crumbs([["होम", "/"], ["राशिफल", indexPath(B, D)]]), { "@type": "ItemList", itemListElement: SIGNS.map(([slug, , , hi], i) => ({ "@type": "ListItem", position: i + 1, name: `${D.hiKa} ${hi} राशिफल`, url: `${SITE}${B}/${slug}${D.sfx}` })) }] },
        };
    },
    signLinks(current, D) {
        return `<nav class="rs-others" aria-label="दूसरी राशियाँ">
        ${SIGNS.map(([slug, en, , hi, glyph]) => `<a href="${this.base}/${slug}${D.sfx}"${slug === current ? ' aria-current="page"' : ""}><span class="rf-glyph">${glyph}&#xFE0E;</span><b>${hi}</b><small>${en}</small></a>`).join("\n        ")}
    </nav>`;
    },
    cta: D => `<div class="pc-cta">
        <div>
            <b>अपनी कुंडली के हिसाब से मार्गदर्शन चाहिए?</b>
            <p>दैनिक राशिफल एक राशि के सभी लोगों के लिए एक जैसा होता है। आपकी कुंडली बताती है कि ${D.hiDin} आपके लिए क्या मायने रखता है।</p>
        </div>
        <div class="pc-cta-btns">
            <a class="btn btn-gold" href="${APP}/hi/login?next=/kundli" target="_blank" rel="noopener"><i class="ph ph-sparkle" aria-hidden="true"></i> AstroShrine पर मेरी कुंडली</a>
            <a class="btn btn-outline" href="${APP}/hi/astrologers" target="_blank" rel="noopener"><i class="ph ph-chats-circle" aria-hidden="true"></i> ज्योतिषी से बात करें</a>
        </div>
    </div>`,
    note: `<p class="pc-note">राशिफल चिंतन के लिए पारंपरिक मार्गदर्शन है; यह चिकित्सा, क़ानूनी या आर्थिक सलाह नहीं है। फल आपकी चंद्र राशि के अनुसार है।</p>`,
};

const LANGS = [EN, HI];
const other = L => LANGS.find(x => x !== L);
const paths = [];
for (const L of LANGS) {
    const T = other(L);
    mkdirSync(join(ROOT, L.dir), { recursive: true });
    for (const D of DAYS) {
        SIGNS.forEach((s, i) => {
            const path = `${L.base}/${s[0]}${D.sfx}`;
            writeFileSync(join(ROOT, L.dir, `${s[0]}${D.sfx}.html`), page({ L, path, twin: `${T.base}/${s[0]}${D.sfx}`, ...L.signPage(D, s, i) }));
            paths.push(path);
        });
        const path = indexPath(L.base, D);
        writeFileSync(join(ROOT, L.dir, D.key === "today" ? "index.html" : `${D.key}.html`), page({ L, path, twin: indexPath(T.base, D), sky: true, ...L.indexPage(D) }));
        paths.push(path);
    }
}

// ─── sitemap ──────────────────────────────────────────────────────────────────────────
const sitemapFile = join(ROOT, "sitemap.xml");
let sitemap = readFileSync(sitemapFile, "utf8");
const today = new Date().toISOString().slice(0, 10);
const missing = paths.filter(p => !sitemap.includes(`<loc>${SITE}${p}</loc>`));
if (missing.length) {
    const anchor = `  <url>\n    <loc>${SITE}/panchang</loc>`;
    if (!sitemap.includes(anchor)) throw new Error("sitemap.xml: /panchang entry not found, add the rashifal pages by hand");
    const entries = missing.map(p => `  <url>\n    <loc>${SITE}${p}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>daily</changefreq>\n    <priority>${p === "/rashifal" || p === "/horoscope" ? "0.8" : /tomorrow|yesterday/.test(p) ? "0.6" : "0.7"}</priority>\n  </url>\n`).join("");
    sitemap = sitemap.replace(anchor, entries + anchor);
    writeFileSync(sitemapFile, sitemap);
}
console.log(`rashifal: wrote ${paths.length} pages (English /horoscope, Hindi /rashifal), ${missing.length} new sitemap entries`);
