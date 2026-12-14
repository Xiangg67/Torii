import { describe, expect, it } from "vitest";
import { baseReadings, chooseMainReading } from "./mainReading";

describe("baseReadings", () => {
  it("normalises on'yomi to hiragana and strips okurigana and affix marks", () => {
    expect(baseReadings(["ショウ"], ["か.つ", "-が.ち", "かつ"])).toEqual([
      { kana: "しょう", kind: "on" },
      { kana: "か", kind: "kun" },
      { kana: "が", kind: "kun" },
      { kana: "かつ", kind: "kun" },
    ]);
  });
});

describe("chooseMainReading", () => {
  const readings: Record<string, string[]> = { 山: ["さん", "やま"], 火: ["か", "ひ"], 登: ["と", "のぼ"], 富: ["ふ", "と"], 士: ["し"] };
  const of = (k: string) => readings[k] ?? [];
  const yama = baseReadings(["サン"], ["やま"]);

  it("picks the reading most used in words", () => {
    const words = [
      { word: "山", reading: "やま" },
      { word: "山登り", reading: "やまのぼり" },
      { word: "火山", reading: "かざん" },
    ];
    expect(chooseMainReading("山", yama, words, of)).toEqual({ kana: "やま", kind: "kun" });
  });

  it("prefers the on'yomi on a tie or with no words", () => {
    expect(chooseMainReading("山", yama, [], of)).toEqual({ kana: "さん", kind: "on" });
  });

  it("lets an override win, but only with a real reading", () => {
    expect(chooseMainReading("山", yama, [], of, "やま").kana).toBe("やま");
    expect(() => chooseMainReading("山", yama, [], of, "かわ")).toThrow();
  });
});
