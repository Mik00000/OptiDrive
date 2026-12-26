/**
 * Renders the sample photo used on the landing page with the same operations, in the same
 * order, as viewMediaFileOnTheFly, and records the real file sizes the page displays.
 *
 * Usage: pnpm exec ts-node-dev --transpile-only scripts/generate-landing-images.ts <source.jpg>
 * Photo: Ramiro Checchi, https://unsplash.com/photos/BpN4qo98j-Y (Unsplash License)
 */
import { mkdir, writeFile } from 'fs/promises';
import path from 'path';
import sharp, { type Sharp } from 'sharp';

const FRONTEND = path.resolve(__dirname, '../../frontend');
const IMAGE_DIR = path.join(FRONTEND, 'public/images/landing');
const MANIFEST = path.join(FRONTEND, 'src/features/landing/variants.json');

const WIDTHS = [320, 800, 2400];
const HEIGHTS = [undefined, 600];
const FORMATS = ['avif', 'webp', 'jpeg'] as const;
const QUALITIES = [50, 80];
const EXPORT_WIDTH = 2400;
const EXPORT_QUALITY = 95;

type Format = (typeof FORMATS)[number];

const encode = (image: Sharp, format: Format, quality: number) => image[format]({ quality }).toBuffer();

const addTextWatermark = async (image: Sharp) => {
  const { data, info } = await image.png().toBuffer({ resolveWithObject: true });
  const x = info.width / 2;
  const y = info.height / 2;
  const fontSize = Math.max(12, Math.floor(info.width * 0.15 * 0.4));
  const svg = `<svg width="${info.width}" height="${info.height}"><text x="${x}" y="${y}" font-family="sans-serif" font-size="${fontSize}" font-weight="bold" fill="#ffffff" fill-opacity="0.3" text-anchor="middle" transform="rotate(-30, ${x}, ${y})">OptiDrive</text></svg>`;
  return sharp(data).composite([{ input: Buffer.from(svg), top: 0, left: 0 }]);
};

const main = async () => {
  const source = process.argv[2];
  if (!source) throw new Error('Pass the path to the source photo');
  await mkdir(IMAGE_DIR, { recursive: true });
  await mkdir(path.dirname(MANIFEST), { recursive: true });

  // A high quality export is what people upload; the camera file itself would flatter the result.
  const original = await sharp(source)
    .rotate()
    .resize({ width: EXPORT_WIDTH })
    .jpeg({ quality: EXPORT_QUALITY, chromaSubsampling: '4:4:4' })
    .toBuffer();
  const { width, height } = await sharp(original).metadata();
  await writeFile(path.join(IMAGE_DIR, 'original.jpg'), original);

  const variants: Record<string, { width: number; height: number; bytes: number }> = {};
  for (const w of WIDTHS) {
    for (const h of HEIGHTS) {
      for (const watermark of [false, true]) {
        for (const format of FORMATS) {
          const resized = sharp(original).resize({ width: w, ...(h ? { height: h } : {}), fit: 'cover' });
          const image = watermark ? await addTextWatermark(resized) : resized;
          for (const quality of QUALITIES) {
            const output = await encode(image.clone(), format, quality);
            const name = `w${w}${h ? `-h${h}` : ''}${watermark ? '-wm' : ''}-q${quality}.${format}`;
            await writeFile(path.join(IMAGE_DIR, name), output);
            const meta = await sharp(output).metadata();
            variants[name] = { width: meta.width, height: meta.height, bytes: output.length };
          }
        }
      }
    }
  }

  const manifest = {
    original: { width, height, bytes: original.length },
    variants,
  };
  await writeFile(MANIFEST, `${JSON.stringify(manifest, null, 2)}\n`);
  console.log(manifest.original);
};

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
