// Best Kundli App: "best kundli app", "kundli app free", "best kundli app in India". App facts: tools/app-listings.mjs.
import { APPS, article, checkedNote, compareTable, play } from "../app-listings.mjs";
const H1 = "Best Kundli app in India: 6 apps compared by charts, language and ads";
export default ({ SITE, APP, PLAY, btn, btnLight, btnOutline, cards, steps, prose, notice, section }) => ({
    order: 15, inMenu: false,
    path: "/best-kundli-app",
    nav: "Best Kundli App",
    icon: "circles-three-plus",
    title: "Best Kundli App in India (2026): 6 Free Apps Compared",
    description: "Which Kundli app should you use? Six apps compared on charts, dasha, languages and ads, with a 5-minute test to check that any app has made your Kundli correctly.",
    kicker: "Kundli app &bull; India",
    h1: H1,
    sub: "What each app's own listing says, side by side, and a five-minute test to see whether your chart is right. Two of these apps are ours, and we say so.",
    accent: ".86,.55,.12",
    heroButtons: [btn(`${APP}/login?next=/kundli`, "circles-three-plus", "Make a free Kundli"), btnLight(play(APPS.kundaliPanchang[1]), "download-simple", "Free app, no ads")],
    extraLd: [article(SITE, "/best-kundli-app", H1)],
    intro: [
        "<strong>Short answer:</strong> for the deepest technical charts, choose <strong>AstroSage Kundli</strong> or <strong>Drik Panchang</strong>. For a Kundli written in Hindi, look at <strong>Clickastro's Kundli in Hindi</strong>. If you want a simple free Kundli with no ads, try our <strong>Kundali And Panchang</strong> app. If you want to ask a person what your Kundli means, use <strong>AstroShrine</strong>, which is also ours.",
        "A Kundli is arithmetic before it is interpretation. Two good apps given the same birth details and the same settings should place the planets in the same signs. So the real differences are how much detail you get, the language, the ads, and whether anyone can explain the result to you.",
        checkedNote,
    ],
    body: [
        section("kundli-app-compare", "Side by side", "Six Kundli apps compared", "The most installed app comes first. This order is not a ranking.", compareTable("Six Kundli apps compared", ["Charts and dasha", "Languages listed"], [
            ["astrosage", "All 16 divisional charts, KP, Lal Kitab, Varshfal, Vimshottari to five levels", "9, including Hindi, English, Tamil and Bengali"],
            ["clickastro", "Full horoscope with house readings, dasha and transit forecasts", "Hindi"],
            ["drik", "D1 to D60 charts, Bhav Chalit, dasha; North, South and East Indian styles", "10, with English as the default"],
            ["vedicrishi", "21 charts, Jaimini, KP, Ashtakvarga; longer reports are premium", "Hindi, English and Telugu"],
            ["astroshrine", "16 divisional charts, Vimshottari dasha, transits, KP Prashna, PDF", "12, including Hindi and English"],
            ["kundaliPanchang", "Lagna, Moon and Navamsa charts, Vimshottari dasha, PDF; North, South and East styles", "Hindi and English"],
        ]) + prose(["Our own two apps have the fewest installs here, and Kundali And Panchang has no public rating yet. Treat them as you would any new app: try the free part and compare it with a Kundli your family already trusts."])),
        section("kundli-app-pick", "Pick by need", "Which Kundli app fits what you want to do?", "", prose([], [
            ["You are learning jyotish", ["AstroSage lists Shadbala, Ashtakvarga, KP sub-lords, Jaimini and Tajik Varshfal, and lets you choose the ayanamsa. Drik Panchang goes up to the D60 chart. Both show ads, and both give a beginner more than they need on the first day."]],
            ["You want to read it in Hindi", ["Clickastro's app is made for Hindi readers and explains each house in words. AstroShrine and Kundali And Panchang also work fully in Hindi, and AstroShrine adds ten more Indian languages."]],
            ["You only want the chart, quickly and quietly", ["Kundali And Panchang makes the Lagna, Moon and Navamsa charts, shows the running dasha and saves a PDF. It is free, and it has no ads."]],
            ["You want someone to explain it", ["A chart does not explain itself. In AstroShrine you can open your free Kundli, then share it in a chat with an astrologer whose per-minute price you have already seen. AstroSage also lists both AI and human astrologers."]],
        ])),
        section("kundli-app-test", "Five-minute test", "How to check that an app made your Kundli correctly", "Do this before you believe a single prediction, in our apps or anyone else's.", steps([
            ["Enter the birth time exactly", "The lagna moves to a new sign about every two hours, and the Navamsa lagna about every 13 minutes. A rounded time can change the chart."],
            ["Check the birthplace, not only the state", "Sunrise and the lagna depend on latitude and longitude. Pick your actual town, or the nearest one in the list."],
            ["Compare the Moon sign and nakshatra", "Your family may already know your rashi or nakshatra from an old patrika. The app should agree. If it does not, check the birth time first."],
            ["Look for the ayanamsa", "Most Indian Kundlis use Lahiri. If two apps disagree by about a degree, they are probably using different ayanamsas, and a planet near the edge of a sign can appear to jump."],
            ["Match one more app", "Make the same Kundli in a second app. Same signs and same running Mahadasha means the calculation is sound."],
        ])),
        section("kundli-app-paid", "Free or paid", "What should be free in a Kundli app, and what is fair to pay for", "", cards([
            ["check-circle", "Expect it free", "Birth chart, planet positions, Moon sign, nakshatra, Vimshottari dasha and basic matching. A phone can work these out in a moment."],
            ["file-text", "Sometimes paid", "Long written reports. Before paying, ask for a sample page, because many reports repeat the same general text for everyone with your lagna."],
            ["user-circle", "Reasonably paid", "An astrologer's time. You are paying for experience and attention, so the price should be visible before the session starts."],
            ["warning", "Walk away", "\"Your Kundli has a dangerous dosha, pay now to remove it.\" No honest app or astrologer sells through fear."],
        ])),
        section("kundli-app-ours", "Our apps", "AstroShrine or Kundali And Panchang: which of our apps should you install?", "We make both, for two different needs.", cards([
            ["calendar-dots", "Kundali And Panchang", "Free, without ads, in Hindi and English. Daily Panchang, Kundli with PDF, 36-guna score, Choghadiya, festivals and reminders.", play(APPS.kundaliPanchang[1]), "See it on Google Play"],
            ["chats-circle", "AstroShrine", "Free Kundli and matching, plus astrologers on chat (from ₹5 a minute) and call (from ₹6), an AI astrologer, rashifal and pujas, in 12 languages.", PLAY, "See it on Google Play"],
        ]) + notice("lock-key", "Your birth date, time and place are personal details. Before you type them into any app, check that it has a privacy policy and a way to delete your data. In AstroShrine you can delete your account from inside the app.")),
    ],
    examples: {
        kicker: "In practice", h2: "Three people looking for a Kundli app", lead: "Illustrative situations, not real customer stories.",
        items: [
            ["Say Kavita, 27, Bhopal", "Her mother has asked for her Kundli before a rishta meeting. She needs a clean PDF today. A free app that makes the Lagna and Navamsa charts is enough, and she checks the nakshatra against her old patrika first."],
            ["Say Arjun, 35, Pune", "He is studying KP astrology and wants sub-lords and a choice of ayanamsa. He picks a technical app and accepts the ads."],
            ["Say Sunita, 52, Raipur", "She has her son's Kundli already but does not understand the word antardasha. More charts will not help her. Ten minutes with a Hindi-speaking astrologer will."],
        ],
    },
    cta: { title: "Make your Kundli, then test it", text: "Use the five checks above on ours too. It is free, and you do not need to talk to anyone to see your chart.", buttons: [btn(`${APP}/login?next=/kundli`, "circles-three-plus", "Free Kundli"), btnOutline(`${APP}/astrologers`, "chats-circle", "Ask an astrologer")] },
    faqs: [
        ["Which is the best Kundli app in India?", "It depends on the use. AstroSage Kundli and Drik Panchang list the most detailed charts. Clickastro's app is written for Hindi readers. Kundali And Panchang, which we make, is free without ads. AstroShrine, also ours, lets you ask an astrologer about your Kundli."],
        ["Which Kundli app is completely free?", "All six apps here can be installed free and make a basic Kundli. AstroSage and Drik Panchang show ads. Our Kundali And Panchang app is free and has no ads. Detailed reports and time with an astrologer usually cost money."],
        ["Kundli dekhne wala app kaun sa hai?", "Apni Kundli dekhne ke liye AstroSage Kundli, Clickastro Kundli in Hindi, Drik Panchang, AstroShrine ya Kundali And Panchang me se koi bhi chun sakte hain. Hindi me bina ads ke dekhna ho to Kundali And Panchang, aur jyotishi se samajhna ho to AstroShrine."],
        ["Why do two Kundli apps show different results?", "The usual reasons are a different birth time, a different place, or a different ayanamsa. With the same details and the Lahiri ayanamsa, planets should fall in the same signs. The written predictions can still differ, because those are interpretation."],
        ["Can I make a Kundli without a birth time?", "You can find the Moon sign and nakshatra for most birth dates, but not a reliable lagna or houses. Be careful with any app that gives detailed house predictions without asking for a time. Prashna astrology is the traditional option when the time is unknown."],
    ],
    outro: { kicker: "The short version", h2: "Pick the Kundli app you will actually understand", text: [
        "The best chart is the one that is correct and that you can read. Check the birth time, compare it once with a second app, and choose the language you think in.",
        "After that, extra charts matter less than a clear explanation. Whichever app you use, a Kundli is guidance for reflection, and the decisions stay yours.",
    ] },
    seo: {
        primary: "best kundli app", secondary: ["kundli app", "kundli app free", "best kundli app in India", "best free kundli app", "best kundli app in Hindi", "janam kundli app"],
        longtail: ["best kundli app kaun sa hai", "kundli dekhne wala app", "kundli app without ads", "how to check if kundli is correct"],
        hashtags: ["#KundliApp", "#JanamKundli", "#FreeKundli", "#AstroShrine", "#VedicAstrology"],
        images: [
            { placement: "Hero", prompt: "Editorial photograph of an Indian family looking at a hand-written janam patrika beside a phone, warm light, no text", alt: "A family comparing an old janam patrika with a Kundli on a phone", ratio: "16:9" },
            { placement: "After the five-minute test", prompt: "Close photograph of an old handwritten Indian birth chart on yellowed paper with a pencil, natural light, no text", alt: "An old handwritten janam patrika", ratio: "4:3" },
        ],
    },
});
