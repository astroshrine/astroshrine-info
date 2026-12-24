// Astrology & Kundli Analysis: landing page for "kundli analysis". Built by tools/make-service-pages.mjs.
export default ({ APP, PLAY, GEMS, TEMPLE, btn, btnLight, btnOutline, cards, steps, prose, notice, section, PUJAS, PUJA_CATS }) => ({
    order: 10,
    path: "/kundli-analysis",
    nav: "Astrology & Kundli Analysis",
    icon: "chart-pie-slice",
    title: "Kundli Analysis: How an Astrologer Reads Your Chart",
    description: "Kundli analysis explained: how astrologers read lagna, houses, yogas, dashas, transits and D9 or D10 charts, and how to get your own analysis step by step.",
    kicker: "Kundli Analysis &bull; Chart Reading",
    h1: "Kundli Analysis: What an Astrologer Actually Looks at When Reading Your Chart",
    sub: "A good reading is a method, not a mystery. Follow the order astrologers traditionally use, and learn where opinions differ.",
    accent: ".5,.35,.86",
    heroButtons: [btn(`${APP}/astrologers?filter=Kundli`, "chats-circle", "Find a kundli astrologer"), btnLight(`${APP}/login?next=/kundli`, "circles-three-plus", "Open free kundli")],
    intro: [
        "You hand your kundli to an astrologer and, within a minute, they say something specific about your career or marriage. Where did that come from? Usually from a fixed sequence of checks, repeated on every chart, not from a flash of intuition.",
        "Chart reading is a skill with a method, and it has limits. Different astrologers weigh the same planet differently, and nothing in a chart is scientifically proven to predict outcomes. Understanding the method helps you ask better questions and notice when a reading is vague.",
        "This guide is about interpretation. If you still need to make the chart, do that first with the free kundli tool, then come back.",
    ],
    body: [
        section("kundli-analysis-order", "The method", "The order in which a chart is usually read",
            "Most astrologers move from the whole to the specific.",
            steps([
                ["Lagna and lagna lord", "The rising sign, its ruling planet and where that planet sits show the chart's overall character."],
                ["Moon and Sun", "The Moon's sign and nakshatra (mind and emotions) and the Sun's placement (identity and vitality)."],
                ["Houses one by one", "Each bhava is checked for its sign, its lord, planets inside it and planets aspecting it."],
                ["Yogas", "Named planetary combinations described in classical texts, noted and weighed against the rest of the chart."],
                ["Dasha and transits", "The running planetary period and current planet movements, used for timing."],
                ["Divisional charts", "Specialised charts such as D9 and D10 for a closer look at marriage or career."],
            ])),
        section("kundli-analysis-houses", "Planets and houses", "Planets, houses and signs: three layers of one reading",
            "",
            prose([
                "A planet is the 'what' (a significator such as Venus for relationships), a sign is the 'how' (its style and condition), and a house is the 'where' (the area of life). Mars in the 10th house is read differently from Mars in the 4th, and differently again depending on its sign and aspects.",
                "Planets are also assessed for strength: whether they are in their own sign, exalted, debilitated, combust or in a friendly sign. These conditions colour a reading but never decide it alone.",
            ], [
                ["On yogas and doshas", [
                    "Yogas such as Gajakesari or Raja yoga and doshas such as Mangal dosha or Kaal Sarp are widely discussed. Their definitions and effects vary between astrologers, and some are over-emphasised in popular media. A sensible reader treats them as one factor among many, and does not use them to frighten.",
                ]],
            ])),
        section("kundli-analysis-timing", "Timing", "Dasha and transits: how astrologers talk about 'when'",
            "",
            prose([
                "The Vimshottari dasha divides life into planetary periods, each with sub-periods. If your Saturn mahadasha is running, the reading will talk about Saturn's themes through the lens of its house and sign. Transits (gochar) add the current movement of Saturn, Jupiter and the nodes over your natal chart.",
                "Timing is where interpretations differ most. A fair astrologer will talk in terms of periods of emphasis, not exact dates, and will say plainly where they are less sure.",
            ])),
        section("kundli-analysis-varga", "Deeper charts", "D9, D10 and the other divisional charts",
            "A divisional chart splits each sign into smaller parts to look at one theme closely.",
            cards([
                ["heart", "Navamsha (D9)", "Traditionally read for marriage and the inner strength of planets. Many astrologers check it for every chart."],
                ["briefcase", "Dashamsha (D10)", "Used for career and public life."],
                ["chart-pie-slice", "Others", "There are sixteen standard varga charts, for children, property, siblings and more. Not every astrologer uses all of them."],
            ]) + prose(["The free AstroShrine kundli generates all 16 divisional charts, so you can look at D9 and D10 yourself before you talk to anyone."])),
        section("kundli-analysis-get", "Getting a reading", "How to get your own kundli analysis",
            "",
            steps([
                ["Generate your chart", "Use the free kundli for the lagna chart, planet positions, dasha, transits and divisional charts, plus a PDF.", ],
                ["Write down 2-3 real questions", "'What should I understand about my career phase?' is better than 'Will I be rich?'."],
                ["Choose an astrologer", "AstroShrine lets you filter by Kundli or Vedic expertise and language, and shows the per-minute rate before you start."],
                ["Ask for reasoning", "A good astrologer explains why they say something, from the chart. Take notes and compare with other advice."],
            ]) + notice("shield-check", "No astrologer can guarantee outcomes. Treat a reading as perspective for your own decisions, and consult qualified professionals for health, legal and financial matters.")),
    ],
    examples: {
        kicker: "Worked samples", h2: "How a reading might unfold in practice",
        lead: "These are illustrative scenarios, not real clients.",
        items: [
            ["Say Priya, 29, a software engineer in Hyderabad", "She asks about a job change. The astrologer checks the 10th house and its lord, then the running dasha and the D10, and explains the themes they see. Priya notes the reasoning and decides on her own timeline."],
            ["Say Imran and Sana, planning marriage in Lucknow", "Their astrologer reads both D9 charts and the 7th houses alongside the Guna Milan score, and discusses practical compatibility instead of giving a yes or no."],
            ["Say Ramesh, 58, in Nagpur", "He is curious about a Saturn period. He asks the astrologer what the traditional reading says, and what is simply opinion, so he can separate the two."],
        ],
    },
    cta: {
        title: "Questions after reading your own chart?",
        text: "Chat with an astrologer on AstroShrine from ₹5/min, or call from ₹6/min. Filter by Kundli or Vedic and by language, and check live Online status before you start.",
        buttons: [btn(`${APP}/astrologers?filter=Kundli`, "chats-circle", "Talk to an astrologer"), btnOutline(`${APP}/login?next=/ai-astrologers`, "sparkle", "Try the AI Astrologer")],
    },
    faqs: [
        ["What is included in a kundli analysis?", "Usually lagna and house reading, planet strengths, yogas, the running dasha, current transits and divisional charts like D9 and D10, depending on your questions."],
        ["How long does a kundli analysis take?", "A focused question can be discussed in a short chat or call. A fuller review of the whole chart takes longer, and the time you use decides the cost."],
        ["Can AI analyse my kundli?", "AstroShrine's AI Astrologer gives instant answers 24x7 and is clearly marked as AI, separate from human astrologers. Use it for quick questions and a human for deeper discussion."],
        ["Do two astrologers always give the same reading?", "No. Methods, emphasis and interpretation vary, which is why it helps to ask for the reasoning."],
        ["Is kundli analysis scientifically proven?", "No. It is a traditional system. Use it as perspective for reflection, not as a prediction."],
    ],
    outro: {
        kicker: "Takeaway", h2: "Ask for the method, keep your judgement",
        text: [
            "A kundli reading is clearest when you know the order it follows. Chart first, then houses, planets, dashas and the divisional charts that match your question.",
            "Keep the decision in your hands. The chart is one lens, not a verdict.",
        ],
    },
    seo: {
        primary: "kundli analysis",
        secondary: ["kundli reading", "birth chart analysis", "Vedic astrology chart reading", "dasha analysis", "D9 navamsha chart"],
        longtail: ["how to read my kundli step by step", "what is D10 chart in kundli", "kundli analysis online with astrologer", "how do astrologers read a birth chart", "free kundli analysis in Hindi"],
        hashtags: ["#KundliAnalysis", "#KundliReading", "#BirthChart", "#VedicAstrology", "#Navamsha", "#Dasha", "#OnlineAstrologer", "#AstroShrine"],
        images: [
            { placement: "Hero", prompt: "Premium Indian spiritual aesthetic, realistic editorial photography: an astrologer's hands pointing at a printed kundli on a wooden table with brass diya and notebook, warm light, face not shown, no readable text", alt: "Astrologer pointing at a printed kundli chart on a table", ratio: "16:9" },
            { placement: "After the divisional charts section", prompt: "Realistic editorial photograph of several printed Vedic charts spread on a desk with a pen and a cup of tea, Indian home study, soft daylight, no readable text", alt: "Printed Vedic charts including D9 and D10 on a desk", ratio: "4:3" },
        ],
    },
});
