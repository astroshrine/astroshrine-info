# AstroShrine blog: 12 languages

Every blog page has a language menu (the same 12 languages as the homepage and the web app). The page is written in
English; `blog-i18n.js` swaps each text block (heading, paragraph, list item, table cell, caption, menu link) for its
translation from `i18n/<page>.<code>.json`, where `<page>` is `index` or the post's slug and `<code>` is one of
`hi bn mr gu pa or as ta te kn ml`. The visitor's choice is remembered and shared with the homepage.

A block without a translation stays in English, so a new post works straight away.

## Adding a new post

1. Add the post's HTML file and its card in `index.html` as before. Include the language menu (`<div class="lang-menu">…`)
   in the header and `<script src="/blog/blog-i18n.js"></script>` before `</body>`, as in the other posts.
2. Open the post locally, and in the browser console run `copy(JSON.stringify(Object.fromEntries(blogI18nKeys().map(k => [k, ""])), null, 1))`.
   This copies every English text block of the page (keys are the block's HTML).
3. Make `i18n/<slug>.<code>.json` for each of the 11 languages with the same keys and the translations as values.
   Keep every HTML tag and link exactly as in the key. Do the same for `index` (the new card's title and summary).
4. Check a few languages in the menu before publishing.
