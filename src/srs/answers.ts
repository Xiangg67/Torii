/** Marking typed answers. Kana Cards accept any listed romaji spelling. */

export function normalizeRomaji(input: string): string {
  return input
    .normalize("NFKC") // full-width letters from a Japanese keyboard
    .toLowerCase()
    .replace(/[\s'’\-.]/g, "");
}

export function checkRomaji(input: string, accepted: string[]): boolean {
  const answer = normalizeRomaji(input);
  return answer !== "" && accepted.includes(answer);
}
