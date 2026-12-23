/** Checks the Grammar Points as written and as published in public/content. */
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { grammarSources } from "../../content/grammar";
import { parseIdList } from "../../src/content/cardIds";
import { jlptLevels, type CardIndex, type GrammarPoint } from "../../src/content/types";
import { checkGrammar } from "../../src/srs/answers";
import { acceptedFor } from "./grammarEngine";
import { levelLimits } from "./grammarLevels";
import { root } from "./sources";

const read = (file: string) => readFileSync(path.join(root, file), "utf8");
const index: CardIndex = JSON.parse(read("public/content/card-index.json"));
const lock = new Set(parseIdList(read("content/card-ids.lock")));
const textOf = (segments: { text: string }[]) => segments.map((s) => s.text).join("");

it("gives every Grammar Point its own title", () => {
  const titles = Object.values(grammarSources).flatMap((list) => list.map((g) => g.title));
  expect(titles.filter((t, i) => titles.indexOf(t) !== i)).toEqual([]);
});

describe.each(jlptLevels)("%s grammar", (level) => {
  const sources = grammarSources[level];
  const points: GrammarPoint[] = JSON.parse(read(`public/content/grammar/${level.toLowerCase()}.json`));

  it("is published in teaching order, with permanent Card IDs", () => {
    const slugs = sources.map((g) => g.slug);
    expect(slugs.length).toBeGreaterThan(50);
    expect(points.map((p) => p.slug)).toEqual(slugs);
    expect(index.grammar[level]).toEqual(slugs);
    expect(points.map((p) => p.rank)).toEqual(slugs.map((_, i) => i));
    expect(points.filter((p) => p.level !== level || p.id !== `grammar:${p.slug}` || !lock.has(p.id))).toEqual([]);
  });

  it("has a complete lesson for every point", () => {
    for (const p of points) {
      expect(["draft", "reviewed"], p.slug).toContain(p.status);
      expect(p.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      expect(p.meaning.trim() && p.formation.length && p.explanation.length, p.slug).toBeTruthy();
    }
  });

  it("has credited Example Sentences that fit the Level, with three wrong options", () => {
    const problems: string[] = [];
    for (const p of points) {
      if (!p.examples.length) problems.push(`${p.slug}: no Example Sentences`);
      if (new Set(p.examples.map((e) => e.id)).size !== p.examples.length) problems.push(`${p.slug}: repeats a sentence`);
      for (const e of p.examples) {
        const at = `${p.slug} #${e.id}`;
        const answer = { written: textOf(e.answer), kana: e.answerKana };
        if (!e.id || !e.enId || !e.en) problems.push(`${at}: no Tatoeba credit`);
        if ([...textOf([...e.before, ...e.answer, ...e.after])].length > levelLimits[level].maxLength) problems.push(`${at}: too long`);
        if (new Set(e.choices).size !== 3) problems.push(`${at}: ${e.choices.length} wrong options`);
        for (const c of e.choices) if (checkGrammar(c, answer, e.accept).result !== "wrong") problems.push(`${at}: wrong option ${c} is marked correct`);
      }
    }
    expect(problems).toEqual([]);
  });

  it("publishes each point's other accepted answers, all of them in use", () => {
    const problems: string[] = [];
    points.forEach((p, i) => {
      const { slug, accept } = sources[i];
      const used = new Set<string>();
      for (const e of p.examples) {
        const written = textOf(e.answer);
        used.add(String(e.id)).add(written);
        expect(e.accept ?? [], `${slug} #${e.id}`).toEqual(acceptedFor(sources[i], e.id, written));
        for (const a of e.accept ?? [])
          if (checkGrammar(a.written, { written, kana: e.answerKana }).result !== "wrong") problems.push(`${slug} #${e.id}: ${a.written} is already the answer`);
      }
      for (const key of Object.keys(accept ?? {})) if (!used.has(key)) problems.push(`${slug}: no sentence uses the accepted answers for ${key}`);
    });
    expect(problems).toEqual([]);
  });
});
