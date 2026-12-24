# Keyword map: one main page per keyword

Each main keyword has one main page. Other pages on the same topic link to it and don't compete with it for the keyword (keyword cannibalization).

The data is in `tools/keyword-map.json`. `npm run blog:seo` reads it and adds a "Main guide on this topic" link to every Hindi and English blog post. The homepage's "Find the right page for your question" section links to every main page.

| Keyword | Main page | Kept off this keyword |
|---|---|---|
| online astrologer, talk to astrologer | `/online-astrologer-consultation` | |
| free kundli, janam kundli | `/free-online-kundli` | |
| kundli milan, marriage astrology, guna milan | `/kundli-milan` (new) | `/free-online-kundli` only mentions matching; the marriage blog posts link here |
| kundli analysis, kundli reading | `/kundli-analysis` | |
| mahadasha, antardasha, vimshottari dasha | `/blog/vimshottari-dasha-explained-mahadasha-antardasha-and-how-to-read-your-planetary-` | |
| shani sade sati, dhaiya | `/blog/shani-sade-sati-meaning-3-phases-who-is-affected-now-and-remedies` | |
| today's horoscope, daily horoscope | `/horoscope` | `/daily-horoscope-rashifal` now targets "moon sign vs sun sign" |
| aaj ka rashifal | `/rashifal` | `/panchang` dropped "Daily Rashifal" from its title |
| moon sign vs sun sign, how to find my rashi | `/daily-horoscope-rashifal` | |
| rashifal 2027 | `/blog/rashifal-2027` | |
| aaj ka panchang | `/panchang` | |
| shubh muhurat | `/panchang-shubh-muhurat` | |
| online puja booking | `/online-puja-booking` (English), `/pujas` (Hindi) | |
| gemstones, ratna, rudraksha | `/gemstones` | |
| online vastu consultant | `/online-vastu-consultant` | |
| vastu software | `/vastu` | |
| numerology | `/online-numerology-consultation` | `/numerology` is the numerology software |
| palmistry | `/online-palmistry-consultation` | `/palmistry` is the palmistry software |
| vedic remedies, upay | `/vedic-healers` | |
| best astrology app | `/best-astrology-app-india` | |
| best kundli app, kundli app free | `/best-kundli-app` (English), `/blog/sabse-accha-kundli-app-kaun-sa-hai` (Hindi) | `/free-online-kundli` keeps "free kundli" |
| best kundli matching app, kundli milan app | `/best-kundli-matching-app` | `/kundli-milan` keeps "kundli milan" |
| best app to talk to astrologer | `/best-app-to-talk-to-astrologer` | `/online-astrologer-consultation` keeps "talk to astrologer" |
| best panchang app | `/best-panchang-app` | `/panchang` keeps "aaj ka panchang" |
| astrology software, jyotish software | `/software` | |
| kundli software | `/astrology` | `/software` now says "Astrology Software" |

**Adding a page or a post:**
- Give a new blog post its tags in `tools/blog-topics.json`. `npm run blog:seo` then picks its main page.
- The full keyword list, grouped by page, is in `keyword-list.md`.
- For a new main keyword, add a hub to `tools/keyword-map.json` and a row to this table.
- Before adding a page, check this table. If the keyword already has a main page, improve that page instead.

`npm run seo:check` checks that every sitemap URL is a live page that can be indexed, with its own canonical. It also lists pages that no other page links to.
