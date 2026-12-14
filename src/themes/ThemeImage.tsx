import { imageSrcSet, themes, type ThemeId } from "./themes";
import { ThemePlaceholder } from "./ThemePlaceholder";

/**
 * A Theme's image slot: its photo or illustration as a responsive <picture>
 * (files made at build time, ADR 0004), or the drawn placeholder until one is chosen.
 */
export function ThemeImage({ theme, sizes = "(min-width: 768px) 24rem, 100vw", priority = false }: { theme: ThemeId; sizes?: string; priority?: boolean }) {
  const image = themes[theme].image;
  if (!image) return <ThemePlaceholder theme={theme} />;
  return (
    <picture>
      <source type="image/avif" srcSet={imageSrcSet(theme, "avif")} sizes={sizes} />
      <source type="image/webp" srcSet={imageSrcSet(theme, "webp")} sizes={sizes} />
      {/* A plain <img>: images are optimised at build time, not by next/image (ADR 0004). */}
      <img
        src={`/themes/${theme}/image-1280.webp`}
        alt={image.alt}
        className="h-full w-full object-cover"
        style={{ objectPosition: image.focus }}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding="async"
      />
    </picture>
  );
}

/** The small credit line under a poster image. */
export function ImageCredit({ theme }: { theme: ThemeId }) {
  const { image, sight } = themes[theme];
  return (
    <p className="text-[11px] leading-snug tracking-wide text-ink-soft">
      <span lang="ja">{sight.ja}</span>
      <span className="sr-only"> ({sight.en})</span>
      {" · "}
      {image ? (
        <>
          {image.credit.authorUrl ? (
            <a className="underline decoration-line underline-offset-2 hover:text-ink" href={image.credit.authorUrl}>
              {image.credit.author}
            </a>
          ) : (
            image.credit.author
          )}
          {image.credit.sourceUrl && (
            <>
              {" / "}
              <a className="underline decoration-line underline-offset-2 hover:text-ink" href={image.credit.sourceUrl}>
                {image.credit.source}
              </a>
            </>
          )}
        </>
      ) : (
        "placeholder illustration"
      )}
    </p>
  );
}
