// Kundli Milan: landing page for "kundli milan" and "marriage astrology". Built by tools/make-service-pages.mjs.
// The other marriage posts (guna milan, nadi and bhakoot dosh, manglik, shaadi kab hogi) link here as their main guide.
export default ({ APP, btn, btnLight, btnOutline, cards, steps, prose, notice, section }) => ({
    order: 3.5,
    path: "/kundli-milan",
    nav: "Kundli Milan",
    icon: "heart",
    title: "Kundli Milan for Marriage: 36 Guna Matching | AstroShrine",
    description: "Kundli milan for marriage: how the 36 guna Ashtakoot score works, what Nadi, Bhakoot and Mangal dosha mean, their exceptions, and how to match two kundlis free.",
    kicker: "Kundli Milan &bull; Marriage Astrology",
    h1: "Kundli Milan for Marriage: What the 36 Gunas, Nadi Dosha and Mangal Dosha Really Check",
    sub: "How Ashtakoot matching is scored, which doshas families ask about, where the exceptions are, and how to match two kundlis free on AstroShrine.",
    accent: ".86,.32,.42",
    heroButtons: [btn(`${APP}/login?next=/kundli/milan`, "heart", "Match two kundlis free"), btnLight(`${APP}/astrologers?filter=Kundli`, "chats-circle", "Ask a kundli astrologer")],
    intro: [
        "In many Indian families a rishta moves forward only after the kundlis are matched. The pandit counts the gunas, someone asks whether either side is manglik, and a number like 22 out of 36 becomes the talk of both houses.",
        "That number comes from Ashtakoot milan, a traditional method that compares the Moon signs and birth nakshatras of the two people across eight factors. It is quick, it is the same everywhere, and it covers only part of what an astrologer looks at for marriage.",
        "This page explains what each part of kundli milan checks, how to read the score and the doshas, and what a fuller marriage reading adds. Matching is traditional guidance for reflection. It cannot promise a happy marriage or rule one out.",
    ],
    body: [
        section("kundli-milan-ashtakoot", "Ashtakoot", "The eight kootas and their 36 points",
            "Each koota compares the bride's and groom's Moon sign or nakshatra. The points add up to 36.",
            cards([
                ["users", "Varna (1)", "Temperament and outlook, from the sign type of each Moon."],
                ["handshake", "Vashya (2)", "Mutual attraction and influence between the two signs."],
                ["star-four", "Tara (3)", "Counts from one birth nakshatra to the other, for well-being."],
                ["paw-print", "Yoni (4)", "Physical and instinctive compatibility, from the animal of each nakshatra."],
                ["smiley", "Graha Maitri (5)", "Friendship between the lords of the two Moon signs, for mental rapport."],
                ["masks-theater", "Gana (6)", "Deva, Manushya or Rakshasa nature of each nakshatra."],
                ["arrows-left-right", "Bhakoot (7)", "The distance between the two Moon signs. The 2/12, 6/8 and 5/9 pairs score zero."],
                ["pulse", "Nadi (8)", "Adi, Madhya or Antya nadi. The same nadi for both scores zero, the most discussed result in matching."],
            ])),
        section("kundli-milan-score", "The score", "How many gunas should match?",
            "Most families use the same broad bands. Astrologers add their own judgement on top.",
            prose([
                "Below 18 out of 36 is traditionally not recommended. 18 to 24 is read as acceptable, 25 to 32 as good and above 32 as very good. These bands are a convention, not a law, and different panchangs and pandits draw them slightly differently.",
                "The total hides a lot. A 26 with zero in Nadi is read differently from a 20 where Nadi and Bhakoot are full, because those two kootas carry 15 of the 36 points between them. That is why a careful astrologer reads the koota table, not just the total.",
            ], [
                ["Read the table, not only the number", [
                    "Look at which kootas scored zero. A zero in Varna or Vashya is minor. A zero in Nadi, Bhakoot or Gana is what families usually ask about, and each has traditional exceptions.",
                ]],
            ])),
        section("kundli-milan-dosha", "Doshas", "Nadi, Bhakoot and Mangal dosha, and their exceptions",
            "The three doshas people worry about most, and when tradition says they do not apply.",
            prose([
                "<b>Nadi dosha</b> is when both people have the same nadi, which scores 0 of 8. Classical rules give exceptions, for example when both share the same Moon sign but different nakshatras, or the same nakshatra in different Moon signs. Read more in our guide to <a href=\"/blog/nadi-dosh\">Nadi dosh</a>.",
                "<b>Bhakoot dosha</b> is when the two Moon signs sit 2/12, 6/8 or 5/9 from each other. It is often treated as cancelled when the lords of both signs are the same or are friends. See <a href=\"/blog/bhakoot-dosh\">Bhakoot dosh</a>.",
                "<b>Mangal dosha</b> (manglik) is about Mars in the 1st, 2nd, 4th, 7th, 8th or 12th house, counted from the lagna, the Moon or Venus. It is not part of the 36 points; it is checked separately. The most widely used exception is when both charts have it, so it balances out. See <a href=\"/blog/mangal-dosha-manglik-dosha-meaning-how-to-check-cancellation-and-remedies\">Mangal dosha, its cancellation and remedies</a>.",
            ]) + notice("info", "The AstroShrine matching tool shows each dosha with the traditional exception that applies to your two charts, so you can see why it says cancelled, partly cancelled or not cancelled.")),
        section("kundli-milan-beyond", "Beyond the gunas", "What a full marriage reading adds",
            "Ashtakoot uses only the two Moons. An astrologer reading for marriage looks at the whole chart.",
            cards([
                ["house-line", "7th house and its lord", "The house of marriage and partnership in each chart, its lord and the planets in or aspecting it."],
                ["heart", "Venus and Jupiter", "Venus for relationships, and Jupiter, traditionally read for the husband in a woman's chart."],
                ["chart-pie-slice", "Navamsha (D9)", "The divisional chart most astrologers check for marriage, read next to the birth chart."],
                ["clock", "Dasha and timing", "Which periods are running for both, and when the chart suggests marriage themes, as in <a href=\"/blog/meri-shaadi-kab-hogi\">meri shaadi kab hogi</a>."],
            ]) + prose(["For a love marriage the families have already chosen each other, and the question is usually about timing or a dosha. Our guide to <a href=\"/blog/love-marriage-yog-kundli\">love marriage yog in the kundli</a> covers what astrologers look for."])),
        section("kundli-milan-how", "On AstroShrine", "How to match two kundlis free",
            "You need the date, time and place of birth for both people.",
            steps([
                ["Open the matching tool", "Sign in and open Kundli Milan in the AstroShrine app. It is free."],
                ["Enter both birth details", "Bride's and groom's date, exact time and place of birth. A wrong time can change the nakshatra and the Mangal dosha result."],
                ["Read the koota table", "See the points for all eight kootas, the total out of 36, and Nadi, Bhakoot and Mangal dosha with their exceptions."],
                ["Ask an astrologer if you need to", "Chat with a kundli astrologer from ₹5/min or call from ₹6/min, with the rate shown before you start. Matching by name only is covered in <a href=\"/blog/naam-se-kundli-milan\">naam se kundli milan</a>."],
            ]) + notice("calendar-dots", "Once the match is agreed, pick a date from the <a href=\"/blog/vivah-muhurat-2027\">vivah muhurat 2027</a> list. Weddings are traditionally not held in Kharmas or Chaturmas.")),
    ],
    examples: {
        kicker: "Examples", h2: "Three common matching questions", lead: "Names and details below are illustrative.",
        items: [
            ["24 gunas, but Nadi is zero", "Say Priya and Aman score 24, with 0 in Nadi. The tool checks whether their Moon signs and nakshatras meet one of the classical exceptions before the families decide how much weight to give it."],
            ["One side is manglik", "Say Neha's chart has Mars in the 7th from her lagna and Rahul's does not. They check whether Rahul's chart has Mars or Saturn in one of the dosha houses, which many astrologers read as balancing it, and what a Mangal shanti involves."],
            ["Birth time is only approximate", "Say Vikram's family remembers 'early morning'. His Moon may change nakshatra over a few hours, so they run the match at two times and ask an astrologer which result to trust."],
        ],
    },
    cta: {
        title: "Match two kundlis now",
        text: "Kundli Milan is free in the AstroShrine app: all eight kootas, the 36-point total, and Nadi, Bhakoot and Mangal dosha with their exceptions. Talk to a kundli astrologer if you want the whole chart read.",
        buttons: [btn(`${APP}/login?next=/kundli/milan`, "heart", "Match kundlis free"), btnOutline(`${APP}/astrologers?filter=Kundli`, "chats-circle", "Kundli astrologers")],
    },
    faqs: [
        ["How many gunas should match for marriage?", "Traditionally at least 18 of 36. 18 to 24 is read as acceptable, 25 to 32 as good and above 32 as very good. Astrologers also look at which kootas scored zero, not only the total."],
        ["Is kundli milan free on AstroShrine?", "Yes. The Kundli Milan tool in the app is free with an account. Talking to an astrologer is paid per minute, and the rate is shown before you start."],
        ["What is Nadi dosha and can it be cancelled?", "Nadi dosha is when both people have the same nadi, scoring 0 of 8. Classical rules list exceptions, such as the same Moon sign with different nakshatras. The tool shows which exception, if any, applies."],
        ["If both are manglik, is Mangal dosha cancelled?", "That is the most widely used exception: when both charts have Mangal dosha, it is read as balanced. Astrologers also look at the strength of Mars and other cancellations."],
        ["Can kundli milan be done by name only?", "Name matching uses the nakshatra suggested by the first syllable of the name, so it is far less exact than matching from birth details. Use it only when no birth time is known."],
        ["Does a high guna score guarantee a happy marriage?", "No. The score is a traditional check of the two Moon signs. It says nothing certain about character, values or how two people will get along, and no result is guaranteed."],
    ],
    outro: {
        kicker: "In short", h2: "Use the match as one input, not a verdict",
        text: [
            "Kundli milan compares two Moons across eight kootas and adds up to 36. Read which kootas scored zero, check Nadi, Bhakoot and Mangal dosha with their exceptions, and get the birth times right.",
            "Then weigh it next to what matters most in a marriage: the two people, their families and their values.",
        ],
    },
    seo: {
        primary: "kundli milan",
        secondary: ["marriage astrology", "kundli matching for marriage", "guna milan", "36 gun milan", "kundli milan by date of birth", "Ashtakoot milan"],
        longtail: ["how many gunas should match for marriage", "nadi dosha cancellation rules", "is mangal dosha cancelled if both are manglik", "kundli milan free online with doshas", "kundli milan by name and date of birth"],
        hashtags: ["#KundliMilan", "#KundliMatching", "#GunaMilan", "#MarriageAstrology", "#MangalDosha", "#VedicAstrology", "#AstroShrine"],
        images: [
            { placement: "Hero", prompt: "Realistic editorial photograph of two printed kundli charts side by side on a wooden table with marigold flowers, a brass diya and a pair of red and gold wedding bangles, warm natural light, no readable text, faces not shown", alt: "Two kundli charts side by side with marigold flowers and wedding bangles", ratio: "16:9" },
            { placement: "After the doshas section", prompt: "Realistic editorial photograph of an Indian couple's hands with mehndi holding a phone that shows a matching score, soft daylight, modest and respectful, faces not shown", alt: "Couple's hands with mehndi checking a kundli match on a phone", ratio: "4:3" },
        ],
    },
});
