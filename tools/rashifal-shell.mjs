// What the Rashifal page builders share (make-rashifal.mjs: daily; make-rashifal-periods.mjs: weekly, monthly, 2027 and by topic):
// the signs, the page around the content (head, header, footer, language links) and a few blocks.

import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export const SITE = "https://www.astroshrine.in";
export const APP = "https://app.astroshrine.in";

// [slug, English, Hinglish, Hindi, glyph, lord, element, Sun in the sign (sidereal, about)]
export const SIGNS = [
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
export const ACCENT = { Fire: ".80,.36,.14", Earth: ".42,.58,.22", Air: ".30,.52,.90", Water: ".10,.55,.62" };
export const PLANET = { Mars: "♂", Venus: "♀", Mercury: "☿", Moon: "☽", Sun: "☉", Jupiter: "♃", Saturn: "♄" };
export const NAK = ["Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Ardra", "Punarvasu", "Pushya", "Ashlesha", "Magha", "Purva Phalguni", "Uttara Phalguni", "Hasta", "Chitra", "Swati", "Vishakha", "Anuradha", "Jyeshtha", "Mula", "Purva Ashadha", "Uttara Ashadha", "Shravana", "Dhanishta", "Shatabhisha", "Purva Bhadrapada", "Uttara Bhadrapada", "Revati"];
export const NAK_HI = ["अश्विनी", "भरणी", "कृत्तिका", "रोहिणी", "मृगशिरा", "आर्द्रा", "पुनर्वसु", "पुष्य", "आश्लेषा", "मघा", "पूर्वा फाल्गुनी", "उत्तरा फाल्गुनी", "हस्त", "चित्रा", "स्वाती", "विशाखा", "अनुराधा", "ज्येष्ठा", "मूल", "पूर्वाषाढ़ा", "उत्तराषाढ़ा", "श्रवण", "धनिष्ठा", "शतभिषा", "पूर्वा भाद्रपद", "उत्तरा भाद्रपद", "रेवती"];

// each rashi holds 9 of the 108 nakshatra padas (2¼ nakshatras): [{ k: nakshatra index, padas }]
export const nakshatrasOf = i => {
    const out = [];
    for (let p = i * 9; p < i * 9 + 9; p++) {
        const k = Math.floor(p / 4), pada = (p % 4) + 1;
        const last = out[out.length - 1];
        if (last && last.k === k) last.padas.push(pada); else out.push({ k, padas: [pada] });
    }
    return out;
};
export const naksEn = i => nakshatrasOf(i).map(({ k, padas }) => padas.length === 4 ? `${NAK[k]} (all 4 padas)` : `${NAK[k]} (pada ${padas.join(", ")})`);
export const naksHi = i => nakshatrasOf(i).map(({ k, padas }) => padas.length === 4 ? `${NAK_HI[k]} (चारों चरण)` : `${NAK_HI[k]} (चरण ${padas.join(", ")})`);

// per sign: [symbol, nature in two sentences] (our own words; the Vedic sign, by the Moon)
export const NATURE = {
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
export const NATURE_HI = {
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
export const LORD = {
    Sun: ["Sunday", "Ruby (Manik)"], Moon: ["Monday", "Pearl (Moti)"], Mars: ["Tuesday", "Red Coral (Moonga)"], Mercury: ["Wednesday", "Emerald (Panna)"],
    Jupiter: ["Thursday", "Yellow Sapphire (Pukhraj)"], Venus: ["Friday", "Diamond (Heera)"], Saturn: ["Saturday", "Blue Sapphire (Neelam)"],
};
export const LORD_HI = {
    Sun: ["सूर्य", "रविवार", "माणिक्य"], Moon: ["चंद्रमा", "सोमवार", "मोती"], Mars: ["मंगल", "मंगलवार", "मूंगा"], Mercury: ["बुध", "बुधवार", "पन्ना"],
    Jupiter: ["गुरु (बृहस्पति)", "गुरुवार", "पुखराज"], Venus: ["शुक्र", "शुक्रवार", "हीरा"], Saturn: ["शनि", "शनिवार", "नीलम"],
};
export const ELEMENT_HI = { Fire: "अग्नि", Earth: "पृथ्वी", Air: "वायु", Water: "जल" };
export const MONTH_HI = { January: "जनवरी", February: "फ़रवरी", March: "मार्च", April: "अप्रैल", May: "मई", June: "जून", July: "जुलाई", August: "अगस्त", September: "सितंबर", October: "अक्टूबर", November: "नवंबर", December: "दिसंबर" };
export const datesHi = s => s.replace(/[A-Z][a-z]+/g, m => MONTH_HI[m] ?? m);
export const ORD = ["1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th", "9th", "10th", "11th", "12th"];
export const ORD_HI = ["पहली", "दूसरी", "तीसरी", "चौथी", "पाँचवीं", "छठी", "सातवीं", "आठवीं", "नौवीं", "दसवीं", "ग्यारहवीं", "बारहवीं"];
// Rashi match (Bhakoot, one of the eight Guna Milan checks): count from one rashi to the other. 2/12, 6/8 and 5/9 are
// Bhakoot dosha (0 of 7 points); 1/1, 1/7, 3/11 and 4/10 are free of it (7 of 7).
export const bhakoot = (i, j) => {
    const a = ((j - i + 12) % 12) + 1, b = ((i - j + 12) % 12) + 1;
    const pair = [a, b].sort((x, y) => x - y).join("/");
    return ["2/12", "6/8", "5/9"].includes(pair) ? { ok: false, pair } : { ok: true, pair: a === 1 ? "1/1" : a === 7 ? "1/7" : pair };
};

// the words that change between yesterday's, today's and tomorrow's pages
export const DAYS = [
    { key: "yesterday", sfx: "-yesterday", Day: "Yesterday", day: "yesterday", Hing: "Beete kal ka", hing: "beete kal ka", hiKa: "बीते कल का", hiKe: "बीते कल के", hiKaUpay: "बीते कल का उपाय", hiDay: "बीता कल", hiDin: "बीता दिन", Days: "Yesterday&rsquo;s", days: "yesterday&rsquo;s", daysPlain: "yesterday's" },
    { key: "today", sfx: "", Day: "Today", day: "today", Hing: "Aaj ka", hing: "aaj ka", hiKa: "आज का", hiKe: "आज के", hiKaUpay: "आज का उपाय", hiDay: "आज", hiDin: "आज का दिन", Days: "Today&rsquo;s", days: "today&rsquo;s", daysPlain: "today's" },
    { key: "tomorrow", sfx: "-tomorrow", Day: "Tomorrow", day: "tomorrow", Hing: "Kal ka", hing: "kal ka", hiKa: "कल का", hiKe: "कल के", hiKaUpay: "कल का उपाय", hiDay: "कल", hiDin: "कल का दिन", Days: "Tomorrow&rsquo;s", days: "tomorrow&rsquo;s", daysPlain: "tomorrow's" },
];
export const indexPath = (base, D) => D.key === "today" ? base : `${base}/${D.key}`;

export const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export const ld = o => JSON.stringify(o, null, 2).replace(/</g, "\\u003c");

// ─── shared header and footer, from panchang.html ────────────────────────────────────
export const panchang = readFileSync(join(ROOT, "panchang.html"), "utf8");
export const cut = (a, b) => panchang.slice(panchang.indexOf(a), panchang.indexOf(b) + b.length);
export const absolute = s => s.replace(/(href|src)="(?!https?:|\/|#|mailto:|tel:)/g, '$1="/');
export const HEADER = absolute(cut('<header class="nav-wrap">', "</header>"));
export const FOOTER = absolute(cut('<footer class="footer">', "</footer>"));
export const HEAD_TOP = panchang.slice(panchang.indexOf("<!-- Google tag"), panchang.indexOf("<title>")).trimEnd();
export const FONTS = panchang.match(/<link href="https:\/\/fonts\.googleapis\.com[^>]*>/)[0];
if (!HEADER.includes('href="/horoscope"') || !HEADER.includes('href="/rashifal"')) throw new Error("panchang.html: the header needs both the Horoscope (/horoscope) and Rashifal (/rashifal) menu items");

// Hindi pages open with the header in Hindi (data-default-lang, read by i18n.js) unless a language was chosen before
export const LOCALE = { en: "en_IN", ne: "ne_NP" };
// the languages, in the order of the language links; English first (it is also the x-default)
export const LANG_CODES = ["en", "hi", "bn", "mr", "gu", "pa", "or", "as", "ta", "te", "kn", "ml", "ne", "ur", "sa"];
// the other kinds of horoscope: [end of the address, its name in rashifal/periods/<code>.json]
export const KINDS = [["weekly", "W"], ["monthly", "M"], ["2027", "Y"], ["love", "love_"], ["career", "career_"], ["money", "money_"], ["health", "health_"]];
const words = {};
/** A language's words: the daily pages' (rashifal/lang) and the other kinds' (rashifal/periods). */
export const wordsOf = code => words[code] ??= Object.assign({}, ...[`rashifal/lang/${code}.json`, `rashifal/periods/${code}.json`].filter(f => existsSync(join(ROOT, f))).map(f => JSON.parse(readFileSync(join(ROOT, f), "utf8"))));
/** Address of a kind's page for one sign, or of its index. Hindi 2027 has its own longer pages. */
export const kindPath = (code, kind, slug) => code === "hi" && kind === "2027" ? (slug ? `/horoscope-2027/${slug}` : "/2027-predictions")
    : `${code === "en" ? "/horoscope" : code === "hi" ? "/rashifal" : `/${code}/rashifal`}/${slug ? `${slug}-` : ""}${kind}`;
const kindLinks = (code, slug, kind) => { const P = wordsOf(code); return `<nav class="rs-kinds" aria-label="${P.L}" data-no-i18n>
    ${KINDS.map(([k, name]) => `<a href="${kindPath(code, k, slug)}"${k === kind ? ' aria-current="page"' : ""}>${P[name]}</a>`).join("\n    ")}
</nav>`; };
export const page = ({ L, path, alternates, title, description, body, jsonld, sky, kind, slug, by = "make-rashifal.mjs: edit that file, then run npm run rashifal" }) => `<!DOCTYPE html>
<html lang="${L.code}" data-lang-pages${L.code === "hi" ? ' data-default-lang="hi"' : ""}${L.pack || L.fixed ? ` data-lang-fixed${L.code === "en" ? "" : ' class="is-hi"'}` : ""}>
<head>
    ${HEAD_TOP}
    <title>${esc(title)}</title>
    <link rel="icon" type="image/png" href="/assets/logo.png" />
    <link rel="apple-touch-icon" href="/assets/logo.png" />
    <meta name="description" content="${esc(description)}">
    <link rel="canonical" href="${SITE}${path}">
    ${alternates.map(a => `<link rel="alternate" hreflang="${a.code}" href="${SITE}${a.path}">`).join("\n    ")}
    <link rel="alternate" hreflang="x-default" href="${SITE}${alternates[0].path}">
    <meta property="og:type" content="website">
    <meta property="og:site_name" content="AstroShrine">
    <meta property="og:locale" content="${LOCALE[L.code] ?? `${L.code}_IN`}">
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

<!-- Generated by tools/${by}. -->
${HEADER}

<main id="top" class="pc-page"${L.code === "ur" ? ' dir="rtl"' : ""}>
${body.replace("</section>", () => `</section>\n${kindLinks(L.code, slug, kind)}`)}
<nav class="rs-langs" aria-label="${L.L ?? (L.code === "hi" ? "राशिफल" : "Horoscope")}" data-no-i18n>
    ${alternates.map(a => `<a href="${a.path}" lang="${a.code}" hreflang="${a.code}"${a.code === L.code ? ' aria-current="page"' : ""}>${a.name}</a>`).join("\n    ")}
</nav>
</main>

${FOOTER}

<script src="/script.js"></script>
<script src="/assets/gsap.min.js"></script>
<script src="/assets/astronomy.min.js"></script>
${sky ? '<script src="/panchang.js"></script>\n' : ""}<script src="/panchang-hero.js"></script>
${L.fixed ? "" : L.pack ? '<script type="module" src="/rashifal/rashifal-lang.mjs"></script>' : '<script src="/rashifal/rashifal.js"></script>'}
<script src="/pujas/puja-menu.js"></script>
<script src="/gemstones/gem-menu.js"></script>
<script src="/i18n.js"></script>
</body>
</html>
`;

export const crumbs = items => ({
    "@type": "BreadcrumbList",
    itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: SITE + path })),
});
export const faqLd = list => ({ "@type": "FAQPage", mainEntity: list.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) });
export const dayTabs = (L, D, today, tomorrow, yesterday) => `<nav class="rs-days" aria-label="${L.code === "hi" ? "दिन" : "Day"}">
            <a href="${yesterday}"${D.key === "yesterday" ? ' aria-current="page"' : ""}><i class="ph ph-clock-counter-clockwise" aria-hidden="true"></i>${L.code === "hi" ? "बीता कल" : "Yesterday"}</a>
            <a href="${today}"${D.key === "today" ? ' aria-current="page"' : ""}><i class="ph ph-sun" aria-hidden="true"></i>${L.code === "hi" ? "आज" : "Today"}</a>
            <a href="${tomorrow}"${D.key === "tomorrow" ? ' aria-current="page"' : ""}><i class="ph ph-moon-stars" aria-hidden="true"></i>${L.code === "hi" ? "कल" : "Tomorrow"}</a>
        </nav>`;
// live orrery on the right of an index page's hero: the Sun and Moon where they are now (panchang.js + panchang-hero.js)
export const ORRERY = `<div class="pc-orrery" aria-hidden="true">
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
export const medal = (i, naks, label, small) => `<div class="pc-orrery rs-medal" aria-hidden="true" data-index="${i}" data-naks="${naks}">
        <div class="orb-tilt">
            <div class="orb-halo"></div>
            <svg class="orb-layer md-scale" viewBox="0 0 600 600"></svg>
            <svg class="orb-layer md-naks" viewBox="0 0 600 600"></svg>
            <div class="orb-layer md-orbit"><span class="md-lord">${PLANET[SIGNS[i][5].split(" ")[0]]}&#xFE0E;</span></div>
            <div class="md-glyph">${SIGNS[i][4]}&#xFE0E;</div>
            <div class="orb-label"><b>${label}</b><small>${small}</small></div>
        </div>
    </div>`;

// free services block: the app download and one link per service, on every language's pages
export const SVC = ["/free-online-kundli", "/kundli-milan", "/panchang", "/panchang-shubh-muhurat", "/vastu", "/numerology", "/palmistry", "/gemstones", "/online-astrologer-consultation"];
export const PLAY = "https://play.google.com/store/apps/details?id=com.astroshrine";
export const services = (heading, text, app, names) => `<section class="rs-svc" data-no-i18n>
        <h2>${heading}</h2>
        <p>${text}</p>
        <div class="rs-svc-links">${names.map((n, i) => `<a href="${SVC[i]}">${n}</a>`).join("")}</div>
        <a class="btn btn-gold" href="${PLAY}" target="_blank" rel="noopener"><i class="ph ph-download-simple" aria-hidden="true"></i> ${app}</a>
    </section>`;
