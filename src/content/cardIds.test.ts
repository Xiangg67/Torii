import { describe, expect, it } from "vitest";
import { cardSection, findMissingCardIds, kanaCardId, kanjiCardId, parseIdList, vocabCardId } from "./cardIds";

describe("Card IDs", () => {
  it("are built from stable source keys", () => {
    expect(kanaCardId("きゃ")).toBe("kana:きゃ");
    expect(vocabCardId(1198180, "meaning")).toBe("vocab:1198180:meaning");
    expect(kanjiCardId("日", "reading")).toBe("kanji:日:reading");
  });

  it("know their Section", () => {
    expect(cardSection("kana:あ")).toBe("kana");
    expect(cardSection("vocab:1198180:reading")).toBe("vocab");
    expect(() => cardSection("nope")).toThrow();
  });

  it("report published IDs missing from a build", () => {
    const published = ["kana:あ", "vocab:1:meaning", "vocab:1:reading", "vocab:2:meaning"];
    const built = ["kana:あ", "vocab:1:meaning", "vocab:1:reading", "vocab:3:meaning"];
    expect(findMissingCardIds(published, built, [])).toEqual(["vocab:2:meaning"]);
  });

  it("accept missing IDs that were retired on purpose", () => {
    expect(findMissingCardIds(["vocab:2:meaning"], [], ["vocab:2:meaning"])).toEqual([]);
  });

  it("parse ID list files with comments", () => {
    expect(parseIdList("# header\nkana:あ\n\nvocab:2:meaning  # merged into 3\n")).toEqual([
      "kana:あ",
      "vocab:2:meaning",
    ]);
  });
});
