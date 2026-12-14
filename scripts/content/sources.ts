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
}

const stephenmk = (n: number): Source => ({
  file: `jlpt-vocab-n${n}.csv`,
  // Waller's JLPT vocab lists, each word matched to its JMdict entry ID (CC BY-SA 4.0).
  url: `https://raw.githubusercontent.com/stephenmk/yomitan-jlpt-vocab/main/original_data/n${n}.csv`,
});

export const sources = {
  jmdict: { file: "JMdict_e.xml", url: "http://ftp.edrdg.org/pub/Nihongo/JMdict_e.gz", gzip: true },
  kanjidic: { file: "kanjidic2.xml", url: "http://www.edrdg.org/kanjidic/kanjidic2.xml.gz", gzip: true },
  jlptVocab: [5, 4, 3, 2, 1].map(stephenmk),
  // Only the `jlpt_new` field (Waller's kanji lists) is used; the WaniKani fields are ignored.
  jlptKanji: {
    file: "kanji-data.json",
    url: "https://raw.githubusercontent.com/davidluzgouveia/kanji-data/master/kanji.json",
  },
} satisfies Record<string, Source | Source[]>;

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

export function sha256(text: string): string {
  return createHash("sha256").update(text).digest("hex").slice(0, 16);
}
