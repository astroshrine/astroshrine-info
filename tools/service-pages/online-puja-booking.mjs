// Online Puja Booking: landing page for "online puja booking". Built by tools/make-service-pages.mjs.
export default ({ APP, PLAY, GEMS, TEMPLE, btn, btnLight, btnOutline, cards, steps, prose, notice, section, PUJAS, PUJA_CATS }) => {
    const count = k => PUJAS.filter(p => p.cat === k).length;
    const cats = Object.entries(PUJA_CATS).map(([k, n]) => `${n} (${count(k)})`);
    const pick = ["kaal-sarp-dosh-puja", "shani-shanti-puja", "maha-mrityunjay-puja", "lakshmi-puja", "satyanarayan-puja", "griha-pravesh-puja"]
        .map(s => PUJAS.find(p => p.slug === s)).filter(Boolean);
    const blurb = { "kaal-sarp-dosh-puja": "Traditionally done when a Kundli shows planets hemmed between Rahu and Ketu.", "shani-shanti-puja": "Traditionally done for a difficult Shani period.", "maha-mrityunjay-puja": "Mantra puja to Shiva, traditionally for protection and well-being.", "lakshmi-puja": "Puja to Goddess Lakshmi, traditionally for prosperity at home or business.", "satyanarayan-puja": "A family puja often held on a new beginning or after a happy occasion.", "griha-pravesh-puja": "Traditional puja before moving into a new home." };
    return {
        order: 8,
        path: "/online-puja-booking",
        nav: "Online Puja Booking",
        icon: "flame",
        title: "Online Puja Booking: How an E-Puja Works, Step by Step",
        description: "Can a puja be done for you from far away? Learn how online puja booking works: the sankalp in your name and gotra, choosing a puja, and the photos and video you get.",
        kicker: "E-Puja &bull; Temple",
        h1: "Online Puja Booking: Can a Puja Done in Your Name Reach You from Far Away?",
        sub: "How an online puja works, what the sankalp is, how to pick the right puja, and the questions worth asking any service before you book.",
        accent: ".90,.45,.10",
        heroButtons: [btn(TEMPLE, "flame", "Book a puja"), btnLight("/pujas", "hands-praying", "Browse all pujas")],
        intro: [
            "Your parents live in Raipur, you work in Bengaluru, and a puja that your family has been meaning to do for two years keeps slipping because nobody can take leave on the same dates. Many families face this, and it is why online puja booking exists.",
            "The idea is simple: pundits perform the puja at a temple, with a sankalp taken in your name, and you receive photos and video afterwards. You do not have to travel, and you can still take part from home with the same intention.",
            "Like anything in this space, it helps to know exactly what you are paying for. This guide covers what an online puja is, how to choose one, what happens on the day, and what to ask before you book.",
        ],
        body: [
            section("puja-what", "The basics", "What is an online puja, and what is a sankalp?", "", prose([
                "An online puja, or e-puja, is a puja performed by pundits on your behalf while you are elsewhere. You book it, share a few details, and the ritual is carried out at the temple.",
            ], [
                ["The sankalp: your name and gotra", [
                    "A traditional puja begins with a sankalp, a spoken resolve stating who is performing the puja, for what purpose, and on which date. The devotee's name and gotra are part of it. In an online puja the pundit takes the sankalp in your name and gotra, so the puja is offered on your behalf.",
                    "If you do not know your gotra, ask an elder in the family. Some families use a standard gotra when it is truly unknown, so it is worth asking the temple how they handle that.",
                ]],
                ["Do I need to be present?", [
                    "No. You need not be present. Many devotees sit at home during the puja time, light a diya and say the mantra they know, which is a personal choice and not a requirement.",
                ]],
            ])),
            section("puja-cats", "What you can book", "Three kinds of pujas to choose from", `AstroShrine lists ${PUJAS.length} pujas, grouped as ${cats.join(", ")}. All are performed at Shri Mahakal Dham, Amleshwar (Raipur), on the bank of the Kharun river near a swayambhu Shivling.`, cards(pick.map(p => ["flame", p.name, `${blurb[p.slug]} From ₹${p.price.toLocaleString("en-IN")}.`, `/pujas/${p.slug}`, "Read the vidhi"])) + `<p class="sv-lead" style="margin-top:1.2rem">See every puja with its price on the <a href="/pujas">pujas page</a>.</p>`),
            section("puja-choose", "Choosing", "How to choose the right puja", "", prose([
                "Start with why you want to do a puja. The three categories above map to three kinds of reasons.",
            ], [
                ["Because your Kundli points to something", [
                    "Kundali Dosha and Planetary pujas are traditionally done when a chart shows a specific yoga or a troubled graha. Before booking, it helps to have the chart read by someone you trust, because interpretations of the same chart can differ.",
                ]],
                ["Because of an occasion or need", [
                    "Pujas by Purpose, such as Lakshmi, Satyanarayan, Saraswati or Griha Pravesh, belong to life events: a new home, a new business, a birthday, exams. No chart reading is needed for these.",
                ]],
                ["Because of devotion", [
                    "Many people book a Rudrabhishek or Maha Mrityunjay puja simply out of faith, around Shravan or Shivratri. That is a perfectly good reason.",
                ]],
            ]) + notice("hands-praying", "<b>Pujas are spiritual practices.</b> They are not medical, legal or financial advice and no result is guaranteed. If something worries you, speak to a doctor, lawyer or adviser as well.")),
            section("puja-steps", "How it works", "What happens from booking to the day", "", steps([
                ["Pick your puja", "Read its page for what the puja is, the vidhi and the dakshina."],
                ["Book on the temple's site", "Enter the name of the devotee, gotra and the occasion or purpose, and choose a date."],
                ["Pujas are performed with your sankalp", "The pundits take the sankalp in your name and gotra and complete the ritual at Shri Mahakal Dham."],
                ["Receive photos and video", "Photos and video of the puja are sent to you afterwards. They are not shown live."],
            ])),
            section("puja-ask", "Before you pay", "Questions to ask any puja service", "These are worth asking whoever you book with.", cards([
                ["map-pin", "Where is it performed?", "A real temple with a named location, not an unnamed room."],
                ["user-circle-check", "Will the sankalp use my name and gotra?", "This is the core of the ritual and should be stated plainly."],
                ["camera", "What will I receive afterwards?", "Photos, video, or both, and by when. Be wary of promises of live streaming if it is not stated."],
                ["currency-inr", "What does the price include?", "Dakshina, samagri and the pundits' time should be clear before you pay, with no surprise add-ons."],
            ])),
        ],
        examples: {
            kicker: "Illustrative cases",
            h2: "Three families, three reasons to book a puja",
            lead: "Made-up examples to show how people choose, not real testimonials.",
            items: [
                ["Say Rohan, 34, works in Dubai", "His mother has asked for a Satyanarayan puja after his new job. He books it online, gives his name and his family's gotra, and shares the video with relatives back in Nagpur."],
                ["Say the Sharmas have a new flat in Gurugram", "They want a Griha Pravesh puja but their pandit is unavailable on the muhurat date. They check the panchang first and then book through the temple."],
                ["Say Meera, 41, has been told about Shani Sade Sati", "She first talks to an astrologer to understand her chart, then decides on a Shani Shanti puja as a practice of faith, not as a fix."],
            ],
        },
        cta: {
            title: "Ready to pick a puja?",
            text: "Browse the pujas, read the vidhi on each page, then book through the temple.",
            buttons: [btn(TEMPLE, "flame", "Book a puja"), btnOutline("/pujas", "hands-praying", "Browse all pujas")],
        },
        faqs: [
            ["Is an online puja valid if I am not present?", "Traditionally a puja can be performed on behalf of a devotee through a sankalp taken in their name and gotra. Whether and how much that matters is a matter of personal belief. Many devotees take part from home with a diya and their own prayer."],
            ["What is a sankalp in a puja?", "A sankalp is a spoken resolve at the start of the puja stating the devotee's name, gotra, purpose and date. It tells the ritual who it is for."],
            ["What if I do not know my gotra?", "Ask an elder in your family first. If it is truly unknown, ask the temple how they handle it before booking."],
            ["Will I see the puja live?", "No. Photos and video of the puja are sent to you afterwards."],
            ["Where are AstroShrine pujas performed?", "At Shri Mahakal Dham, Amleshwar (Raipur), on the bank of the Kharun river near a swayambhu Shivling. Booking is through the temple's website."],
            ["How do I choose between pujas?", "Decide whether it is for a chart-related reason, a life occasion or devotion. Read the puja's page, and if you are unsure, talk to an astrologer first. No puja guarantees a result."],
        ],
        outro: {
            kicker: "In short",
            h2: "A puja is about intention, and distance does not change that",
            text: [
                "An online puja lets families who live apart keep a tradition going. What matters most is that you understand what is being done, in whose name, and what you will receive.",
                "Choose a puja for reasons you are comfortable with, ask the plain questions, and treat the experience as a spiritual practice rather than a transaction with a guaranteed result.",
            ],
        },
        seo: {
            primary: "online puja booking",
            secondary: ["e-puja online", "book puja online", "online puja at temple", "puja in my name and gotra", "online pandit booking"],
            longtail: ["how does online puja work", "what is sankalp in puja", "book puja online without visiting temple", "online puja with photos and video", "which puja should I do for my kundli"],
            hashtags: ["#OnlinePujaBooking", "#EPuja", "#BookPujaOnline", "#HinduRituals", "#Sankalp", "#ShriMahakalDham", "#AstroShrine", "#PujaForFamily"],
            images: [
                { placement: "Hero / top of article", prompt: "Realistic editorial photograph of a Hindu priest performing a puja at a riverside temple at dawn, brass diyas, marigolds and a Shivling, premium Indian spiritual aesthetic, shallow depth of field", alt: "Pundit performing a puja at a riverside temple for an online puja booking", ratio: "16:9" },
                { placement: "After 'What is an online puja, and what is a sankalp?'", prompt: "Close-up photograph of a priest's hands holding water, rice and flowers for a sankalp over a copper plate, warm temple light, traditional Indian setting", alt: "Hands performing a sankalp with water, rice and flowers", ratio: "4:3" },
                { placement: "Before the FAQs", prompt: "Realistic photograph of an Indian family at home watching puja photos on a phone, lit diya on the table, warm evening light", alt: "Family at home viewing photos of their online puja on a phone", ratio: "3:2" },
            ],
        },
    };
};
