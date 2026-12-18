# AstroShrine blog: 12 languages

Every blog page has a language menu (the same 12 languages as the homepage and the web app). The page is written in
English; `blog-i18n.js` swaps each text block (heading, paragraph, list item, table cell, caption, menu link) for its
translation from `i18n/<page>.<code>.json`, where `<page>` is `index` or the post's slug and `<code>` is one of
`hi bn mr gu pa or as ta te kn ml`. The visitor's choice is remembered and shared with the homepage.

A block without a translation stays in English, so a new post works straight away.

## Adding a new post

1. Add the post's HTML file and its card in `index.html` as before. Include the language menu (`<div class="lang-menu">…`)
   in the header and `<script src="/blog/blog-i18n.js"></script>` before `</body>`, as in the other posts.
   Put the new card **at the end** of the grid, just before `</section>`: the page shows the cards newest first, so the
   last card in the file is the featured one at the top.
   No picture? Use `/assets/logo-sun.jpg` with the post's title as `alt` in the card, then run `npm run posters`: it makes a
   1200x630 AstroShrine poster in `blog/images/<slug>.jpg` and puts it on the card, at the top of the post and in the
   post's share tags (`og:image`, Twitter card). It uses the Chrome or Edge on your computer (Node 22 or newer). Look at
   the poster before publishing; `npm run posters -- --only <slug>` makes one again.
2. Open the post locally, and in the browser console run `copy(JSON.stringify(Object.fromEntries(blogI18nKeys().map(k => [k, ""])), null, 1))`.
   This copies every English text block of the page (keys are the block's HTML).
3. Make `i18n/<slug>.<code>.json` for each of the 11 languages with the same keys and the translations as values.
   Keep every HTML tag and link exactly as in the key. Do the same for `index` (the new card's title and summary).
4. Check a few languages in the menu before publishing.
5. Give the post one or more topics in `tools/blog-topics.json` (astroshrine, basics, marriage, planets, saturn, 2027,
   health, or a new one). Then run `npm run blog:seo`. It:
   - adds the post to `sitemap.xml` (with its date) and adds hreflang links tying the English page here to its
     translations on the web app (app.astroshrine.in/<code>/blog/<slug>), so Google shows each reader the post in their
     language;
   - puts "Related posts" (up to 4 posts on the same topics) at the end of the post and links the post from them;
   - adds breadcrumbs and the post's FAQ section as structured data (JSON-LD);
   - adds the robots tag `max-image-preview:large`, so Google may show the post's poster large (Discover shows large
     pictures only with it);
   - warns if the title or description is too long for Google's results. Keep the title's keywords in its first
     60 characters, end it with "| AstroShrine", and keep the description to 160 characters.
   Run it again after adding translations. Then, in the web app repository, run
   `npm run blog:sync` so the web app has the new post too.

## Removing a post (for example a duplicate)

1. Delete the post's HTML file, its card in `index.html`, its picture in `images/` and its `i18n/<slug>.<code>.json` files,
   and remove it from `tools/blog-topics.json`.
2. Add it to `redirects.json`: `"<removed-slug>": "<slug-of-the-post-that-replaces-it>"`. Keep old entries.
3. Run `npm run blog:seo`. It makes the redirect permanent (301) in `serve.json`, takes the post out of the sitemap and the
   related posts, and drops translations of links to it. Then run `npm run blog:sync` in the web app, which redirects
   the post there in every language.
