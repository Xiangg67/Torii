/**
 * Build-time image optimisation (ADR 0004: never Vercel's image optimiser).
 * For each Theme whose image slot is filled, turns assets/themes/<id>/<file>
 * (photo or illustration; jpg, png or webp) into public/themes/<id>/image-<w>.{avif,webp}.
 * Skips work when outputs are newer than the source.
 */
import { mkdir, stat } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { imageWidths, themeIds, themes } from "../../src/themes/themes";
import { buildIcons } from "./build-icons";

const root = path.resolve(import.meta.dirname, "../..");

async function mtime(p: string): Promise<number | null> {
  try {
    return (await stat(p)).mtimeMs;
  } catch {
    return null;
  }
}

async function main() {
  for (const id of themeIds) {
    const image = themes[id].image;
    if (!image) continue; // drawn placeholder, nothing to build
    const src = path.join(root, "assets/themes", id, image.file);
    const srcTime = await mtime(src);
    if (srcTime === null)
      throw new Error(`Theme ${id}: image file not found: ${src}`);
    const outDir = path.join(root, "public/themes", id);
    await mkdir(outDir, { recursive: true });
    for (const width of imageWidths) {
      for (const format of ["avif", "webp"] as const) {
        const out = path.join(outDir, `image-${width}.${format}`);
        const outTime = await mtime(out);
        if (outTime !== null && outTime > srcTime) continue;
        const pipeline = sharp(src)
          .rotate()
          .resize({ width, withoutEnlargement: true });
        // Illustrations keep flat colour better at higher quality.
        const q = image.kind === "illustration" ? 80 : 55;
        await (
          format === "avif"
            ? pipeline.avif({ quality: q, effort: 4 })
            : pipeline.webp({ quality: q + 17 })
        ).toFile(out);
        console.log(`themes/${id}/image-${width}.${format}`);
      }
    }
  }
}

main()
  .then(buildIcons)
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
