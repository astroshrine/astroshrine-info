// Best Astrology App in India: landing page for "astrology app in India" and "best astrology app in India". Built by
// tools/make-service-pages.mjs. The comparison uses only what each app's own Google Play listing says. When you recheck
// the listings, update PLAY_ROWS, CHECKED and MODIFIED together.
const CHECKED = "28 December 2026";
const MODIFIED = "2026-12-28";
const play = id => `https://play.google.com/store/apps/details?id=${id}`;
/** [app, Play id, installs, rating, reviews, who answers, new-user offer, languages named in the listing]; most installs first. */
const PLAY_ROWS = [
    ["Astrotalk", "com.astrotalk", "10 crore+", "4.6", "17.8 lakh", "Astrologers", "First chat or call session free", "Not listed"],
    ["AstroSage Kundli", "com.ojassoft.astrosage", "5 crore+", "4.3", "11.5 lakh", "AI and astrologers", "Kundli, matching and Panchang free; shows ads", "9, including Hindi, English, Tamil and Bengali"],
    ["Astroyogi", "com.netway.phone.advice", "1 crore+", "4.8", "1.75 lakh", "Astrologers, with AI reports", "First chat free", "Not listed"],
    ["InstaAstro", "com.instaastro.onlineastrology", "1 crore+", "4.7", "1.18 lakh", "Astrologers", "First chat or call for ₹1", "Hindi and English"],
    ["Astro99", "com.digi.dost", "1 crore+", "4.3", "1.05 lakh", "AI only", "Not stated", "Hindi and English"],
    ["Reva", "in.mohalla.reva", "1 crore+", "4.4", "26,600", "AI only", "Not stated", "Hindi and English"],
    ["Kundli in Hindi (Clickastro)", "com.clickastro.horoscope.hindi", "50 lakh+", "4.3", "22,900", "Software reports", "Free horoscope in Hindi", "Hindi"],
    ["AstroLokal", "com.astrolokal.astrology", "50 lakh+", "4.5", "21,800", "Astrologers", "First consultation for ₹20", "You choose one in the app; not named"],
    ["Horocosmo", "com.astroarunpandit.horocosmo", "10 lakh+", "4.5", "13,800", "Astrologers", "Not stated", "\"Multi-language\"; not named"],
    ["Melooha", "com.melooha.app", "10 lakh+", "4.3", "12,400", "AI only", "Daily horoscope free", "Not listed"],
    ["AstroChat", "com.peoplegroup.astrouser", "10 lakh+", "4.6", "11,000", "Astrologers", "First chat free", "Not listed"],
    ["AstroShrine (ours)", "com.astroshrine", "10,000+", "4.1", "56", "Astrologers and AI, kept separate", "10 AI questions free every day", "12, including Hindi and English"],
];
/** [question, first choice(s) to look at, why]; each reason comes from PLAY_ROWS or the listing. */
const NEED_ROWS = [
    ["The most used app", "Astrotalk", "10 crore+ installs and 17.8 lakh reviews, the most in this list"],
    ["The highest Play rating", "Astroyogi", "4.8 from 1.75 lakh reviews"],
    ["A free first chat with an astrologer", "Astrotalk, Astroyogi, AstroChat", "All three listings offer new users a free first session"],
    ["A low-cost first consultation", "InstaAstro, AstroLokal", "₹1 and ₹20 for the first one"],
    ["A detailed free Kundli", "AstroSage Kundli", "All 16 divisional charts, KP, Lal Kitab and Varshfal"],
    ["A Kundli report in Hindi", "Kundli in Hindi (Clickastro)", "Made only for Hindi"],
    ["AI answers only", "Astro99, Reva, Melooha", "No human astrologers in their listings"],
    ["Astrologers and temple pujas in many languages", "AstroShrine (ours)", "12 languages, with pujas at Shri Mahakal Dham"],
];
const needTable = `<div class="gc-table-wrap" tabindex="0" role="region" aria-label="Which astrology app to look at for each need">
        <table class="gc-table">
            <thead><tr><th scope="col">You want</th><th scope="col">Look at</th><th scope="col">Why</th></tr></thead>
            <tbody>
                ${NEED_ROWS.map(([need, app, why]) => `<tr><td>${need}</td><td><strong>${app}</strong></td><td>${why}</td></tr>`).join("\n                ")}
            </tbody>
        </table>
    </div>`;
const compareTable = `<div class="gc-table-wrap" tabindex="0" role="region" aria-label="Twelve astrology apps compared">
        <table class="gc-table">
            <thead><tr><th scope="col">App</th><th scope="col">Installs</th><th scope="col">Play rating</th><th scope="col">Who answers</th><th scope="col">Free or trial offer</th><th scope="col">Languages</th></tr></thead>
            <tbody>
                ${PLAY_ROWS.map(([app, id, installs, rating, reviews, who, offer, langs]) => `<tr><td><a href="${play(id)}" target="_blank" rel="noopener${id === "com.astroshrine" ? "" : " nofollow"}">${app}</a></td><td>${installs}</td><td>${rating} (${reviews} reviews)</td><td>${who}</td><td>${offer}</td><td>${langs}</td></tr>`).join("\n                ")}
            </tbody>
        </table>
    </div>`;

export default ({ SITE, APP, PLAY, GEMS, btn, btnLight, btnOutline, cards, steps, prose, notice, section }) => ({
    order: 1,
    path: "/best-astrology-app-india",
    nav: "Best Astrology App in India",
    icon: "device-mobile",
    title: "Best Astrology App in India (2027): 12 Apps Compared",
    description: "Compare 12 astrology apps in India for 2027: Astrotalk, AstroSage, Astroyogi, InstaAstro, AstroShrine and more, by rating, free chat, AI and languages.",
    kicker: "Astrology app &bull; India",
    h1: "Best astrology app in India 2027: 12 apps compared",
    sub: "Ratings, free offers and languages side by side, with a pick for each need and six checks to make before you pay. We make one of these apps, and we say so.",
    accent: ".86,.55,.12",
    heroButtons: [btn(`${APP}/astrologers`, "chats-circle", "See astrologers and rates"), btnLight(PLAY, "download-simple", "Get the Android app")],
    extraLd: [
        { "@type": "Article", headline: "Best astrology app in India 2027: 12 apps compared", datePublished: "2026-12-19", dateModified: MODIFIED, mainEntityOfPage: `${SITE}/best-astrology-app-india`, author: { "@type": "Organization", name: "AstroShrine", url: `${SITE}/` }, publisher: { "@type": "Organization", name: "AstroShrine", url: `${SITE}/` } },
        { "@type": "MobileApplication", name: "AstroShrine", operatingSystem: "Android, Web", applicationCategory: "LifestyleApplication", url: `${SITE}/`, installUrl: PLAY, offers: { "@type": "Offer", price: "0", priceCurrency: "INR" } },
    ],
    intro: [
        "<strong>Short answer:</strong> the best astrology app in India depends on what you need. <strong>Astrotalk</strong> is the most installed, and <strong>Astroyogi</strong> has the highest Google Play rating of the 12 apps here. <strong>AstroSage</strong> suits people who want detailed free charts. For a free first chat, look at Astrotalk, Astroyogi or <strong>AstroChat</strong>. For AI answers, look at <strong>Astro99</strong>, <strong>Reva</strong> or <strong>Melooha</strong>.",
        "<strong>AstroShrine is our own app</strong>, and it is the smallest one here. So we do not hand out ranks: the table shows what each app's Google Play listing says, with the most installed app first and ours last.",
        `<small>All 12 Google Play India listings checked on ${CHECKED}. No app paid to be here. Ratings, installs and offers change, so check the listing before you install.</small>`,
    ],
    body: [
        section("best-app-need", "Quick picks", "Which astrology app is best for your need?", "Find your need in the first column, then check the full comparison below.", needTable),
        section("best-app-compare", "Side by side", "Top 12 astrology apps in India compared", "The biggest differences are who answers you, what you can try first, and the languages.", compareTable + prose(["\"Not listed\" and \"not stated\" mean the Play listing does not say. The app may still offer it, so look inside before you decide. 1 crore is 10 million, and 1 lakh is 100,000."])),
        section("best-app-pick", "App by app", "What each app is good for, and what to check", "Taken from each app's own listing, in the same order as the table.", prose([], [
            ["Astrotalk: a large, well-known app", ["Astrotalk has more installs and reviews than any other app here. Its listing offers chat, calls, live sessions, a free first session and a free Kundli, across Vedic, KP, Nadi, Lal Kitab, tarot and more. <strong>Check:</strong> the per-minute rate, because you recharge a wallet after the free session."]],
            ["AstroSage Kundli: detailed charts and self-study", ["AstroSage lists all 16 divisional charts, KP, Lal Kitab, Varshfal and a choice of ayanamsa, which suits students of jyotish. It has both AI and human astrologers. <strong>Check:</strong> whether you are talking to the AI or a person, and expect ads in the free app."]],
            ["Astroyogi: a free first chat with an astrologer", ["Astroyogi has the highest Play rating of the 12 and lists more than 5,000 astrologers. The first chat is free for new users. <strong>Check:</strong> the rate for the second session, since consultations are charged per minute."]],
            ["InstaAstro: a first session for ₹1", ["The first chat or call costs ₹1. The listing also has free tarot, numerology, and Hindu and Jain Panchang. <strong>Check:</strong> the per-minute charge that applies after the first session."]],
            ["Astro99: several AI astrologers", ["Astro99 offers six AI characters for subjects such as love, career and marriage, in Hindi and English. <strong>Check:</strong> remember that the named gurus are AI, not people."]],
            ["Reva: one simple AI chat", ["Reva is a single AI astrologer that reads your Vedic kundli and chats in Hindi or English. <strong>Check:</strong> what stays free, because the listing mentions in-app purchases but gives no prices in its description."]],
            ["Kundli in Hindi by Clickastro: a report to read", ["This app prepares a horoscope in Hindi with dasha, dosha, matching and Panchang. <strong>Check:</strong> which parts of the report are free. Its listing does not offer a live astrologer."]],
            ["AstroLokal: a ₹20 first consultation", ["AstroLokal connects you to astrologers by call and chat, and says each one passes three rounds of screening. <strong>Check:</strong> the rate after the first ₹20 consultation."]],
            ["Horocosmo: astrologers with transit and yoga tools", ["Horocosmo, from AstroArunPandit, lists a Kundli, a transit chart, a Raj Yog calculator and Panchang beside its astrologers. <strong>Check:</strong> the price and your language inside the app, as the listing names neither."]],
            ["Melooha: AI reports", ["Melooha answers questions with AI and prepares career, health, relationship and marriage reports. The daily horoscope is free. <strong>Check:</strong> the price of a report before you open one, and see a doctor for any health question."]],
            ["AstroChat: a free first chat, with tarot", ["AstroChat comes from People Interactive. It offers a free first chat, a free Kundli and matching, and free daily tarot. It lists more than 2,000 astrologers. <strong>Check:</strong> the per-minute rate for the next chat."]],
            ["AstroShrine: one app in your own language", ["AstroShrine, our app, works in 12 languages and shows each astrologer's per-minute price before you start. The same account has your free Kundli, the AI Astrologer and pujas with photo and video proof. <strong>Check:</strong> it is new, with only 56 reviews so far, so try the free parts first."]],
        ])),
        section("best-app-checks", "Your checklist", "What separates a careful astrology app from a careless one", "Six things you can verify before spending a rupee.", cards([
            ["seal-check", "Real, checked astrologers", "A profile should show the person's method (Vedic, KP, Lal Kitab, Nadi, tarot), experience and languages, and say how astrologers are screened before they can take consultations."],
            ["currency-inr", "The price before the session", "The per-minute rate should be on screen before a chat or call begins, with a wallet you top up yourself. If you cannot find the rate, leave."],
            ["calculator", "Correct Vedic calculations", "Indian astrology uses the sidereal zodiac, usually with the Lahiri ayanamsa. An app that quietly uses the tropical zodiac may give you a different rashi from the one your family knows."],
            ["translate", "Your own language", "Reading a dasha explanation in the language you think in matters more than any feature. Check both the app and the astrologers' languages."],
            ["lock-key", "Privacy of birth details", "Your date, time and place of birth are personal. Look for a privacy policy you can read and a way to delete your account from inside the app."],
            ["scales", "Guidance, not pressure", "Astrology can help you reflect on timing and choices. It cannot guarantee outcomes. Be wary of any app or astrologer who frightens you into buying something."],
        ])),
        section("best-app-ai", "AI or a person", "Should you choose an AI astrology app or a real astrologer?", "They do different jobs, and a good app tells you which one is answering.", prose([], [
            ["When AI is enough", ["AI suits quick questions at any hour: what a dasha means, which house a planet sits in, or how today's Panchang reads. You can ask the same thing twice without feeling awkward. It can also sound sure when it is wrong, so check the chart it is reading from."]],
            ["When a person is better", ["A marriage decision, a family matter or a long story needs someone who can ask you questions back. Choose an astrologer whose method, experience and language are shown, and keep the first session short."]],
            ["How to spot which one you have", ["Read the profile. If it answers within a second at any time of day and has a name but no experience or per-minute rate, it may be AI. When an app does not make this clear, ask its support team before you pay."]],
        ])),
        section("best-app-features", "What to expect", "Free tools and paid consultations are different things", "A good app is honest about which is which.", prose([
            "Most of what a kundli needs is calculation, and calculation can be free. Your birth chart, planet positions, the dasha timeline and Kundli matching are computed from your birth details, so there is little reason to pay for a basic chart.",
            "Paid time with a person is different. An astrologer's attention, experience and judgement is the part you are actually buying, which is why the rate and the astrologer's background should be visible up front.",
        ], [
            ["Why two apps can read the same chart differently", [
                "Vedic astrology has several schools, and astrologers weigh the same chart differently. One may lean on the Vimshottari dasha, another on KP sub-lords or transits. A second opinion is normal and healthy. It does not mean one of them is cheating, and it does not mean the chart is wrong.",
            ]],
            ["What no app can do", [
                "No app can promise a marriage date, a job offer or a cure. Astrology is a traditional system of interpretation, not an established science, and its results are not guaranteed. Treat it as one input into your decisions, next to your own judgement and, for health, money or legal questions, qualified professionals.",
            ]],
        ])),
        section("best-app-astroshrine", "AstroShrine", "What AstroShrine offers, set against the checklist", "Judge it the same way you would judge any other app.", cards([
            ["chats-circle", "Chat and call astrologers", "Chat from ₹5 and calls from ₹6 a minute, with the per-minute rate shown before you start and a wallet you top up. Astrologers join through an onboarding check, and profiles show expertise, languages and live Online / Busy status.", `${APP}/astrologers`, "Browse astrologers"],
            ["circles-three-plus", "Free Kundli and matching", "Ascendant and all 16 divisional charts, planet positions, Vimshottari dasha, transits, KP Prashna, Guna Milan matching and a PDF report. Needs a free account.", `${APP}/login?next=/kundli`, "Make my Kundli"],
            ["sun-horizon", "Daily rashifal", "Rashifal for all 12 rashis, with the Moon's transit for the day and a lucky colour and number panel.", "/horoscope", "Aaj ka rashifal"],
            ["calendar-dots", "Panchang", "Tithi, nakshatra, yoga, karana, Rahu Kaal and Abhijit Muhurat for 20 Indian cities, on the sidereal Lahiri system.", "/panchang", "Today's Panchang"],
            ["sparkle", "AI Astrologer", "Instant answers 24x7, clearly marked as AI and kept separate from the human astrologers.", `${APP}/login?next=/ai-astrologers`, "Try the AI Astrologer"],
            ["flame", "Pujas and more", "Pujas at Shri Mahakal Dham, a gemstone and Rudraksha store, and tools for numerology, tarot, palm reading and Vastu in the same account.", "/pujas", "See all pujas"],
        ]) + notice("translate", "The AstroShrine app and website work in 12 languages: Hindi, English, Bengali, Marathi, Gujarati, Punjabi, Odia, Assamese, Tamil, Telugu, Kannada and Malayalam. You can also filter astrologers by the language they speak.")),
        section("best-app-method", "How we compared", "How we made this list, and its limits", "So you can judge it for yourself.", prose([
            `On ${CHECKED} we searched Google Play India for phrases such as "astrology", "kundli" and "talk to astrologer". From the results we took 11 widely installed apps made for Indian astrology, each with 10 lakh or more installs, and added our own app, which is much smaller. Installs, ratings and review counts are the ones Google Play showed that day.`,
            "We did not pay for a session on every app, so we do not claim that one app's astrologers are more accurate than another's. This is not a list of every astrology app either: some large global apps, such as Co-Star, are built around Western astrology and are left out.",
            "If you work on one of these apps and a detail has changed, write to us and we will correct it.",
        ])),
        section("best-app-start", "Try it your way", "A sensible way to test any app, ours included", "", steps([
            ["Start with the free part", "Enter your birth details and read your kundli. Check that the rashi and lagna match what your family already knows."],
            ["Look before you pay", "Open an astrologer's profile. Read their expertise and languages, and note the per-minute rate."],
            ["Keep the first session short and specific", "Ask one clear question. See whether the answer is clear, reasoned and calm. That tells you more than any ranking."],
            ["Set your own limit", "Top up a small amount at first. You are in control of the wallet, not the app."],
        ])),
    ],
    examples: {
        kicker: "In practice",
        h2: "Three people, three ways of choosing an app",
        lead: "Illustrative situations, not real customer stories.",
        items: [
            ["Say Rohit, 31, Indore", "He wants a second look at a kundli matching before his sister's rishta. He makes his sister's kundli for free, compares the Guna Milan score, and only then picks a Hindi-speaking astrologer to talk through what a lower score in one koota actually means."],
            ["Say Meenakshi, 45, Coimbatore", "She is more comfortable in Tamil. She filters astrologers by language, reads three profiles, and chooses one whose rate and expertise suit a single question about a business partnership. She treats the answer as one view among several."],
            ["Say Imran, 24, Lucknow", "He is curious but sceptical. He reads his free kundli and the day's panchang, tries the AI Astrologer, and spends nothing on paid sessions. For him, that is a perfectly good way to use an astrology app."],
        ],
    },
    cta: {
        title: "Check it against the six points yourself",
        text: "Open the astrologer list, see the rates and languages, and make your free Kundli. Nothing here needs you to decide today.",
        buttons: [btn(`${APP}/astrologers`, "chats-circle", "Browse astrologers"), btnOutline(`${APP}/login?next=/kundli`, "circles-three-plus", "Free Kundli")],
    },
    faqs: [
        ["Which is the best astrology app in India in 2027?", "It depends on your need. Among the 12 apps compared here, Astrotalk has the most installs, Astroyogi has the highest Google Play rating, and AstroSage lists the most detailed free charts. AstroShrine, our own app, combines astrologers, a free Kundli, an AI astrologer and pujas in 12 languages."],
        ["Which are the top 5 astrology apps in India by installs?", "Among the apps we compared, Astrotalk (10 crore+) and AstroSage Kundli (5 crore+) lead on Google Play. Astroyogi, InstaAstro, Astro99 and Reva each show 1 crore+, and Astroyogi has the most reviews of those four. Installs show popularity, not accuracy."],
        ["Which astrology app gives a free chat with an astrologer?", "The Play listings of Astrotalk, Astroyogi and AstroChat offer new users a free first session. InstaAstro starts at ₹1 and AstroLokal at ₹20. After that, you normally pay per minute. AstroShrine gives 10 free AI questions a day, with chat from ₹5 and calls from ₹6 a minute."],
        ["Which is the best AI astrology app?", "Astro99, Reva and Melooha are AI-only apps, and Astro99 has the most reviews of the three. AstroSage and AstroShrine offer both AI and human astrologers. Whichever you use, treat an AI answer as general guidance."],
        ["Which astrology app is genuine?", "Look for astrologers with a visible method, experience and languages, a per-minute price shown before you start, a readable privacy policy, and no fear-based selling. If someone guarantees a result or frightens you into a costly remedy, stop the session."],
        ["Which astrology app works in Hindi and other Indian languages?", "AstroShrine works in 12 languages: Hindi, English, Bengali, Marathi, Gujarati, Punjabi, Odia, Assamese, Tamil, Telugu, Kannada and Malayalam. AstroSage lists nine languages. InstaAstro, Astro99 and Reva list Hindi and English."],
    ],
    outro: {
        kicker: "The short version",
        h2: "Choose an app the way you would choose a doctor's clinic or a jeweller",
        text: [
            "Look for visible credentials, a price you are told in advance, and people who explain instead of frighten. If an app passes those tests, the rest is personal: your language, your style, the kind of question you have.",
            "AstroShrine is one option that tries to meet them, and the free kundli is a low-risk way to see whether it suits you. Whichever app you pick, keep the decision with yourself.",
        ],
    },
    seo: {
        primary: "best astrology app in India",
        secondary: ["astrology app in India", "astrology app India", "online astrology app", "best Vedic astrology app", "top 10 astrology app in India", "best free astrology app in India", "best AI astrology app", "astrology app with astrologers", "kundli app India", "Hindi astrology app"],
        longtail: ["how to choose an astrology app in India", "which astrology app is genuine", "astrology app with free kundli and matching", "astrology chat app in Hindi", "astrology app per minute rate"],
        hashtags: ["#BestAstrologyAppIndia", "#AstrologyApp", "#AstroShrine", "#VedicAstrology", "#FreeKundli", "#OnlineAstrologer", "#Rashifal", "#KundliMatching"],
        images: [
            { placement: "Hero", prompt: "Premium editorial photograph of an Indian young adult in a warm evening living room holding a smartphone showing a kundli chart, brass diya and marigold on the table, soft golden light, realistic photography, shallow depth of field, no text", alt: "Young Indian man reading his kundli on a smartphone beside a brass diya", ratio: "16:9" },
            { placement: "After the checklist section", prompt: "Flat-lay editorial photograph of a hand-drawn Indian kundli chart on handmade paper, a phone, a notebook with a checklist, a small brass Ganesha, warm natural light, premium Indian spiritual aesthetic, no text", alt: "Kundli chart, phone and checklist on a wooden table", ratio: "4:3" },
            { placement: "Before the FAQs", prompt: "Realistic photograph of an Indian woman in a cotton saree chatting on her phone near a window with a tulsi plant, calm and thoughtful mood, soft daylight, editorial style", alt: "Woman using an astrology app on her phone near a tulsi plant", ratio: "3:2" },
        ],
    },
});
