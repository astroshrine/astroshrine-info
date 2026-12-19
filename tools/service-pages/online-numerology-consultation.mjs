// Online Numerology Consultation: landing page for "online numerology consultation". Built by tools/make-service-pages.mjs.
export default ({ APP, PLAY, GEMS, TEMPLE, btn, btnLight, btnOutline, cards, steps, prose, notice, section, PUJAS, PUJA_CATS }) => ({
    order: 6,
    path: "/online-numerology-consultation",
    nav: "Online Numerology Consultation",
    icon: "hash",
    title: "Online Numerology Consultation: Mulank Guide | AstroShrine",
    description: "Work out your Mulank and Bhagyank step by step, then see how name number, Lo Shu grid and personal year are read, and what a consultation can honestly offer.",
    kicker: "Numerology &bull; Ank Jyotish",
    h1: "Online Numerology Consultation: Calculate Your Mulank and Bhagyank, Then Ask the Right Questions",
    sub: "A hands-on guide with a worked example: your birth-date numbers, name number, Lo Shu grid and personal year, and how to approach name changes with care.",
    accent: ".35,.55,.8",
    heroButtons: [btn(`${APP}/login?next=/tools/numerology`, "hash", "Open numerology tool"), btnLight(`${APP}/astrologers?filter=Numerology`, "chats-circle", "Talk to a numerologist")],
    intro: [
        "Why does one friend swear by 8 as a lucky number while another insists the number on a car plate changed their luck? Numerology invites exactly this kind of argument, and in India it sits comfortably next to kundli: people check their date of birth, then their name, and sometimes the mobile number too.",
        "The calculations themselves are simple arithmetic. What causes confusion is that different systems give different answers, and that interpretation is more art than science. Once you can do the sums yourself, a consultation becomes far more useful.",
        "Numerology has no scientific evidence as a way to predict events. Treat the numbers as a reflective framework, not a forecast.",
    ],
    body: [
        section("numerology-mulank-bhagyank", "Core numbers", "Mulank and Bhagyank: the two numbers everyone starts with", "Both come from your date of birth, and both are reduced to a single digit from 1 to 9.", prose([
            "<b>Mulank</b> (psychic number) is based on the day you were born. <b>Bhagyank</b> (destiny number) is based on the complete date. Mulank is traditionally read as your inner, everyday nature, and Bhagyank as the broader path your life tends to follow.",
        ], [
            ["A worked example", [
                "Take an illustrative date: 14 August 1992.",
                "<b>Mulank:</b> the day is 14, so 1 + 4 = <b>5</b>.",
                "<b>Bhagyank:</b> add every digit of 14-08-1992: 1 + 4 + 0 + 8 + 1 + 9 + 9 + 2 = 34, then 3 + 4 = <b>7</b>.",
                "Someone born on the 5th, 14th or 23rd would share Mulank 5. Born on 7 itself or on the 16th or 25th, the Mulank is 7. If the day is a single digit, that digit is the Mulank.",
            ]],
            ["Which planet goes with which number?", [
                "In the Indian system the numbers are linked to planets: 1 Sun, 2 Moon, 3 Jupiter, 4 Rahu, 5 Mercury, 6 Venus, 7 Ketu, 8 Saturn and 9 Mars. Some Western systems assign Uranus and Neptune differently, which is one reason books disagree.",
            ]],
        ])),
        section("numerology-name-number", "Your name", "Name number and the careful question of spelling changes", "The name number turns each letter into a digit and adds them up, but the letter table you use matters.", prose([
            "Two tables are in common use. The Pythagorean (Western) table runs A=1 to I=9, then repeats. The Chaldean table assigns numbers differently and leaves out 9. The same name can reduce to different numbers under each.",
            "For instance, under the Pythagorean table the name Riya becomes R(9) + I(9) + Y(7) + A(1) = 26, then 2 + 6 = <b>8</b>. A Chaldean calculation of the same name will not necessarily match.",
        ], [
            ["Should you change your spelling?", [
                "Many people add a letter or change a spelling after a numerology reading. Whether that changes anything in life is not established, and numerologists themselves disagree about methods. Changing a name has real costs: documents, bank records, school and passport details.",
                "A sensible approach is to treat it as optional, ask the numerologist to explain the reasoning, and never rush into legal paperwork. No spelling can guarantee success, money or marriage.",
            ]],
        ])),
        section("numerology-loshu-personal-year", "Patterns", "Lo Shu grid and personal year", "Two tools that add detail beyond the single-digit numbers.", cards([
            ["circles-three-plus", "Lo Shu grid", "A 3x3 magic-square layout (4 9 2 / 3 5 7 / 8 1 6). The non-zero digits of your birth date are placed in it. For 14-08-1992 the digits present are 1, 1, 2, 4, 8, 9, 9, so 3, 5, 6 and 7 are missing. Practitioners read repeated digits as emphasis and missing ones as areas for attention, but readers differ on whether to include the Mulank and Bhagyank in the grid."],
            ["calendar-dots", "Personal year", "Add your birth day and month to the digits of the year you are asking about. For 14 August in 2027: 5 + 8 + (2+0+2+7 = 11, then 2) = 15, then 6. Traditionally this number describes a theme for the year, such as 6 for home and relationships. It is a lens for reflection, not a timetable."],
        ]) + notice("info", "Different numerologists will calculate some of these slightly differently. If a reading feels certain about money, health or marriage, ask how they got there. Anything on health, money or law should also go to the right professional.")),
    ],
    examples: {
        kicker: "Practical examples",
        h2: "How these numbers show up in a real conversation",
        lead: "All names are made up to illustrate the method.",
        items: [
            ["Say Aarav, 26, planning a startup", "His Bhagyank is 7. A numerologist might talk about his preference for research and independent work. The useful part is the conversation about his working style, since the number cannot tell whether the business will succeed."],
            ["Say Sneha, 31, thinking of changing her name spelling", "She asks whether adding a letter will help her career. A careful consultant would explain which letter table they use, admit the method is not scientifically proven, and let her decide with the paperwork cost in mind."],
            ["Say Karan, 38, in a personal year 6", "He is told 6 is about home and relationships. He reads it as a prompt to plan time with family, not as a prediction that anything will happen."],
        ],
    },
    cta: {
        title: "Do the sums in the app, then discuss them",
        text: "AstroShrine's numerology tool calculates Mulank, Bhagyank, name number, the Lo Shu grid and personal year, and gives a phaladesh for the area of life you choose. To talk it through, filter the astrologer directory by Numerology and check the rate first.",
        buttons: [btn(`${APP}/login?next=/tools/numerology`, "hash", "Open numerology tool"), btnOutline(`${APP}/astrologers?filter=Numerology`, "chats-circle", "Find a numerologist")],
    },
    faqs: [
        ["What is the difference between Mulank and Bhagyank?", "Mulank comes from the day of birth alone, Bhagyank from the full date of birth. Both are reduced to a single digit from 1 to 9."],
        ["How do I calculate my Bhagyank?", "Add every digit of your date, month and year, then keep adding until one digit remains. For 14-08-1992 that is 1+4+0+8+1+9+9+2 = 34, and 3+4 = 7."],
        ["Is the Chaldean or Pythagorean system better?", "Neither has been shown to be superior. Indian numerologists use both and the results for a name can differ, so ask which one your numerologist follows."],
        ["Should I change my name spelling after a numerology reading?", "It is optional and no result is guaranteed. Changes involve documents and records, so decide slowly and ask for the reasoning."],
        ["What is the Lo Shu grid?", "A 3x3 magic-square layout where the digits of your birth date are placed. Traditionally, repeated and missing digits are read for emphasis and gaps, though practitioners vary in method."],
        ["What does the AstroShrine numerology tool include?", "Mulank, Bhagyank, name number, Lo Shu grid, personal year and a phaladesh for a chosen area of life, available with the same account as the other tools."],
    ],
    outro: {
        kicker: "A final word",
        h2: "Numbers are a conversation, not a contract",
        text: [
            "Once you know how to find your Mulank, Bhagyank and personal year, you are no longer at the mercy of any single reader. You can check their arithmetic, ask which system they use and see which parts of the reading actually resonate.",
            "Keep the useful, reflective parts and leave the rest. Big choices about career, money, health or marriage deserve proper advice, with numerology as an extra viewpoint at most.",
        ],
    },
    seo: {
        primary: "online numerology consultation",
        secondary: ["mulank and bhagyank", "numerology calculator", "name number numerology", "lo shu grid", "personal year number", "numerology in hindi"],
        longtail: ["how to calculate mulank and bhagyank from date of birth", "chaldean vs pythagorean numerology for name", "lo shu grid missing numbers meaning", "should I change my name spelling numerology", "personal year number calculation"],
        hashtags: ["#Numerology", "#Mulank", "#Bhagyank", "#LoShuGrid", "#NameNumber", "#PersonalYear", "#AstroShrine", "#AnkJyotish"],
        images: [
            { placement: "Hero / top of page", prompt: "Realistic editorial photograph of a handwritten birth-date calculation on cream paper beside a brass diya and marigolds, deep blue and gold palette, premium Indian spiritual aesthetic, shallow depth of field", alt: "Handwritten date of birth calculation for Mulank and Bhagyank beside a brass diya", ratio: "16:9" },
            { placement: "After section 'Lo Shu grid and personal year'", prompt: "Realistic top-down photograph of a 3x3 Lo Shu grid drawn on handmade paper with small brass number tiles, warm natural light, traditional Indian textile background, editorial style", alt: "Lo Shu 3x3 numerology grid on handmade paper", ratio: "4:3" },
        ],
    },
});
