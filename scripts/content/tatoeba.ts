/**
 * Tatoeba exports (CC BY 2.0 FR): Japanese sentences with English translations,
 * each kept with its sentence ID and author so it can be credited.
 */
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";
// @ts-expect-error seek-bzip has no types
import Bunzip from "seek-bzip";
import { loadBinarySource, root, type Source } from "./sources";

/** A bz2 export's text, unpacked once and cached next to the download. */
export async function loadBz2Text(source: Source): Promise<string> {
  const unpacked = path.join(root, ".cache/content-sources", source.file.replace(/\.bz2$/, ""));
  if (!process.argv.includes("--refresh")) {
    try {
      await stat(unpacked);
      return await readFile(unpacked, "utf8");
    } catch {
      // not unpacked yet
    }
  }
  const packed = await loadBinarySource(source);
  console.log(`unpacking ${source.file}`);
  let bytes: Uint8Array = Bunzip.decode(Buffer.from(packed));
  if (source.file.endsWith(".tar.bz2")) bytes = firstTarFile(bytes);
  const text = new TextDecoder().decode(bytes);
  await mkdir(path.dirname(unpacked), { recursive: true });
  await writeFile(unpacked, text);
  return text;
}

/** The first regular file in a tar archive. */
export function firstTarFile(tar: Uint8Array): Uint8Array {
  for (let offset = 0; offset + 512 <= tar.length; ) {
    const header = tar.subarray(offset, offset + 512);
    if (header.every((b) => b === 0)) break;
    const size = parseInt(new TextDecoder().decode(header.subarray(124, 136)).replace(/\0/g, "").trim() || "0", 8);
    const type = String.fromCharCode(header[156]);
    const start = offset + 512;
    if (type === "0" || type === "\0") return tar.subarray(start, start + size);
    offset = start + Math.ceil(size / 512) * 512;
  }
  throw new Error("tar archive has no files");
}

export interface TatoebaSentence {
  id: number;
  text: string;
  /** Tatoeba username of whoever added it (empty if orphaned). */
  author: string;
}

/** Reads a *_sentences_detailed.tsv: id, lang, text, username, added, modified. */
export function parseSentences(tsv: string): Map<number, TatoebaSentence> {
  const out = new Map<number, TatoebaSentence>();
  for (const line of tsv.split("\n")) {
    const [id, , text, author] = line.split("\t");
    if (id && text) out.set(Number(id), { id: Number(id), text, author: author === "\\N" ? "" : (author ?? "") });
  }
  return out;
}

/** jpn-eng_links.tsv: Japanese sentence ID → English sentence IDs. */
export function parseLinks(tsv: string): Map<number, number[]> {
  const out = new Map<number, number[]>();
  for (const line of tsv.split("\n")) {
    const [from, to] = line.split("\t").map(Number);
    if (!from || !to) continue;
    const list = out.get(from);
    if (list) list.push(to);
    else out.set(from, [to]);
  }
  return out;
}

/** user_languages.csv: lang, skill (5 = native), username, details. */
export function nativeSpeakers(tsv: string, lang: string): Set<string> {
  const out = new Set<string>();
  for (const line of tsv.split("\n")) {
    const [l, skill, user] = line.split("\t");
    if (l === lang && skill === "5" && user) out.add(user);
  }
  return out;
}
