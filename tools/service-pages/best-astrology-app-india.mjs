// Best Astrology App in India: landing page for "best astrology app in India". Built by tools/make-service-pages.mjs.
export default ({ SITE, APP, PLAY, GEMS, btn, btnLight, btnOutline, cards, steps, prose, notice, section }) => ({
    order: 1,
    path: "/best-astrology-app-india",
    nav: "Best Astrology App in India",
    icon: "device-mobile",
    title: "Best Astrology App in India: How to Choose | AstroShrine",
    description: "Which is the best astrology app in India? Six checks to judge any app before you pay: real astrologers, price first, correct Vedic maths, language, privacy.",
    kicker: "Astrology app &bull; India",
    h1: "The best astrology app in India: six checks to make before you pay anyone",
    sub: "Every app says it is the best. Here is how to judge one yourself, and where AstroShrine stands against those checks.",
    accent: ".86,.55,.12",
    heroButtons: [btn(`${APP}/astrologers`, "chats-circle", "See astrologers and rates"), btnLight(PLAY, "download-simple", "Get the Android app")],
    extraLd: [{ "@type": "MobileApplication", name: "AstroShrine", operatingSystem: "Android, Web", applicationCategory: "LifestyleApplication", url: `${SITE}/`, offers: { "@type": "Offer", price: "0", priceCurrency: "INR" } }],
    intro: [
        "Rohit, 31, from Indore, typed \"best astrology app in India\" into Google one night before his sister's rishta talks. He downloaded the first three results, got three different answers about the same kundli, and a bill he had not expected on one of them. He ended up less sure than when he started.",
        "That is the real problem with this search. Lists of \"top 10 apps\" are usually rankings built on ads, not on how the app behaves when you actually use it. There is no neutral scoreboard, and we will not pretend to be one.",
        "So this page does something more useful: it gives you a checklist you can apply to any astrology app in a few minutes, and then shows what AstroShrine offers against it, so you can decide for yourself.",
    ],
    body: [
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
            ["chats-circle", "Chat and call astrologers", "From ₹10 a minute, with the per-minute rate shown before you start and a wallet you top up. Astrologers join through an onboarding check, and profiles show expertise, languages and live Online / Busy status.", `${APP}/astrologers`, "Browse astrologers"],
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
        ["Which is the best astrology app in India?", "There is no neutral ranking, and any app that claims to be number one is marketing. The best app is the one that passes your checks: verified astrologers, the price shown first, correct Vedic calculations, your language and clear privacy. AstroShrine is built around those points, and you can test it before paying."],
        ["Is AstroShrine free to use?", "Your Kundli, Kundli matching, daily rashifal and Panchang are free, with a free account for the Kundli. Chat and calls with astrologers are paid per minute from your wallet, starting at ₹10 a minute, and you see each rate before you begin."],
        ["Are the astrologers on AstroShrine real people?", "Yes. Astrologers go through an onboarding check, and each profile shows their expertise, languages and live status. The AI Astrologer is clearly marked as AI and is separate from the human astrologers."],
        ["Does AstroShrine use Vedic (sidereal) astrology?", "Yes. Kundli, rashifal and Panchang use the sidereal zodiac with the Lahiri ayanamsa, the standard in India, so your rashi is your Moon sign."],
        ["Is my birth data private?", "Birth details are used to make your charts and are not sold. The privacy policy is on this website, and you can delete your account from inside the app."],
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
        secondary: ["astrology app India", "online astrology app", "best Vedic astrology app", "astrology app with astrologers", "kundli app India", "Hindi astrology app"],
        longtail: ["how to choose an astrology app in India", "which astrology app is genuine", "astrology app with free kundli and matching", "astrology chat app in Hindi", "astrology app per minute rate"],
        hashtags: ["#BestAstrologyAppIndia", "#AstrologyApp", "#AstroShrine", "#VedicAstrology", "#FreeKundli", "#OnlineAstrologer", "#Rashifal", "#KundliMatching"],
        images: [
            { placement: "Hero", prompt: "Premium editorial photograph of an Indian young adult in a warm evening living room holding a smartphone showing a kundli chart, brass diya and marigold on the table, soft golden light, realistic photography, shallow depth of field, no text", alt: "Young Indian man reading his kundli on a smartphone beside a brass diya", ratio: "16:9" },
            { placement: "After the checklist section", prompt: "Flat-lay editorial photograph of a hand-drawn Indian kundli chart on handmade paper, a phone, a notebook with a checklist, a small brass Ganesha, warm natural light, premium Indian spiritual aesthetic, no text", alt: "Kundli chart, phone and checklist on a wooden table", ratio: "4:3" },
            { placement: "Before the FAQs", prompt: "Realistic photograph of an Indian woman in a cotton saree chatting on her phone near a window with a tulsi plant, calm and thoughtful mood, soft daylight, editorial style", alt: "Woman using an astrology app on her phone near a tulsi plant", ratio: "3:2" },
        ],
    },
});
