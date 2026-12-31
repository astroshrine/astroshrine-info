// Builds the daily horoscope pages in fifteen languages, each with an index (all 12 signs) and one page per sign, for
// yesterday, today and tomorrow:
//   English "Horoscope":  /horoscope, /horoscope/tomorrow, /horoscope/yesterday, /horoscope/<sign>[-tomorrow|-yesterday]
//   Hindi "Rashifal":     /rashifal,  /rashifal/tomorrow,  /rashifal/yesterday,  /rashifal/<sign>[-tomorrow|-yesterday]
//   thirteen others:      /<code>/rashifal, ... the same way; their words are in rashifal/lang/<code>.json
// Run after changing this file or the site header/footer:
//
//   npm run rashifal
//
// The pages are static (title, description, the sign's facts and FAQs are in the HTML for search engines); the day's
// reading is filled in by rashifal/rashifal.js from the backend's /v1/horoscope/daily, so nothing is written by hand
// each day. Hindi pages always load the Hindi readings; English pages follow the language menu; the thirteen others are
// refreshed by rashifal/rashifal-lang.mjs. Each page names and links the same page in every other language (hreflang). Header and footer are copied from panchang.html with paths made absolute. Also adds
// the pages to sitemap.xml. Running it twice changes nothing.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { put } from "../rashifal/fields.mjs";
import {
    ROOT, SITE, APP, SIGNS, ACCENT, PLANET, NAK_HI, nakshatrasOf, naksEn, naksHi, NATURE, NATURE_HI, LORD, LORD_HI, ELEMENT_HI, MONTH_HI, datesHi, ORD, ORD_HI, bhakoot, DAYS, indexPath, esc, panchang, page, crumbs, faqLd, dayTabs, ORRERY, medal, services, LANG_CODES,
} from "./rashifal-shell.mjs";

// ─── English: Horoscope ───────────────────────────────────────────────────────────────
const EN = {
    code: "en", name: "English", base: "/horoscope", dir: "horoscope",
    svc: services("Free Astrology App: Kundli, Horoscope, Panchang and Vastu", "Get your free Janam Kundli, daily horoscope, Kundli matching and Panchang in one Vedic astrology app.", "Free app download", ["Free Online Kundli", "Kundli Matching", "Today&rsquo;s Panchang", "Shubh Muhurat", "Vastu Shastra", "Numerology", "Palmistry", "Gemstones", "Talk to an Astrologer"]),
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
    ${this.svc}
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
    ${this.svc}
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
    code: "hi", name: "हिन्दी", base: "/rashifal", dir: "rashifal",
    svc: services("फ्री ज्योतिष ऐप: कुंडली, राशिफल, पंचांग और वास्तु", "मुफ़्त जन्म कुंडली, दैनिक राशिफल, कुंडली मिलान और आज का पंचांग एक ही वैदिक ज्योतिष ऐप में।", "फ्री ऐप डाउनलोड करें", ["मुफ़्त जन्म कुंडली", "कुंडली मिलान", "आज का पंचांग", "शुभ मुहूर्त", "वास्तु शास्त्र", "अंक ज्योतिष", "हस्तरेखा", "रत्न", "ज्योतिषी से बात करें"]),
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
    ${this.svc}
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
    ${this.svc}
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

// ─── the thirteen other languages: one template, words from rashifal/lang/<code>.json ───────────
const PLANETS = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"];
const ELEMENTS = ["Fire", "Earth", "Air", "Water"];
const inLanguage = code => {
    const P = JSON.parse(readFileSync(join(ROOT, `rashifal/lang/${code}.json`), "utf8"));
    const base = `/${code}/rashifal`;
    const words = (D, extra) => ({ g: P.g[DAYS.indexOf(D)], ...extra });
    const tabs = (D, today, tomorrow, yesterday) => `<nav class="rs-days" aria-label="${P.kick}">
            ${[[yesterday, "clock-counter-clockwise"], [today, "sun"], [tomorrow, "moon-stars"]].map(([href, icon], n) => `<a href="${href}"${DAYS[n] === D ? ' aria-current="page"' : ""}><i class="ph ph-${icon}" aria-hidden="true"></i>${P.tab[n]}</a>`).join("\n            ")}
        </nav>`;
    const svc = services(P.svcH, P.svcP, P.app, P.svc);
    const links = (current, D) => `<nav class="rs-others" aria-label="${P.L}">
        ${SIGNS.map(([slug, en, , , glyph], n) => `<a href="${base}/${slug}${D.sfx}"${slug === current ? ' aria-current="page"' : ""}><span class="rf-glyph">${glyph}&#xFE0E;</span><b>${P.signs[n]}</b><small lang="en">${en}</small></a>`).join("\n        ")}
    </nav>`;
    return {
        code, name: P.name, L: P.L, base, dir: `${code}/rashifal`, pack: true,
        signPage(D, [slug, en, hing, , glyph, lordEn, element, sunDates], i) {
            const planet = lordEn.split(" ")[0], pl = PLANETS.indexOf(planet), lord = P.planets[pl], e = P.els[ELEMENTS.indexOf(element)];
            const s = P.signs[i], naks = nakshatrasOf(i).map(({ k, padas }) => padas.length === 4 ? P.naks[k] : `${P.naks[k]} (${P.pada} ${padas.join(", ")})`);
            const w = words(D, { s, p: lord, e, l: naks.join(", ") });
            w.r = put(P.rom[DAYS.indexOf(D)], { h: hing.toLowerCase() });
            const x = k => esc(put(P[k], w));
            const faq = [1, 2, 3, 4, 5].map(n => [put(P[`q${n}`], w), put(P[`a${n}`], w)]);
            const dates = sunDates.replace(/[A-Z][a-z]+/g, m => P.months[Object.keys(MONTH_HI).indexOf(m)]);
            return {
                title: put(P.title, w), description: put(P.desc, w),
                jsonld: { "@context": "https://schema.org", "@graph": [crumbs([[P.home, "/"], [P.L, indexPath(base, D)], [s, `${base}/${slug}${D.sfx}`]]), faqLd(faq)] },
                body: `
<section class="pc-hero rs-hero" aria-labelledby="rs-h1" data-accent="${ACCENT[element]}">
    <canvas class="pc-liquid" aria-hidden="true"></canvas>
    <div class="pc-hero-in" data-no-i18n>
        <span class="kicker">&bull; ${P.kick} &bull; <span id="clock"></span></span>
        <h1 id="rs-h1">${x("h1")}</h1>
        <p><span class="rs-date">${P.tab[DAYS.indexOf(D)]}</span>: ${x("lead")}</p>
        ${tabs(D, `${base}/${slug}`, `${base}/${slug}-tomorrow`, `${base}/${slug}-yesterday`)}
    </div>
    ${medal(i, nakshatrasOf(i).map(n => P.naks[n.k]).join("|"), `${s} &middot; ${hing}`, `${lord} &middot; ${e}`)}
</section>

<div data-no-i18n>
<nav class="rs-crumbs" aria-label="${P.L}"><a href="/">${P.home}</a> <span>/</span> <a href="${base}">${P.L}</a> <span>/</span> <span>${s}</span></nav>

<article class="rs-reading" data-day="${D.key}" data-lang="${code}" data-index="${i}" data-sign="${en}" aria-live="polite">
    <h2>${x("ov")} (<span class="rs-date">${P.tab[DAYS.indexOf(D)]}</span>)</h2>
    <div class="rs-fill" data-field="overview"><div class="rf-skel"></div></div>

    <div class="rs-grid">
        ${[["career", "briefcase"], ["love", "heart"], ["health", "heartbeat"]].map(([k, icon]) => `<section class="rs-box"><h3><i class="ph ph-${icon}" aria-hidden="true"></i> ${P[k]}</h3><div class="rs-fill" data-field="${k}"><div class="rf-skel"></div></div></section>`).join("\n        ")}
    </div>

    <section class="rs-lucky">
        <h3>${x("lucky")}</h3>
        <ul>
            ${[["color", "luckyColor"], ["num", "luckyNumber"], ["time", "luckyTime"], ["mood", "mood"]].map(([k, f]) => `<li><small>${P[k]}</small><b class="rs-fill" data-field="${f}"${f === "luckyTime" ? ' dir="ltr"' : ""}>&hellip;</b></li>`).join("\n            ")}
            <li><small>${P.lord}</small><b>${PLANET[planet]}&#xFE0E; ${lord}</b></li>
            <li><small>${P.day}</small><b>${P.weekdays[pl]}</b></li>
            <li><small>${P.el}</small><b>${e}</b></li>
            <li><small>${P.gem}</small><b><a href="https://astrogems.astroshrine.in" target="_blank" rel="noopener">${P.gems[pl]}</a></b></li>
            <li class="rs-remedy"><small>${P.remedy}</small><b class="rs-fill" data-field="remedy">&hellip;</b></li>
        </ul>
        <p class="rs-small">${P.gemNote}</p>
    </section>

    <section class="rs-moon">
        <h2>${x("moonH")}</h2>
        <p class="rs-moon-lead">${P.moonP}</p>
        <div class="rs-fill rs-moon-box" data-field="moon"><div class="rf-skel"></div></div>
    </section>

    <section class="rs-faq">
        <h2>${P.faq}</h2>
        <details open><summary>${x("qn")}</summary><p class="rs-fill" data-field="faqNumber">&hellip;</p></details>
        <details open><summary>${x("qc")}</summary><p class="rs-fill" data-field="faqColor">&hellip;</p></details>
        ${faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("\n        ")}
    </section>
</article>

<section class="rs-about">
    <h2>${x("about")}</h2>
    <p class="rs-nature">${esc(P.nature[i])}</p>
    <dl>
        <div><dt>${P.lord}</dt><dd>${lord}</dd></div>
        <div><dt>${P.el}</dt><dd>${e}</dd></div>
        <div><dt>${P.sun}</dt><dd>${dates}</dd></div>
        <div class="rs-wide"><dt>${P.nak}</dt><dd>${naks.join(" · ")}</dd></div>
    </dl>
</section>

<section class="rs-match">
    <h2>${x("matchH")}</h2>
    <p>${P.matchP}</p>
    <ul class="rs-match-grid">
        ${SIGNS.map(([s2, , , , g2], j) => { const m = bhakoot(i, j); return `<li class="${m.ok ? "ok" : "no"}"><a href="${base}/${s2}${D.sfx}"><span class="rf-glyph">${g2}&#xFE0E;</span><b>${P.signs[j]}</b><small>${m.ok ? "7/7" : P.dosha} &middot; ${m.pair}</small></a></li>`; }).join("\n        ")}
    </ul>
</section>

<section class="rs-more">
    <h2>${x("all")}</h2>
    ${links(slug, D)}
    ${svc}
    <p class="pc-note">${P.note}</p>
</section>
</div>
`,
            };
        },
        indexPage(D) {
            const w = words(D), title = put(P.ititle, w);
            return {
                title, description: put(P.idesc, w),
                jsonld: { "@context": "https://schema.org", "@graph": [crumbs([[P.home, "/"], [P.L, indexPath(base, D)]]), { "@type": "ItemList", itemListElement: SIGNS.map(([slug], n) => ({ "@type": "ListItem", position: n + 1, name: put(P.h1, { ...w, s: P.signs[n] }), url: `${SITE}${base}/${slug}${D.sfx}` })) }] },
                body: `
<section class="pc-hero rs-hero" aria-labelledby="rs-h1">
    <canvas class="pc-liquid" aria-hidden="true"></canvas>
    <div class="pc-hero-in" data-no-i18n>
        <span class="kicker">&bull; ${P.kick} &bull; <span id="clock"></span></span>
        <h1 id="rs-h1">${esc(title.split(":")[0])}</h1>
        <p><span class="rs-date">${P.tab[DAYS.indexOf(D)]}</span>: ${esc(P.ilead)}</p>
        ${tabs(D, base, `${base}/tomorrow`, `${base}/yesterday`)}
    </div>
    ${ORRERY}
</section>

<section class="rs-index" data-day="${D.key}" data-lang="${code}" aria-label="${P.L}" data-no-i18n>
    ${SIGNS.map(([slug, en, , , glyph], n) => `<a class="rs-card" href="${base}/${slug}${D.sfx}" data-sign="${en}">
        <span class="rs-card-glyph" aria-hidden="true">${glyph}&#xFE0E;</span>
        <b>${P.signs[n]} <span lang="en">${en}</span></b>
        <p class="rs-teaser"></p>
        <span class="rs-go">${P.read} <i class="ph ph-arrow-${code === "ur" ? "left" : "right"}" aria-hidden="true"></i></span>
    </a>`).join("\n    ")}
</section>

<section class="rs-more" data-no-i18n>
    ${svc}
    <p class="pc-note">${P.note}</p>
</section>
`,
            };
        },
    };
};

const LANGS = [EN, HI, ...LANG_CODES.slice(2).map(inLanguage)];
const paths = [];
for (const L of LANGS) {
    mkdirSync(join(ROOT, L.dir), { recursive: true });
    for (const D of DAYS) {
        SIGNS.forEach((s, i) => {
            const at = X => `${X.base}/${s[0]}${D.sfx}`;
            writeFileSync(join(ROOT, L.dir, `${s[0]}${D.sfx}.html`), page({ L, path: at(L), alternates: LANGS.map(X => ({ code: X.code, name: X.name, path: at(X) })), slug: s[0], ...L.signPage(D, s, i) }));
            paths.push(at(L));
        });
        const at = X => indexPath(X.base, D);
        writeFileSync(join(ROOT, L.dir, D.key === "today" ? "index.html" : `${D.key}.html`), page({ L, path: at(L), alternates: LANGS.map(X => ({ code: X.code, name: X.name, path: at(X) })), sky: true, ...L.indexPage(D) }));
        paths.push(at(L));
    }
}

// ─── sitemap ──────────────────────────────────────────────────────────────────────────
const sitemapFile = join(ROOT, "sitemap.xml");
let sitemap = readFileSync(sitemapFile, "utf8").replace(/\r\n/g, "\n");
const today = new Date().toISOString().slice(0, 10);
const missing = paths.filter(p => !sitemap.includes(`<loc>${SITE}${p}</loc>`));
if (missing.length) {
    const anchor = `  <url>\n    <loc>${SITE}/panchang</loc>`;
    if (!sitemap.includes(anchor)) throw new Error("sitemap.xml: /panchang entry not found, add the rashifal pages by hand");
    const entries = missing.map(p => `  <url>\n    <loc>${SITE}${p}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>daily</changefreq>\n    <priority>${/\/(rashifal|horoscope)$/.test(p) ? "0.8" : /tomorrow|yesterday/.test(p) ? "0.6" : "0.7"}</priority>\n  </url>\n`).join("");
    sitemap = sitemap.replace(anchor, entries + anchor);
    writeFileSync(sitemapFile, sitemap);
}
console.log(`rashifal: wrote ${paths.length} pages in ${LANGS.length} languages, ${missing.length} new sitemap entries`);
