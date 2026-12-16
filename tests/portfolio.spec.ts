import { expect, test } from "@playwright/test";

test("keyboard navigation reaches About and every header link has a destination", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('#home img[alt*="Altaf Khan" i]')).toHaveCount(0);
  const header = page.locator("header");
  for (const id of ["home", "about", "expertise", "experience", "projects", "contact"]) {
    await expect(header.locator(`a[href="#${id}"]`).first()).toBeAttached();
    await expect(page.locator(`#${id}`)).toHaveCount(1);
  }

  const about = header.locator('a[href="#about"]:visible').first();
  await about.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#about figure img")).toBeInViewport();
});

test.describe("portrait with reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  for (const [width, height] of [[1920, 1080], [1440, 960], [1280, 720], [1024, 768], [768, 1024], [430, 932], [390, 844], [360, 740]]) {
    test(`shows a local 3:4 portrait and caption at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto("/#about");
      const portrait = page.locator("#about figure img");
      const caption = page.locator("#about figcaption");
      await expect(portrait).toHaveAccessibleName(/Altaf Khan/i);
      await expect(caption).toBeVisible();
      await expect(caption).toContainText(/Altaf Khan/i);
      await expect(caption).toContainText(/DevOps Engineer/i);

      await portrait.scrollIntoViewIfNeeded();
      await expect(portrait).toBeInViewport();
      const image = await portrait.evaluate(async (img: HTMLImageElement) => {
        await Promise.all([img.decode(), document.fonts.ready]);
        const { left, right } = img.getBoundingClientRect();
        return {
          local: new URL(img.currentSrc).origin === location.origin,
          visible: img.checkVisibility({ checkOpacity: true }),
          sourceRatio: img.naturalWidth / img.naturalHeight,
          layoutRatio: img.clientWidth / img.clientHeight,
          fitsScreen: left >= 0 && right <= document.documentElement.clientWidth,
          overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        };
      });

      expect(image.local).toBe(true);
      expect(image.visible).toBe(true);
      expect(image.sourceRatio).toBeCloseTo(3 / 4, 2);
      expect(image.layoutRatio).toBeCloseTo(3 / 4, 2);
      expect(image.fitsScreen).toBe(true);
      expect(image.overflow).toBe(0);
      await expect(page.locator("#home canvas")).toHaveCount(0);
    });
  }
});

test("portrait reveals once, tilts on hover, and settles when motion is disabled", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => {
    if (message.type() === "error") errors.push(message.text());
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const portrait = page.locator("#about figure img");
  const frame = portrait.locator("../..");
  await expect(frame).toHaveCSS("clip-path", /polygon/);
  await page.locator("header a[href='#about']").click();
  await expect(frame).toHaveCSS("clip-path", "none");
  await expect(portrait).toHaveCSS("transform", "none");
  await expect(page.locator("#about figcaption")).toBeInViewport();
  await portrait.hover({ position: { x: 70, y: 75 } });
  await expect(frame).toHaveCSS("transform", /matrix3d/);
  await expect(portrait.locator("..")).toHaveCSS("transform", /matrix/);
  await page.mouse.move(5, 5);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(frame).toHaveCSS("transform", "none");
  await expect(frame).toHaveCSS("clip-path", "none");
  await expect(page.locator("#home canvas")).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("mobile navigation and case studies work with the 3D fallback", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
      value(this: HTMLCanvasElement, type: string, options: unknown) {
        return type === "webgl2" ? null : getContext.call(this, type, options);
      },
    });
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Open navigation" }).click();
  await page.locator("header a[href='#about']").click();
  await expect(page.locator("#about figure img")).toBeInViewport();
  await expect(page.locator("#home canvas")).toHaveCount(0);
  await page.locator("#about a").click();
  await expect(page).toHaveURL(/#experience$/);
  const study = page.getByRole("button", { name: "View case study for BaliTech CRM" });
  await study.click();
  await expect(page.getByRole("dialog")).toHaveAccessibleName("BaliTech CRM");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});
