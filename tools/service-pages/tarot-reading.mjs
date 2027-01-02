// Tarot Reading: landing page for "online tarot reading". Built by tools/make-service-pages.mjs.
export default ({ APP, btn, btnLight, btnOutline, cards, steps, prose, notice, section }) => ({
    order: 6.5,
    path: "/tarot-reading",
    nav: "Tarot Reading",
    icon: "cards",
    title: "Online Tarot Reading: Love, Career & Yes or No | AstroShrine",
    description: "Online tarot reading on chat or call: what the 78 cards mean, how love, career, money and yes or no readings work, and how to choose a tarot reader you trust.",
    kicker: "Tarot &bull; 78 Cards",
    h1: "Online Tarot Reading: Ask One Clear Question, See It From a New Side",
    sub: "Love, career, business, money or a simple yes or no. Talk to a tarot reader on chat or call, with the per-minute rate shown before you start.",
    accent: ".86,.55,.12",
    heroButtons: [btn(`${APP}/astrologers?filter=Tarot`, "chats-circle", "Talk to a tarot reader"), btnLight("#tarot-questions", "cards", "See what you can ask")],
    intro: [
        "You have thought about it for weeks: the message you have not sent, the job offer, the shop you want to open. You know all the facts and still feel stuck. That is when most people turn to tarot. The cards do not decide for you; they put a picture in front of the question, and that makes it easier to talk about.",
        "Unlike a kundli, a tarot reading needs no birth date, time or place. It needs one honest question. Tarot has no scientific evidence as a way to predict events, so treat a reading as a way to reflect, not as a forecast.",
    ],
    body: [
        section("tarot-what-is", "The basics", "What is a tarot reading?", "A reader shuffles 78 cards, lays out a few, and reads the pictures in the light of your question.", prose([
            "The deck has two parts. The <b>Major Arcana</b> is 22 cards, from The Fool to The World, about the larger turns in life. The <b>Minor Arcana</b> is 56 cards in four suits, about everyday matters. A card can also come out upside down; many readers then read it as a softer or blocked form of the same meaning.",
            "The way cards are laid out is called a <b>spread</b>. One card suits a quick question. Three cards, often read as past, present and next step, suit most situations.",
        ])),
        section("tarot-questions", "What to ask", "Six kinds of tarot reading people ask for", "Pick the one closest to your question. A good reader will help you word it.", cards([
            ["heart", "Love &amp; relationships", "For a new bond, a distance that has grown, or a breakup. Ask about your side: &ldquo;What do I need to see in this relationship?&rdquo; works better than &ldquo;Does this person love me?&rdquo;"],
            ["briefcase", "Career", "For a job change, a difficult boss or a long wait. Try: &ldquo;What should I prepare before I resign?&rdquo;"],
            ["storefront", "Business", "For a new venture, a partner or a slow season. Use it to spot what you are avoiding, next to your numbers and not instead of them."],
            ["wallet", "Money", "For habits and worries around money. Cards cannot pick a share, a loan or a lottery number; a qualified adviser should help with those."],
            ["check-circle", "Yes or no", "One card, one clear question. An upright, bright card leans towards yes, a heavy one towards no, and some simply say &ldquo;not yet&rdquo;."],
            ["sun-horizon", "Daily card", "One card in the morning as a theme for the day. Look back at night and see where it fitted and where it did not."],
        ])),
        section("tarot-suits", "The cards", "The four suits and what they speak about", "Once you know the suits, you can follow most of a reading yourself.", prose([
            "<b>Cups</b> speak of feelings and relationships, <b>Wands</b> of energy and work, <b>Swords</b> of thoughts and conflict, and <b>Pentacles</b> of money, body and home. If most of your cards are from one suit, that is usually where the reader begins.",
            "Two cards worry people more than they should. <b>Death</b> is usually read as an ending that makes room for something new, not as a death. <b>The Tower</b> is usually read as sudden change or a truth coming out.",
        ])),
        section("tarot-choose-reader", "Your reader", "How to choose a tarot reader", "Every reader on AstroShrine has a profile. Two minutes there saves you money later.", steps([
            ["Open the Tarot list", "The Tarot filter shows only the people who list tarot as a skill."],
            ["Read the profile", "Look at experience, languages, and ratings left by earlier customers, where there are any."],
            ["Check the rate and status", "Chat and call rates are per minute and shown before you begin. Online means you can start now."],
            ["Start with one question", "Say the situation in two lines, then ask. If the first answers do not feel right, end the session; you pay only for the minutes used."],
        ]) + "\n    " + notice("shield-check", "Be careful with anyone who frightens you, promises a fixed result, or asks for more money to remove a curse. Questions about health, law or large sums of money belong with a doctor, a lawyer or a financial adviser.")),
        section("tarot-chat-or-call", "Chat or call", "Chat or call, and what it costs", "Both are charged per minute from your wallet.", cards([
            ["chat-circle-text", "Chat", "Good for one clear question. You can read the answer again later. Chat starts from &#8377;5 a minute.", `${APP}/astrologers?filter=Tarot`, "See tarot readers"],
            ["phone", "Call", "Good when the story is long or the matter is emotional and you want to hear a voice. Calls start from &#8377;6 a minute.", `${APP}/astrologers?filter=Tarot`, "See tarot readers"],
        ])),
    ],
    examples: {
        kicker: "Practical examples",
        h2: "How a tarot conversation can go",
        lead: "These names and situations are made up to show the method.",
        items: [
            ["Say Meera, 29, waiting for a message", "She wants to ask &ldquo;Will he come back?&rdquo; The reader suggests &ldquo;What do I need now?&rdquo; The Star comes up, often read as healing and hope, and the talk moves from his silence to her own days."],
            ["Say Rohit, 34, with a job offer", "Three cards: why he wants to leave, what he may miss, what to check first. He leaves with two questions to ask the new company, which is more useful than a yes or no."],
            ["Say Farah, 41, opening a boutique", "The Two of Pentacles, a card of balancing, brings up cash flow. She decides to work out six months of rent before signing. The card raised the topic; the sums made the decision."],
        ],
    },
    cta: {
        title: "Have your question ready?",
        text: "Open the Tarot list, choose a reader who speaks your language, and check the rate. The session starts only when you choose to start it.",
        buttons: [btn(`${APP}/astrologers?filter=Tarot`, "chats-circle", "Talk to a tarot reader"), btnOutline("/online-astrologer-consultation", "question", "How consultations work")],
    },
    faqs: [
        ["Does an online tarot reading work like one in person?", "The method is the same: the reader shuffles, lays out the cards and explains them for your question. You are not in the same room, so ask the reader to tell you which cards came up."],
        ["Do I need my birth details for a tarot reading?", "No. Tarot works from your question. Birth date, time and place are needed for a kundli reading, which is a different method."],
        ["Is yes or no tarot reliable?", "It is a quick way to think about a question, not proof of what will happen. For a big decision, ask what you should consider instead of asking for a yes or a no."],
        ["How much does a tarot reading cost on AstroShrine?", "Chat starts from ₹5 a minute and calls from ₹6. Each reader sets their own per-minute rate, and you see it before the session starts."],
        ["Does the Death card mean someone will die?", "No. Readers usually see it as the end of one phase and the start of another, such as a job, a habit or a relationship changing."],
        ["How often should I get a tarot reading?", "Ask again when something has changed. Repeating the same question every day usually adds confusion, not clarity."],
    ],
    outro: {
        kicker: "A final word",
        h2: "The cards open the talk; you make the choice",
        text: [
            "A good tarot reading leaves you calmer and clearer about your next step. Keep what helps, leave what does not, and never let a card take a decision that is yours.",
        ],
    },
    seo: {
        primary: "online tarot reading",
        secondary: ["tarot card reading", "love tarot reading", "career tarot reading", "yes or no tarot", "daily tarot card", "tarot reader online"],
        longtail: ["online tarot reading on chat in hindi", "how to ask a question in tarot", "what do the four tarot suits mean", "tarot reading without birth date", "how much does a tarot reading cost in india"],
        hashtags: ["#Tarot", "#TarotReading", "#LoveTarot", "#YesNoTarot", "#TarotCards", "#DailyTarot", "#AstroShrine"],
        images: [
            { placement: "Hero / top of page", prompt: "Realistic editorial photograph of three tarot cards on a clean white table with one small orange marigold, soft daylight, minimal, lots of white space", alt: "Three tarot cards laid out on a white table", ratio: "16:9" },
            { placement: "After section 'How to choose a tarot reader'", prompt: "Realistic photograph of a person holding a phone with a chat open beside a small deck of tarot cards, white background, soft natural light", alt: "Person chatting with a tarot reader on a phone", ratio: "4:3" },
        ],
    },
});
