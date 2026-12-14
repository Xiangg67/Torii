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
