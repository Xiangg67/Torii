/**
 * Content sources (ADR 0001: every one allows commercial use with attribution).
 * Raw downloads are cached in .cache/content-sources and never committed.
 * Credit for each is shown on the attribution page (src/content/attribution.ts).
 */
import { createHash } from "node:crypto";
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { gunzipSync } from "node:zlib";

export const root = path.resolve(import.meta.dirname, "../..");
const cacheDir = path.join(root, ".cache/content-sources");

export interface Source {
  file: string;
  url: string;
  gzip?: boolean;
  /** Read with loadBinarySource. */
  binary?: boolean;
}

const stephenmk = (n: number): Source => ({
  file: `jlpt-vocab-n${n}.csv`,
  // Waller's JLPT vocab lists, each word matched to its JMdict entry ID (CC BY-SA 4.0).
  url: `https://raw.githubusercontent.com/stephenmk/yomitan-jlpt-vocab/main/original_data/n${n}.csv`,
});

function tatoebaExport(name: string): Source {
  return { file: `tatoeba-${name.split("/").pop()}`, url: `https://downloads.tatoeba.org/exports/${name}`, binary: true };
}

export const sources = {
  jmdict: { file: "JMdict_e.xml", url: "http://ftp.edrdg.org/pub/Nihongo/JMdict_e.gz", gzip: true },
  kanjidic: { file: "kanjidic2.xml", url: "http://www.edrdg.org/kanjidic/kanjidic2.xml.gz", gzip: true },
  jlptVocab: [5, 4, 3, 2, 1].map(stephenmk),
  // Only the `jlpt_new` field (Waller's kanji lists) is used; the WaniKani fields are ignored.
  // Component radicals per kanji (EDRDG, CC BY-SA 4.0). Zip of EUC-JP text files.
  kradfile: { file: "kradzip.zip", url: "http://ftp.edrdg.org/pub/Nihongo/kradzip.zip", binary: true },
  // Stroke order (Ulrich Apel and contributors, CC BY-SA 3.0).
  kanjivg: {
    file: "kanjivg-20260714-main.zip",
    url: "https://github.com/KanjiVG/kanjivg/releases/download/r20260714/kanjivg-20260714-main.zip",
    binary: true,
  },
  // Example Sentences (Tatoeba, CC BY 2.0 FR). Japanese sentences, their English
  // translations, the links between them, and who says they're a native speaker.
  tatoeba: {
    jpn: tatoebaExport("per_language/jpn/jpn_sentences_detailed.tsv.bz2"),
    eng: tatoebaExport("per_language/eng/eng_sentences_detailed.tsv.bz2"),
    links: tatoebaExport("per_language/jpn/jpn-eng_links.tsv.bz2"),
    userLanguages: tatoebaExport("user_languages.tar.bz2"),
  },
  jlptKanji: {
    file: "kanji-data.json",
    url: "https://raw.githubusercontent.com/davidluzgouveia/kanji-data/master/kanji.json",
  },
} satisfies Record<string, Source | Source[] | Record<string, Source>>;

/** Returns a source's text, downloading it once into the cache. `--refresh` re-downloads. */
export async function loadSource(source: Source): Promise<string> {
  const cached = path.join(cacheDir, source.file);
  const refresh = process.argv.includes("--refresh");
  if (!refresh) {
    try {
      await stat(cached);
      return await readFile(cached, "utf8");
    } catch {
      // not cached yet
    }
  }
  console.log(`downloading ${source.url}`);
  const res = await fetch(source.url);
  if (!res.ok) throw new Error(`${source.url}: HTTP ${res.status}`);
  let bytes: Buffer = Buffer.from(await res.arrayBuffer());
  if (source.gzip) bytes = gunzipSync(bytes);
  await mkdir(cacheDir, { recursive: true });
  await writeFile(cached, bytes);
  return bytes.toString("utf8");
}

/** Returns a binary source's bytes, downloading it once into the cache. */
export async function loadBinarySource(source: Source): Promise<Uint8Array> {
  const cached = path.join(cacheDir, source.file);
  if (!process.argv.includes("--refresh")) {
    try {
      return new Uint8Array(await readFile(cached));
    } catch {
      // not cached yet
    }
  }
  console.log(`downloading ${source.url}`);
  const res = await fetch(source.url);
  if (!res.ok) throw new Error(`${source.url}: HTTP ${res.status}`);
  const bytes = new Uint8Array(await res.arrayBuffer());
  await mkdir(cacheDir, { recursive: true });
  await writeFile(cached, bytes);
  return bytes;
}

export function sha256(text: string | Uint8Array): string {
  return createHash("sha256").update(text).digest("hex").slice(0, 16);
}
