/**
 * The favicon and install icons (web app manifest, Apple touch icon), made at
 * build time from src/themes/toriiIcon.ts into public/icons/.
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { toriiIconSvg } from "../../src/themes/toriiIcon";

const outDir = path.resolve(import.meta.dirname, "../../public/icons");

export async function buildIcons() {
  await mkdir(outDir, { recursive: true });
  const any = Buffer.from(toriiIconSvg("any"));
  const maskable = Buffer.from(toriiIconSvg("maskable"));
  await writeFile(path.join(outDir, "icon.svg"), any);
  const png = (svg: Buffer, size: number, file: string) =>
    sharp(svg, { density: 300 }).resize(size, size).png({ compressionLevel: 9 }).toFile(path.join(outDir, file));
  await Promise.all([
    png(any, 32, "favicon-32.png"),
    png(any, 192, "icon-192.png"),
    png(any, 512, "icon-512.png"),
    png(maskable, 512, "maskable-512.png"),
    // iOS rounds the corners itself, so its icon is the full-bleed one.
    png(maskable, 180, "apple-touch-icon.png"),
  ]);
}
