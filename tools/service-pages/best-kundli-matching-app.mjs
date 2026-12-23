// Best Kundli Matching App: "best kundli matching app", "kundli milan app". App facts: tools/app-listings.mjs.
import { APPS, article, checkedNote, compareTable, play } from "../app-listings.mjs";
const H1 = "Best Kundli matching app for marriage: 6 Kundli Milan apps compared";
export default ({ SITE, APP, PLAY, btn, btnLight, btnOutline, cards, steps, prose, notice, section }) => ({
    order: 16, inMenu: false,
    path: "/best-kundli-matching-app",
    nav: "Best Kundli Matching App",
    icon: "heart",
    title: "Best Kundli Matching App for Marriage: 6 Compared (2026)",
    description: "Six Kundli matching apps compared for marriage: what they ask for, which doshas they check, and why a 36 guna score alone can mislead a family about a match.",
    kicker: "Kundli Milan app &bull; Marriage",
    h1: H1,
    sub: "Some apps match two full birth charts. Others match only the rashi and nakshatra. For a marriage decision, that difference matters more than the score.",
    accent: ".77,.36,.15",
    heroButtons: [btn(`${APP}/kundli/milan`, "heart", "Match two Kundlis free"), btnLight(PLAY, "download-simple", "Get the Android app")],
    extraLd: [article(SITE, "/best-kundli-matching-app", H1)],
    intro: [
        "<strong>Short answer:</strong> if you have both people's full birth details, use an app that works from them, such as <strong>AstroSage Kundli</strong>, <strong>Drik Panchang</strong>, <strong>Kundli by Vedic Rishi</strong> or our <strong>AstroShrine</strong>. If all you know is each person's rashi and nakshatra, the simpler <strong>Kundli Milan</strong> apps from Nithra or Regional Calendars will give you the 36-guna score.",
        "AstroShrine is our own app. It shows the gunas out of 36, the doshas along with their traditional cancellations, and Navamsha matching. It is also the smallest app on this page, so compare its result with another one before you rely on it.",
        checkedNote,
    ],
    body: [
        section("milan-app-compare", "Side by side", "Six Kundli Milan apps compared", "The most installed app comes first. This order is not a ranking.", compareTable("Six Kundli matching apps compared", ["What it matches", "Beyond the 36 gunas"], [
            ["astrosage", "Two Kundlis, Ashtakoota 36 points", "Mangal Dosh and full charts in the same app"],
            ["drik", "Two horoscopes, Ashta Kuta", "Bhakuta and Nadi doshas; results are saved"],
            ["vedicrishi", "Two Kundlis", "Manglik analysis; a 25+ page matching report is offered"],
            ["regional", "Rashi and nakshatra of the couple", "Explains the 8 kootas"],
            ["nithra", "Rashi and nakshatra of the couple", "Marriage muhurat and rashifal"],
            ["astroshrine", "Birth details of both people, Ashtakoot 36 points", "Nadi, Bhakoot and Mangal dosha with cancellations, Navamsha matching, astrologers to ask"],
        ])),
        section("milan-app-difference", "The real difference", "Full birth details or only rashi and nakshatra?", "Both give a score out of 36. They do not tell you the same amount.", prose([
            "All eight kootas come from the Moon: its sign and its nakshatra at birth. So an app that knows only the rashi and nakshatra can work out the 36-guna score correctly, as long as you give it the right ones.",
            "What it cannot see is everything else. Mangal dosha needs Mars and the houses. The seventh house, its lord and the Navamsa need the lagna. The dasha each person is running needs the exact birth time. Families usually ask an astrologer about these after the score.",
        ], [
            ["Why the nakshatra pada matters", ["Each nakshatra has four padas, and nine of the 27 nakshatras are split between two signs. Krittika, for example, has its first pada in Mesh and the other three in Vrishabh. If you choose the wrong sign for such a nakshatra, the score changes."]],
        ])),
        section("milan-app-score", "Read the score", "What a 36 guna score does and does not say", "The points are not shared equally. Three kootas hold 21 of the 36.", prose([
            "Tradition commonly accepts 18 or more. But the total hides where the points were lost. Two couples can both score 24, one after losing all 8 points of Nadi and 4 elsewhere, the other keeping Nadi in full and losing its points across several smaller kootas. Astrologers treat these very differently.",
            "Some apps call anything above 28 a perfect match. We would not. A score describes one traditional method of comparing two Moons. It cannot tell you about kindness, honesty, health or money habits.",
        ])),
        section("milan-app-steps", "Do it properly", "How to match two Kundlis on your phone in five steps", "", steps([
            ["Collect both birth details", "Date, exact time and town for both people. Take the time from a birth certificate or hospital record where you can."],
            ["Run the match", "Note the total and also the points for each koota, especially Nadi (8), Bhakoot (7) and Gana (6)."],
            ["Look at doshas and cancellations together", "A dosha listed without its exceptions is half the information. Traditional texts and family customs list several situations where Nadi or Mangal dosha is not counted."],
            ["Repeat it in a second app", "The koota points should agree. If they do not, one app has a different nakshatra for someone, so check that birth time."],
            ["Talk before you decide", "Take the result to an astrologer you trust, and more importantly let the two people talk to each other."],
        ])),
        section("milan-app-choose", "Checklist", "Four things a good Kundli matching app should do", "", cards([
            ["list-numbers", "Show all eight kootas", "A single number is not enough. You should see the points for each koota and what it stands for."],
            ["scales", "Explain a dosha calmly", "It should say what the dosha is and when tradition cancels it, without words meant to frighten the family."],
            ["user-circle-check", "Work from exact birth details", "Date, time and place for both people, so that the lagna and Mars can be checked as well."],
            ["lock-key", "Respect both people's privacy", "You are entering someone else's birth details too. Ask them first, and use an app with a clear privacy policy."],
        ]) + notice("info", "Guna Milan is a traditional custom, not a test of whether a marriage will succeed. A low score is not a reason to shame anyone, and a high score is not a promise.")),
    ],
    examples: {
        kicker: "In practice", h2: "Two families, the same score, different questions", lead: "Illustrative situations, not real customer stories.",
        items: [
            ["Say the Verma family, Jabalpur", "The match scores 26, but Nadi shows 0 out of 8. Instead of saying no at once, they check both birth times, look at whether a traditional exception applies, and then ask their family pandit."],
            ["Say Priya and Aman, Jaipur", "They score 17 and both grandmothers are worried. Seeing the eight kootas separately, they find that 13 of the 19 lost points come from just two, Bhakoot and Gana. It gives the families something specific to discuss instead of a frightening number."],
        ],
    },
    cta: { title: "See all eight kootas, not only the total", text: "Enter both birth details to get the gunas, the doshas with their cancellations and Navamsha matching. You need a free account.", buttons: [btn(`${APP}/kundli/milan`, "heart", "Match Kundlis free"), btnOutline(`${APP}/astrologers`, "chats-circle", "Ask an astrologer")] },
    faqs: [
        ["Which is the best app for Kundli matching for marriage?", "Choose one that uses both people's full birth details and shows all eight kootas. AstroSage Kundli, Drik Panchang, Kundli by Vedic Rishi and AstroShrine, which is ours, match two full horoscopes. The Kundli Milan apps from Nithra and Regional Calendars are simpler and work from rashi and nakshatra."],
        ["Kundli Milan app kaun sa hai jo free ho?", "AstroSage, Drik Panchang, Nithra Kundli Milan aur AstroShrine me 36 gun milan free hai. AstroShrine me dono ki janm tithi, samay aur sthan dalkar gun, dosh aur unke parihar dekh sakte hain. Iske liye free account chahiye."],
        ["How many gunas should match for marriage?", "Tradition commonly accepts 18 or more out of 36. Where the points were lost matters too: Nadi carries 8, Bhakoot 7 and Gana 6. Many astrologers also check Mangal dosha and the seventh house before giving an opinion."],
        ["Can I match Kundlis by name only?", "Some apps match by the first syllable of the name, which stands in for the nakshatra. It works only if the name was chosen from the birth nakshatra, so treat it as a rough guide. Birth details are more reliable."],
        ["Why do two matching apps give different scores?", "Usually because one has a different nakshatra or pada for one person, caused by a different birth time, place or ayanamsa. Some regional traditions also score a few kootas differently. Compare the eight kootas one by one to find where they differ."],
    ],
    outro: { kicker: "The short version", h2: "Use the app for the arithmetic and people for the decision", text: [
        "Any careful app can count 36 gunas. The better ones show where the points went, whether a dosha is cancelled, and what they could not check.",
        "Start with the free match, look at the eight kootas, and take your questions to someone your family trusts. The final word belongs to the two people getting married.",
    ] },
    seo: {
        primary: "best kundli matching app", secondary: ["kundli milan app", "kundli matching app for marriage", "best kundli milan app", "kundli matching app free", "gun milan app"],
        longtail: ["kundli milan app kaun sa hai", "best kundli matching app in India", "kundli matching app by date of birth", "why kundli matching scores differ"],
        hashtags: ["#KundliMatching", "#KundliMilan", "#GunMilan", "#IndianWedding", "#AstroShrine"],
        images: [
            { placement: "Hero", prompt: "Editorial photograph of an Indian bride and groom's hands during a wedding ritual with marigolds, warm light, no text", alt: "Hands of a bride and groom during a Hindu wedding ritual", ratio: "16:9" },
            { placement: "After the score section", prompt: "Two hand-drawn North Indian birth charts side by side on handmade paper, natural light, no text", alt: "Two Kundlis placed side by side for matching", ratio: "4:3" },
        ],
    },
});
