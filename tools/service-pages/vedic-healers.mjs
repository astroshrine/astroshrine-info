// Vedic Healers: landing page for "Vedic healers". Built by tools/make-service-pages.mjs.
export default ({ APP, PLAY, GEMS, TEMPLE, btn, btnLight, btnOutline, cards, steps, prose, notice, section, PUJAS, PUJA_CATS }) => {
    const info = {
        "maha-mrityunjay-puja": "Chanting of the Mahamrityunjaya mantra by Vedic pundits, traditionally for protection and well-being.",
        "parthiv-rudrabhishek": "Abhishek of a hand-made Parthiv Shivling, for peace and the grace of Mahadev.",
        "shani-shanti-puja": "Traditional puja during Sade Sati, Dhaiya or a hard Shani dasha.",
        "chandra-shanti-puja": "For a troubled Moon in the chart, traditionally linked with the mind and emotions.",
        "durga-saptashati-path": "Recitation of the Durga Saptashati, for strength and protection.",
    };
    const pujas = Object.keys(info).map(s => PUJAS.find(p => p.slug === s)).filter(Boolean);
    return {
        order: 13,
        path: "/vedic-healers",
        nav: "Vedic Healers",
        icon: "flower-lotus",
        title: "Vedic Healers: Mantra, Puja and Upay for Your Kundli",
        description: "What do Vedic healers actually do? See how remedies (upay) are chosen from a birth chart, the difference between mantra, daan and puja, and what they cannot do.",
        kicker: "Vedic remedies &bull; Upay",
        h1: "Vedic Healers: How Are Mantra, Puja and Upay Chosen for Your Chart?",
        sub: "A clear look at traditional Vedic remedies: what they are, how an astrologer picks them, which ones cost nothing, and why they never replace medical care.",
        accent: ".80,.36,.14",
        heroButtons: [btn(`${APP}/astrologers?filter=Vedic`, "chats-circle", "Talk to a Vedic astrologer"), btnLight("/pujas", "flame", "Browse pujas")],
        intro: [
            "A relative says you should \"do a shanti\", a neighbour swears by a particular stone, and an online video says to chant for 40 days. Everyone around you has a remedy, and nobody can tell you why it was chosen for you.",
            "Vedic healing, as it is practised in the astrology tradition, starts from the opposite end. The remedy (upay) is meant to be picked from your birth chart: which graha is stressed, which dasha is running, and what you are actually going through.",
            "This page explains how that works, which remedies are free, what pujas involve, and where the limits are.",
        ],
        body: [
            `<section class="sv-sec">${notice("first-aid-kit", "<b>Remedies go alongside medical care, never instead of it.</b> Vedic remedies are spiritual practices. They do not diagnose, treat or cure any illness. If you are unwell, see a doctor and keep to your treatment.")}</section>`,
            section("healers-what", "The basics", "What a Vedic healer does, and what they do not", "", prose([
                "In this context a Vedic healer is a Vedic astrologer or pundit who suggests traditional remedies. The word \"healer\" here is about peace of mind and spiritual support. It is not about treating disease.",
            ], [
                ["The usual upay, from simple to elaborate", [
                    "Many remedies are free: a daily mantra, a day of fasting, a small daan (charity) or a change of habit tied to a graha. A step up is a puja performed by pundits. Gemstones and Rudraksha sit at the far end, and are traditionally worn only after a chart check.",
                ]],
                ["Where views differ", [
                    "Astrologers disagree about which remedy suits which chart, and there is no scientific evidence that these practices change outcomes. Many people find them valuable for focus and calm, and that is how they are best understood.",
                ]],
            ])),
            section("healers-paths", "On AstroShrine", "How Vedic healing works here", "", cards([
                ["chats-circle", "Consult a Vedic astrologer", "Share your birth details and what you are going through. The astrologer reads your chart and dasha and suggests remedies (upay) that fit.", `${APP}/astrologers?filter=Vedic`, "See Vedic astrologers"],
                ["flame", "Puja by Vedic pundits", "Book a puja at Shri Mahakal Dham, done in your name and gotra, with photos and video sent afterwards.", "/pujas", "See all pujas"],
                ["hands-praying", "Mantra and daily practice", "A mantra, a day of fasting or a small daan for the graha that needs care, at no cost.", `${APP}/astrologers?filter=Vedic`, "Ask about your upay"],
                ["diamond", "Rudraksha and gemstones", "Certified Rudraksha and ratna from AstroGems, worn only after a chart check.", GEMS, "Visit AstroGems"],
            ])),
            pujas.length ? section("healers-pujas", "Pujas", "Pujas people often book for peace and protection", "Performed by Vedic pundits at Shri Mahakal Dham. Each page explains the puja and its vidhi.", cards(pujas.map(p => ["flame", p.name, info[p.slug], `/pujas/${p.slug}`, "Read more"]))) : "",
            section("healers-steps", "How it works", "From your chart to your remedy", "", steps([
                ["Share your birth details", "Date, time and place of birth give you a free Kundli in the app."],
                ["Talk to a Vedic astrologer", "Explain what you are facing. The rate is shown before you start the chat or call."],
                ["Get a remedy that fits", "A mantra, daan, fast, puja or Rudraksha, with what it is for and how to do it."],
                ["Do it with faith, at your pace", "Do it yourself or book a puja. Keep any medical treatment going."],
            ])),
        ].filter(Boolean),
        examples: {
            kicker: "Illustrative cases",
            h2: "What a remedy conversation can look like",
            lead: "Made-up examples, not testimonials.",
            items: [
                ["Say Sunita, 45, in Jaipur", "She is anxious during a Saturn period. The astrologer suggests a simple Saturday routine and a short mantra, and tells her a puja is optional. She also sees a doctor about her sleep."],
                ["Say Arjun, 31, in Chennai", "A relative told him to buy an expensive gemstone. He asks an astrologer first, and the astrologer explains why it may not be needed for his chart."],
                ["Say the Patels in Surat", "They book a Maha Mrityunjay puja for a family elder's well-being, alongside the elder's ongoing treatment."],
            ],
        },
        cta: {
            title: "Wondering which remedy fits your chart?",
            text: "Talk to a Vedic astrologer, or look at the pujas performed by Vedic pundits.",
            buttons: [btn(`${APP}/astrologers?filter=Vedic`, "chats-circle", "Talk to a Vedic astrologer"), btnOutline("/pujas", "flame", "Browse pujas")],
        },
        faqs: [
            ["What is Vedic healing?", "Vedic healing is the traditional Indian way of seeking peace and balance through mantra, puja, daan, fasting, gemstones and Rudraksha, chosen by reading the birth chart."],
            ["Can Vedic remedies cure an illness?", "No. They are spiritual practices that many find calming. They do not treat or cure any disease and must never replace a doctor, medicine or therapy."],
            ["How does an astrologer choose a remedy?", "By reading your Kundli: which graha is weak or troubled, which dasha is running, and what you are going through. The remedy then matches that graha."],
            ["Do I have to buy a gemstone or book a puja?", "No. Many remedies cost nothing, such as a daily mantra, a small daan or a habit to change. A good astrologer explains what a remedy is for and leaves the choice to you."],
            ["Can I see the puja that is done for me?", "Pujas at Shri Mahakal Dham are done in your name and gotra, and photos and video are sent to you afterwards."],
            ["Is a Vedic remedy guaranteed to work?", "No. Results differ from person to person and nothing is guaranteed. Remedies are best seen as a way to bring focus, faith and calm to a hard time."],
        ],
        outro: {
            kicker: "In short",
            h2: "Choose remedies slowly and ask why",
            text: [
                "The best sign of a good Vedic healer is that they can tell you why a remedy was picked for your chart, and they leave the final choice with you.",
                "Start with the free and simple practices, keep medical care first, and treat any puja or stone as an expression of faith rather than a guaranteed fix.",
            ],
        },
        seo: {
            primary: "Vedic healers",
            secondary: ["Vedic remedies", "upay for kundli", "Vedic astrologer online", "mantra and puja remedies", "graha shanti"],
            longtail: ["what do Vedic healers do", "how are astrology remedies chosen", "free Vedic remedies for planets", "Vedic remedies for Shani period", "are astrology remedies safe"],
            hashtags: ["#VedicHealers", "#VedicRemedies", "#Upay", "#GrahaShanti", "#MantraChanting", "#VedicAstrology", "#AstroShrine", "#PujaForPeace"],
            images: [
                { placement: "Hero / top of article", prompt: "Realistic editorial photograph of a Vedic pundit reading a Kundli beside a brass diya, rudraksha mala and marigolds, warm temple light, premium Indian spiritual aesthetic", alt: "Vedic astrologer reading a Kundli with a diya and Rudraksha mala", ratio: "16:9" },
                { placement: "After 'How Vedic healing works here'", prompt: "Close-up photograph of hands holding a rudraksha mala at sunrise by a river, soft golden light, Indian spiritual aesthetic", alt: "Hands holding a Rudraksha mala for daily mantra practice", ratio: "4:3" },
                { placement: "Before the FAQs", prompt: "Photograph of a small home puja corner with a diya, flowers and a copper kalash in a modern Indian home, calm morning light", alt: "Home puja corner with diya and kalash", ratio: "3:2" },
            ],
        },
    };
};
