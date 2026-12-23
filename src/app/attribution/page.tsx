import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { contentAttributions } from "@/content/attribution";
import { ThemeScope } from "@/themes/ThemeScope";
import { themeIds, themes } from "@/themes/themes";

export const metadata: Metadata = {
  title: "Credits and licences",
  description: "The dictionaries, sentences and software Torii is built on, and their licences.",
};

const software = [
  { name: "WanaKana", url: "https://github.com/WaniKani/WanaKana", licence: "MIT", usedFor: "Turning typed romaji into kana" },
  { name: "Next.js and React", url: "https://nextjs.org", licence: "MIT", usedFor: "Building the site" },
  { name: "Supabase", url: "https://supabase.com", licence: "MIT and Apache 2.0", usedFor: "Accounts and syncing progress" },
  { name: "idb", url: "https://github.com/jakearchibald/idb", licence: "ISC", usedFor: "Saving progress in the browser" },
];

const fonts = [
  { name: "Noto Sans JP", url: "https://fonts.google.com/noto/specimen/Noto+Sans+JP", licence: "SIL Open Font License 1.1" },
  { name: "Klee One", url: "https://fonts.google.com/specimen/Klee+One", licence: "SIL Open Font License 1.1" },
  { name: "Geist", url: "https://vercel.com/font", licence: "SIL Open Font License 1.1" },
];

const link = "text-accent underline-offset-4 hover:underline";

export default function AttributionPage() {
  const photos = themeIds.flatMap((id) => (themes[id].image ? [{ theme: themes[id], image: themes[id].image! }] : []));
  return (
    <ThemeScope theme="home">
      <PageHeader theme="home" width="max-w-3xl" eyebrow="Torii · Credits" title="Credits and licences" />
      <div className="mx-auto max-w-3xl space-y-10 px-4 py-6 sm:px-0">
        <p className="text-ink-soft">
          Torii is built on the generous work of the people below. Content that came from a CC BY-SA source stays under that licence, with
          any changes Torii made.
        </p>

        <section aria-labelledby="content">
          <h2 id="content" className="text-xl font-semibold">
            Dictionaries and sentences
          </h2>
          <ul className="mt-4 divide-y divide-line rounded-2xl border border-line bg-paper-raised">
            {contentAttributions.map((a) => (
              <li key={a.name} className="px-5 py-4">
                <p>
                  <a href={a.url} className={`font-semibold ${link}`}>
                    {a.name}
                  </a>{" "}
                  · {a.author}
                </p>
                <p className="mt-1 text-sm text-ink-soft">
                  {a.usedFor}.{" "}
                  <a href={a.licenceUrl} className={link}>
                    {a.licence}
                  </a>
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="software">
          <h2 id="software" className="text-xl font-semibold">
            Software and fonts
          </h2>
          <ul className="mt-4 divide-y divide-line rounded-2xl border border-line bg-paper-raised">
            {software.map((s) => (
              <li key={s.name} className="px-5 py-3 text-sm">
                <a href={s.url} className={`font-semibold ${link}`}>
                  {s.name}
                </a>{" "}
                · {s.usedFor} · <span className="text-ink-soft">{s.licence}</span>
              </li>
            ))}
            {fonts.map((f) => (
              <li key={f.name} className="px-5 py-3 text-sm">
                <a href={f.url} className={`font-semibold ${link}`}>
                  {f.name}
                </a>{" "}
                · Font · <span className="text-ink-soft">{f.licence}</span>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="images">
          <h2 id="images" className="text-xl font-semibold">
            Images
          </h2>
          {photos.length ? (
            <ul className="mt-4 divide-y divide-line rounded-2xl border border-line bg-paper-raised">
              {photos.map(({ theme, image }) => (
                <li key={theme.id} className="px-5 py-3 text-sm">
                  {theme.title}: {theme.sight.en}
                  {image.credit.sourceUrl ? ", by " : " · "}
                  {image.credit.authorUrl ? (
                    <a href={image.credit.authorUrl} className={link}>
                      {image.credit.author}
                    </a>
                  ) : (
                    image.credit.author
                  )}{" "}
                  {image.credit.sourceUrl && (
                    <>
                      on{" "}
                      <a href={image.credit.sourceUrl} className={link}>
                        {image.credit.source}
                      </a>{" "}
                    </>
                  )}
                  · <span className="text-ink-soft">{image.credit.licence}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-ink-soft">The Theme artwork on each poster is drawn by Torii.</p>
          )}
        </section>
      </div>
    </ThemeScope>
  );
}
