import { chromium } from "@playwright/test";
import sharp from "sharp";

const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL });
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 940 }, deviceScaleFactor: 1.75 });
  page.on("pageerror", err => console.error(err));
  page.on("console", msg => { if (msg.type() === "error") console.error(msg.text()); });
  await page.route("**/images/infrastructure.webp", r => r.fulfill({ status: 204 }));
  // Retain just this headless render for the static, reduced-motion version.
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, settings) {
      return original.call(this, type, type === "webgl2" ? { ...settings, preserveDrawingBuffer: true } : settings);
    };
  });
  await page.goto(process.env.E2E_BASE_URL ?? "http://127.0.0.1:3000");
  const canvas = page.locator('[data-live="true"] canvas');
  await canvas.waitFor();
  const image = await canvas.evaluate(el => el.toDataURL());
  const info = await sharp(Buffer.from(image.split(",")[1], "base64")).webp({ quality: 94, effort: 6 }).toFile("public/images/infrastructure.webp");
  console.log(info);
} finally {
  await browser.close();
}
