# Torii

A free Japanese-learning website: kana → vocab → kanji → grammar, JLPT N5 → N1, scheduled with FSRS.
Design decisions live in [GLOSSARY.md](GLOSSARY.md) and [docs/adr](docs/adr).

## Develop

```sh
npm install
npm run dev        # builds the Theme images, then starts Next.js on http://localhost:3000
npm test           # unit tests (Vitest)
npm run test:db    # database tests, against the local Supabase (see Accounts)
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
JLPT Level: `vocab/`, `kanji/`, `strokes/`, `grammar/` and `examples/`, plus `card-index.json`
(which words, kanji and Grammar Points each Level holds, so pages can show progress without
downloading every word).

### Vocab order and typos

- Words within a JLPT Level are ordered by everyday use: how often each one appears in Tatoeba's
  Japanese sentences (`scripts/content/wordUse.ts`). JMdict's newspaper frequency only breaks ties.
- `english-words.json` lists every English word used in a meaning. Small typos are forgiven, but an
  answer that is another real word ("mother" for 父) is wrong (`src/srs/answers.ts`).

### Example Sentences for words and kanji

One real Tatoeba sentence is shown under each word's and kanji's definition: in Lessons, on a
kanji's own page, and after a Card is answered, never before, because it could give the answer away.
Every JLPT Level has them (`exampleLevels` in `src/content/types.ts`).

- `scripts/content/wordExamples.ts` picks them. It prefers a sentence that suits the Level (the
  Grammar limits below), by a native speaker, whose translation uses the word's first meaning;
  failing that, the easiest there is. A kanji's sentence shows it in a common word with its main
  reading. A word with no real sentence shows none. Never write or edit one.
- Output is `public/content/examples/<vocab|kanji>/<level>.json`, separate from the word and kanji
  files and loaded only when a definition is shown. If it can't be loaded, studying goes on without it.
- The build can't tell every meaning or reading, so **a person reads every pick**. After a rebuild,
  `content/build-report.md` lists the picks that are new.
- Fix a bad one in `content/overrides/example-sentences.json`. Under `vocab` (by JMdict ID) or
  `kanji`, `use` is the Tatoeba ID to show, or `"none"`, and `skip` lists IDs not to use there. Add
  `word`, as the sentence writes it, when the build can't find the word itself, and a `note` saying
  why. The top-level `skip` rules a sentence out everywhere. `readings` corrects furigana by
  sentence ID.

To add a Level, add it to `exampleLevels`, run `npm run content`, and read every pick.

### Grammar

Grammar Points are written by hand in `content/grammar/`: N5 in `n5.ts`, the other JLPT Levels in
parts (`n3/part-2.ts`) joined in teaching order by each Level's `index.ts`. Each has an original
explanation, how the pattern is built, and which words of a sentence to blank out. All are Drafts
until a qualified reviewer checks them (ADR 0006). A slug is part of a Card ID (`grammar:<slug>`),
so never rename one; the build stops if a slug appears twice.

**Which points are on each Level.** There is no official JLPT grammar list. Torii's lists were drawn
up for this site from what is commonly taught at each Level, not copied from any one source. A
pattern sits at one Level only, the easiest where it's commonly taught, and different uses of one
form are separate points (〜ために for purpose at N4, for cause at N3). N4 opens with basics that N5
doesn't cover, such as plain forms and が. Points run in teaching order, with near-synonyms close
together. A point needs at least one suitable Tatoeba sentence, so these commonly listed ones are
left out for now: 〜てからでないと, 〜に相違ない, 〜もかまわず and
〜だけまし (N2); 〜の至り, 〜の極み, 〜をよそに, 〜を踏まえて, 〜を禁じ得ない, 〜んがため, ひいては,
〜とあって, 〜をおいて, 〜にひきかえ, 〜といい〜といい, 〜かたわら and 〜始末だ (N1).

**Example Sentences** are picked from Tatoeba (CC BY 2.0 FR, text only: no Tatoeba audio) by
`scripts/content/grammar.ts`. Sentences are split into words with kuromoji at build time, so a
pattern can say "the topic particle は" rather than any は. A sentence qualifies when it suits the
Level (`scripts/content/grammarLevels.ts`: at most 24 characters and N5–N4 kanji for N5, rising to
70 characters for N1, with a few harder kanji allowed from N4 because their readings are shown), has
an English translation, fits the pattern exactly once, and passes a short list of unsuitable topics.
Sentences chosen by hand (`prefer`) come first, then those by self-reported native speakers; `skip`
rules one out. Each one keeps its Tatoeba ID and contributors' usernames, and every page that shows
it links back to Tatoeba with that credit.

**Other accepted answers.** A typed Card may have more than one right answer (しかない or ほかない). A
point lists them in `accept`, by the answer they replace, or by Tatoeba sentence ID when one
sentence takes different ones: `accept: { きっかけに: ["契機[けいき]に"], 146758: [] }`. Kanji need their
reading in brackets. The Learner is marked right and shown the words the sentence uses. List only
words that fit the sentence as well as its own, and never one of its wrong options.

To check a point's sentences after a change, run `npm run content` and read
`public/content/grammar/<level>.json`; `content/build-report.md` notes any point with fewer than 3,
and the build stops at a point with none. `npm test` checks that every sentence has three wrong
options, that none of them would be marked correct, and that every `accept` entry is in use.

## Home, privacy and installing

- **Home** (`/`) asks a new Learner's Starting Point once, then shows Reviews due now and today,
  the Streak, a seven-day review forecast and progress per JLPT Level (`src/home/dashboard.ts`).
  The Starting Point is a setting, so it syncs; it only highlights a step on the Recommended Path
  and marks no Cards as known.
- **Privacy** (`/privacy`) and **Credits and licences** (`/attribution`) are linked from every
  page's footer. Set `NEXT_PUBLIC_CONTACT_EMAIL` before launch so the privacy page has a contact.
- **Export and Import** on `/account` save progress as a JSON file and merge one back in, by the
  same rule as sync (`src/progress/portable.ts`). Guests need it when the address changes (ADR 0004).
- **Analytics**: Cloudflare Web Analytics loads only when `NEXT_PUBLIC_CF_ANALYTICS_TOKEN` is set.
  It uses no cookies, so there's no cookie banner.
- **Installing**: `src/app/manifest.ts` plus `public/sw.js` make Torii installable. The service
  worker only shows `/offline` when a page can't load; offline study comes after v1. Icons are
  drawn in `src/themes/toriiIcon.ts` and built into `public/icons/` by `npm run images`. The
  service worker is registered in production builds only. `next.config.ts` sends `/sw.js` with
  `no-cache`; on Cloudflare Pages, put the same header in `public/_headers`.

## Study

- Vocab, Kanji and Grammar: `/vocab`, `/kanji`, `/grammar`, Lesson lists at
  `/<section>/lessons/<level>`, a Lesson (five words or kanji, or three Grammar Points) at
  `/<section>/lesson?level=n5&n=3`, kanji pages at `/kanji/<kanji>`, Grammar Point pages at
  `/grammar/<slug>`, and the Review Queue at `/review`.
- Grammar Cards show an Example Sentence with the Grammar Point blanked out. They're multiple
  choice until the Card is Familiar, then typed (romaji turns into kana; particles may be typed as
  they sound, so "wa" counts for は). Each Review shows a different Example Sentence where it can.
- "Report a problem" saves a Problem Report in the browser's own outbox (IndexedDB database
  `torii-outbox`, `src/reports/outbox.ts`), which sends it to Supabase when it can (see Accounts).
- One page serves every Lesson of a Section, rather than one page per Lesson, so the build stays
  under Cloudflare Pages' 20,000-file limit (ADR 0004).
- All of these pages are static. Content is read at build time (`src/content/server.ts`) or
  fetched in the browser (`src/content/client.ts`); progress stays in IndexedDB for Guests.

## Accounts

Guests need nothing: progress lives in the browser's IndexedDB (ADR 0002). An Account keeps it in
Supabase too (ADR 0005). Without `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` the
site runs Guest-only; see `.env.example`.

- **Sync** (`src/account/sync.ts`): the browser's copy stays the one the app reads and writes. When
  signed in, new Reviews are pushed a few seconds after they're made (and when the tab is hidden),
  and changes from other devices are pulled when a page loads. Every Review is kept, matched by its
  UUID; for each Card the most recently reviewed copy wins (an Override corrects its own Review, so it wins too); the newest settings win. On a device's first sync, an Account that already has settings keeps them. The same rule
  merges a Guest's progress into their Account the first time they sign in.
- **Sign-in** happens in the browser (supabase-js, PKCE), so every page stays static. The email
  carries a link (for this browser) and a 6-digit code (for any device). Google sign-in shows once
  `NEXT_PUBLIC_GOOGLE_SIGN_IN=1`.
- **Signing out** sends anything unsent, then removes progress from that device. **Delete my
  Account** (on `/account`) deletes the Account and its progress; Problem Reports stay, unlinked.
- **Problem Reports** wait in the browser's outbox and are sent through `submit_problem_report`:
  10 a day per Account, or per Guest network address (stored only as a daily hash), and at most 500
  a day from all Guests together. Read them in the Supabase dashboard (table `problem_reports`).
- **Database**: `supabase/migrations/`. Every table with a Learner's data has Row Level Security.

### Local Supabase

Needs Docker Desktop (on Windows, with WSL 2).

```sh
npx supabase start      # first run downloads the Supabase images
npx supabase status     # copy the API URL and anon key into .env.local
npm run test:db         # database tests: Row Level Security, sync, report limits, account deletion
```

Sign-in emails go to the local inbox at http://127.0.0.1:54324. Auth redirects are set for the dev
server on port 3100 (`supabase/config.jsonc`).

### Hosted Supabase (before launch)

1. Create a project at supabase.com. Link it and apply the migrations:
   `npx supabase link --project-ref <ref>`, then `npx supabase db push`.
2. Put its URL and anon key in the host's environment variables (never the service role key).
3. **Auth → URL Configuration**: Site URL = the site's address; add `<address>/auth/callback` to the
   redirect URLs. When the custom domain arrives, add it here too (ADR 0004).
4. **Email through Resend**: in Resend, verify the sending domain and create an API key; in Supabase
   **Auth → SMTP Settings**, host `smtp.resend.com`, port 465, user `resend`, password = that key.
   Then raise the email rate limit under **Auth → Rate Limits**.
5. **Email template**: paste `supabase/templates/sign-in.html` into both the "Magic Link" and
   "Confirm signup" templates, so emails include the 6-digit code.
6. **Google**: create an OAuth client (Web) in Google Cloud, with the redirect URI Supabase shows under
   **Auth → Providers → Google**; paste its client ID and secret there; then set
   `NEXT_PUBLIC_GOOGLE_SIGN_IN=1`.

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
