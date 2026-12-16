import { expect, test } from "@playwright/test";

const profiles = [
  ["LinkedIn", "https://www.linkedin.com/in/altaf-khan-104a10177/"],
  ["GitHub", "https://github.com/Altafhussainkhan9449"],
] as const;

test.use({ serviceWorkers: "block" });

test.beforeEach(async ({ context, baseURL }) => {
  const origin = new URL(baseURL!).origin;
  await context.route("**/*", route => {
    const request = route.request();
    return request.method() === "GET" && new URL(request.url()).origin === origin
      ? route.continue() : route.abort();
  });
});

test("contact details and all six social links use the supplied destinations", async ({ page, context }) => {
  // Exercise the browser's real new-tab behavior without hitting external profiles in CI.
  for (const [, url] of profiles) {
    await context.route(url, route => route.fulfill({ contentType: "text/html", body: "<title>Profile</title>" }));
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const contact = page.locator("#contact address");
  await expect(contact).toContainText("Altaf Khan");
  await expect(contact.locator('a[href="tel:+923336363453"]')).toContainText("+92 333 6363453");
  await expect(contact.locator('a[href="mailto:altafhussainkhan9449@gmail.com"]')).toContainText("altafhussainkhan9449@gmail.com");
  await expect(contact).toContainText("Islamabad, Pakistan");
  for (const selector of ["#home", "#contact", "footer"]) {
    for (const [brand, url] of profiles) {
      const link = page.locator(selector).getByRole("link", { name: `Altaf Khan on ${brand}` });
      await expect(link).toBeVisible();
      await expect(link).toHaveAccessibleDescription(/Opens in a new tab/);
      await expect(link).toHaveAttribute("href", url);
      await expect(link).toHaveAttribute("target", "_blank");
      await expect(link).toHaveAttribute("rel", /\bnoopener\b/);
      await expect(link).toHaveAttribute("rel", /\bnoreferrer\b/);
      const [tab] = await Promise.all([page.waitForEvent("popup"), link.click()]);
      await expect(tab).toHaveURL(url);
      expect(await tab.evaluate(() => window.opener === null)).toBe(true);
      await tab.close();
    }
  }
});

test("social tooltips appear on pointer hover and keyboard focus", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const hero = page.locator("#home");
  for (const [brand] of profiles) {
    const name = new RegExp(brand, "i");
    const link = hero.getByRole("link", { name });
    const tooltip = page.getByRole("tooltip", { name });
    const shown = () => tooltip.evaluateAll(nodes => nodes.some(node =>
      node.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })));
    const icon = link.locator("span").first();
    await link.hover({ position: { x: 31, y: 14 } });
    await expect.poll(shown).toBe(true);
    await expect(icon).toHaveCSS("border-color", "rgb(255, 107, 0)");
    await expect(icon).not.toHaveCSS("box-shadow", "none");
    await expect.poll(() => icon.evaluate(node => {
      const style = getComputedStyle(node);
      const matrix = new DOMMatrix(style.transform);
      return matrix.a > 1 && matrix.m42 < 0 && parseFloat(style.translate) > 0;
    })).toBe(true);
    await page.keyboard.press("Escape");
    await expect.poll(shown).toBe(false);
    await page.mouse.move(0, 0);
    await expect(icon).toHaveCSS("transform", "none");
    await link.focus();
    await page.keyboard.press("Tab");
    await page.keyboard.press("Shift+Tab");
    await expect(link).toBeFocused();
    await expect.poll(shown).toBe(true);
    await page.keyboard.press("Escape");
    await expect.poll(shown).toBe(false);
    await link.blur();
  }
});

test("the footer reveals both signatures on approach and links back to the hero", async ({ page }) => {
  await page.goto("/");
  const footer = page.getByRole("contentinfo");
  const names = footer.locator("[data-signature]");
  await expect(names).toHaveCount(2);
  for (const name of await names.all()) await expect(name).toHaveCSS("opacity", "0");
  await footer.scrollIntoViewIfNeeded();
  for (const name of await names.all()) {
    await expect(name).toHaveCSS("opacity", "1");
    await expect(name).toHaveCSS("clip-path", "none");
  }
  await footer.getByRole("link", { name: "Back to top" }).click();
  await expect(page.locator("#home")).toBeInViewport();
  await expect(names.last()).toHaveCSS("opacity", "1");
});

test("mobile footer keeps both signatures readable with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/#contact");
  const footer = page.locator("footer");
  await footer.scrollIntoViewIfNeeded();
  await page.evaluate(() => document.fonts.ready);
  const english = footer.getByText(/^Altaf Khan$/i);
  const urdu = footer.locator('[lang="ur"][dir="rtl"]');
  await expect(english).toHaveCSS("font-family", /Sora/i);
  await expect(urdu).toHaveText("الطاف خان");
  await expect(urdu).toHaveCSS("direction", "rtl");
  await expect(urdu).toHaveCSS("font-family", /Noto Nastaliq Urdu/i);
  expect(await urdu.evaluate(node => document.fonts.check('540 25px "Noto Nastaliq Urdu Variable"', node.textContent!))).toBe(true);
  await expect(footer).toContainText(/©\s*\d{4}/);
  for (const signature of [english, urdu]) {
    await expect(signature).toBeInViewport();
    expect(await signature.evaluate(node => node.checkVisibility({ checkOpacity: true }))).toBe(true);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  for (const link of await page.locator("a[aria-describedby][target='_blank']").all()) {
    await link.hover();
    const tip = link.getByRole("tooltip");
    await expect(tip).toBeVisible();
    const bounds = await tip.boundingBox();
    expect(bounds!.x).toBeGreaterThanOrEqual(0);
    expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(360);
    await expect(link.locator("span").first()).toHaveCSS("transform", "none");
  }
});
