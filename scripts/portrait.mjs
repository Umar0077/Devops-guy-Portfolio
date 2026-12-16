import sharp from "sharp";
import { mkdir } from "node:fs/promises";

const original = sharp("assets/altaf-khan.jpeg");
const { width, height } = await original.metadata();
if (width !== 864 || height !== 1152) {
  throw new Error("Check the portrait dimensions and update its responsive image sizes.");
}
await mkdir("public/images", { recursive: true });
for (const size of [360, 480, 720, width]) {
  // No crop, colour adjustments, retouching, or enlargement.
  const output = await original.clone()
    .resize({ width: size, withoutEnlargement: true })
    .webp({ quality: 90, effort: 6, smartSubsample: true })
    .toFile(`public/images/altaf-khan-${size}.webp`);
  console.log(`${output.width} × ${output.height} — ${Math.round(output.size / 1024)} KiB`);
}
