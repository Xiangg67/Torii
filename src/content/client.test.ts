import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchExample } from "./client";
import { exampleLevels } from "./types";

const examples = { "1": { id: 7 } };
const answer = (ok: boolean) => vi.fn(async () => ({ ok, status: ok ? 200 : 500, json: async () => examples }));
afterEach(() => vi.unstubAllGlobals());

describe("loading an Example Sentence", () => {
  // In this order: a file that loads is kept for the rest of the visit.
  it("gives nothing, and no error, when the file can't be loaded", async () => {
    vi.stubGlobal("fetch", answer(false));
    expect(await fetchExample("vocab", "N5", "1")).toBeNull();
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("offline")));
    expect(await fetchExample("vocab", "N5", "1")).toBeNull();
  });

  it("tries again next time, then loads the Level's file once", async () => {
    const fetch = answer(true);
    vi.stubGlobal("fetch", fetch);
    expect(await fetchExample("vocab", "N5", "1")).toEqual({ id: 7 });
    expect(await fetchExample("vocab", "N5", "2")).toBeNull();
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(fetch).toHaveBeenCalledWith("/content/examples/vocab/n5.json");
  });

  it.each(exampleLevels)("loads %s from its own file", async (level) => {
    const fetch = answer(true);
    vi.stubGlobal("fetch", fetch);
    expect(await fetchExample("kanji", level, "1")).toEqual({ id: 7 });
    expect(fetch).toHaveBeenCalledWith(`/content/examples/kanji/${level.toLowerCase()}.json`);
  });
});
