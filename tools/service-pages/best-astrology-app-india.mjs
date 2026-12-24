// Best Astrology App in India: landing page for "astrology app in India" and "best astrology app in India". Built by
// tools/make-service-pages.mjs. The comparison uses only what each app's own Google Play listing says. When you recheck
// the listings, update PLAY_ROWS, CHECKED and MODIFIED together.
const CHECKED = "22 December 2026";
const MODIFIED = "2026-12-24";
const play = id => `https://play.google.com/store/apps/details?id=${id}`;
/** [app, Play id, installs, rating, reviews, who answers, new-user offer, languages named in the listing]; most installs first. */
const PLAY_ROWS = [
    ["Astrotalk", "com.astrotalk", "10 crore+", "4.6", "17.8 lakh", "Astrologers", "First chat or call session free", "Not listed"],
    ["AstroSage Kundli", "com.ojassoft.astrosage", "5 crore+", "4.3", "11.4 lakh", "AI and astrologers", "Kundli, matching and Panchang free; shows ads", "9, including Hindi, English, Tamil and Bengali"],
    ["Astroyogi", "com.netway.phone.advice", "1 crore+", "4.8", "1.77 lakh", "Astrologers, with AI reports", "First chat free", "Not listed"],
    ["InstaAstro", "com.instaastro.onlineastrology", "1 crore+", "4.7", "1.17 lakh", "Astrologers", "First chat or call for ₹1", "Hindi and English"],
    ["AstroShrine (ours)", "com.astroshrine", "10,000+", "4.1", "55", "Astrologers and AI, kept separate", "10 AI questions free every day", "12, including Hindi and English"],
];
const compareTable = `<div class="gc-table-wrap" tabindex="0" role="region" aria-label="Five astrology apps compared">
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
    title: "Best Astrology App in India (2026): 5 Apps Compared",
    description: "Looking for an astrology app in India? Compare Astrotalk, AstroSage, Astroyogi, InstaAstro and AstroShrine on ratings, free offers, languages and how they work.",
    kicker: "Astrology app &bull; India",
    h1: "Best astrology app in India: 5 apps compared, and how to choose",
    sub: "Ratings, free offers and languages side by side, then six checks to make before you pay anyone. We make one of these apps, and we say so.",
    accent: ".86,.55,.12",
    heroButtons: [btn(`${APP}/astrologers`, "chats-circle", "See astrologers and rates"), btnLight(PLAY, "download-simple", "Get the Android app")],
    extraLd: [
        { "@type": "Article", headline: "Best astrology app in India: 5 apps compared, and how to choose", datePublished: "2026-12-19", dateModified: MODIFIED, mainEntityOfPage: `${SITE}/best-astrology-app-india`, author: { "@type": "Organization", name: "AstroShrine", url: `${SITE}/` }, publisher: { "@type": "Organization", name: "AstroShrine", url: `${SITE}/` } },
        { "@type": "MobileApplication", name: "AstroShrine", operatingSystem: "Android, Web", applicationCategory: "LifestyleApplication", url: `${SITE}/`, installUrl: PLAY, offers: { "@type": "Offer", price: "0", priceCurrency: "INR" } },
    ],
    intro: [
        "<strong>Short answer:</strong> the best astrology app in India depends on what you need. <strong>Astrotalk</strong> has the most installs of the five apps here. <strong>AstroSage</strong> suits people who want detailed free charts. <strong>Astroyogi</strong> offers a free first chat, and <strong>InstaAstro</strong> a first session for ₹1. <strong>AstroShrine</strong> brings astrologers, a free Kundli, an AI astrologer and temple pujas together in 12 languages.",
        "AstroShrine is our own app, and it is the newest and smallest of the five. So we do not hand out ranks here: the table shows what each app's Google Play listing says, with the most installed app first.",
        `<small>Google Play listings checked on ${CHECKED}. Ratings, installs and offers change, so check the listing before you install.</small>`,
    ],
    body: [
        section("best-app-compare", "Side by side", "Five astrology apps in India compared", "All five offer a free Kundli and Kundli matching. The differences are in who answers you, what you can try first, and the languages.", compareTable + prose(["\"Not listed\" means the Play listing does not name its languages. The app may still support several, so look inside it."])),
        section("best-app-pick", "Pick by need", "Which astrology app should you choose?", "Start from the thing you want to do today.", prose([], [
            ["Astrotalk: for a large, well-known app", ["Astrotalk has more installs and reviews than the other four. Its listing offers chat, calls, live sessions and a free first session, across Vedic, KP, Nadi, Lal Kitab, tarot and more. After the free session you recharge a wallet."]],
            ["AstroSage Kundli: for detailed charts and self-study", ["AstroSage lists all 16 divisional charts, KP, Lal Kitab, Varshfal and a choice of ayanamsa, which suits students of jyotish. It also has AI and human astrologers. The free app carries ads."]],
            ["Astroyogi: for a free first chat with an astrologer", ["Astroyogi has the highest Play rating of the five and lists more than 5,000 astrologers. The first chat is free for new users, and later consultations are charged per minute."]],
            ["InstaAstro: for a low-cost first session", ["InstaAstro's first chat or call costs ₹1, and per-minute charges apply after that. It also lists free tarot, numerology, and Hindu and Jain Panchang."]],
            ["AstroShrine: for one app in your own language", ["AstroShrine works in 12 Indian languages and shows each astrologer's per-minute price before you start. The same account has your free Kundli, the AI Astrologer and pujas with photo and video proof. It is new, with few reviews so far, so try the free parts first."]],
        ])),
        section("best-app-checks", "Your checklist", "What separates a careful astrology app from a careless one", "Six things you can verify before spending a rupee.", cards([
            ["seal-check", "Real, checked astrologers", "A profile should show the person's method (Vedic, KP, Lal Kitab, Nadi, tarot), experience and languages, and say how astrologers are screened before they can take consultations."],
            ["currency-inr", "The price before the session", "The per-minute rate should be on screen before a chat or call begins, with a wallet you top up yourself. If you cannot find the rate, leave."],
            ["calculator", "Correct Vedic calculations", "Indian astrology uses the sidereal zodiac, usually with the Lahiri ayanamsa. An app that quietly uses the tropical zodiac may give you a different rashi from the one your family knows."],
            ["translate", "Your own language", "Reading a dasha explanation in the language you think in matters more than any feature. Check both the app and the astrologers' languages."],
            ["lock-key", "Privacy of birth details", "Your date, time and place of birth are personal. Look for a privacy policy you can read and a way to delete your account from inside the app."],
            ["scales", "Guidance, not pressure", "Astrology can help you reflect on timing and choices. It cannot guarantee outcomes. Be wary of any app or astrologer who frightens you into buying something."],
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
        ["Which is the best astrology app in India?", "It depends on your need. Among the five apps compared here, Astrotalk has the most installs, Astroyogi has the highest Google Play rating, and AstroSage has the most detailed free charts in its listing. AstroShrine, our own app, combines astrologers, a free Kundli, an AI astrologer and pujas in 12 languages."],
        ["Which astrology app is free in India?", "All five apps compared here are free to install and offer a free Kundli and matching. Talking to an astrologer is normally paid. Astrotalk and Astroyogi offer a free first session, InstaAstro starts at ₹1, and AstroShrine gives 10 free AI questions a day, with chat from ₹5 and calls from ₹6 a minute."],
        ["Which astrology app is genuine?", "Look for astrologers with a visible method, experience and languages, a per-minute price shown before you start, a readable privacy policy, and no fear-based selling. If someone guarantees a result or frightens you into a costly remedy, stop the session."],
        ["Which astrology app works in Hindi and other Indian languages?", "AstroShrine works in 12 languages: Hindi, English, Bengali, Marathi, Gujarati, Punjabi, Odia, Assamese, Tamil, Telugu, Kannada and Malayalam. AstroSage lists nine languages, and InstaAstro lists Hindi and English."],
        ["Are the astrologers on AstroShrine real people?", "Yes. Astrologers go through an onboarding check, and each profile shows their expertise, languages and live status. The AI Astrologer is clearly marked as AI and is separate from the human astrologers."],
        ["Can an astrology app guarantee results?", "No. Astrology is a traditional system of interpretation, not an established science, and no honest app or astrologer can guarantee a result. Use it for reflection alongside your own judgement."],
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
        secondary: ["astrology app in India", "astrology app India", "online astrology app", "best Vedic astrology app", "astrology app with astrologers", "kundli app India", "Hindi astrology app"],
        longtail: ["how to choose an astrology app in India", "which astrology app is genuine", "astrology app with free kundli and matching", "astrology chat app in Hindi", "astrology app per minute rate"],
        hashtags: ["#BestAstrologyAppIndia", "#AstrologyApp", "#AstroShrine", "#VedicAstrology", "#FreeKundli", "#OnlineAstrologer", "#Rashifal", "#KundliMatching"],
        images: [
            { placement: "Hero", prompt: "Premium editorial photograph of an Indian young adult in a warm evening living room holding a smartphone showing a kundli chart, brass diya and marigold on the table, soft golden light, realistic photography, shallow depth of field, no text", alt: "Young Indian man reading his kundli on a smartphone beside a brass diya", ratio: "16:9" },
            { placement: "After the checklist section", prompt: "Flat-lay editorial photograph of a hand-drawn Indian kundli chart on handmade paper, a phone, a notebook with a checklist, a small brass Ganesha, warm natural light, premium Indian spiritual aesthetic, no text", alt: "Kundli chart, phone and checklist on a wooden table", ratio: "4:3" },
            { placement: "Before the FAQs", prompt: "Realistic photograph of an Indian woman in a cotton saree chatting on her phone near a window with a tulsi plant, calm and thoughtful mood, soft daylight, editorial style", alt: "Woman using an astrology app on her phone near a tulsi plant", ratio: "3:2" },
        ],
    },
});
