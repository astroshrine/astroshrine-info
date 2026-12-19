// Builds the service pages linked from the header's Services menu:
//   /best-astrology-app-india   /online-vastu-consultant   /vedic-healers
// Run after changing this file or the site header/footer:
//
//   npm run services
//
// Header and footer are copied from panchang.html with paths made absolute, as the Rashifal and Puja pages do. Also
// adds the pages to sitemap.xml. Running it twice changes nothing. Everything said here must stay true of the app:
// no ratings, rankings or results we cannot show, and nothing presented as medical advice.

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://www.astroshrine.in";
const APP = "https://app.astroshrine.in/en";
const PLAY = "https://play.google.com/store/apps/details?id=com.astroshrine";

const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const ld = o => JSON.stringify(o, null, 2).replace(/</g, "\\u003c");

const panchang = readFileSync(join(ROOT, "panchang.html"), "utf8");
const cut = (a, b) => panchang.slice(panchang.indexOf(a), panchang.indexOf(b) + b.length);
const absolute = s => s.replace(/(href|src)="(?!https?:|\/|#|mailto:|tel:)/g, '$1="/');
const HEADER = absolute(cut('<header class="nav-wrap">', "</header>"));
const FOOTER = absolute(cut('<footer class="footer">', "</footer>"));
const HEAD_TOP = panchang.slice(panchang.indexOf("<!-- Google tag"), panchang.indexOf("<title>")).trimEnd();
const FONTS = panchang.match(/<link href="https:\/\/fonts\.googleapis\.com[^>]*>/)[0];

// ─── building blocks ──────────────────────────────────────────────────────────────────
const btn = (href, icon, text, cls = "btn-gold") =>
    `<a class="btn ${cls}" href="${href}"${href.startsWith("http") ? ' target="_blank" rel="noopener"' : ""}><i class="ph ph-${icon}" aria-hidden="true"></i> ${text}</a>`;
const cards = items => `<div class="sv-cards">
        ${items.map(([icon, title, text, href, link]) => `<div class="sv-card"><span class="sv-ic"><i class="ph ph-${icon}" aria-hidden="true"></i></span><h3>${title}</h3><p>${text}</p>${href ? `<a class="sv-link" href="${href}"${href.startsWith("http") ? ' target="_blank" rel="noopener"' : ""}>${link} <i class="ph ph-arrow-right" aria-hidden="true"></i></a>` : ""}</div>`).join("\n        ")}
    </div>`;
const steps = items => `<ol class="sv-steps">
        ${items.map(([title, text]) => `<li><b>${title}</b><span>${text}</span></li>`).join("\n        ")}
    </ol>`;
const faq = items => `<div class="sv-faq">
        ${items.map(([q, a], i) => `<details${i < 2 ? " open" : ""}><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("\n        ")}
    </div>`;
const section = (id, kicker, title, lead, inner) => `<section class="sv-sec" aria-labelledby="${id}">
    <span class="kicker">&bull; ${kicker}</span>
    <h2 id="${id}">${title}</h2>
    ${lead ? `<p class="sv-lead">${lead}</p>` : ""}
    ${inner}
</section>`;
const cta = (title, text, buttons) => `<div class="pc-cta sv-cta">
        <div><b>${title}</b><p>${text}</p></div>
        <div class="sv-cta-btns">${buttons.join("")}</div>
    </div>`;
const related = current => `<nav class="sv-related" aria-label="More from AstroShrine">
        <b>More from AstroShrine</b>
        ${[["/best-astrology-app-india", "Best Astrology App in India"], ["/online-vastu-consultant", "Online Vastu Consultant"], ["/vedic-healers", "Vedic Healers"], ["/rashifal", "Aaj ka Rashifal"], ["/panchang", "Panchang"], ["/pujas", "Pujas"]]
            .filter(([p]) => p !== current).map(([p, t]) => `<a href="${p}">${t}</a>`).join("")}
    </nav>`;

const page = ({ path, title, description, kicker, h1, sub, accent, heroButtons, body, faqs, extraLd = [] }) => `<!DOCTYPE html>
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
    <link rel="stylesheet" href="/services.css">
    <!-- hide the hero until GSAP plays its entrance; shown anyway after 2.5 s if the script never runs -->
    <script>document.documentElement.classList.add("pc-anim");setTimeout(function(){document.documentElement.classList.remove("pc-anim")},2500)</script>
    <script type="application/ld+json">
${ld({
    "@context": "https://schema.org",
    "@graph": [
        { "@type": "BreadcrumbList", itemListElement: [["Home", "/"], [h1.replace(/<[^>]+>/g, ""), path]].map(([name, p], i) => ({ "@type": "ListItem", position: i + 1, name, item: SITE + p })) },
        { "@type": "FAQPage", mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
        ...extraLd,
    ],
})}
    </script>
</head>

<body>

<!-- Generated by tools/make-service-pages.mjs: edit that file, then run npm run services. -->
${HEADER}

<main id="top" class="pc-page sv-page">
<section class="pc-hero sv-hero" aria-labelledby="sv-h1" data-accent="${accent}">
    <canvas class="pc-liquid" aria-hidden="true"></canvas>
    <div class="pc-hero-in">
        <span class="kicker">&bull; ${kicker}</span>
        <h1 id="sv-h1">${h1}</h1>
        <p>${sub}</p>
        <div class="sv-hero-btns">${heroButtons.join("")}</div>
    </div>
</section>

<nav class="sv-crumbs" aria-label="Breadcrumb"><a href="/">Home</a> <span>/</span> <span>${h1.replace(/<[^>]+>/g, "")}</span></nav>

${body}

${section(`${path.slice(1)}-faq`, "FAQs", "Frequently asked questions", "", faq(faqs))}

<section class="sv-sec">
    ${related(path)}
    <p class="pc-note">Astrology, Vastu and Vedic remedies are traditional guidance for reflection. They are not medical, legal or financial advice, and no result is guaranteed.</p>
</section>
</main>

${FOOTER}

<script src="/script.js"></script>
<script src="/assets/gsap.min.js"></script>
<script src="/panchang-hero.js"></script>
<script src="/pujas/puja-menu.js"></script>
<script src="/i18n.js"></script>
</body>
</html>
`;

const PAGES = [];

// ─── Best astrology app in India ──────────────────────────────────────────────────────
{
    const faqs = [
        ["Which is the best astrology app in India?", "The best one for you is the one you can trust: real, verified astrologers, a clear per-minute price before you start, correct Vedic calculations, and your language. AstroShrine is built around those: verified astrologers you can chat with or call from ₹10 a minute, free Kundli and matching, and daily rashifal in 12 Indian languages."],
        ["Is AstroShrine free to use?", "Making your Kundli, Kundli matching, the daily rashifal, Panchang and many tools are free. Chat and calls with astrologers are paid per minute from your wallet, and you see each astrologer's rate before you start."],
        ["Are the astrologers on AstroShrine real people?", "Yes. Astrologers join through an onboarding check before they can take consultations, and each profile shows their expertise, languages and live status. The AI Astrologer is clearly marked as AI, separate from the human astrologers."],
        ["Which languages does AstroShrine support?", "The app and this website work in 12 languages: Hindi, English, Bengali, Marathi, Gujarati, Punjabi, Odia, Assamese, Tamil, Telugu, Kannada and Malayalam, and you can filter astrologers by the language they speak."],
        ["Does AstroShrine use Vedic (sidereal) astrology?", "Yes. Kundli, rashifal and Panchang use the sidereal zodiac with the Lahiri ayanamsa, the standard in India, so your rashi is your Moon sign."],
        ["Is my birth data private?", "Your birth details are used to make your charts and are not sold. You can read the privacy policy on this website and delete your account from inside the app."],
    ];
    PAGES.push({
        path: "/best-astrology-app-india",
        title: "Best Astrology App in India: Talk to Astrologers, Free Kundli | AstroShrine",
        description: "Looking for the best astrology app in India? What to check before you pay, and what AstroShrine offers: verified astrologers from ₹10/min, free Kundli and matching, daily rashifal in 12 languages.",
        kicker: "Astrology app &bull; India",
        h1: "Best Astrology App in India",
        sub: "What to look for before you pay an astrologer online, and how AstroShrine covers it: verified Vedic astrologers on chat and call, free Kundli, daily rashifal and pujas, in your language.",
        accent: ".86,.55,.12",
        heroButtons: [btn(`${APP}/astrologers`, "chats-circle", "Talk to an astrologer"), btn(PLAY, "download-simple", "Get the app", "btn-outline sv-btn-light")],
        faqs,
        extraLd: [{ "@type": "MobileApplication", name: "AstroShrine", operatingSystem: "Android, Web", applicationCategory: "LifestyleApplication", url: `${SITE}/`, offers: { "@type": "Offer", price: "0", priceCurrency: "INR" } }],
        body: [
            section("app-check", "Before you choose", "What makes a good astrology app", "There are many astrology apps. These six checks tell a careful one from the rest.", cards([
                ["seal-check", "Verified astrologers", "Real people with a checked profile: their system (Vedic, KP, Lal Kitab, Nadi), experience and languages, shown before you connect."],
                ["currency-inr", "A clear price first", "The per-minute rate on screen before the chat or call starts, a wallet you top up yourself, and no surprise charges."],
                ["calculator", "Correct Vedic maths", "Sidereal charts with the Lahiri ayanamsa, real planet positions and dashas: the base every reading stands on."],
                ["translate", "Your language", "Hindi and regional languages, both in the app and with astrologers who speak them."],
                ["lock-key", "Privacy", "Birth details used only for your charts, and an account you can delete from inside the app."],
                ["scales", "Honest guidance", "Astrology as guidance, not fear: no guaranteed results, no pressure to buy remedies."],
            ])),
            section("app-offer", "AstroShrine", "What you get in the AstroShrine app", "", cards([
                ["chats-circle", "Chat &amp; call astrologers", "Verified Vedic, KP, Tarot, Numerology and Vastu experts, with live Online / Busy status. From ₹10 a minute.", `${APP}/astrologers`, "Browse astrologers"],
                ["circles-three-plus", "Free Kundli &amp; matching", "Your birth chart, dashas and a PDF report, and Kundli matching with Guna Milan, free.", `${APP}/login?next=/kundli`, "Make my Kundli"],
                ["sun-horizon", "Daily rashifal", "Yesterday's, today's and tomorrow's rashifal for all 12 rashis, written from the real sky.", "/rashifal", "Aaj ka rashifal"],
                ["calendar-dots", "Panchang", "Tithi, nakshatra, yoga, Rahu Kaal and Abhijit muhurat for 20 Indian cities.", "/panchang", "Today's Panchang"],
                ["flame", "Puja booking", "Pujas at Shri Mahakal Dham performed by Vedic pundits, with live video.", "/pujas", "See all pujas"],
                ["diamond", "Gemstones &amp; Rudraksha", "Certified ratna, Rudraksha and mala from the AstroGems store.", "https://astrogems.astroshrine.in", "Visit AstroGems"],
                ["sparkle", "AI Astrologer", "Quick answers any time of day, clearly marked as AI, alongside the human astrologers.", `${APP}/login?next=/ai-astrologers`, "Ask the AI Astrologer"],
                ["compass", "Vastu, numerology, tarot &amp; more", "Vastu Check, numerology, tarot, palm reading and muhurat tools in the app.", "/online-vastu-consultant", "About Vastu"],
            ])),
            section("app-start", "Get started", "Start in three steps", "", steps([
                ["Open AstroShrine", "Install the app, or use it in your browser at app.astroshrine.in."],
                ["Add your birth details", "Date, time and place of birth: your Kundli is ready at once."],
                ["Ask your question", "Read your free reports, or pick an astrologer, see the rate, and start a chat or call."],
            ]) + cta("Talk to a verified astrologer", "See who is online now, their expertise, languages and rate.", [btn(`${APP}/astrologers`, "chats-circle", "Find an astrologer"), btn(`${APP}/login?next=/kundli`, "sparkle", "Free Kundli", "btn-outline")])),
        ].join("\n\n"),
    });
}

// ─── Online Vastu consultant ──────────────────────────────────────────────────────────
{
    const ZONES = [
        ["N", "North", "Money, new opportunities"], ["NNE", "North-north-east", "Health and immunity"], ["NE", "North-east", "Clarity, prayer, wisdom"], ["ENE", "East-north-east", "Fun and recreation"],
        ["E", "East", "Social connections"], ["ESE", "East-south-east", "Churning, anxiety"], ["SE", "South-east", "Cash flow, fire, kitchen"], ["SSE", "South-south-east", "Strength and confidence"],
        ["S", "South", "Fame and rest"], ["SSW", "South-south-west", "Disposal, letting go"], ["SW", "South-west", "Relationships, stability"], ["WSW", "West-south-west", "Education, savings"],
        ["W", "West", "Gains and profits"], ["WNW", "West-north-west", "Depression, detox"], ["NW", "North-west", "Support and banking"], ["NNW", "North-north-west", "Attraction, intimacy"],
    ];
    const faqs = [
        ["Can Vastu be checked online without a site visit?", "Yes, for most homes, flats and offices. A floor plan with the north direction marked, a few photos and your questions are enough for a consultant to map the 16 zones and suggest changes. A site visit helps for large plots, factories or plans that are hard to read."],
        ["Do Vastu remedies mean breaking walls?", "Usually not. Most Vastu remedies are about moving things: where the bed, desk, kitchen items, colours, mirrors or water sit, plus metal strips, colours and zone-specific mantras. Construction changes are suggested only when there is no other way."],
        ["What do I need for an online Vastu consultation?", "A floor plan (a hand-drawn sketch is fine if it is to scale), the north direction from a phone compass, the main door's position, what each room is used for, and what you want help with. For a home, the birth details of the family can be read too."],
        ["What is the 16-zone Vastu Chakra?", "It divides a plan into 16 directions around its centre, each with its own element and theme, from North (money and opportunities) to North-north-west (attraction). A consultant checks what sits in each zone and whether it suits it."],
        ["How much does an online Vastu consultation cost on AstroShrine?", "Vastu astrologers set their own per-minute rate, which you see before you start a chat or call. The Vastu Check report in the app is a separate option."],
        ["Is Vastu a guarantee of success?", "No. Vastu is a traditional way of arranging a space, and many people find it brings order and peace. It does not guarantee money, health or relationships, and it is not a substitute for professional advice."],
    ];
    PAGES.push({
        path: "/online-vastu-consultant",
        title: "Online Vastu Consultant: Talk to Vastu Experts, 16-Zone Check | AstroShrine",
        description: "Talk to an online Vastu consultant on AstroShrine: share your floor plan, get a 16-zone Vastu Chakra and remedies without demolition. Chat or call Vastu experts, or get a Vastu Check report.",
        kicker: "Vastu Shastra &bull; Online",
        h1: "Online Vastu Consultant",
        sub: "Share your floor plan from home and talk to Vastu experts on chat or call: a 16-zone reading of your home, office or plot, with remedies that rarely need breaking a wall.",
        accent: ".42,.58,.22",
        heroButtons: [btn(`${APP}/astrologers?filter=Vastu`, "chats-circle", "Talk to a Vastu expert"), btn(`${APP}/login?next=/tools/vastu-check`, "clipboard-text", "Vastu Check report", "btn-outline sv-btn-light")],
        faqs,
        body: [
            section("vastu-ways", "On AstroShrine", "Three ways to check your Vastu", "", cards([
                ["chats-circle", "Talk to a Vastu expert", "Chat or call astrologers who list Vastu as their expertise. Share your plan and photos and ask about your home, shop, office or a new plot.", `${APP}/astrologers?filter=Vastu`, "See Vastu experts"],
                ["clipboard-text", "Vastu Check report", "Answer simple questions about your home or factory and get a Vastu index, the faults found, remedies without demolition and zone mantras.", `${APP}/login?next=/tools/vastu-check`, "Start Vastu Check"],
                ["compass", "Vastu Chakra from your plan", "Upload a plot or floor plan, mark its boundary and north, and see the 16-zone Vastu Chakra with cuts and extensions.", `${APP}/login?next=/tools/vastu`, "Open Vastu Chakra"],
            ])),
            section("vastu-prepare", "Before you start", "What to keep ready", "A good online consultation needs a few things from you. None of them needs a professional survey.", steps([
                ["Your floor plan", "An architect's plan, or a neat sketch to scale with every room, door and window."],
                ["The north direction", "Stand at the centre of the home with a phone compass and mark north on the plan."],
                ["Room use", "Where you cook, sleep, work, keep money and store water, and where the main door, toilets and stairs are."],
                ["Your question", "What you want help with: sleep, money, studies, relationships, business, or buying a new place."],
            ])),
            section("vastu-zones", "Vastu Chakra", "The 16 zones at a glance", "Each direction around the centre of a home has a theme in Vastu. A consultant checks what sits in each one and whether it suits it.",
                `<div class="sv-zones">${ZONES.map(([k, name, theme]) => `<div><b>${k}</b><small>${name}</small><span>${theme}</span></div>`).join("")}</div>`),
            section("vastu-remedies", "Remedies", "Fixes that rarely need demolition", "", cards([
                ["arrows-out-cardinal", "Move, don't break", "Shifting the bed, desk, cash box, dustbin or heavy furniture into the zone that suits it."],
                ["palette", "Colours &amp; elements", "Using the colour and element of a zone (green for east, red for south-east, white or metal for west) to balance it."],
                ["bounding-box", "Strips &amp; markers", "Metal strips or markers to correct a zone that cannot be moved, such as a toilet or a kitchen."],
                ["hands-praying", "Zone mantras", "A mantra for the devta of a troubled zone, said or played as a daily practice."],
            ]) + cta("Have a Vastu question?", "Talk to a Vastu expert now and see their rate before you start.", [btn(`${APP}/astrologers?filter=Vastu`, "chats-circle", "Talk to a Vastu expert"), btn(`${APP}/login?next=/tools/vastu-check`, "clipboard-text", "Vastu Check report", "btn-outline")])),
        ].join("\n\n"),
    });
}

// ─── Vedic healers ────────────────────────────────────────────────────────────────────
{
    const PUJAS = [
        ["maha-mrityunjay-puja", "Maha Mrityunjay Puja", "Chanting of the Mahamrityunjaya mantra by Vedic pundits, traditionally for protection and long life."],
        ["parthiv-rudrabhishek", "Parthiv Rudrabhishek", "Abhishek of a hand-made Parthiv Shivling, for peace and the grace of Mahadev."],
        ["navgrah-shanti-puja", "Navagraha Shanti", "Puja for the nine grahas, when the chart shows several planets under stress."],
        ["shani-shanti-puja", "Shani Shanti Puja", "Traditional puja during Sade Sati, Dhaiya or a hard Shani dasha."],
        ["chandra-shanti-puja", "Chandra Shanti Puja", "For a troubled Moon in the chart, traditionally linked with the mind and emotions."],
        ["durga-saptashati-path", "Durga Saptashati Path", "Recitation of the 700 verses of the Devi Mahatmya, for strength and protection."],
    ];
    const known = new Set(readFileSync(join(ROOT, "sitemap.xml"), "utf8").match(/\/pujas\/[a-z0-9-]+/g) ?? []);
    const pujas = PUJAS.filter(([slug]) => known.has(`/pujas/${slug}`));
    const faqs = [
        ["What is Vedic healing?", "Vedic healing is the traditional Indian way of seeking peace and balance through mantra, puja, daan (charity), fasting, gemstones and Rudraksha, chosen by reading the birth chart. On AstroShrine it means talking to Vedic astrologers about remedies (upay) and booking pujas done by Vedic pundits."],
        ["Can Vedic remedies cure an illness?", "No. Mantra, puja and other remedies are spiritual practices that many people find calming and meaningful. They do not treat or cure any disease and must never replace a doctor, medicine or therapy. Keep following your doctor's advice."],
        ["How does an astrologer choose a remedy?", "By reading your Kundli: which graha is weak or troubled, which dasha is running, and what you are going through. The remedy then matches that graha, for example a mantra, a day of fasting, a daan or a puja."],
        ["Do I have to buy a gemstone or book a puja?", "No. Many remedies cost nothing: a daily mantra, a small daan, a habit to change. A good astrologer explains what a remedy is for and leaves the choice to you."],
        ["Can I watch the puja done for me?", "Yes. Pujas at Shri Mahakal Dham booked through AstroShrine are performed by Vedic pundits in your name and gotra, with live video."],
        ["Is a Vedic remedy guaranteed to work?", "No. Results differ from person to person and nothing is guaranteed. Remedies are best seen as a way to bring focus, faith and calm to a hard time."],
    ];
    PAGES.push({
        path: "/vedic-healers",
        title: "Vedic Healers: Mantra, Puja and Remedies with Vedic Astrologers | AstroShrine",
        description: "Vedic healing on AstroShrine: talk to Vedic astrologers about remedies (upay) for your chart, and book pujas like Maha Mrityunjay and Rudrabhishek done by Vedic pundits, with live video.",
        kicker: "Vedic remedies &bull; Upay",
        h1: "Vedic Healers",
        sub: "Mantra, puja, daan and Rudraksha, chosen from your birth chart by Vedic astrologers and performed by Vedic pundits: traditional support for peace of mind in hard times.",
        accent: ".80,.36,.14",
        heroButtons: [btn(`${APP}/astrologers?filter=Vedic`, "chats-circle", "Talk to a Vedic astrologer"), btn("/pujas", "flame", "Book a puja", "btn-outline sv-btn-light")],
        faqs,
        body: [
            `<section class="sv-sec"><div class="sv-notice"><i class="ph ph-first-aid-kit" aria-hidden="true"></i><p><b>Remedies go alongside medical care, never instead of it.</b> Vedic remedies are spiritual practices. They do not diagnose, treat or cure any illness. If you are unwell, see a doctor and keep to your treatment.</p></div></section>`,
            section("heal-paths", "On AstroShrine", "How Vedic healing works here", "", cards([
                ["chats-circle", "Consult a Vedic astrologer", "Share your birth details and what you are going through. The astrologer reads your chart and dasha and suggests remedies (upay) that fit.", `${APP}/astrologers?filter=Vedic`, "See Vedic astrologers"],
                ["flame", "Puja by Vedic pundits", "Book a puja at Shri Mahakal Dham, done in your name and gotra, and watch it on live video.", "/pujas", "See all pujas"],
                ["hands-praying", "Mantra &amp; daily practice", "A mantra, a day of fasting or a small daan for the graha that needs care: remedies that cost nothing and fit into your day.", `${APP}/astrologers?filter=Vedic`, "Ask about your upay"],
                ["diamond", "Rudraksha &amp; gemstones", "Certified Rudraksha and ratna from AstroGems, worn only after a chart check.", "https://astrogems.astroshrine.in", "Visit AstroGems"],
            ])),
            pujas.length ? section("heal-pujas", "Pujas", "Pujas people often book for peace and protection", "Performed by Vedic pundits at Shri Mahakal Dham. Each page explains the puja, its vidhi and what it is traditionally done for.", cards(pujas.map(([slug, name, text]) => ["flame", name, text, `/pujas/${slug}`, "Read more"]))) : "",
            section("heal-steps", "How it works", "From your chart to your remedy", "", steps([
                ["Share your birth details", "Date, time and place of birth make your Kundli, free in the app."],
                ["Talk to a Vedic astrologer", "Explain what you are facing. See the rate before you start the chat or call."],
                ["Get a remedy that fits", "A mantra, daan, fast, puja or Rudraksha, with what it is for and how to do it."],
                ["Do it with faith, at your pace", "Do it yourself, or book the puja to be done by pundits, and keep any medical treatment going."],
            ]) + cta("Looking for a remedy for your chart?", "Talk to a Vedic astrologer, or book a puja done by Vedic pundits.", [btn(`${APP}/astrologers?filter=Vedic`, "chats-circle", "Talk to a Vedic astrologer"), btn("/pujas", "flame", "Book a puja", "btn-outline")])),
        ].filter(Boolean).join("\n\n"),
    });
}

for (const p of PAGES) writeFileSync(join(ROOT, `${p.path.slice(1)}.html`), page(p));

// ─── sitemap ──────────────────────────────────────────────────────────────────────────
const sitemapFile = join(ROOT, "sitemap.xml");
let sitemap = readFileSync(sitemapFile, "utf8");
const today = new Date().toISOString().slice(0, 10);
const missing = PAGES.map(p => p.path).filter(p => !sitemap.includes(`<loc>${SITE}${p}</loc>`));
if (missing.length) {
    const anchor = `  <url>\n    <loc>${SITE}/panchang</loc>`;
    if (!sitemap.includes(anchor)) throw new Error("sitemap.xml: /panchang entry not found, add the service pages by hand");
    sitemap = sitemap.replace(anchor, missing.map(p => `  <url>\n    <loc>${SITE}${p}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.8</priority>\n  </url>\n`).join("") + anchor);
    writeFileSync(sitemapFile, sitemap);
}
console.log(`services: wrote ${PAGES.length} pages, ${missing.length} new sitemap entries`);
