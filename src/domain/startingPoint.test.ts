import { describe, expect, it } from "vitest";
import { startingPoints, suggestionFor } from "./startingPoint";

describe("Starting Point", () => {
  it("suggests a place on the Recommended Path for every answer", () => {
    expect(suggestionFor("beginner")).toMatchObject({ section: "kana", href: "/kana/hiragana" });
    expect(suggestionFor("kana")).toMatchObject({ section: "vocab", level: "N5" });
    expect(suggestionFor("N5")).toMatchObject({ section: "vocab", level: "N4", href: "/vocab/lessons/n4" });
    expect(suggestionFor("N1")).toMatchObject({ level: "N1" });
    for (const p of startingPoints) expect(suggestionFor(p.id).text).toMatch(/\.$/);
  });
});
