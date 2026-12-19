// Online Palmistry Consultation: landing page for "online palmistry consultation". Built by tools/make-service-pages.mjs.
export default ({ APP, PLAY, GEMS, TEMPLE, btn, btnLight, btnOutline, cards, steps, prose, notice, section, PUJAS, PUJA_CATS }) => ({
    order: 5,
    path: "/online-palmistry-consultation",
    nav: "Online Palmistry Consultation",
    icon: "hand-palm",
    title: "Online Palmistry Consultation: Hast Rekha | AstroShrine",
    description: "Learn how hast rekha works, what the heart, head, life and fate lines mean, which hand to read and how to take a clear palm photo for an online palmistry reading.",
    kicker: "Palmistry &bull; Hast Rekha",
    h1: "Online Palmistry Consultation: What Your Palm Lines Can and Cannot Tell You",
    sub: "A plain guide to hast rekha: hand shapes, the four main lines, mounts, which hand to read, and how to photograph your palm so a reading is actually useful.",
    accent: ".78,.42,.2",
    heroButtons: [btn(`${APP}/login?next=/tools/palm-reading`, "hand-palm", "Open palm reading"), btnLight(`${APP}/astrologers?q=palmistry`, "magnifying-glass", "Find a palmist")],
    intro: [
        "Ever noticed how a family elder grabs your hand at a wedding, turns it palm-up and starts squinting at the lines? Hast rekha, or palmistry, is one of the oldest folk-astrological practices in India, and almost everyone has a half-remembered rule about it: a long life line means a long life, a broken fate line means trouble.",
        "Most of those rules are either oversimplified or plain wrong, even inside traditional palmistry. This guide explains what palmists actually look at, why two readers can disagree about the same hand, and how to get a clean reading online without sitting in front of anyone.",
        "A small caveat first: palmistry is a traditional interpretive art. It has no scientific backing as a way to predict health, wealth or marriage, so treat it as a conversation starter for self-reflection, not a verdict.",
    ],
    body: [
        section("palm-hand-shapes", "Foundations", "Hand shapes and what palmists look at first", "Before reading a single line, a palmist looks at the overall hand: its shape, the length of the fingers against the palm, and the quality of the skin.", prose([
            "Many palmistry traditions sort hands into four types and link each to one of the classical elements. The exact names and boundaries differ from school to school, so do not be alarmed if two books describe the same hand differently.",
        ], [
            ["The four common hand types", [
                "<b>Earth hands</b> have a broad, square palm and shorter fingers. They are traditionally associated with a practical, steady, hands-on temperament.",
                "<b>Air hands</b> pair a square palm with longer fingers and are linked with a talkative, curious, idea-driven nature.",
                "<b>Water hands</b> have a longer, oval palm and long fingers, and are linked with a sensitive, imaginative personality. <b>Fire hands</b> have a longer palm with shorter fingers and are linked with energy and enthusiasm.",
            ]],
            ["Mounts: the fleshy pads of the palm", [
                "The raised pads under each finger are called mounts. In the Indian tradition they are tied to planets: the mount below the index finger to Jupiter (Guru), below the middle finger to Saturn (Shani), below the ring finger to the Sun (Surya) and below the little finger to Mercury (Budh). The pad at the thumb's base belongs to Venus (Shukra).",
                "A full, firm mount is traditionally read as that planet's themes being strong in a person's life, a flat one as quieter. It is a tendency, not a promise.",
            ]],
        ])),
        section("palm-main-lines", "The four lines", "Heart, head, life and fate lines, in plain words", "Four lines get most of the attention. Here is what each is traditionally said to describe, and what trips up beginners.", cards([
            ["heart", "Heart line (Hriday rekha)", "Runs across the upper palm beneath the fingers. Read as a picture of emotional style: how someone gives and receives affection. A curved line is often called expressive, a straighter one reserved."],
            ["lightbulb", "Head line (Mastishk rekha)", "Starts between the thumb and index finger and crosses the palm. Associated with thinking style, such as analytical versus imaginative. It is not a measure of intelligence."],
            ["sun-horizon", "Life line (Jeevan rekha)", "Curves around the thumb's base. Traditionally linked to vitality and major life changes, never to how long someone will live. Its length says nothing about lifespan."],
            ["compass", "Fate line (Bhagya rekha)", "A vertical line toward the middle finger, which many people simply do not have. Its absence is normal and does not mean a lack of direction or luck."],
        ]) + notice("warning-circle", "A short or broken life line does not mean a short life. Palmists who say so are guessing. Lines also change over the years with use of the hands, so a reading describes a moment, not a destiny.")),
        section("palm-which-hand", "Practice", "Which hand to read, and why palmists disagree", "This is the question beginners ask most, and the honest answer is that traditions differ.", prose([
            "One common approach reads the dominant hand (the one you write with) for what you have done with your life so far, and the other hand for what you were born with. Another approach, popular in Indian practice, reads the right hand for men and the left for women. A third reads both and compares them.",
            "None of these has been tested scientifically, so no single rule is the correct one. Good palmists usually look at both hands and explain which approach they follow. If you are unsure, compare both and notice where they agree.",
        ], [
            ["Reading your own palm at home", [
                "Use daylight, keep the hand relaxed and slightly open, and press the fingers gently apart. Tension and squeezing change how lines look. Do not try to match your palm to a chart: real hands rarely look like drawings.",
            ]],
        ])),
        section("palm-photo-guide", "Online reading", "How to take a good palm photo", "An online palmistry reading is only as good as the photo. Most poor readings begin with a blurry, shadowed image.", steps([
            ["Use soft daylight", "Stand near a window. Avoid a harsh flash or a torch, which flattens the fine lines."],
            ["Keep the palm flat and fingers open", "Hold the hand steady and slightly spread, with the whole palm and all fingers visible."],
            ["Fill the frame, stay square", "Hold the phone directly above the palm, not at an angle, so the lines are not stretched."],
            ["Check focus and retake", "Zoom in on the photo. If the heart and head lines are not clearly visible, take it again."],
            ["Capture both hands", "Photograph the left and right palms separately, in the same light."],
        ]) + prose([
            "AstroShrine's palm reading tool is built around this. New readings are made in the mobile app, where a hand-detection model on your phone camera measures both hands. The report covers hand shape and the main lines, and you can then open, print or delete the reading on the web with the same account.",
        ])),
    ],
    examples: {
        kicker: "Practical examples",
        h2: "Three illustrative readings, and how to hold them lightly",
        lead: "These are made-up cases to show how palmistry is typically discussed, not real clients.",
        items: [
            ["Say Priya, 29, from Pune", "Her life line looks short and she has been told it means trouble. A careful palmist would point out that the line's length is not read as lifespan, and would look at the hand shape and head line instead. If health worries her, a doctor is the right person to ask."],
            ["Say Rahul, 34, in Jaipur", "He has no clear fate line and wonders whether he lacks direction. Many people have none. A more useful conversation is about the head line and the Saturn mount and what they traditionally say about his working style."],
            ["Say Meera, 41, in Chennai", "Her left and right palms look quite different. Under the common view, the difference between the hand you were born with and the hand you use can open a conversation about how her life has shaped her habits, with no claim about the future."],
        ],
    },
    cta: {
        title: "Try a palm reading in the app, then talk it through",
        text: "Run a reading in the AstroShrine app to see your hand shape and main lines on a report. If you want a human view, search the directory for palmistry astrologers and check the per-minute rate before you begin.",
        buttons: [btn(`${APP}/login?next=/tools/palm-reading`, "hand-palm", "Open palm reading"), btnOutline(PLAY, "google-play-logo", "Get the Android app")],
    },
    faqs: [
        ["Which hand should I show for palmistry?", "Traditions differ. Some read the dominant hand for the present and the other for what you were born with, others read the right hand for men and the left for women. Many palmists look at both."],
        ["Can palmistry predict how long I will live?", "No. Even in traditional palmistry, the life line is linked to vitality and life changes, not lifespan. A short life line does not mean a short life, and palmistry is not medical advice."],
        ["How do I take a palm photo for an online reading?", "Use soft daylight, keep the palm flat with fingers slightly apart, hold the phone directly above, and make sure the main lines are in focus. Photograph both hands."],
        ["Is online palmistry as accurate as an in-person reading?", "Palmistry has no scientific validation either way. A clear photo can show the lines well, but a reading is an interpretation and different palmists may read the same hand differently."],
        ["What does the AstroShrine palm reading tool do?", "New readings are made in the mobile app, where a hand-detection model on the phone camera measures both hands. The report covers hand shape and the main lines, and readings can be opened, printed or deleted on the web."],
        ["Do my palm lines change over time?", "Yes, lines can deepen, fade or gain small marks with age and the way you use your hands. That is why a reading is treated as a snapshot, not a fixed fate."],
    ],
    outro: {
        kicker: "The takeaway",
        h2: "Read your palm as a mirror, not a forecast",
        text: [
            "Hast rekha is best enjoyed as a traditional way to reflect on temperament and habits. The lines, the mounts and the hand shape give you words to talk about yourself, and a thoughtful palmist will tell you where their reading is an interpretation.",
            "If a reader ever predicts an early death, a guaranteed marriage or a sure windfall, take it as a sign to walk away. Use the reading to ask better questions, and decisions about health, money or law belong with the right professionals.",
        ],
    },
    seo: {
        primary: "online palmistry consultation",
        secondary: ["hast rekha", "palm reading online", "palmistry in hindi", "life line meaning", "palmist near me", "heart line palmistry"],
        longtail: ["which hand to read in palmistry for women", "how to take palm photo for palm reading", "short life line meaning in palmistry", "fate line missing in palm meaning", "online palm reading app India"],
        hashtags: ["#Palmistry", "#HastRekha", "#PalmReading", "#OnlinePalmistry", "#AstroShrine", "#VedicAstrology", "#LifeLine", "#IndianAstrology"],
        images: [
            { placement: "Hero / top of page", prompt: "Realistic editorial photograph of an open palm in soft window daylight, fine lines clearly visible, warm saffron and deep maroon background with a brass diya blurred behind, premium Indian spiritual aesthetic, shallow depth of field", alt: "Open palm in soft daylight showing heart, head and life lines for palmistry", ratio: "16:9" },
            { placement: "After section 'How to take a good palm photo'", prompt: "Overhead realistic photograph of a person holding a smartphone above their open palm near a window, wooden table with marigold petals, natural light, clean professional editorial style", alt: "Person taking a clear palm photo with a phone for an online palm reading", ratio: "4:3" },
            { placement: "After section 'Heart, head, life and fate lines'", prompt: "Close-up realistic photograph of two hands side by side, palms up, on a handloom textile with a brass bowl and sandalwood beads, warm Indian spiritual editorial design", alt: "Left and right palms compared for hast rekha reading", ratio: "3:2" },
        ],
    },
});
