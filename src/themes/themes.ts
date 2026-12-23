/**
 * The five Themes: one for Home and one per Section (GLOSSARY.md).
 *
 * A Theme is a travel-poster identity: a Latin title, a kanji title, an
 * optional vertical tagline, one accent colour, and one image slot.
 *
 * Image slot: `image` is null until a real image is chosen; the poster then
 * shows a drawn placeholder scene (ThemePlaceholder.tsx). To use an image, put
 * it in assets/themes/<id>/ (jpg, png or webp; a photo or an illustration),
 * point `image.file` at it and fill in the credit. Each Theme is swapped on
 * its own. `npm run images` makes the responsive files at build time.
 *
 * Shared design tokens (paper, ink, hanko red, fonts) live in src/styles/tokens.css;
 * only the per-Theme accent lives here. `accent` must reach 4.5:1 against both
 * `onAccent` and the light paper colour (checked by themes.test.ts).
 */

export type SectionId = "kana" | "vocab" | "kanji" | "grammar";
export type ThemeId = "home" | SectionId;

export interface ImageCredit {
  author: string;
  authorUrl?: string;
  /** Page of the image on its source site. */
  sourceUrl?: string;
  source: string;
  licence: string;
  /** Used only by scripts/themes/fetch-placeholder-photos.ts. */
  downloadUrl?: string;
}

export interface ThemeImage {
  /** File name inside assets/themes/<id>/. */
  file: string;
  kind: "photo" | "illustration";
  alt: string;
  /** CSS object-position used when the image is cropped. */
  focus: string;
  credit: ImageCredit;
}

export interface Theme {
  id: ThemeId;
  /** Latin title: shown in navigation and, in capitals, on the poster. */
  title: string;
  /** Latin title on the poster, when it differs from `title` (Home's poster says "Torii"). */
  posterTitle?: string;
  /** Kanji (or kana) title shown beside the Latin one. */
  titleJa: string;
  /** Short Japanese line set vertically on the poster. */
  tagline?: { ja: string; en: string };
  /** The real Japanese sight the Theme stands for. */
  sight: { en: string; ja: string };
  /** Null until an image is chosen: the poster shows a drawn placeholder. */
  image: ThemeImage | null;
  colors: {
    accent: string;
    onAccent: string;
    /** Accent for dark mode; must reach 4.5:1 against the dark paper colour. */
    accentDark: string;
  };
}

const unsplash = (
  author: string,
  username: string,
  photoPath: string,
  imageId: string,
): ImageCredit => ({
  author,
  authorUrl: `https://unsplash.com/@${username}`,
  sourceUrl: `https://unsplash.com/photos/${photoPath}`,
  source: "Unsplash",
  licence: "Unsplash License",
  downloadUrl: `https://images.unsplash.com/${imageId}?fm=jpg&q=82&w=2560`,
});

/**
 * Unsplash photos downloaded during the first build as placeholders
 * (assets/themes/<id>/unsplash.jpg). Not shown unless a Theme's `image` is set
 * to one of these, e.g. `image: unsplashPhotos.kana`.
 */
export const unsplashPhotos: Record<ThemeId, ThemeImage> = {
  home: {
    file: "unsplash.jpg",
    kind: "photo",
    alt: "The great vermilion torii of Itsukushima standing on the shore at low tide, with the wooded island behind it",
    focus: "55% 50%",
    credit: unsplash(
      "Alessandro Stech",
      "alessandrostech",
      "a-large-red-structure-on-a-beach-with-itsukushima-in-the-background-aXHYBxDnIks",
      "photo-1660212918322-d8b71f3c8ffe",
    ),
  },
  kana: {
    file: "unsplash.jpg",
    kind: "photo",
    alt: "A path running through a tunnel of closely spaced orange torii gates",
    focus: "50% 50%",
    credit: unsplash("David Emrich", "davidemrich", "torii-gates-in-kyoto-EJvGBYjrwEA", "photo-1558862107-d49ef2a04d72"),
  },
  vocab: {
    file: "unsplash.jpg",
    kind: "photo",
    alt: "A narrow Kyoto street of wooden houses leading to a five-storey pagoda under an evening sky",
    focus: "50% 40%",
    credit: unsplash(
      "Leo Bayard",
      "leob_photography",
      "a-tall-building-with-a-tower-in-the-middle-of-it-RvFpCWrMuts",
      "photo-1717649389730-ba6d16053b43",
    ),
  },
  kanji: {
    file: "unsplash.jpg",
    kind: "photo",
    alt: "The snow-capped cone of Mount Fuji lit by the low sun against a clear sky",
    focus: "50% 35%",
    credit: unsplash("Aditya Anjagi", "visuard", "mount-fuji-in-fujinomiya-japan-KZSDCocsOEE", "photo-1578637387939-43c525550085"),
  },
  grammar: {
    file: "unsplash.jpg",
    kind: "photo",
    alt: "The great wooden hall of Tōdai-ji with its sweeping roof above a green lawn",
    focus: "50% 45%",
    credit: unsplash(
      "Hanna May",
      "hanna405",
      "a-large-wooden-building-sitting-on-top-of-a-lush-green-field-_B4O5TnrApI",
      "photo-1700843788786-ca0b7a5cf373",
    ),
  },
};

/** The illustrations supplied for Torii: assets/themes/<id>/illustration.jpg, portrait, cropped to the 4:5 poster frame. */
const illustration = (alt: string): ThemeImage => ({
  file: "illustration.jpg",
  kind: "illustration",
  alt,
  focus: "50% 50%",
  credit: { author: "Illustration for Torii", source: "Torii", licence: "Supplied for use in Torii" },
});

export const themes: Record<ThemeId, Theme> = {
  home: {
    id: "home",
    title: "Home",
    posterTitle: "Torii",
    titleJa: "鳥居",
    tagline: { ja: "鳥居をくぐって", en: "Through the gate" },
    sight: { en: "The floating torii of Itsukushima Shrine, Miyajima", ja: "厳島神社の大鳥居" },
    image: illustration(
      "The great vermilion torii of Itsukushima standing in calm water at dusk, with a huge orange full moon behind it",
    ),
    colors: { accent: "#b3301e", onAccent: "#ffffff", accentDark: "#f08a6c" },
  },
  kana: {
    id: "kana",
    title: "Kana",
    titleJa: "かな",
    tagline: { ja: "はじめの一歩", en: "The first step" },
    sight: { en: "The tunnel of torii gates at Fushimi Inari Taisha, Kyoto", ja: "伏見稲荷大社の千本鳥居" },
    image: illustration(
      "A lantern-lit stone path at night running through a long tunnel of vermilion torii gates towards a warm light",
    ),
    colors: { accent: "#a84a0f", onAccent: "#ffffff", accentDark: "#f5a066" },
  },
  vocab: {
    id: "vocab",
    title: "Vocab",
    titleJa: "語彙",
    tagline: { ja: "ことばの道", en: "The road of words" },
    sight: { en: "A Higashiyama street and the Yasaka Pagoda at dusk, Kyoto", ja: "夕暮れの東山と八坂の塔" },
    image: illustration(
      "A stone-paved Higashiyama street of wooden houses and lit lanterns leading to the Yasaka Pagoda, under a violet evening sky and a full moon",
    ),
    colors: { accent: "#5e4391", onAccent: "#ffffff", accentDark: "#b9a3e6" },
  },
  kanji: {
    id: "kanji",
    title: "Kanji",
    titleJa: "漢字",
    tagline: { ja: "一字一字", en: "One character at a time" },
    sight: { en: "Mount Fuji", ja: "富士山" },
    image: illustration(
      "Snow-capped Mount Fuji at night with a huge blue full moon behind its peak, both reflected in a still lake",
    ),
    colors: { accent: "#265a8c", onAccent: "#ffffff", accentDark: "#8fbbe8" },
  },
  grammar: {
    id: "grammar",
    title: "Grammar",
    titleJa: "文法",
    tagline: { ja: "文のかたち", en: "The shape of sentences" },
    sight: { en: "The Great Buddha Hall of Tōdai-ji, Nara", ja: "奈良・東大寺大仏殿" },
    image: illustration(
      "The Great Buddha Hall of Tōdai-ji on a moonlit night, with stone lanterns, fireflies and deer resting on the lawn",
    ),
    colors: { accent: "#46692e", onAccent: "#ffffff", accentDark: "#a7cf87" },
  },
};

export const sectionIds: SectionId[] = ["kana", "vocab", "kanji", "grammar"];
export const themeIds: ThemeId[] = ["home", ...sectionIds];

/** Widths generated by the build-time image script. */
export const imageWidths = [640, 1280, 1920] as const;

export function imageSrcSet(id: ThemeId, format: "avif" | "webp"): string {
  return imageWidths.map((w) => `/themes/${id}/image-${w}.${format} ${w}w`).join(", ");
}

/** Paper colours (from src/styles/tokens.css), repeated here for the contrast test. */
export const paper = { light: "#f6f1e7", dark: "#16130f" } as const;
