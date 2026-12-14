/**
 * Downloads the Unsplash placeholder photos (src/themes/themes.ts `unsplashPhotos`)
 * into assets/themes/<id>/unsplash.jpg. They are only shown if a Theme's image
 * slot is pointed at them. Skips files that already exist unless --force.
 */
import { access, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { unsplashPhotos } from "../../src/themes/themes";

const root = path.resolve(import.meta.dirname, "../..");

async function main() {
  const force = process.argv.includes("--force");
  for (const [id, image] of Object.entries(unsplashPhotos)) {
    if (!image.credit.downloadUrl) continue;
    const out = path.join(root, "assets/themes", id, image.file);
    if (!force && (await access(out).then(() => true, () => false))) {
      console.log(`skip ${id} (exists)`);
      continue;
    }
    const res = await fetch(image.credit.downloadUrl);
    if (!res.ok) throw new Error(`${id}: HTTP ${res.status}`);
    await mkdir(path.dirname(out), { recursive: true });
    await writeFile(out, Buffer.from(await res.arrayBuffer()));
    console.log(`${id}: saved`);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
