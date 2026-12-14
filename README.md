# Torii

A free Japanese-learning website: kana → vocab → kanji → grammar, JLPT N5 → N1, scheduled with FSRS.
Design decisions live in [GLOSSARY.md](GLOSSARY.md) and [docs/adr](docs/adr).

## Develop

```sh
npm install
npm run dev        # builds the Theme images, then starts Next.js on http://localhost:3000
npm test           # unit tests (Vitest)
npm run typecheck
npm run lint
npm run build
```

## Content

`public/content/**` is generated. Don't edit it by hand.

```sh
npm run content              # build from cached sources (downloads them into .cache/ the first time)
npm run content -- --refresh # download every source again
```

The build checks `content/card-ids.lock` and stops if a published Card ID would disappear (ADR 0007).
Read `content/build-report.md` after each rebuild. To fix a kanji's main reading, add it to
`content/overrides/kanji-main-reading.json`.

Sources: JMdict and KANJIDIC2 (EDRDG), Waller's JLPT lists (via yomitan-jlpt-vocab and kanji-data),
KRADFILE for kanji parts, KanjiVG for stroke order, and Tatoeba for Example Sentences. Output, per
JLPT Level: `vocab/`, `kanji/`, `strokes/` and `grammar/` (N5 only for now), plus `card-index.json`
(which words, kanji and Grammar Points each Level holds, so pages can show progress without
downloading every word).

### Grammar

Grammar Points are written by hand in `content/grammar/<level>.ts`: an original explanation, how
the pattern is built, and which words of a sentence to blank out. All are Drafts until a qualified
reviewer checks them (ADR 0006). A slug is part of a Card ID (`grammar:<slug>`), so never rename one.

Example Sentences are picked from Tatoeba (CC BY 2.0 FR, text only: no Tatoeba audio) by
`scripts/content/grammar.ts`. Sentences are split into words with kuromoji at build time, so a
pattern can say "the topic particle は" rather than any は. A sentence qualifies when it's at most
24 characters, uses only N5–N4 kanji (plus the point's own), has an English translation, fits the
pattern exactly once, and passes a short list of topics a beginners' course doesn't need. Sentences
by self-reported native speakers come first. Each one keeps its Tatoeba ID and contributors'
usernames, and every page that shows it links back to Tatoeba with that credit.

To check a point's sentences after a change, run `npm run content` and read
`public/content/grammar/n5.json`; `content/build-report.md` notes any point with fewer than 3.

## Study

- Vocab, Kanji and Grammar: `/vocab`, `/kanji`, `/grammar`, Lesson lists at
  `/<section>/lessons/<level>`, a Lesson (five words or kanji, or three Grammar Points) at
  `/<section>/lesson?level=n5&n=3`, kanji pages at `/kanji/<kanji>`, Grammar Point pages at
  `/grammar/<slug>`, and the Review Queue at `/review`.
- Grammar Cards show an Example Sentence with the Grammar Point blanked out. They're multiple
  choice until the Card is Familiar, then typed (romaji turns into kana; particles may be typed as
  they sound, so "wa" counts for は). Each Review shows a different Example Sentence where it can.
- "Report a problem" saves a Problem Report in the browser's own outbox (IndexedDB database
  `torii-outbox`, `src/reports/outbox.ts`). Nothing is sent yet: step 6 adds the Supabase table
  and sends what's waiting.
- One page serves every Lesson of a Section, rather than one page per Lesson, so the build stays
  under Cloudflare Pages' 20,000-file limit (ADR 0004).
- All of these pages are static. Content is read at build time (`src/content/server.ts`) or
  fetched in the browser (`src/content/client.ts`); progress stays in IndexedDB for Guests.

## Themes

Each Theme (`src/themes/themes.ts`) has a Latin title, a kanji title, an optional vertical tagline,
an accent colour and one image slot. While the slot is empty (`image: null`), the poster shows a
drawn placeholder scene. To fill it, put a photo or illustration in `assets/themes/<theme>/`, set
`image` (file, alt text, credit), and run `npm run images` (which `dev` and `build` run too). Each
Theme is swapped on its own. The Unsplash photos from the first build are kept in
`assets/themes/<theme>/unsplash.jpg` and can be switched on with `image: unsplashPhotos.<theme>`.

Shared design tokens (paper, ink, hanko red, fonts, poster type) live in `src/styles/tokens.css`.
The poster header (`PosterHeader`) is for Home and Section landing pages. Study screens use the
plain `PageHeader`.
