// Astrologer in Raipur: landing page for "best astrologer in raipur". Built by tools/make-service-pages.mjs.
// In-person visits are at Jyotish Samadhan, the same company's office (owner confirmed 24 and 26 Dec 2026).
// Media facts are the sourced list from /blog/why-astroshrine-for-your-kundli. Never call ourselves "the best".
const MAP = "https://www.google.com/maps/search/?api=1&query=Jyotish+Samadhan+Avanti+Vihar+Raipur";
const OFFICE = "tel:+917714050500", MOBILE = "tel:+919893363928";
const a = (href, text) => `<a href="${href}"${href.startsWith("http") ? ' target="_blank" rel="noopener"' : ""}>${text}</a>`;

export default ({ SITE, APP, btn, btnLight, btnOutline, cards, steps, prose, notice, section }) => ({
    order: 2.5,
    inMenu: false,
    path: "/astrologer-in-raipur",
    nav: "Astrologer in Raipur",
    icon: "map-pin",
    title: "Astrologer in Raipur: Meet Pt. Priya Sharan Tripathi",
    description: "Looking for the best astrologer in Raipur? Meet Pt. Priya Sharan Tripathi at Jyotish Samadhan, Avanti Vihar. Address, phone, what to bring and how to choose.",
    kicker: "Raipur &bull; Jyotish Samadhan",
    h1: "Astrologer in Raipur: meet Pt. Priya Sharan Tripathi in person",
    sub: "Bring your kundli and your questions to Jyotish Samadhan, our office in Avanti Vihar, Raipur. Please call before you come.",
    accent: ".78,.36,.14",
    heroButtons: [btn(OFFICE, "phone-call", "Call the office"), btnLight(MAP, "map-pin", "Get directions")],
    intro: [
        "Pt. Priya Sharan Tripathi meets people in person at Jyotish Samadhan, the Raipur office of the company behind AstroShrine. It is in Avanti Vihar, on St. Xavier's School Road, in front of Akanksha School.",
        "This page tells you who he is, how to visit, what to bring, and how to compare any astrologer in Raipur before you share your birth details.",
    ],
    body: [
        section("air-visit", "Visit us", "Jyotish Samadhan, Avanti Vihar: address and phone", "", cards([
            ["map-pin", "Address", "In front of Akanksha School, St. Xavier's School Road, Avanti Vihar, Raipur, Chhattisgarh 492001", MAP, "Open in Google Maps"],
            ["phone-call", "Office phone", "0771 405 0500. Call first to fix a time, and ask about the fee before you book.", OFFICE, "Call the office"],
            ["device-mobile", "AstroShrine mobile", "98933 63928, for help with the app, online consultations and pujas.", MOBILE, "Call AstroShrine"],
        ])),
        section("air-who", "Your astrologer", "Who is Pt. Priya Sharan Tripathi?", "", prose([
            "Pt. Priya Sharan Tripathi, also known as Pt. P. S. Tripathi, is a fourth-generation Vedic astrologer from Chhattisgarh with more than 40 years of experience. He is the founder of AstroShrine, heads Shri Mahakal Dham in Amleshwar, and is founder and chief editor of <em>Future For You</em>, a Hindi astrology monthly published from Raipur since 2014.",
        ], [
            ["Where you may have seen or heard him", [
                `<strong>Television:</strong> <em>Sitare Hamare</em> on IBC24, with episodes on ${a("https://www.youtube.com/watch?v=vdwzz9Uh_Ag", "facing misfortune")} and ${a("https://www.youtube.com/watch?v=eF8PXaz_f7g", "peace of mind")} on the channel's own YouTube page, along with Sahara Samay, Zee 24 Ghante Chhattisgarh and INH News.`,
                "<strong>Radio:</strong> Radio Mirchi, Radio Rangila 104.8 FM and My FM.",
                `<strong>Print and digital:</strong> Dainik Bhaskar, Deshbandhu, and ETV Bharat, which quoted him on ${a("https://www.etvbharat.com/hi/state/karwa-chauth-2026-know-moonrise-time-method-of-worship-and-significance-of-katha-cts26102807106", "Karwa Chauth 2026")}.`,
                `Read the full story in ${a("/blog/why-astroshrine-for-your-kundli", "why people bring their kundli to AstroShrine")}.`,
            ]],
        ])),
        section("air-topics", "What people ask", "Questions you can bring to the Raipur office", "", cards([
            ["heart", "Marriage and kundli matching", "Guna milan, Manglik questions and timing. You can check the score yourself first.", "/kundli-milan", "How kundli matching works"],
            ["briefcase", "Career and business", "A job change, a new venture or a slow period, read alongside your current dasha."],
            ["house-line", "Home and Vastu", "Buying, building or rearranging a home or shop.", "/online-vastu-consultant", "About Vastu advice"],
            ["flame", "Dosha and puja", "Whether a puja is traditional for your chart. Pujas are performed at Shri Mahakal Dham, Amleshwar, near Raipur.", "/pujas", "See the pujas"],
        ])),
        section("air-bring", "Before you visit", "What to bring to your first meeting", "", steps([
            ["Birth details", "Date, exact time and place of birth. If you are not sure of the time, say so."],
            ["Your kundli, if you have one", `A printed or old handwritten kundli is useful. If you have none, ${a("/free-online-kundli", "make a free one")} before you come.`],
            ["Both kundlis for a match", "For marriage questions, bring the birth details of both people."],
            ["Two or three clear questions", "Write them down. A specific question gets a more useful answer than \"tell me my future\"."],
        ])),
        section("air-choose", "Compare fairly", "How to choose the best astrologer in Raipur for you", "No list can decide this for you. Ask these questions of every astrologer you consider, including us.", cards([
            ["identification-card", "Can you verify the person?", "Look for a real name, an address you can visit and work you can check for yourself."],
            ["currency-inr", "Is the fee clear first?", "Know the fee before you sit down. Extra remedies should never come as a surprise."],
            ["chat-text", "Do they explain the reason?", "A good astrologer shows you which part of the chart an answer comes from."],
            ["shield-check", "Do they avoid fear?", "Be careful with anyone who says something terrible will happen unless you pay today."],
            ["star", "What do reviews say?", "Read recent reviews, both good and bad. Jyotish Samadhan's are public on Google Maps.", MAP, "Read them on Google"],
        ]) + notice("warning", "No astrologer can promise a marriage, a job, a cure or a court result. For health, legal or money matters, speak to a qualified professional as well.")),
        section("air-hindi", "हिंदी में", "रायपुर में ज्योतिषी से मिलें", "", `<div class="sv-prose" lang="hi" data-no-i18n>
        <p>पं. प्रियाशरण त्रिपाठी रायपुर के अवंति विहार में हमारे कार्यालय <strong>ज्योतिष समाधान</strong> में लोगों से मिलते हैं। वे छत्तीसगढ़ के वैदिक ज्योतिषी हैं, 40 वर्ष से अधिक का अनुभव रखते हैं और IBC24 के कार्यक्रम <em>सितारे हमारे</em> से जाने जाते हैं।</p>
        <h3>पता और फ़ोन</h3>
        <p>आकांक्षा स्कूल के सामने, सेंट ज़ेवियर्स स्कूल रोड, अवंति विहार, रायपुर, छत्तीसगढ़ 492001। फ़ोन: ${a(OFFICE, "0771 405 0500")}</p>
        <h3>आने से पहले</h3>
        <p>पहले फ़ोन करके समय तय करें और फ़ीस पूछ लें। जन्म की तारीख, सही समय और स्थान साथ रखें। कुंडली मिलान के लिए दोनों की जन्म जानकारी लाएँ।</p>
    </div>`),
    ],
    examples: {
        kicker: "Visit or online?",
        h2: "When to visit the office and when to stay online",
        lead: "Illustrative situations, not real customer stories.",
        items: [
            ["A family in Shankar Nagar", "Parents want to discuss a match with both kundlis on the table. A visit suits them, because everyone can ask questions together."],
            ["A student in Bhilai", "One quick question about an exam period. A short online chat is simpler than travelling to Raipur."],
            ["A couple who moved to Pune", "They know Pandit ji from television but live far away. They can talk to an AstroShrine astrologer online and book a puja at Amleshwar in their own name and gotra."],
        ],
    },
    cta: {
        title: "Plan your visit to Jyotish Samadhan",
        text: "Call the office to fix a time. If you can't come to Raipur, talk to a verified astrologer online, with chat from ₹5 and calls from ₹6 a minute.",
        buttons: [btn(OFFICE, "phone-call", "0771 405 0500"), btnOutline(`${APP}/astrologers`, "chats-circle", "Talk online")],
    },
    faqs: [
        ["Who is the best astrologer in Raipur?", "There is no official ranking, so compare for yourself. Check the astrologer's name and address, ask the fee first, read recent reviews and see whether they explain their reasoning. Pt. Priya Sharan Tripathi, known from Sitare Hamare on IBC24, meets people at Jyotish Samadhan in Avanti Vihar."],
        ["Where is Jyotish Samadhan in Raipur?", "It is in front of Akanksha School, St. Xavier's School Road, Avanti Vihar, Raipur, Chhattisgarh 492001."],
        ["Do I need an appointment?", "Please call 0771 405 0500 before you come, so that you can fix a time and avoid waiting."],
        ["What is the fee for an office visit?", "Ask the office for the current fee when you call, before you book. Online consultations on AstroShrine start from ₹5 a minute for chat and ₹6 a minute for calls."],
        ["Is Jyotish Samadhan the same as AstroShrine?", "They belong to the same company. Jyotish Samadhan is the office in Raipur where you can meet in person, and AstroShrine is the website and app for online consultations, kundli and puja booking."],
        ["Can I consult from outside Raipur?", "Yes. You can chat or call with astrologers on AstroShrine from anywhere in India and book pujas at Shri Mahakal Dham, Amleshwar, online."],
    ],
    extraLd: [{
        "@type": "LocalBusiness", "@id": `${SITE}/astrologer-in-raipur#office`, name: "Jyotish Samadhan", description: "Vedic astrology office in Avanti Vihar, Raipur, where Pt. Priya Sharan Tripathi meets people in person.",
        url: `${SITE}/astrologer-in-raipur`, telephone: "+91-771-4050500", image: `${SITE}/assets/logo.png`, hasMap: MAP,
        address: { "@type": "PostalAddress", streetAddress: "In front of Akanksha School, St. Xavier's School Road, Avanti Vihar", addressLocality: "Raipur", addressRegion: "Chhattisgarh", postalCode: "492001", addressCountry: "IN" },
        geo: { "@type": "GeoCoordinates", latitude: 21.242438, longitude: 81.6751164 }, areaServed: { "@type": "City", name: "Raipur" },
        parentOrganization: { "@type": "Organization", name: "AstroShrine Private Limited", url: SITE }, employee: { "@type": "Person", name: "Pt. Priya Sharan Tripathi", alternateName: ["Pt. P. S. Tripathi", "पं. प्रियाशरण त्रिपाठी"], jobTitle: "Vedic astrologer" },
    }],
    outro: {
        kicker: "Before you go",
        h2: "Come with a question, leave with a clear explanation",
        text: [
            "A meeting in person gives you time to ask why, not only what. Take notes, ask about anything you did not follow, and treat every remedy as optional.",
            "Then decide for yourself, with your family and at your own pace.",
        ],
    },
    seo: {
        primary: "best astrologer in raipur",
        secondary: ["astrologer in raipur", "raipur astrologer", "jyotish in raipur", "रायपुर के ज्योतिषी", "p s tripathi astrologer raipur", "jyotish samadhan raipur"],
        longtail: ["astrologer in avanti vihar raipur", "kundli matching in raipur", "how to choose an astrologer in raipur", "pandit priya sharan tripathi raipur address", "vastu consultant in raipur"],
        hashtags: ["#RaipurAstrologer", "#AstrologerInRaipur", "#JyotishSamadhan", "#Raipur", "#Chhattisgarh", "#AstroShrine"],
        images: [
            { placement: "Visit us", prompt: "Use a real photograph of the Jyotish Samadhan office entrance, not a generated image", alt: "Entrance of the Jyotish Samadhan office in Avanti Vihar, Raipur", ratio: "4:3" },
            { placement: "Your astrologer", prompt: "Use a real photograph of Pt. Priya Sharan Tripathi at the office, not a generated image", alt: "Pt. Priya Sharan Tripathi at Jyotish Samadhan, Raipur", ratio: "3:2" },
        ],
    },
});
