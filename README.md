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
KRADFILE for kanji parts and KanjiVG for stroke order. Output, per JLPT Level: `vocab/`, `kanji/`
and `strokes/`, plus `card-index.json` (which words and kanji each Level holds, so pages can show
progress without downloading every word).

## Study

- Vocab and Kanji: `/vocab`, `/kanji`, Lesson lists at `/<section>/lessons/<level>`, a Lesson
  (five words or kanji) at `/<section>/lesson?level=n5&n=3`, kanji pages at `/kanji/<kanji>`, and
  the Review Queue at `/review`.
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
