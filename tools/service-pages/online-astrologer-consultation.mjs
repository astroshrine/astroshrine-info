// Online Astrologer Consultation: landing page for "online astrologer consultation". Built by tools/make-service-pages.mjs.
export default ({ APP, PLAY, btn, btnLight, btnOutline, cards, steps, prose, notice, section }) => ({
    order: 2,
    path: "/online-astrologer-consultation",
    nav: "Online Astrologer Consultation",
    icon: "chats-circle",
    title: "Online Astrologer Consultation: Chat or Call, Done Right",
    description: "Online astrologer consultation explained: chat or call, how to prepare questions, how to pick an astrologer, what a session can and cannot do, and red flags.",
    kicker: "Consultation &bull; Chat &amp; call",
    h1: "Online astrologer consultation: how to get a useful answer in 15 minutes",
    sub: "Most disappointing sessions are decided before the call starts. Here is how to prepare, choose well and spot the warning signs.",
    accent: ".72,.42,.2",
    heroButtons: [btn(`${APP}/astrologers`, "chats-circle", "See who is online"), btnLight(PLAY, "download-simple", "Get the Android app")],
    intro: [
        "You finally get through to an astrologer, the clock is running at a per-minute rate, and your mind goes blank. The first five minutes go on greetings and your date of birth. Then the call ends and you realise you never asked what you came to ask.",
        "An online consultation is a short, focused conversation. Used well, it can give you a fresh reading of your kundli and a timeline to think about. Used badly, it is an expensive chat.",
        "This guide covers what a session looks like, how to prepare, how to choose an astrologer, and which behaviours should make you hang up.",
    ],
    body: [
        section("oac-format", "How it works", "Chat, call or AI: which format suits your question", "", cards([
            ["chats-circle", "Chat", "Good when you want a written record of dates and suggestions, or when you are in a noisy place. You can copy your questions in and read the answer again later."],
            ["phone-call", "Call", "Better for a layered question where the astrologer needs to ask you things back, such as a career change with several options."],
            ["sparkle", "AI Astrologer", "Instant answers 24x7 for quick, general questions. It is clearly marked as AI and is separate from human astrologers, so it suits first-pass curiosity better than a major decision.", `${APP}/login?next=/ai-astrologers`, "Try the AI Astrologer"],
        ]) + prose([
            "On AstroShrine, you can chat with astrologers from ₹5 a minute or call from ₹6. The per-minute rate is shown before you start, you pay from a wallet you top up, and each astrologer shows a live Online or Busy status.",
        ])),
        section("oac-prepare", "Before you connect", "Prepare your questions and birth details first", "Ten minutes of preparation is worth more than ten extra minutes on the call.", steps([
            ["Check your birth details", "Date, exact time and place of birth. If the time is uncertain, say so, because an astrologer can then be careful about conclusions that depend on the lagna. A birth certificate or a parent's memory helps."],
            ["Write down two or three questions", "Be specific: \"Is this a good period to change jobs from Pune to Bengaluru?\" works better than \"Tell me about my career.\""],
            ["Add context in one line", "Marital status, what you are choosing between, and any deadline. The astrologer cannot read this from a chart."],
            ["Decide your budget", "Top up only what you are comfortable spending. Stop when you have your answers."],
            ["Keep your kundli open", "Your free kundli shows your dasha and planet positions, so you can follow the explanation instead of nodding along."],
        ])),
        section("oac-pick", "Choosing", "How to pick an astrologer you can trust", "", prose([
            "Start with the filters. The directory lets you filter by Vedic, Tarot, Numerology, Vastu or Kundli, and by language. A Gujarati speaker explaining a dasha in Gujarati will usually serve you better than a famous name speaking a language you half follow.",
        ], [
            ["Match the method to the question", [
                "Kundli matching and career timing usually go to a Vedic or Kundli specialist. A quick decision between two options may suit tarot, which works through a spread of cards. Vastu questions go to a Vastu astrologer. Reading the profile for expertise saves you from asking the right question to the wrong person.",
            ]],
            ["Read the rate and the profile", [
                "A higher rate is not proof of better advice, and a lower rate is not proof of worse. Use the profile, the languages and your first few minutes of conversation to judge.",
            ]],
        ])),
        section("oac-limits", "Be realistic", "What a session can and cannot do", "", cards([
            ["lightbulb", "What it can do", "Explain your kundli in plain language, point out the dasha you are in, discuss timing windows, compare options and suggest simple, traditional practices such as a mantra or a puja you could consider."],
            ["shield-check", "What it cannot do", "Predict the future with certainty, guarantee a marriage, job or cure, or replace a doctor, lawyer or financial adviser. Interpretations also differ between astrologers, which is normal in Vedic astrology."],
        ]) + notice("warning", "Warning signs: an astrologer who tells you that something terrible will happen unless you pay for a remedy; insists you buy a costly gemstone or puja on this call; asks you to keep the reading secret from family; or refuses to explain their reasoning. You can end the session at any time. Remedies are traditionally optional and the choice is yours.")),
    ],
    examples: {
        kicker: "Sessions in practice",
        h2: "Three ways a consultation can go",
        lead: "Illustrative scenarios, not real customer stories.",
        items: [
            ["Say Priya, 29, Jaipur", "She wants to know whether to accept a job in Hyderabad. She chats rather than calls, sends her two options and her free kundli, and gets the current dasha and a sensible window to decide. She then compares it with her own plans and her family's view."],
            ["Say Harpreet, 38, Ludhiana", "A tarot reading on a business partnership leaves him with a sense of what to watch for, not a verdict. He picks a Punjabi-speaking astrologer so he can ask follow-ups easily, and decides to talk to his accountant about the money side."],
            ["Say Sunita, 52, Nagpur", "An astrologer mid-call says her family faces danger and she must buy an expensive stone that day. She ends the session, notes that no reasoning was offered, and talks to another astrologer who explains the same chart calmly and calls any remedy optional."],
        ],
    },
    cta: {
        title: "Start with the astrologer directory",
        text: "Filter by method and language, read the profiles, see the rate, and connect only when you are ready with your questions.",
        buttons: [btn(`${APP}/astrologers`, "chats-circle", "Browse astrologers"), btnOutline(`${APP}/astrologers?filter=Vedic`, "star-four", "Vedic astrologers")],
    },
    faqs: [
        ["How does an online astrologer consultation work?", "You choose an astrologer, check their rate, and start a chat or call. You share your birth details and questions, they read your kundli, and the session is billed per minute from your wallet."],
        ["How much does an online astrologer consultation cost on AstroShrine?", "Chat starts from ₹5 a minute and calls from ₹6. Each astrologer sets their own per-minute rate, and you see it before the session starts."],
        ["Chat or call: which is better for an astrologer consultation?", "Chat gives you a written record and suits simple questions. A call suits complex, layered questions where the astrologer needs to ask you things back. Both are billed per minute."],
        ["What details do I need to share with the astrologer?", "Your date, time and place of birth, and your questions. If your birth time is not exact, say so. Any context, such as the decision you are weighing, helps."],
        ["Can an astrologer guarantee a result?", "No. Astrology is a traditional system of interpretation, not an established science. A reliable astrologer explains possibilities and timing without promising outcomes."],
        ["How do I know an astrologer is genuine?", "Check the profile for expertise and languages, and notice how they behave. A genuine astrologer explains their reasoning, does not use fear, and treats remedies as optional."],
    ],
    outro: {
        kicker: "Before you connect",
        h2: "A good session ends with clarity, not dependence",
        text: [
            "The best result of a consultation is that you understand your situation a little better and know what to think about next. If you leave feeling afraid or pushed, the session has not served you.",
            "Prepare your questions, choose an astrologer whose method and language suit them, and keep the final decision with you.",
        ],
    },
    seo: {
        primary: "online astrologer consultation",
        secondary: ["talk to astrologer online", "chat with astrologer", "call an astrologer", "online astrologer India", "astrologer consultation online", "Vedic astrologer online"],
        longtail: ["how to prepare for an online astrologer consultation", "how to choose a genuine astrologer online", "online astrologer chat in Hindi", "questions to ask an astrologer", "red flags when consulting an astrologer"],
        hashtags: ["#OnlineAstrologer", "#AstrologerConsultation", "#TalkToAstrologer", "#VedicAstrology", "#AstroShrine", "#KundliReading", "#AstrologyIndia"],
        images: [
            { placement: "Hero", prompt: "Premium editorial photograph of an Indian woman in a bright home, earphones on, speaking on a phone call with a notebook open, a brass diya and a small Ganesha idol behind her, warm morning light, realistic photography, no text", alt: "Woman on a phone call with an online astrologer with notes in front of her", ratio: "16:9" },
            { placement: "After the preparation section", prompt: "Close-up editorial photograph of a handwritten list of questions beside a printed kundli chart and a smartphone, marigold petals on the table, natural warm light, premium Indian aesthetic", alt: "Handwritten questions beside a kundli chart before an astrologer consultation", ratio: "4:3" },
            { placement: "Before the FAQs", prompt: "Realistic photograph of an older Indian couple at a dining table looking together at a phone, a steel tumbler of chai nearby, calm expression, soft daylight, editorial style", alt: "Couple reviewing an astrologer's chat on a phone at home", ratio: "3:2" },
        ],
    },
});
