// Online Vastu Consultant: landing page for "online Vastu consultant". Built by tools/make-service-pages.mjs.
export default ({ APP, PLAY, GEMS, TEMPLE, btn, btnLight, btnOutline, cards, steps, prose, notice, section, PUJAS, PUJA_CATS }) => {
    const ZONES = [
        ["N", "North", "Money, new opportunities"], ["NNE", "North-north-east", "Health and immunity"], ["NE", "North-east", "Clarity, prayer, wisdom"], ["ENE", "East-north-east", "Fun and recreation"],
        ["E", "East", "Social connections"], ["ESE", "East-south-east", "Churning, anxiety"], ["SE", "South-east", "Cash flow, fire, kitchen"], ["SSE", "South-south-east", "Strength and confidence"],
        ["S", "South", "Fame and rest"], ["SSW", "South-south-west", "Disposal, letting go"], ["SW", "South-west", "Relationships, stability"], ["WSW", "West-south-west", "Education, savings"],
        ["W", "West", "Gains and profits"], ["WNW", "West-north-west", "Depression, detox"], ["NW", "North-west", "Support and banking"], ["NNW", "North-north-west", "Attraction, intimacy"],
    ];
    const zones = `<div class="sv-zones">${ZONES.map(([k, name, theme]) => `<div><b>${k}</b><small>${name}</small><span>${theme}</span></div>`).join("")}</div>`;
    return {
        order: 7,
        path: "/online-vastu-consultant",
        nav: "Online Vastu Consultant",
        icon: "compass",
        title: "Online Vastu Consultant: Check Your Home Without a Visit",
        description: "Can an online Vastu consultant read your home from a floor plan? See how a 16-zone check works, what to prepare, and remedies that rarely need breaking a wall.",
        kicker: "Vastu Shastra &bull; Online",
        h1: "Online Vastu Consultant: Can a Floor Plan Really Show What Is Off in Your Home?",
        sub: "Share your plan from your phone and talk to Vastu experts on chat or call. Here is how a 16-zone reading works, and what you can reasonably expect from it.",
        accent: ".42,.58,.22",
        heroButtons: [btn(`${APP}/astrologers?filter=Vastu`, "chats-circle", "Talk to a Vastu expert"), btnLight(`${APP}/login?next=/tools/vastu-check`, "clipboard-text", "Vastu Check report")],
        intro: [
            "You have just moved into a flat in Pune, and the bedroom feels oddly restless. Or the shop in Indore has the cash counter in a corner everyone says is wrong. The usual advice is to call a Vastu consultant to visit, which means a fee, a date and a drive across the city.",
            "Most of what a consultant works with is already on paper: the shape of the plot, where north lies, the position of the main door, and what each room is used for. That is why an online consultation is workable for most homes, flats and offices.",
            "This guide explains what Vastu looks at, what to keep ready, how the 16-zone Vastu Chakra is read, and where the limits are. Vastu is a traditional system for arranging space. It is not a science, and it is not a promise.",
        ],
        body: [
            section("vastu-basics", "The basics", "What an online Vastu consultant actually does", "A consultation is a structured conversation about a space and the people who live in it.", prose([
                "Vastu Shastra is the traditional Indian approach to laying out buildings in relation to direction, the five elements and the way the sun moves through the day. A consultant checks where each part of your home sits against that framework: kitchen, bedrooms, toilets, prayer space, stairs, water storage and the main entrance.",
                "Online, the consultant works from your floor plan, a few photos and your answers. They map the plan onto directions, note where a room sits in a zone that is traditionally considered unsuited to it, and suggest adjustments.",
            ], [
                ["Traditional belief and what can be said for it", [
                    "The directional rules come from tradition. There is no scientific study showing that a room's direction changes your health or income. What many people do report is practical: better light and airflow, a tidier layout and a feeling of having made a deliberate effort.",
                    "Different Vastu teachers also differ on details, such as how to treat a north-east toilet or what to do with a slightly rotated plot. A good consultant tells you when a point is debated rather than presenting every rule as fixed.",
                ]],
            ])),
            section("vastu-ways", "On AstroShrine", "Three ways to check your Vastu", "Use one, or start with the report and then talk to a person.", cards([
                ["chats-circle", "Talk to a Vastu expert", "Chat or call astrologers who list Vastu as their expertise. Share your plan and photos and ask about your home, shop, office or a new plot. The per-minute rate is shown before you start.", `${APP}/astrologers?filter=Vastu`, "See Vastu experts"],
                ["clipboard-text", "Vastu Check report", "Answer questions about your home or factory and get a Vastu index, the faults found, remedies without demolition and zone mantras.", `${APP}/login?next=/tools/vastu-check`, "Start Vastu Check"],
                ["compass", "Vastu Chakra from your plan", "Upload a plot or floor plan, mark its boundary and north, and see the 16-zone Vastu Chakra with cuts and extensions.", `${APP}/login?next=/tools/vastu`, "Open Vastu Chakra"],
            ])),
            section("vastu-prepare", "Before you start", "What to keep ready for the consultation", "Nothing here needs a professional survey. A little care with the plan makes the reading far more useful.", steps([
                ["Your floor plan", "An architect's plan, or a neat sketch drawn to scale with every room, door and window."],
                ["The north direction", "Stand at the centre of the home with a phone compass and mark north on the plan. A wrong north spoils every later step, so check it twice."],
                ["How each room is used", "Where you cook, sleep, work, pray and store water, and where the main door, toilets and staircase are."],
                ["Your question", "Sleep, money, studies, family tension, business, or a new place you are thinking of buying."],
            ])),
            section("vastu-zones", "Vastu Chakra", "The 16 zones at a glance", "The Vastu Chakra divides a plan into 16 directions around its centre. These are the themes the system attaches to each. Traditions vary slightly, so treat this as a map for the conversation, not a verdict.", zones),
            section("vastu-remedies", "Remedies", "Fixes that rarely need demolition", "Most suggested changes are about arrangement. Construction work is a last resort, and a sensible consultant will say so.", cards([
                ["arrows-out-cardinal", "Move, don't break", "Shifting the bed, desk, cash box, dustbin or heavy furniture into the zone that suits it."],
                ["palette", "Colours &amp; elements", "Using the colour and element of a zone, such as green for east or red for south-east, to balance it."],
                ["bounding-box", "Strips &amp; markers", "Metal strips or markers for a zone that cannot be moved, such as a toilet or a fixed kitchen."],
                ["hands-praying", "Zone mantras", "A mantra for the devta of a troubled zone, said or played as a daily practice."],
            ]) + notice("scales", "<b>A note on structural advice.</b> Vastu is not engineering or legal advice. For anything involving load-bearing walls, property purchase or disputes, ask a qualified engineer or lawyer.")),
        ],
        examples: {
            kicker: "Illustrative cases",
            h2: "How a Vastu consultation tends to go in practice",
            lead: "These are made-up examples to show the process, not real client results.",
            items: [
                ["Say Priya, 29, rents a 2BHK in Pune", "She cannot move walls, so the consultant focuses on arrangement: shifting her work desk to a better zone, relocating the bed head and suggesting colours. Nothing structural is touched."],
                ["Say Mr. Gupta has a small shop in Indore", "He shares a sketch with north marked. The consultant looks at the cash counter, the entrance and where stock is stored, and suggests moving the counter and the shop's heavy shelving, with no building work."],
                ["Say the Reddys are buying a plot in Hyderabad", "They upload the plot plan to the Vastu Chakra tool, mark the boundary and north, and see which zones are cut or extended before they talk to an expert about it. They still take legal and engineering advice separately."],
            ],
        },
        cta: {
            title: "Have a Vastu question about your home?",
            text: "Talk to a Vastu expert and see their rate before you start, or begin with the free-form Vastu Check.",
            buttons: [btn(`${APP}/astrologers?filter=Vastu`, "chats-circle", "Talk to a Vastu expert"), btnOutline(`${APP}/login?next=/tools/vastu-check`, "clipboard-text", "Vastu Check report")],
        },
        faqs: [
            ["Can Vastu be checked online without a site visit?", "Yes, for most homes, flats and offices. A floor plan with north marked, a few photos and your questions are enough to map the 16 zones and suggest changes. A site visit helps for large plots, factories or plans that are hard to read."],
            ["Do Vastu remedies mean breaking walls?", "Usually not. Most remedies are about moving things: where the bed, desk, kitchen items, mirrors or water sit, plus colours, metal strips and zone mantras. Construction changes are suggested only when there is no other way."],
            ["What do I need for an online Vastu consultation?", "A floor plan (a hand-drawn sketch to scale is fine), the north direction from a phone compass, the main door's position, what each room is used for, and what you want help with."],
            ["What is the 16-zone Vastu Chakra?", "It divides a plan into 16 directions around its centre, each with its own element and theme, from North (money and opportunities) to North-north-west (attraction). A consultant checks what sits in each zone and whether it suits it."],
            ["How much does an online Vastu consultation cost on AstroShrine?", "Chat starts from ₹5 per minute and calls from ₹6, and each Vastu expert sets their own rate, shown before you start. The Vastu Check report in the app is a separate option."],
            ["Is Vastu a guarantee of success?", "No. Vastu is a traditional way of arranging a space, and many people find it brings order and calm. It does not guarantee money, health or relationships, and it is not a substitute for professional advice."],
        ],
        outro: {
            kicker: "In short",
            h2: "Use Vastu as a tool for thinking about your space",
            text: [
                "An online Vastu consultant works from the same inputs an on-site visit starts with: a plan, a direction and a clear idea of how you live. Prepare those well and the conversation becomes practical.",
                "Treat the advice as a traditional framework. Try the low-cost changes first, keep your expectations honest, and leave structural and legal decisions to the right professionals.",
            ],
        },
        seo: {
            primary: "online Vastu consultant",
            secondary: ["online Vastu consultation", "Vastu expert online", "Vastu for home", "Vastu Chakra", "Vastu consultant near me"],
            longtail: ["how to get Vastu consultation online", "Vastu check for flat without site visit", "16 zone Vastu chakra explained", "Vastu remedies without demolition", "online Vastu consultation for shop or office"],
            hashtags: ["#OnlineVastuConsultant", "#VastuShastra", "#VastuForHome", "#VastuTips", "#VastuChakra", "#VastuRemedies", "#AstroShrine", "#HomeVastu"],
            images: [
                { placement: "Hero / top of article", prompt: "Realistic editorial photograph of a bright Indian living room with a brass compass and a hand-drawn floor plan on a wooden table, marigold garland, soft morning light, premium spiritual aesthetic, no text", alt: "Brass compass and floor plan on a table in an Indian home for an online Vastu consultation", ratio: "16:9" },
                { placement: "After 'The 16 zones at a glance'", prompt: "Clean top-view illustration of a house plan overlaid with a 16-direction chakra in warm saffron and green, traditional Indian geometric border, professional editorial design", alt: "16-zone Vastu Chakra overlaid on a home floor plan", ratio: "4:3" },
                { placement: "Before the examples section", prompt: "Realistic photograph of an Indian woman in her 20s holding a phone showing a floor plan while sitting in a newly rented flat, warm natural light, boxes in the background", alt: "Woman sharing her flat's floor plan on a phone for a Vastu consultation", ratio: "3:2" },
            ],
        },
    };
};
