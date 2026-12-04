import sharp from 'sharp';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';

// Builds the /impact event photos from the original JPEGs (the Drive export):
//   node scripts/prepare-event-photos.mjs <folder of originals>
// Each photo named in app/content/eventPhotos.ts becomes AVIF + WebP at three
// widths, plus a tiny inline placeholder shown while the real file loads.
const source = process.argv[2];
if (!source) throw new Error('Usage: node scripts/prepare-event-photos.mjs <folder of originals>');

const out = 'public/images/events';
const widths = [480, 800, 1200];
const content = await readFile('app/content/eventPhotos.ts', 'utf8');
const files = [...content.matchAll(/file: "([^"]+)"/g)].map((m) => m[1]);
await mkdir(out, { recursive: true });

const placeholders = {};
for (const file of files) {
  const image = sharp(join(source, `${file}.jpg`)).rotate();
  const { width } = await image.metadata();
  for (const w of widths) {
    // Never upscale: a small original is reused at its own width.
    const resized = image.clone().resize({ width: Math.min(w, width), withoutEnlargement: true });
    await resized.clone().avif({ quality: 50, effort: 6 }).toFile(join(out, `${file}-${w}.avif`));
    await resized.clone().webp({ quality: 72, effort: 6 }).toFile(join(out, `${file}-${w}.webp`));
  }
  const tiny = await image.clone().resize({ width: 24 }).webp({ quality: 40 }).toBuffer();
  placeholders[file] = `data:image/webp;base64,${tiny.toString('base64')}`;
  console.log(file);
}
await writeFile('app/content/eventPhotoPlaceholders.json', `${JSON.stringify(placeholders, null, 2)}\n`);
