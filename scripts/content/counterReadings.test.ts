import { describe, expect, it } from "vitest";
import { counterReading, kanjiNumber } from "./counterReadings";

/** The number's last word and the counter, as read. */
const read = (number: string, numberKana: string, counter: string, kana: string, afterMonth = false) => {
  const r = counterReading(number, counter, kana, afterMonth);
  return (r.beforeNumber ?? "") + (r.number ?? numberKana) + (r.counter ?? kana);
};

describe("numbers", () => {
  it("treats digits like kanji numbers", () => {
    expect(["4", "10", "14", "２０", "24", "100"].map(kanjiNumber)).toEqual(["四", "十", "十四", "二十", "二十四", "百"]);
  });
});

describe("counters", () => {
  it("reads people", () => {
    expect(read("一", "いち", "人", "にん")).toBe("ひとり");
    expect(read("二", "に", "人", "にん")).toBe("ふたり");
    expect(read("四", "よん", "人", "にん")).toBe("よにん");
    expect(read("十二", "に", "人", "にん")).toBe("ににん");
  });

  it("reads days", () => {
    expect(read("一", "いち", "日", "にち")).toBe("いちにち");
    expect(read("一", "いち", "日", "にち", true)).toBe("ついたち");
    expect(read("三", "さん", "日", "にち")).toBe("みっか");
    expect(read("三", "さん", "日間", "にちかん")).toBe("みっかかん");
    expect(read("二十", "じゅう", "日", "にち")).toBe("はつか");
    expect(read("十五", "ご", "日", "にち")).toBe("ごにち");
  });

  it("shortens and voices where the sounds meet", () => {
    expect(read("一", "いち", "匹", "ひき")).toBe("いっぴき");
    expect(read("三", "さん", "本", "ほん")).toBe("さんぼん");
    expect(read("四", "よん", "本", "ほん")).toBe("よんほん");
    expect(read("八", "はち", "週間", "しゅうかん")).toBe("はっしゅうかん");
    expect(read("三", "さん", "階", "かい")).toBe("さんがい");
    expect(read("三", "さん", "回", "かい")).toBe("さんかい");
    expect(read("六", "ろく", "分", "ふん")).toBe("ろっぷん");
    expect(read("三", "さん", "百", "ひゃく")).toBe("さんびゃく");
  });

  it("reads years, ages and hours", () => {
    expect(read("四", "よん", "年", "ねん")).toBe("よねん");
    expect(read("九", "きゅう", "時", "じ")).toBe("くじ");
    expect(read("二十", "じゅう", "歳", "さい")).toBe("はたち");
  });

  it("reads small counters with ひと and ふた", () => {
    expect(read("一", "いち", "晩", "ばん")).toBe("ひとばん");
    expect(read("三", "さん", "晩", "ばん")).toBe("さんばん");
  });
});
