// Moon sign vs Sun sign: the explainer behind the daily pages. "daily horoscope" belongs to /horoscope and "aaj ka rashifal" to /rashifal (docs/seo/keyword-map.md), so this page targets "moon sign". Built by tools/make-service-pages.mjs.
export default ({ APP, PLAY, GEMS, TEMPLE, btn, btnLight, btnOutline, cards, steps, prose, notice, section, PUJAS, PUJA_CATS }) => ({
    order: 4,
    path: "/daily-horoscope-rashifal",
    nav: "Moon Sign vs Sun Sign",
    icon: "sun-horizon",
    title: "Moon Sign vs Sun Sign: Which Rashi Is Yours? | AstroShrine",
    description: "Why your Vedic rashi differs from your Western sign: how to find your Moon sign, why rashifal uses it, and how to read a daily forecast without over-reading it.",
    kicker: "Rashifal &bull; Moon Sign",
    h1: "Moon Sign or Sun Sign: Why Your Rashifal and Horoscope Give Different Answers",
    sub: "Two apps can give you two different signs. Here is how Vedic rashifal works, how to find your rashi, and how to use a daily forecast without over-reading it.",
    accent: ".25,.55,.86",
    heroButtons: [btn("/rashifal", "sun-horizon", "Aaj ka rashifal"), btnLight("/horoscope", "calendar-dots", "Today's horoscope")],
    intro: [
        "You say you are a Leo. Your grandmother, who reads the Hindi paper's rashifal every morning, says you are Karka. Both of you may be right, because the two systems start from different places in the sky.",
        "That one mismatch explains most of the confusion around daily horoscopes in India. Western horoscopes are based on the Sun sign, which depends on your birth date. Vedic rashifal is based on the Moon sign (chandra rashi), which depends on where the Moon was at birth.",
        "Knowing which one you are reading makes a daily forecast far more useful, and far less likely to stress you out.",
    ],
    body: [
        section("daily-horoscope-moon-vs-sun", "Two systems", "Moon sign or Sun sign: which one is yours?",
            "Both are real positions. They answer different questions.",
            cards([
                ["sun-horizon", "Sun sign (Western)", "Based on the tropical zodiac and your birth date. The Sun changes sign about once a month, so one date range gives one sign."],
                ["moon-stars", "Moon sign (Vedic rashi)", "Based on the sidereal zodiac and the Moon's position at birth. The Moon changes sign about every two and a half days."],
                ["circles-three-plus", "Why they can differ", "The two zodiacs are offset by around 24 degrees (the ayanamsha), so many people's Vedic Sun sign is the one before their Western sign."],
            ]) + prose([
                "In Indian practice the Moon sign is the default. It is used for naming a child (the first syllable comes from the birth nakshatra), for matching, for Sade Sati and for daily forecasts. Traditionally the Moon is associated with the mind, which is one reason rashifal talks about mood and day-to-day events.",
            ])),
        section("daily-horoscope-find-rashi", "Find yours", "How to find your rashi in three steps",
            "",
            steps([
                ["Get your birth details", "You need date, time and place. The time matters here, because the Moon can change sign within a day."],
                ["Generate a kundli", "Any sidereal (Lahiri) kundli tool will show the Moon's sign. The free AstroShrine kundli lists it with every planet position."],
                ["Check the rashi name", "Mesha, Vrishabha, Mithuna, Karka, Simha, Kanya, Tula, Vrishchika, Dhanu, Makara, Kumbha or Meena. Read the rashifal for that sign."],
            ]) + notice("lightbulb", "Born near a sign change of the Moon? Then the exact birth time decides the rashi. If you are unsure, read two neighbouring signs and ask an astrologer.")),
        section("daily-horoscope-how-built", "Behind the forecast", "How a daily rashifal is put together",
            "Most daily forecasts come from one simple idea: where the Moon is today, counted from your rashi.",
            prose([
                "In the traditional gochar (transit) method, each day's Moon is placed relative to your own Moon sign. The Moon in the 1st, 3rd, 6th, 10th or 11th place from your rashi is generally described as favourable, while the 4th, 8th and 12th are described as more demanding. Slower planets like Saturn and Jupiter add the longer background.",
                "This is a traditional framework. There is no scientific evidence that planetary positions predict daily events, so it is better read as a prompt than a prediction. The pages on this site show the Moon's transit for the day, so you can see what the forecast is based on.",
            ], [
                ["Why every sign gets different advice", [
                    "Because the same Moon position sits in a different house for each rashi. Aries and Cancer are looking at the same sky from different starting houses.",
                ]],
            ])),
        section("daily-horoscope-pages", "On AstroShrine", "Yesterday, today and tomorrow, for all 12 rashis",
            "No login needed to read them.",
            cards([
                ["sun-horizon", "Today", "Daily rashifal for all twelve signs, with the Moon's transit and a lucky colour and number panel.", "/horoscope", "Open today's rashifal"],
                ["calendar-dots", "Tomorrow", "Plan ahead with the next day's reading.", "/horoscope/tomorrow", "Open tomorrow's rashifal"],
                ["clock", "Yesterday", "Check what the forecast said before you judge it.", "/horoscope/yesterday", "Open yesterday's rashifal"],
                ["star-four", "Your sign page", "Jump straight to your rashi.", "/horoscope/aries", "Aries"],
                ["flame", "More signs", "Each sign has its own page with the day's Moon transit.", "/horoscope/leo", "Leo"],
                ["moon-stars", "Cancer", "Karka rashi, ruled by the Moon.", "/horoscope/cancer", "Cancer"],
            ])),
        section("daily-horoscope-read-sensibly", "Good habits", "How to read a daily rashifal sensibly",
            "",
            prose([
                "Read it in the morning as a mood check, not a timetable. If it says to avoid arguments, that is reasonable advice on any day. If it says something alarming, notice the worry and let it go.",
                "Do not make large decisions about money, health, jobs or legal matters because of a daily forecast. These are traditional readings for reflection, not financial, medical or legal advice. Pair the rashifal with the day's panchang if you want to know about muhurat or Rahu Kaal.",
            ], [
                ["Look at the pattern, not one day", ["If a week of forecasts says 'patience', that tells you more than one line on a Tuesday. A personal chart gives deeper context than any 12-sign summary."]],
            ])),
    ],
    examples: {
        kicker: "Examples", h2: "Two ways people use rashifal",
        lead: "Names and details below are illustrative.",
        items: [
            ["Say Kavya, 31, in Bengaluru", "She always read the Leo horoscope from an app. After checking her kundli she found her Moon in Karka (Cancer), so she switched to Karka rashifal for the Vedic view, and kept Leo only for Western reading."],
            ["Say Harish, 45, from Indore", "He glances at tomorrow's rashifal the night before an important meeting. It says to stay calm and listen, which is good advice anyway, and he leaves it at that rather than rescheduling."],
        ],
    },
    cta: {
        title: "Want it personal instead of for 1/12th of the world?",
        text: "A rashifal covers everyone with your Moon sign. Your kundli and running dasha are specific to you, and an astrologer can read them with you.",
        buttons: [btn(`${APP}/login?next=/kundli`, "circles-three-plus", "Get your free kundli"), btnOutline(`${APP}/astrologers?filter=Vedic`, "chats-circle", "Talk to a Vedic astrologer")],
    },
    faqs: [
        ["Which sign should I read for aaj ka rashifal?", "In Indian astrology, read your Moon sign (rashi). If you only know your Sun sign, find your Moon sign from a kundli first."],
        ["Why is my Vedic sign different from my Western sign?", "Vedic astrology uses the sidereal zodiac, offset from the Western tropical zodiac by about 24 degrees, and Vedic rashi is based on the Moon, not the Sun."],
        ["How accurate is a daily horoscope?", "Daily horoscopes are general readings for a whole sign. They are a traditional guide for reflection, and there is no scientific evidence they predict specific events."],
        ["Where can I read yesterday's or tomorrow's rashifal?", "AstroShrine has pages for yesterday, today and tomorrow at /rashifal, with a separate page for each of the twelve signs."],
        ["Can I read rashifal in Hindi?", "The AstroShrine website and app are available in 12 languages including Hindi, and you can switch from the language selector."],
    ],
    outro: {
        kicker: "In short", h2: "Read the rashifal as a prompt, not a promise",
        text: [
            "Once you know your Moon sign, the daily rashifal stops being confusing. It is a short traditional note on the Moon's position, and most useful when you treat it as a nudge to pay attention.",
            "For anything bigger than a daily mood check, a full kundli is the better starting point.",
        ],
    },
    seo: {
        primary: "moon sign vs sun sign",
        secondary: ["how to find my rashi", "Moon sign horoscope", "chandra rashi", "Vedic vs Western zodiac", "rashi by date of birth"],
        longtail: ["daily horoscope by Moon sign India", "difference between Sun sign and Moon sign in Vedic astrology", "how to find my rashi by date of birth", "aaj ka rashifal in Hindi for all signs", "tomorrow rashifal for Karka rashi"],
        hashtags: ["#DailyHoroscope", "#AajKaRashifal", "#Rashifal", "#MoonSign", "#VedicAstrology", "#Rashi", "#Horoscope", "#AstroShrine"],
        images: [
            { placement: "Hero", prompt: "Premium Indian spiritual aesthetic, realistic editorial photography: a person on a rooftop at sunrise holding a cup of chai, soft golden sky, a crescent Moon still faintly visible, warm tones, no text", alt: "Sunrise over an Indian rooftop with the Moon still visible", ratio: "16:9" },
            { placement: "After the Moon sign vs Sun sign section", prompt: "Realistic editorial photograph of a hand-drawn zodiac wheel with twelve rashi symbols on aged paper beside a brass lamp, soft light, no readable text", alt: "Zodiac wheel showing the twelve rashis on aged paper", ratio: "4:3" },
        ],
    },
});
