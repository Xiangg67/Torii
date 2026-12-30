/**
 * Content pipeline (ADR 0005, ADR 0007).
 *
 *   npm run content            build from cached sources (downloads them the first time)
 *   npm run content -- --refresh   re-download every source first
 *
 * Writes public/content/** and content/build-report.md, and checks every Card ID
 * ever published (content/card-ids.lock) still exists, so progress never points
 * at a missing Card.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { findMissingCardIds, kanjiCardId, parseIdList, vocabCardId } from "../../src/content/cardIds";
import { alignFurigana } from "../../src/content/furigana";
import { englishWordsIn } from "../../src/content/englishWords";
import { hasKanji, isKanji } from "../../src/content/japanese";
import type { CardId, CardIndex, ContentManifest, JlptLevel, KanjiEntry, StrokeOrder, VocabWord, WordExamples } from "../../src/content/types";
import { exampleLevels, jlptLevels } from "../../src/content/types";
import { parseCsv } from "./csv";
import { commonWordPairs, frequencyScore, parseJmdict, type JmdictEntry } from "./jmdict";
import { buildGrammar, loadCandidates, type KanjiByLevel } from "./grammar";
import { buildKanaDecks } from "./kana";
import { parseKanjidic } from "./kanjidic";
import { baseReadings, chooseMainReading } from "./mainReading";
import { readKanjiVg, readKradzip } from "./kanjiExtras";
import { loadTokenizer } from "./grammarEngine";
import { exampleBuilder, levelExamples } from "./wordExamples";
import { countWordUse } from "./wordUse";
import { loadBinarySource, loadSource, root, sha256, sources } from "./sources";

const outDir = path.join(root, "public/content");
const report: string[] = [];
const note = (section: string, line: string) => report.push(`- **${section}**: ${line}`);

/** Forms that should not be shown: rarely used, search-only, outdated or irregular. */
const hiddenInf = new Set(["rK", "sK", "oK", "iK", "ik", "ok", "sk"]);

interface CsvWord {
  id: number;
  level: JlptLevel;
  order: number;
  kana: string;
  kanji: string;
  extraReadings: Set<string>;
}

async function loadVocabLists(hashes: Record<string, string>): Promise<Map<number, CsvWord>> {
  const words = new Map<number, CsvWord>();
  let order = 0;
  // N5 first, so a word on several lists keeps its easiest JLPT Level.
  for (const [i, src] of sources.jlptVocab.entries()) {
    const level = jlptLevels[i];
    const text = await loadSource(src);
    hashes[src.file] = sha256(text);
    for (const row of parseCsv(text)) {
      const id = Number(row.jmdict_seq);
      const existing = words.get(id);
      if (existing) {
        if (row.kana !== existing.kana) existing.extraReadings.add(row.kana);
        continue;
      }
      words.set(id, { id, level, order: order++, kana: row.kana, kanji: row.kanji, extraReadings: new Set() });
    }
  }
  return words;
}

function buildVocab(
  csv: Map<number, CsvWord>,
  jmdict: Map<number, JmdictEntry>,
  readingsOf: (k: string) => string[],
  /** How often each word (by JMdict ID) is used in everyday sentences. */
  countUse: (words: VocabWord[]) => Map<number, number>,
): VocabWord[] {
  const words: (VocabWord & { order: number; freq: number })[] = [];
  let unsplit = 0;
  for (const c of csv.values()) {
    const e = jmdict.get(c.id);
    if (!e) {
      note("Vocab", `JMdict has no entry ${c.id} (${c.kanji || c.kana}); skipped`);
      continue;
    }
    let word = c.kanji || c.kana;
    const kForm = e.kanji.find((k) => k.text === word);
    if (c.kanji && !kForm) {
      const fallback = e.kanji.find((k) => !k.inf.some((i) => hiddenInf.has(i)));
      note("Vocab", `${c.id}: form ${c.kanji} is not in JMdict; using ${fallback?.text ?? c.kana}`);
      word = fallback?.text ?? c.kana;
    }
    let reading = c.kana;
    if (!e.readings.some((r) => r.text === reading)) {
      note("Vocab", `${c.id}: reading ${c.kana} is not in JMdict; using ${e.readings[0].text}`);
      reading = e.readings[0].text;
    }
    const goodReadings = e.readings.filter((r) => !r.inf.some((i) => hiddenInf.has(i))).map((r) => r.text);
    const otherReadings = [...new Set([...c.extraReadings, ...goodReadings])].filter((r) => r !== reading);
    const otherForms = e.kanji
      .filter((k) => k.text !== word && !k.inf.some((i) => hiddenInf.has(i)))
      .map((k) => k.text)
      .slice(0, 3);

    // A word usually written in kana is shown in kana, with its kanji form as another form.
    const usuallyKana = e.senses[0]?.misc.includes("uk") ?? false;
    if (usuallyKana && word !== reading) {
      otherForms.unshift(word);
      word = reading;
    }
    let furigana: VocabWord["furigana"] = null;
    if (hasKanji(word)) {
      furigana = alignFurigana(word, reading, readingsOf);
      if (!furigana) {
        unsplit++;
        furigana = [{ text: word, reading }];
      }
    }
    const pri = (e.kanji.find((k) => k.text === word) ?? e.readings.find((r) => r.text === reading))?.pri ?? [];
    words.push({
      id: `vocab:${c.id}`,
      jmdictId: c.id,
      level: c.level,
      rank: 0,
      word,
      reading,
      otherReadings,
      otherForms,
      usuallyKana,
      furigana,
      senses: e.senses,
      // A word shown in kana has nothing to read, so it has only a meaning Card.
      cards: furigana
        ? { meaning: vocabCardId(c.id, "meaning"), reading: vocabCardId(c.id, "reading") }
        : { meaning: vocabCardId(c.id, "meaning") },
      order: c.order,
      freq: frequencyScore(pri),
    });
  }
  note("Vocab", `${unsplit} words have readings that can't be split kanji by kanji (e.g. 今日); their furigana covers the whole word`);
  const uses = countUse(words);
  const use = (w: VocabWord) => uses.get(w.jmdictId) ?? 0;
  note("Vocab", `${words.filter((w) => !use(w)).length} words never appear in Tatoeba's sentences; they come last in their Level, by newspaper frequency`);
  // Ordered by JLPT Level, then everyday use, then newspaper frequency, then the list's own order.
  return jlptLevels.flatMap((level) =>
    words
      .filter((w) => w.level === level)
      .sort((a, b) => use(b) - use(a) || a.freq - b.freq || a.order - b.order)
      .map((w, rank) => {
        const { order, freq, ...word } = w;
        void order;
        void freq;
        return { ...word, rank };
      }),
  );
}

async function main() {
  const hashes: Record<string, string> = {};

  // Sources
  const csv = await loadVocabLists(hashes);
  const jmdictXml = await loadSource(sources.jmdict);
  hashes[sources.jmdict.file] = sha256(jmdictXml);
  const jmdict = parseJmdict(jmdictXml, new Set(csv.keys()));

  const kanjiDataText = await loadSource(sources.jlptKanji);
  hashes[sources.jlptKanji.file] = sha256(kanjiDataText);
  const kanjiLevels = new Map<string, JlptLevel>();
  for (const [literal, v] of Object.entries(JSON.parse(kanjiDataText) as Record<string, { jlpt_new: number | null }>)) {
    if (v.jlpt_new) kanjiLevels.set(literal, `N${v.jlpt_new}` as JlptLevel);
  }

  const commonWords = commonWordPairs(jmdictXml);
  const vocabChars = new Set(
    [...[...csv.values()].map((w) => w.kanji), ...commonWords.map((w) => w.word)].flatMap((w) => [...w].filter(isKanji)),
  );
  const kanjidicXml = await loadSource(sources.kanjidic);
  hashes[sources.kanjidic.file] = sha256(kanjidicXml);
  const kanjidic = parseKanjidic(kanjidicXml, new Set([...kanjiLevels.keys(), ...vocabChars]));
  const bases = new Map([...kanjidic.values()].map((k) => [k.literal, baseReadings(k.on, k.kun)]));
  const readingsOf = (k: string) => bases.get(k)?.map((b) => b.kana) ?? [];

  const kradzip = await loadBinarySource(sources.kradfile);
  hashes[sources.kradfile.file] = sha256(kradzip);
  const components = readKradzip(kradzip);
  const kanjivg = await loadBinarySource(sources.kanjivg);
  hashes[sources.kanjivg.file] = sha256(kanjivg);
  const strokeOrders = readKanjiVg(kanjivg, new Set(kanjiLevels.keys()));

  // Kana
  const kanaDecks = buildKanaDecks();

  // Vocab
  const corpus = await loadCandidates(await loadTokenizer(), hashes);
  const vocab = buildVocab(csv, jmdict, readingsOf, (words) =>
    countWordUse(words.map((w) => ({ ...w, id: w.jmdictId })), corpus.sentences),
  );

  // Kanji
  const overrides: Record<string, string> = JSON.parse(
    await readFile(path.join(root, "content/overrides/kanji-main-reading.json"), "utf8"),
  );
  // Main readings are counted over every common JMdict word, not just the JLPT lists,
  // so compounds (二月, 九月) weigh in and not only counting words (二つ, 九つ).
  const wordsByKanji = new Map<string, { word: string; reading: string }[]>();
  for (const w of commonWords) for (const ch of new Set(w.word)) wordsByKanji.set(ch, [...(wordsByKanji.get(ch) ?? []), w]);
  const kanjiUnsorted: KanjiEntry[] = [];
  for (const [literal, level] of kanjiLevels) {
    const k = kanjidic.get(literal);
    if (!k) {
      note("Kanji", `${literal} is not in KANJIDIC2; skipped`);
      continue;
    }
    const main = chooseMainReading(literal, bases.get(literal)!, wordsByKanji.get(literal) ?? [], readingsOf, overrides[literal]);
    kanjiUnsorted.push({
      id: `kanji:${literal}`,
      literal,
      level,
      rank: 0,
      strokes: k.strokes,
      freq: k.freq,
      radical: k.radical,
      components: (components.get(literal) ?? []).filter((c) => c !== literal),
      // KANJIDIC2 also describes radicals ("one radical (no.1)"); those aren't meanings to test.
      meanings: { en: k.meanings.filter((m) => !/\bradical \(no\.?\s*\d+\)/.test(m)) },
      on: k.on,
      kun: k.kun,
      mainReading: main,
      cards: { meaning: kanjiCardId(literal, "meaning"), reading: kanjiCardId(literal, "reading") },
    });
  }
  const kanji = jlptLevels.flatMap((level) =>
    kanjiUnsorted
      .filter((k) => k.level === level)
      .sort((a, b) => (a.freq ?? 1e4) - (b.freq ?? 1e4) || a.literal.localeCompare(b.literal))
      .map((k, rank) => ({ ...k, rank })),
  );
  const kunMain = kanji.filter((k) => k.mainReading.kind === "kun").length;
  note("Kanji", `main reading is the kun'yomi for ${kunMain} of ${kanji.length} kanji (override in content/overrides/kanji-main-reading.json)`);

  // Grammar
  const kanjiByLevel = {} as KanjiByLevel;
  for (const level of jlptLevels) kanjiByLevel[level] = new Set(kanji.filter((k) => k.level === level).map((k) => k.literal));
  const grammar = buildGrammar(kanjiByLevel, corpus, (line) => note("Grammar", line));

  // Example Sentences for words and kanji
  const pickExample = exampleBuilder({
    vocab,
    commonWords,
    candidates: corpus.candidates,
    kanjiByLevel,
    readingsOf,
    overrides: JSON.parse(await readFile(path.join(root, "content/overrides/example-sentences.json"), "utf8")),
    levels: exampleLevels,
  });
  const examples = exampleLevels.flatMap((level) => [
    { section: "vocab", level, ...levelExamples(vocab.filter((w) => w.level === level), (w) => String(w.jmdictId), pickExample.vocab) },
    { section: "kanji", level, ...levelExamples(kanji.filter((k) => k.level === level), (k) => k.literal, pickExample.kanji) },
  ]);

  // Card IDs (ADR 0007)
  const built: CardId[] = [
    ...kanaDecks.flatMap((d) => d.cards.map((c) => c.id)),
    ...vocab.flatMap((w) => (w.cards.reading ? [w.cards.meaning, w.cards.reading] : [w.cards.meaning])),
    ...kanji.flatMap((k) => [k.cards.meaning, k.cards.reading]),
    ...grammar.map((g) => g.cards.grammar),
  ];
  const seenIds = new Set<CardId>();
  const dupes = built.filter((id) => seenIds.has(id) || !seenIds.add(id));
  if (dupes.length) throw new Error(`Duplicate Card IDs: ${dupes.slice(0, 10).join(", ")}`);
  const lockPath = path.join(root, "content/card-ids.lock");
  const published = parseIdList(await readFile(lockPath, "utf8").catch(() => ""));
  const retired = parseIdList(await readFile(path.join(root, "content/retired-card-ids.txt"), "utf8"));
  const missing = findMissingCardIds(published, built, retired);
  if (missing.length) {
    const listPath = path.join(root, ".cache/missing-card-ids.txt");
    await writeFile(listPath, missing.join("\n") + "\n");
    console.error(`(full list in ${path.relative(root, listPath)})`);
    console.error(
      `\n${missing.length} published Card IDs are missing from this build:\n  ${missing.slice(0, 30).join("\n  ")}\n\n` +
        "Learners' progress points at these IDs. Fix the source mapping, or if the entry was really\n" +
        "removed, list the ID in content/retired-card-ids.txt with a reason. Nothing was written.",
    );
    process.exit(1);
  }

  // Write
  const lines = (items: unknown[]) => `[\n${items.map((i) => JSON.stringify(i)).join(",\n")}\n]\n`;
  await mkdir(path.join(outDir, "vocab"), { recursive: true });
  await mkdir(path.join(outDir, "kanji"), { recursive: true });
  await mkdir(path.join(outDir, "strokes"), { recursive: true });
  await mkdir(path.join(outDir, "grammar"), { recursive: true });
  const missingStrokes = kanji.filter((k) => !strokeOrders.has(k.literal)).map((k) => k.literal);
  if (missingStrokes.length) note("Kanji", `KanjiVG has no stroke order for ${missingStrokes.join(" ")}`);
  const noComponents = kanji.filter((k) => !components.has(k.literal)).map((k) => k.literal);
  if (noComponents.length) note("Kanji", `KRADFILE has no components for ${noComponents.join(" ")}`);
  const index: CardIndex = {
    vocab: {} as CardIndex["vocab"],
    kanaWords: [],
    kanji: {} as CardIndex["kanji"],
    grammar: {} as CardIndex["grammar"],
  };
  await writeFile(path.join(outDir, "kana.json"), JSON.stringify(kanaDecks, null, 1) + "\n");
  const counts = {
    vocab: {} as Record<JlptLevel, number>,
    kanji: {} as Record<JlptLevel, number>,
    grammar: {} as Record<JlptLevel, number>,
  };
  for (const level of jlptLevels) {
    const v = vocab.filter((w) => w.level === level);
    const k = kanji.filter((w) => w.level === level);
    counts.vocab[level] = v.length;
    counts.kanji[level] = k.length;
    await writeFile(path.join(outDir, "vocab", `${level.toLowerCase()}.json`), lines(v));
    await writeFile(path.join(outDir, "kanji", `${level.toLowerCase()}.json`), lines(k));
    const strokes: Record<string, StrokeOrder> = {};
    for (const e of k) if (strokeOrders.has(e.literal)) strokes[e.literal] = strokeOrders.get(e.literal)!;
    await writeFile(path.join(outDir, "strokes", `${level.toLowerCase()}.json`), JSON.stringify(strokes) + "\n");
    index.vocab[level] = v.map((w) => w.jmdictId);
    index.kanaWords.push(...v.filter((w) => !w.cards.reading).map((w) => w.jmdictId));
    index.kanji[level] = k.map((e) => e.literal).join("");
    const g = grammar.filter((p) => p.level === level);
    counts.grammar[level] = g.length;
    index.grammar[level] = g.map((p) => p.slug);
    if (g.length) await writeFile(path.join(outDir, "grammar", `${level.toLowerCase()}.json`), lines(g));
  }
  for (const { section, level, examples: picks, summary } of examples) {
    const file = path.join(outDir, "examples", section, `${level.toLowerCase()}.json`);
    const before: WordExamples = JSON.parse(await readFile(file, "utf8").catch(() => "{}"));
    const changed = Object.keys(picks).filter((key) => before[key]?.id !== picks[key].id);
    note("Example Sentences", `${level} ${section}: ${summary}`);
    // Every pick is read by a person, so a new one (after --refresh, say) needs the same.
    if (changed.length) note("Example Sentences", `${level} ${section}: **read these ${changed.length} new picks**: ${changed.join(", ")}`);
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, `{\n${Object.entries(picks).map(([key, e]) => `${JSON.stringify(key)}:${JSON.stringify(e)}`).join(",\n")}\n}\n`);
  }
  await writeFile(path.join(outDir, "card-index.json"), JSON.stringify(index) + "\n");
  const glosses = [...vocab.flatMap((w) => w.senses.flatMap((s) => s.glosses.en ?? [])), ...kanji.flatMap((k) => k.meanings.en ?? [])];
  await writeFile(path.join(outDir, "english-words.json"), JSON.stringify(englishWordsIn(glosses)) + "\n");
  const manifest: ContentManifest = {
    builtAt: new Date().toISOString(),
    counts: { kana: kanaDecks.reduce((n, d) => n + d.cards.length, 0), ...counts, cards: built.length },
    sources: hashes,
  };
  await writeFile(path.join(outDir, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");

  const added = built.filter((id) => !new Set(published).has(id));
  await writeFile(
    lockPath,
    "# Every Card ID ever published. Generated by `npm run content`; commit it with the content.\n" +
      "# Never delete lines: retire IDs in content/retired-card-ids.txt instead (ADR 0007).\n" +
      [...new Set([...published, ...built])].sort().join("\n") +
      "\n",
  );
  await writeFile(
    path.join(root, "content/build-report.md"),
    `# Content build report\n\nGenerated by \`npm run content\`. Read it after each rebuild.\n\n` +
      `- Cards: ${built.length} (${added.length} new this build)\n` +
      `- Vocab words: ${JSON.stringify(counts.vocab)}\n- Kanji: ${JSON.stringify(counts.kanji)}\n` +
      `- Grammar Points: ${JSON.stringify(counts.grammar)}\n\n` +
      `## Notes\n\n${report.join("\n")}\n`,
  );
  console.log(`Built ${built.length} Cards (${added.length} new). Vocab ${vocab.length}, kanji ${kanji.length}. See content/build-report.md`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
