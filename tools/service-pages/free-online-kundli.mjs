// Free Online Kundli: landing page for "free online kundli". Built by tools/make-service-pages.mjs.
export default ({ APP, PLAY, GEMS, TEMPLE, btn, btnLight, btnOutline, cards, steps, prose, notice, section, PUJAS, PUJA_CATS }) => ({
    order: 3,
    path: "/free-online-kundli",
    nav: "Free Online Kundli",
    icon: "circles-three-plus",
    title: "Free Online Kundli: Make Your Janam Kundli | AstroShrine",
    description: "Make a free online kundli with lagna, planet positions, Vimshottari dasha and Kundli matching. Learn why exact birth time matters and how to read the basics.",
    kicker: "Free Kundli &bull; Janam Kundli",
    h1: "Free Online Kundli: What Your Birth Chart Contains and Why Birth Time Matters",
    sub: "Your janam kundli is a map of the sky at the minute you were born. Here is how it is drawn, what each part means, and how to make one free.",
    accent: ".86,.55,.12",
    heroButtons: [btn(`${APP}/login?next=/kundli`, "circles-three-plus", "Make my free kundli"), btnLight(`${APP}/login?next=/kundli`, "heart", "Match two kundlis")],
    intro: [
        "Almost every Indian family has a story about a kundli. A pandit's handwritten scroll in a steel almirah, a chart pulled out when a rishta comes, an argument about whether the birth time on it was really 4:10 or 4:40. The chart is old, and the argument is not silly: a few minutes can change it.",
        "A kundli is a diagram that shows where the Sun, Moon and planets stood, measured against your birthplace and birth moment. Astrologers read it to talk about temperament, timing and tendencies. It does not predict a fixed fate, and it is not a scientifically validated way to forecast life events. It is a traditional framework many people use for reflection.",
        "Making the chart itself is just calculation. Software now does in a second what once took a pandit an afternoon with a panchang and tables. This page explains what the calculation produces, so that the free chart you generate makes sense to you.",
    ],
    body: [
        section("free-online-kundli-what", "The basics", "What a kundli is and what goes into making one",
            "Three facts decide the whole chart: date, time and place of birth.",
            prose([
                "A kundli (also called janam kundli, janam patri or birth chart) is drawn from the positions of nine grahas: Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn and the two lunar nodes, Rahu and Ketu. Vedic astrology uses the sidereal zodiac, which is fixed to the stars, so Vedic positions differ from the Western tropical ones by roughly 24 degrees (the ayanamsha, commonly Lahiri in India).",
                "Place matters because the sky looks different from Jaipur than from Chennai. Time matters because the horizon rotates through all twelve signs every day, about two hours per sign.",
            ], [
                ["Janam kundli, not a generic horoscope", [
                    "A newspaper horoscope speaks to one sign out of twelve. A kundli is calculated for one person. Two people born on the same day in the same city but an hour apart can have different lagnas, and so different charts.",
                ]],
            ])),
        section("free-online-kundli-time", "Birth time", "Why exact birth time changes the chart",
            "The Moon sign is forgiving. The lagna is not.",
            prose([
                "The Moon spends about two and a half days in a sign, so a small error in birth time usually leaves your rashi unchanged. The lagna (ascendant), the sign rising on the eastern horizon at birth, changes roughly every two hours, and the houses are counted from it. Shift the time and the whole house layout can move.",
                "If your hospital record says 11:55 pm and your family remembers 'around midnight', the date itself might flip. That is a real difficulty, not a trick. Where the time is uncertain, a careful astrologer may suggest rectification, a method of testing the time against known life events. Practitioners differ on how reliable it is, so treat its result as a best estimate.",
            ], [
                ["Where to find a reliable birth time", [
                    "A birth certificate, hospital discharge slip or the family's old janam patri are the best sources. Mother's memory comes next. Round numbers like 6:00 sharp are worth a second look.",
                ]],
            ])),
        section("free-online-kundli-read", "Reading the chart", "Lagna, rashi and the twelve houses in plain words",
            "Five terms are enough to start.",
            cards([
                ["compass", "Lagna (ascendant)", "The sign rising at birth. It becomes the first house and sets the frame for the rest of the chart."],
                ["moon-stars", "Rashi (Moon sign)", "The sign the Moon occupied. Indian astrology uses it for names, rashifal and Gun Milan."],
                ["house-line", "Bhava (houses)", "Twelve areas of life, such as self, family, career and relationships, each ruled by a sign and its lord."],
                ["star-four", "Nakshatra", "One of 27 lunar mansions. Your birth nakshatra also sets the starting point of your dasha sequence."],
                ["clock", "Vimshottari dasha", "A 120-year cycle of planetary periods, traditionally used to discuss timing of themes in life."],
            ]) + notice("lightbulb", "Tip for beginners: read the lagna sign, then the Moon sign, then where Saturn and Jupiter sit. That already gives a decent overview before you touch yogas or dashas.")),
        section("free-online-kundli-astroshrine", "What you get", "What the free AstroShrine kundli includes",
            "Create a free account, enter birth details once, and save the chart for yourself or family.",
            cards([
                ["chart-pie-slice", "Ascendant and 16 divisional charts", "Lagna chart plus all sixteen varga charts, including Navamsha (D9) and Dashamsha (D10)."],
                ["sparkle", "Planet positions", "Sign, house and degree for every graha, laid out in a readable table."],
                ["calendar-dots", "Vimshottari dasha and transits", "Your running mahadasha and antardasha, and where planets are moving now."],
                ["book-open-text", "Panchang and KP Prashna", "Birth-day panchang details, and a KP-style horary tool for a question you hold today."],
                ["heart", "Kundli matching", "Guna Milan (Ashtakoota) score for two charts, for the traditional marriage check."],
                ["seal-check", "PDF report", "Download your kundli as a PDF to keep or share with an astrologer.", `${APP}/login?next=/kundli`, "Open the kundli tool"],
            ])),
        section("free-online-kundli-matching", "Marriage", "Kundli matching: what the 36 points do and do not tell you",
            "",
            prose([
                "Traditional matching compares the Moon positions of the two people across eight factors (Ashtakoota) and totals them out of 36. Many families treat 18 as a minimum. Some astrologers also compare Mangal dosha and the overall strength of both charts, because a score alone ignores personality, values and compatibility in everyday life.",
                "Treat the score as one conversation starter, not a verdict. A high number does not guarantee a happy marriage and a low one does not forbid it. Interpretations differ between traditions and between astrologers.",
            ])),
    ],
    examples: {
        kicker: "Examples", h2: "Three situations where a free kundli helps", lead: "Names and details below are illustrative.",
        items: [
            ["Rishta check before a meeting", "Say Meera, 27, from Pune, and Rohit's families agree to talk. Both generate charts the night before and run Guna Milan, so the pandit's meeting starts with a scorecard rather than guesswork."],
            ["Unsure about the birth time", "Say Arjun was born at a government hospital in Lucknow and the slip says 3:20 am while his mother says 'near dawn'. He enters 3:20, then checks how a 20-minute shift moves the lagna before asking an astrologer about rectification."],
            ["Keeping the family's charts in one place", "Say Sunita, 52, saves her husband's, her children's and her parents' kundlis in one account and downloads PDFs when a pujari asks for them, instead of searching for old paper scrolls."],
        ],
    },
    cta: {
        title: "Want a person to explain your chart?",
        text: "Generate the kundli free first. If something in it puzzles you, you can chat with an astrologer from ₹5/min or call from ₹6/min, with the per-minute rate shown before you start.",
        buttons: [btn(`${APP}/login?next=/kundli`, "circles-three-plus", "Make free kundli"), btnOutline(`${APP}/astrologers?filter=Kundli`, "chats-circle", "Kundli astrologers")],
    },
    faqs: [
        ["Is the online kundli really free?", "On AstroShrine the kundli tool is free with an account: lagna, divisional charts, planet positions, dasha, transits, matching and a PDF. Talking to a human astrologer is paid per minute and the rate is shown before you start."],
        ["Can I make a kundli without my exact birth time?", "You can use an approximate time, but the lagna, houses and divisional charts may be wrong. The Moon sign is more tolerant. For doubtful times, ask an astrologer about rectification."],
        ["What is the difference between kundli and horoscope?", "A kundli is a chart calculated for one person's birth. A daily horoscope or rashifal is a general reading for everyone with the same Moon sign."],
        ["Which ayanamsha does AstroShrine use?", "The panchang on this site uses the sidereal zodiac with the Lahiri ayanamsha, the most common choice in India."],
        ["Is my birth data safe?", "Birth data is used to build your charts and is not sold. You can delete your account from inside the app. See the privacy policy for details."],
        ["How accurate is Kundli matching?", "The Guna count follows a fixed traditional method, so the arithmetic is exact. How much weight it deserves is a matter of belief and varies between astrologers."],
    ],
    outro: {
        kicker: "In short", h2: "Start with the chart, then ask questions",
        text: [
            "A kundli is a calculation first and an interpretation second. Get the birth details right, generate the chart, and learn five terms: lagna, rashi, house, nakshatra and dasha. That is enough to follow almost any astrologer's explanation.",
            "Use it as a tool for reflection, alongside your own judgement and the advice of people you trust.",
        ],
    },
    seo: {
        primary: "free online kundli",
        secondary: ["janam kundli online", "kundli in Hindi", "free kundli with dasha", "kundli matching", "birth chart online"],
        longtail: ["free online kundli with exact birth time", "how to make janam kundli online free", "kundli matching for marriage by name and date of birth", "what is lagna and rashi in kundli", "free kundli PDF download"],
        hashtags: ["#FreeKundli", "#JanamKundli", "#KundliMatching", "#VedicAstrology", "#BirthChart", "#Lagna", "#Dasha", "#AstroShrine"],
        images: [
            { placement: "Hero", prompt: "Premium Indian spiritual aesthetic, realistic editorial photography: hands unrolling an aged handwritten janam kundli scroll beside a brass diya on a wooden desk, warm golden light, shallow depth of field, no text", alt: "Hands unrolling a handwritten janam kundli scroll beside a brass diya", ratio: "16:9" },
            { placement: "After the section on lagna, rashi and houses", prompt: "Realistic editorial photograph of a North Indian style kundli chart drawn on cream paper with a pen and a small brass compass beside it, soft window light, Indian home setting, no readable text", alt: "North Indian style kundli chart drawn on paper", ratio: "4:3" },
            { placement: "Before the kundli matching section", prompt: "Realistic editorial photograph of an Indian couple's hands holding two printed charts over a table with marigold flowers, warm natural light, respectful and modest, faces not shown", alt: "Couple comparing two kundli charts for matching", ratio: "3:2" },
        ],
    },
});
