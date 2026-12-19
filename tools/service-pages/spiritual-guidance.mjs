// Spiritual Guidance: landing page for "spiritual guidance platform". Built by tools/make-service-pages.mjs.
export default ({ APP, PLAY, btn, btnLight, btnOutline, cards, steps, prose, notice, section }) => ({
    order: 12,
    path: "/spiritual-guidance",
    nav: "Spiritual Guidance",
    icon: "hands-praying",
    title: "Spiritual Guidance Platform: Mantra, Puja & Daily Practice",
    description: "A spiritual guidance platform for daily life: mantra, puja, tarot reflection, astrologers and an AI astrologer, and how to build a calm, steady daily practice.",
    kicker: "Spiritual guidance &bull; Daily practice",
    h1: "Spiritual guidance online: a gentle way to build a daily practice that lasts",
    sub: "Mantra, puja, tarot, astrologers and a patient routine: what each one offers, and how to use them without pressure.",
    accent: ".45,.35,.75",
    heroButtons: [btn(`${APP}/astrologers`, "chats-circle", "Talk to an astrologer"), btnLight(`${APP}/login?next=/tools/tarot`, "cards", "Try a tarot spread")],
    intro: [
        "Anita, 41, in Bhopal, used to do everything at once when life got heavy: a new mantra from a video, three fasts, a puja she half understood. After a month she was tired, not calmer. Her mother said something simple: pick one thing and do it every day.",
        "Spiritual guidance often works that way. It is less about finding the right ritual and more about finding a steady one, and then having someone to ask when you are unsure.",
        "This page looks at the tools people commonly use, what each is traditionally meant for, and how a platform like AstroShrine fits in.",
    ],
    body: [
        section("sg-tools", "The toolkit", "Five ways people seek guidance, and what each is for", "", cards([
            ["flower-lotus", "Mantra and japa", "Repeating a mantra, often on a mala, is traditionally a way to settle the mind. Many people choose a short mantra for their ishta devata or a family tradition, and practise it at a fixed time."],
            ["flame", "Puja", "A puja is a ritual offering performed with a sankalp. On AstroShrine, pujas are performed at Shri Mahakal Dham, and the devotee receives photos and video afterwards.", "/pujas", "See all pujas"],
            ["cards", "Tarot reflection", "Tarot is used here as a mirror for your thinking rather than a prediction. The app offers 78 cards and 7 spreads, for questions you want to look at calmly.", `${APP}/login?next=/tools/tarot`, "Try a tarot spread"],
            ["chats-circle", "Talking to an astrologer", "A conversation with a Vedic astrologer can put your situation in context, for example by looking at the dasha you are in, and suggest simple practices to consider.", `${APP}/astrologers`, "Browse astrologers"],
            ["sparkle", "AI Astrologer", "Instant answers 24x7 for quick questions. It is clearly marked as AI and is separate from the human astrologers.", `${APP}/login?next=/ai-astrologers`, "Ask the AI Astrologer"],
        ])),
        section("sg-daily", "A routine", "Build a daily practice you can actually keep", "Small and regular beats large and occasional.", steps([
            ["Pick one anchor", "A mantra, a few minutes of prayer or a diya at the same time each day. One thing, not five."],
            ["Choose a time of day", "Many people prefer early morning, and some use the day's Panchang to see tithi and Rahu Kaal. If your schedule does not allow it, any quiet time works.", ],
            ["Keep it short", "Five to ten minutes you will repeat is better than an hour you will drop by day four."],
            ["Notice, don't grade", "Write one line each evening about how you felt. Over weeks, you will see what helps you."],
            ["Ask when unsure", "If a practice or remedy confuses you, ask a trusted elder, pundit or astrologer before adding anything costly or difficult."],
        ])),
        section("sg-honest", "Realistic expectations", "What spiritual practice can and cannot do", "", prose([
            "Many people find that prayer, japa and ritual give structure, comfort and a sense of being supported. These are real experiences for many, even though the effects of mantras and pujas on outcomes are matters of faith and tradition, not established science.",
            "Astrology works the same way. It is a traditional way of interpreting timing and tendencies, and astrologers differ in how they read a chart. It does not guarantee outcomes, and you should not be pressured into any remedy.",
        ]) + notice("heart", "Spiritual guidance is not a substitute for mental-health care. If you feel hopeless, overwhelmed or unsafe, please speak to a doctor or counsellor. In India, the free government helpline Tele-MANAS is available on 14416 (or 1-800-891-4416). In an emergency, call 112.")),
        section("sg-start", "Where to begin", "Where to start on AstroShrine", "", prose([
            "If you are new, begin with the free Kundli to see your dasha, and look at the day's Panchang for tithi and muhurat. When you have a specific question, you can browse astrologers by method and language, and see each rate before you start.",
            "The app and website work in 12 Indian languages, so you can follow explanations in the language you pray in.",
        ])),
    ],
    examples: {
        kicker: "In real life",
        h2: "Three ways people use guidance day to day",
        lead: "Illustrative scenarios, not real customer stories.",
        items: [
            ["Say Anita, 41, Bhopal", "She drops the long list and keeps one mantra for ten minutes each morning, after her tea and before the children wake. A fortnight later she writes two lines each night about her mood and sees what she prefers."],
            ["Say Karthik, 27, Chennai", "Before a job interview he draws a tarot spread to organise his thoughts, not to predict. He talks the result through with a friend and prepares his answers. The cards help him reflect, and the interview is still down to him."],
            ["Say Lakshmi, 60, Kochi", "She wants a puja for her grandson's exams. She asks an astrologer in Malayalam what is traditional, books a puja, and receives photos and video afterwards. She also makes sure he gets rest and study time."],
        ],
    },
    cta: {
        title: "Take the next small step",
        text: "Ask an astrologer one clear question, try a tarot spread, or read today's Panchang. Use only what feels useful.",
        buttons: [btn(`${APP}/astrologers`, "chats-circle", "Browse astrologers"), btnOutline("/panchang", "calendar-dots", "Today's Panchang")],
    },
    faqs: [
        ["What is a spiritual guidance platform?", "It is a place where you can find guidance, tools and people for your spiritual life. On AstroShrine that means astrologers, an AI Astrologer, tarot, a free Kundli, Panchang and puja booking."],
        ["Can I get spiritual guidance online?", "Yes. You can chat or call astrologers, use tools such as tarot and Kundli, and read daily Panchang and rashifal. Online guidance is a supplement to your own faith and family traditions, not a replacement."],
        ["Is the AI Astrologer a real person?", "No. The AI Astrologer is clearly marked as AI and is separate from human astrologers. It gives quick answers 24x7, and a human astrologer is the better choice for complex or sensitive questions."],
        ["Can spiritual guidance replace therapy or a doctor?", "No. Spiritual guidance is not a substitute for mental-health or medical care. In India you can call Tele-MANAS on 14416 (or 1-800-891-4416) for free support, and dial 112 in an emergency."],
        ["How do I start a daily spiritual practice?", "Pick one simple thing, such as a short mantra or prayer, at a fixed time each day. Keep it to five or ten minutes and build up slowly."],
        ["Do pujas and mantras guarantee results?", "No. They are matters of faith and tradition, not established science, and no result is guaranteed. Many people find them calming and meaningful."],
    ],
    outro: {
        kicker: "To close",
        h2: "Guidance should leave you steadier, not more anxious",
        text: [
            "The point of any spiritual practice, whether it is a mantra, a puja, a tarot spread or a conversation with an astrologer, is to feel a bit more grounded. If something leaves you frightened or pressured, set it aside.",
            "Start small, stay consistent, and use platforms like AstroShrine as a support for your own faith and judgement, not a replacement for them.",
        ],
    },
    seo: {
        primary: "spiritual guidance platform",
        secondary: ["online spiritual guidance", "spiritual guidance India", "daily spiritual practice", "mantra and puja guidance", "tarot reading online", "AI astrologer"],
        longtail: ["how to start a daily spiritual practice at home", "spiritual guidance app in Hindi", "mantra for peace of mind", "online tarot reading for reflection", "talk to an astrologer about life guidance"],
        hashtags: ["#SpiritualGuidance", "#DailyPractice", "#Mantra", "#Puja", "#TarotReading", "#AIAstrologer", "#AstroShrine", "#HinduRituals"],
        images: [
            { placement: "Hero", prompt: "Premium editorial photograph of an Indian person sitting in quiet morning meditation near a small home mandir, a lit brass diya, marigold garland and a rudraksha mala, soft golden window light, realistic photography, no text", alt: "Person practising morning mantra near a lit diya at a home mandir", ratio: "16:9" },
            { placement: "After the toolkit section", prompt: "Close-up editorial photograph of hands counting a rudraksha mala beside a small notebook and a cup of chai, warm natural light, premium Indian spiritual aesthetic", alt: "Hands counting a rudraksha mala beside a journal", ratio: "4:3" },
            { placement: "Before the FAQs", prompt: "Realistic photograph of an elderly Indian woman with a young granddaughter lighting a diya in the evening, calm and warm mood, traditional cotton clothing, editorial style", alt: "Grandmother and child lighting an evening diya together", ratio: "3:2" },
        ],
    },
});
