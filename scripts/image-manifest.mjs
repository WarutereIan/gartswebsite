// Builds content/images.json: { "<file>.webp": { width, height } } for every
// image in public/images, so next/image can reserve aspect ratio without
// remote lookups. Run after adding images:  npm run images
import { readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const dir = path.join(process.cwd(), "public", "images");
const files = (await readdir(dir)).filter((f) => /\.(webp|jpe?g|png|avif)$/i.test(f)).sort();
const manifest = {};
for (const f of files) {
  const { width, height } = await sharp(path.join(dir, f)).metadata();
  manifest[f] = { width, height };
}
await writeFile(path.join(process.cwd(), "content", "images.json"), JSON.stringify(manifest, null, 2) + "\n");
console.log(`images.json: ${files.length} images`);
