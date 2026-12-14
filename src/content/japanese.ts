/** Small helpers for Japanese text, shared by the content build and the app. */

/** Katakana → hiragana (ヴ and the small forms included); other characters are left alone. */
export function toHiragana(text: string): string {
  return text.replace(/[\u30a1-\u30f6]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
}

/** A character written as a kanji: CJK ideographs plus the repeat mark 々 and 〆 / ヶ. */
export function isKanji(char: string): boolean {
  return /[\p{Script=Han}々〆ヶ]/u.test(char);
}

export function hasKanji(text: string): boolean {
  return [...text].some(isKanji);
}

export function isKana(char: string): boolean {
  return /[\u3041-\u3096\u30a1-\u30fa\u30fc]/.test(char);
}
