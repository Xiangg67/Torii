import { loadBinarySource, loadSource, sources } from "./sources";

async function main() {
  for (const s of [sources.jmdict, sources.kanjidic, ...sources.jlptVocab, sources.jlptKanji]) {
    const text = await loadSource(s);
    console.log(`${s.file}: ${(text.length / 1e6).toFixed(1)}M chars`);
  }
  for (const s of [sources.kradfile, sources.kanjivg]) {
    const bytes = await loadBinarySource(s);
    console.log(`${s.file}: ${(bytes.length / 1e6).toFixed(1)} MB`);
  }
}
main().catch((e) => {
  console.error(e);
  process.exit(1);
});
