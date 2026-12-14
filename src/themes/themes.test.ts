import { describe, expect, it } from "vitest";
import { paper, themeIds, themes, unsplashPhotos } from "./themes";

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

describe("Themes", () => {
  it("has a Theme for Home and each Section", () => {
    expect(Object.keys(themes).sort()).toEqual([...themeIds].sort());
  });

  it.each(themeIds)("%s has a Latin and a kanji title", (id) => {
    expect(themes[id].title).toMatch(/^[A-Z][a-z]+$/);
    expect(themes[id].titleJa).toMatch(/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u);
  });

  it.each(themeIds)("%s accent is readable (WCAG AA 4.5:1)", (id) => {
    const { accent, onAccent, accentDark } = themes[id].colors;
    expect(contrast(accent, onAccent)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(accent, paper.light)).toBeGreaterThanOrEqual(4.5);
    // In dark mode the accent is text on dark paper, and dark paper-coloured text sits on accent fills.
    expect(contrast(accentDark, paper.dark)).toBeGreaterThanOrEqual(4.5);
  });

  it.each(themeIds)("%s image, when set, has alt text and a credit", (id) => {
    for (const image of [themes[id].image, unsplashPhotos[id]]) {
      if (!image) continue;
      expect(image.alt.length).toBeGreaterThan(10);
      expect(image.credit.author).not.toBe("");
    }
  });
});
