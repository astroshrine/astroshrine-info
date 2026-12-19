// Panchang & Shubh Muhurat: landing page for "panchang shubh muhurat". Built by tools/make-service-pages.mjs.
export default ({ APP, PLAY, GEMS, TEMPLE, btn, btnLight, btnOutline, cards, steps, prose, notice, section, PUJAS, PUJA_CATS }) => ({
    order: 11,
    path: "/panchang-shubh-muhurat",
    nav: "Panchang & Shubh Muhurat",
    icon: "calendar-dots",
    title: "Panchang & Shubh Muhurat: Five Angas Explained | AstroShrine",
    description: "Understand tithi, vaar, nakshatra, yoga and karana, what Rahu Kaal and Abhijit Muhurat mean, and why shubh muhurat timings change from one city to another.",
    kicker: "Panchang &bull; Shubh Muhurat",
    h1: "Panchang and Shubh Muhurat: How to Read the Hindu Almanac Before an Important Day",
    sub: "The five angas, Rahu Kaal and Abhijit Muhurat in simple words, and how families usually choose a date for griha pravesh, a wedding or a new vehicle.",
    accent: ".9,.6,.15",
    heroButtons: [btn("/panchang", "calendar-dots", "Today's Panchang"), btnLight(`${APP}/login?next=/tools/muhurat`, "clock", "Muhurat finder")],
    intro: [
        "When a relative says the griha pravesh should be on a Thursday morning, not the Sunday everyone is free, there is usually a panchang behind that decision. For many Indian families a date is checked against the almanac before invitations are printed or a car is brought home.",
        "A panchang can look like a wall of unfamiliar words, but it is built from five simple parts. Learn those and the rest, from Rahu Kaal to Abhijit Muhurat, follows easily.",
        "This is traditional timing guidance. Hindu almanacs describe auspiciousness as a matter of belief, and there is no scientific evidence that a muhurat changes outcomes.",
    ],
    body: [
        section("panchang-five-angas", "The basics", "The five angas of a panchang", "Panchang literally means five limbs. Each is a way of describing the same moment.", cards([
            ["moon-stars", "Tithi", "The lunar day. There are 30 in a lunar month, each the time the Moon gains 12 degrees on the Sun. Tithis run through the bright (shukla) and dark (krishna) fortnights and do not match calendar days."],
            ["calendar-dots", "Vaar", "The weekday. Each weekday is linked to a planet, for instance Monday to the Moon and Thursday to Jupiter, and is considered suited to certain kinds of work."],
            ["star-four", "Nakshatra", "The Moon's position among the 27 lunar mansions, each spanning 13 degrees 20 minutes of the zodiac. Nakshatra is also used in naming and matching."],
            ["circles-three-plus", "Yoga", "One of 27 periods calculated from the combined movement of the Sun and Moon. Some yogas are traditionally seen as favourable and others as best avoided."],
            ["clock", "Karana", "Half a tithi, so about 11 karanas in a cycle. Some karanas, such as Vishti (Bhadra), are traditionally avoided for starting new work."],
        ])),
        section("panchang-rahu-abhijit", "Time of day", "Rahu Kaal and Abhijit Muhurat", "Two daily windows that almost every household knows by name.", prose([
            "<b>Rahu Kaal</b> is a stretch of about an hour and a half each day that is traditionally avoided for starting something new. Under the usual method, daytime from sunrise to sunset is divided into eight equal parts, and Rahu Kaal is a different part each weekday.",
            "<b>Abhijit Muhurat</b> is a short window around midday, traditionally seen as favourable for beginning things. It is the eighth of fifteen equal daytime divisions, and lasts roughly 48 minutes on a 12-hour day.",
        ], [
            ["Why timings differ from city to city", [
                "Both are counted from local sunrise and sunset, so the same date gives different times in Delhi, Mumbai and Guwahati. A WhatsApp forward with timings from another city may be off by tens of minutes. The Hindu day also begins at sunrise, not at midnight.",
                "AstroShrine's <a href=\"/panchang\">Panchang page</a> shows Tithi, Nakshatra, Yoga, Karana, sunrise, Rahu Kaal and Abhijit Muhurat for 20 Indian cities, using the sidereal Lahiri method. Almanacs from different traditions can differ slightly, so follow your family's panchang if they use one.",
            ]],
        ])),
        section("panchang-choosing-muhurat", "Choosing a date", "How a muhurat is chosen for big occasions", "Panchang gives the ingredients. A muhurat is the pick of a date and time that suits the purpose.", prose([
            "Traditions differ widely, so these are typical approaches and not rules to follow blindly. Pandits usually combine several factors and weigh them differently.",
        ], [
            ["Griha pravesh", [
                "Commonly the tithi, nakshatra and weekday are checked, and many families prefer certain months and avoid dates with Rahu Kaal or Bhadra. Local custom matters a lot here.",
            ]],
            ["Marriage", [
                "Beyond panchang, the couple's kundlis are often compared, and many families avoid inauspicious periods such as certain months when no wedding dates are announced. A pandit usually shortlists dates and the family picks.",
            ]],
            ["Vehicle purchase", [
                "Families often pick a day and a nakshatra that their pandit or elders consider favourable, then take delivery at a time away from Rahu Kaal. Practicality, such as the showroom schedule, plays a part too.",
            ]],
        ])),
        section("panchang-using-tools", "Tools", "Checking a date yourself", "A simple routine lets you shortlist dates before consulting a pandit.", steps([
            ["Check today's panchang", "Open the Panchang page and choose your city so sunrise-based timings are right."],
            ["Note tithi, nakshatra and weekday", "These are the three most often discussed for a muhurat."],
            ["Avoid Rahu Kaal for the start time", "Pick a time outside it, or ideally near Abhijit Muhurat if your tradition allows."],
            ["Confirm with a pandit or astrologer", "For marriage, a new home or business, ask someone who knows your family's custom."],
        ]) + prose([
            "AstroShrine also has a Muhurat finder inside the app, built for astrologers, which covers 22 kinds of karya. It needs a login.",
        ])),
    ],
    examples: {
        kicker: "Practical examples",
        h2: "Scenarios families run into",
        lead: "Illustrative cases, with made-up names.",
        items: [
            ["Say the Sharma family in Lucknow, planning griha pravesh", "They shortlist two Thursdays, then check the panchang for Lucknow rather than a forwarded message from another city. Sunrise differs, so the muhurat window shifts by a few minutes."],
            ["Say Anjali, 27, buying her first scooter", "Her showroom delivers at 4:30 pm on the weekday she prefers, which falls in Rahu Kaal. Following her family's custom, she asks for a morning slot, with nothing guaranteed either way."],
            ["Say Rohit, 32, from Bengaluru, setting a shop opening", "He checks tithi and weekday, avoids Rahu Kaal, and asks his family pandit to confirm. The pandit's view is the deciding one in his family."],
        ],
    },
    cta: {
        title: "Start with today's panchang for your city",
        text: "Open the Panchang page for Tithi, Nakshatra, Yoga, Karana, sunrise, Rahu Kaal and Abhijit Muhurat. For a personal date, you can also ask an astrologer through the app, where the per-minute rate is shown before you start.",
        buttons: [btn("/panchang", "calendar-dots", "Open Panchang"), btnOutline(`${APP}/astrologers`, "chats-circle", "Talk to an astrologer")],
    },
    faqs: [
        ["What are the five parts of a panchang?", "Tithi (lunar day), vaar (weekday), nakshatra (lunar mansion), yoga and karana (half a tithi)."],
        ["What is Rahu Kaal and should I avoid it?", "It is a daily period of about 90 minutes that tradition suggests avoiding for new beginnings. Observing it is a matter of belief and family custom."],
        ["What is Abhijit Muhurat?", "A window of roughly 48 minutes around midday, the eighth of fifteen daytime divisions, which is traditionally considered favourable for starting something."],
        ["Why does muhurat timing differ between cities?", "Because sunrise and sunset differ by location, and panchang timings such as Rahu Kaal and Abhijit are calculated from them."],
        ["How is muhurat chosen for marriage or griha pravesh?", "Pandits typically combine tithi, nakshatra, weekday and avoidance periods, and often compare kundlis for weddings. Methods vary by region and family."],
        ["Does AstroShrine show the panchang for my city?", "Yes. The Panchang page shows Tithi, Nakshatra, Yoga, Karana, sunrise, Rahu Kaal and Abhijit Muhurat for 20 Indian cities, using the sidereal Lahiri method."],
    ],
    outro: {
        kicker: "Putting it together",
        h2: "A good muhurat is one the whole family can follow",
        text: [
            "A panchang is a shared calendar language, so once you know the five angas the almanac stops feeling intimidating. Use it to shortlist dates, choose a time outside Rahu Kaal, and bring a clearer question to your pandit.",
            "Remember that traditions differ and that timing cannot promise a result. The best date is usually one that suits your family's custom, your budget and the people who need to be there.",
        ],
    },
    seo: {
        primary: "panchang shubh muhurat",
        secondary: ["today panchang", "rahu kaal today", "abhijit muhurat", "tithi nakshatra yoga karana", "griha pravesh muhurat", "vivah muhurat"],
        longtail: ["what are the five angas of panchang", "why does rahu kaal differ in each city", "how to choose muhurat for griha pravesh", "vehicle purchase shubh muhurat", "abhijit muhurat meaning and timing"],
        hashtags: ["#Panchang", "#ShubhMuhurat", "#RahuKaal", "#AbhijitMuhurat", "#Tithi", "#Nakshatra", "#AstroShrine", "#HinduCalendar"],
        images: [
            { placement: "Hero / top of page", prompt: "Realistic editorial photograph of a traditional Hindu almanac open on a wooden table with a brass diya, marigold garland and rangoli in soft morning light, premium Indian spiritual aesthetic", alt: "Hindu panchang almanac beside a brass diya and marigolds", ratio: "16:9" },
            { placement: "After section 'The five angas of a panchang'", prompt: "Realistic photograph of sunrise over a river ghat in India with silhouettes of temple spires, golden light, editorial style", alt: "Sunrise at a river ghat, the start of the Hindu day for panchang timings", ratio: "16:9" },
            { placement: "After section 'How a muhurat is chosen'", prompt: "Realistic photograph of a family at a new home entrance with a kalash, mango leaves and coconut for griha pravesh, warm daylight, editorial documentary style", alt: "Family performing griha pravesh at a new home with kalash and mango leaves", ratio: "3:2" },
        ],
    },
});
