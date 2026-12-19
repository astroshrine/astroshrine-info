// Rudrabhishek Puja Booking: landing page for "Rudrabhishek puja booking". Built by tools/make-service-pages.mjs.
export default ({ APP, PLAY, GEMS, TEMPLE, btn, btnLight, btnOutline, cards, steps, prose, notice, section, PUJAS, PUJA_CATS }) => ({
    order: 9,
    path: "/rudrabhishek-puja-booking",
    nav: "Rudrabhishek Puja Booking",
    icon: "drop",
    title: "Rudrabhishek Puja Booking: Meaning, Dravyas and Best Days",
    description: "What is Rudrabhishek and why are milk, curd, honey and bilva offered? Learn the dravyas, Parthiv vs regular Rudrabhishek, auspicious days and how to book it online.",
    kicker: "Shiva Puja &bull; Abhishek",
    h1: "Rudrabhishek Puja Booking: What Is Offered to Shiva, and When Is It Done?",
    sub: "The meaning of Rudrabhishek, what each offering stands for, how a Parthiv Rudrabhishek differs, which days are considered auspicious, and how booking works.",
    accent: ".30,.45,.75",
    heroButtons: [btn(TEMPLE, "drop", "Book Rudrabhishek"), btnLight("/pujas/parthiv-rudrabhishek", "book-open-text", "Read the Parthiv vidhi")],
    intro: [
        "On a Monday in Shravan, long queues form outside Shiva temples across India, and many devotees carry a lota of water and a few bilva leaves. Behind that simple scene is one of the most widely performed Shiva rituals: the abhishek.",
        "Rudrabhishek is the ritual bathing of the Shivling with sacred offerings while Rudra mantras are chanted. Families book it for many reasons: devotion, a family milestone, a new beginning, or simply because Mahadev is their ishta devta.",
        "This guide explains what Rudrabhishek is, what the offerings mean in tradition, how Parthiv Rudrabhishek differs, which days are favoured, and how booking works.",
    ],
    body: [
        section("rudra-what", "The ritual", "What is Rudrabhishek?", "", prose([
            "Abhishek means ritual bathing of a deity. In Rudrabhishek the Shivling is bathed with offerings in a set order while Rudrashtadhyayi (Rudri) mantras are recited. It is a devotional offering to Shiva in his Rudra form, and it is carried out by trained pundits.",
            "Traditionally, devotees do it to express devotion and to seek peace, protection and the grace of Mahadev. These are spiritual aims. The ritual is not a medical, financial or legal remedy, and no outcome is guaranteed.",
        ])),
        section("rudra-dravya", "Offerings", "Abhishek dravyas: what is offered and why", "These are the offerings in the Parthiv Rudrabhishek performed through AstroShrine. Their meanings below are traditional associations, which differ across families and regions.", cards([
            ["drop", "Water", "The first and simplest offering, a symbol of purity and cooling."],
            ["flower-lotus", "Milk and curd", "Offered in devotion; milk is associated with purity and curd with nourishment."],
            ["sparkle", "Ghee and honey", "Both are seen in tradition as auspicious and sweet offerings."],
            ["leaf", "Sugarcane juice", "A sweet offering that is also part of the abhishek."],
            ["tree", "Bilva, dhatura and bhasma", "Bilva leaves are dear to Shiva in tradition; dhatura and bhasma are also offered."],
        ])),
        section("rudra-parthiv", "Two forms", "Parthiv Rudrabhishek vs regular Rudrabhishek", "", prose([
            "In a regular Rudrabhishek, the abhishek is performed on an existing Shivling. In a Parthiv Rudrabhishek, the Shivling itself is made by hand from sacred clay for the puja.",
        ], [
            ["How the Parthiv puja is done", [
                "A Shivling is hand-made from sacred clay, and prana-pratishtha is performed to invoke the deity in it. Abhishek follows with water, milk, curd, ghee, honey and sugarcane juice, with Rudrashtadhyayi (Rudri) mantras. Bilva, dhatura and bhasma are offered. After the puja, the Parthiv Shivling undergoes visarjan, as is the tradition.",
                "The dakshina for Parthiv Rudrabhishek is ₹5,100. Read the full vidhi on the <a href=\"/pujas/parthiv-rudrabhishek\">Parthiv Rudrabhishek page</a>.",
            ]],
        ])),
        section("rudra-days", "Timing", "Auspicious days for Rudrabhishek", "These days are traditionally considered especially auspicious. On other days, the pundit chooses a date by Shivvaas.", cards([
            ["calendar-dots", "Shravan month", "The month dedicated to Shiva in tradition, when many devotees do abhishek."],
            ["moon-stars", "Mondays", "The weekday associated with Shiva."],
            ["clock", "Pradosh", "The twilight period of Trayodashi tithi, considered auspicious for Shiva worship."],
            ["moon-stars", "Masik Shivratri", "The monthly Shivratri, considered a favourable time."],
            ["flame", "Maha Shivratri", "The great night of Shiva. See the <a href=\"/pujas/maha-shivratri-puja\">Maha Shivratri Puja</a>.", "/pujas/maha-shivratri-puja", "Read more"],
        ]) + `<p class="sv-lead" style="margin-top:1.2rem">Check today's tithi on the <a href="/panchang">panchang page</a>.</p>`),
        section("rudra-book", "Booking", "How booking works", "", steps([
            ["Choose the puja", "Read the Parthiv Rudrabhishek page or the Maha Shivratri puja page."],
            ["Book through the temple", "Share the devotee's name, gotra and your sankalp, and choose a date."],
            ["The puja is performed", "At Shri Mahakal Dham, Amleshwar (Raipur), on the Kharun river bank near a swayambhu Shivling. You need not be present."],
            ["Photos and video follow", "They are sent to you afterwards, not live."],
        ])),
    ],
    examples: {
        kicker: "Illustrative cases",
        h2: "Why families book a Rudrabhishek",
        lead: "These are made-up examples, not testimonials.",
        items: [
            ["Say Anil, 52, from Jabalpur", "Every Shravan Monday he visits a temple, but this year he travels for work. He books a Parthiv Rudrabhishek for one of the Mondays and sits at home with his own prayer at the same hour."],
            ["Say Kavita, 27, in Pune", "She wants to offer an abhishek for her grandmother's birthday. She gives the name and gotra for the sankalp and shares the photos with the family afterwards."],
            ["Say the Joshis in Delhi", "They book a Maha Shivratri puja as a family tradition, since travelling to a Shiva temple that night is difficult."],
        ],
    },
    cta: {
        title: "Book a Rudrabhishek in your family's name",
        text: "Read the vidhi first. Then book through the temple.",
        buttons: [btn(TEMPLE, "drop", "Book Rudrabhishek"), btnOutline("/pujas/maha-shivratri-puja", "moon-stars", "Maha Shivratri Puja")],
    },
    faqs: [
        ["What is Rudrabhishek?", "Rudrabhishek is the ritual bathing of a Shivling with offerings such as water, milk, curd, ghee, honey and sugarcane juice while Rudri mantras are chanted. It is a devotional offering to Shiva."],
        ["What is the difference between Parthiv Rudrabhishek and regular Rudrabhishek?", "In a Parthiv Rudrabhishek the Shivling is hand-made from sacred clay, given prana-pratishtha, worshipped with abhishek and then immersed in visarjan. A regular Rudrabhishek is done on an existing Shivling."],
        ["Which days are best for Rudrabhishek?", "Shravan, Mondays, Pradosh, masik Shivratri and Maha Shivratri are traditionally considered especially auspicious. On other days, a date is chosen by Shivvaas."],
        ["How much is Parthiv Rudrabhishek?", "The dakshina for Parthiv Rudrabhishek on AstroShrine is ₹5,100."],
        ["Do I need to be present?", "No. The puja is performed at Shri Mahakal Dham in your name and gotra, and photos and video are sent to you afterwards."],
        ["Will Rudrabhishek solve my problems?", "No result is guaranteed. It is a devotional practice, and many people find it calming. It does not replace medical, legal or financial advice."],
    ],
    outro: {
        kicker: "In short",
        h2: "A simple ritual with a long tradition behind it",
        text: [
            "Rudrabhishek is, at heart, an offering of water and devotion to Shiva. The dravyas, the mantras and the timing add layers of tradition that families follow in their own ways.",
            "Whichever form you choose, go in with clear expectations: it is a spiritual practice, the day matters to many devotees but not to all, and the sankalp in your name is what makes the puja yours.",
        ],
    },
    seo: {
        primary: "Rudrabhishek puja booking",
        secondary: ["Parthiv Rudrabhishek", "Rudrabhishek online", "Rudrabhishek puja vidhi", "Shiva abhishek", "Maha Shivratri puja"],
        longtail: ["what is Rudrabhishek puja", "Rudrabhishek puja samagri and dravya", "best day for Rudrabhishek", "Parthiv Shivling puja explained", "book Rudrabhishek online in my name"],
        hashtags: ["#Rudrabhishek", "#ParthivRudrabhishek", "#ShivPuja", "#MahaShivratri", "#Shravan", "#OnlinePuja", "#AstroShrine", "#HarHarMahadev"],
        images: [
            { placement: "Hero / top of article", prompt: "Realistic editorial photograph of an abhishek on a Shivling with milk flowing, bilva leaves, brass vessels, warm lamp light, premium Indian spiritual aesthetic", alt: "Abhishek of a Shivling with milk and bilva leaves for Rudrabhishek", ratio: "16:9" },
            { placement: "After 'Abhishek dravyas'", prompt: "Flat-lay photograph of copper vessels with milk, curd, honey, ghee, sugarcane juice, bilva leaves and bhasma on a dark wooden surface, traditional Indian styling", alt: "Abhishek dravyas laid out for Rudrabhishek", ratio: "4:3" },
            { placement: "Before the examples section", prompt: "Photograph of a hand-made clay Shivling being shaped by a priest's hands at a riverbank temple at dawn, soft light", alt: "Priest shaping a clay Parthiv Shivling for Parthiv Rudrabhishek", ratio: "3:2" },
        ],
    },
});
