import { expect, test, type Page, type Route } from "@playwright/test";

test.use({ reducedMotion: "reduce", serviceWorkers: "block" });

const inquiry = {
  name: "Jordan Lee",
  email: "jordan@example.com",
  company: "Example Company",
  phone: "+1 202 555 0145",
  subject: "Deployment automation",
  message: "Can you help us automate our staging deployments?",
};

// Exercise the widget lifecycle offline. All submissions are intercepted before navigation.
const captchaScript = `(() => {
  const onloadName = new URL(document.currentScript.src).searchParams.get("onload");
  let button, response;
  window.hcaptcha = {
    render(container, options) {
      button = document.createElement("button");
      button.type = "button";
      button.style.width = options.size === "compact" ? "164px" : "303px";
      button.style.height = options.size === "compact" ? "144px" : "78px";
      button.textContent = "Verify offline";
      response = document.createElement("input");
      response.type = "hidden";
      response.name = "h-captcha-response";
      button.onclick = () => {
        response.value = "offline-token";
        options.callback(response.value);
      };
      container.append(button, response);
      return 1;
    },
    getResponse: () => response.value,
    getRespKey: () => "offline-response",
    reset() { response.value = ""; },
    remove() { button.remove(); response.remove(); }
  };
  if (onloadName) window[onloadName]();
})();`;

async function openContact(page: Page, baseURL: string) {
  const requests: Route[] = [];
  await page.route("**/*", (route) => {
    const request = route.request();
    const url = new URL(request.url());
    if (request.method() === "POST" && url.href === "https://api.web3forms.com/submit") {
      requests.push(route); // The test chooses when to release the pending response.
      return;
    }
    if (request.method() === "GET" && url.origin === new URL(baseURL).origin) return route.continue();
    if (url.hostname === "js.hcaptcha.com" && url.pathname.endsWith("/api.js")) {
      return route.fulfill({
        contentType: "application/javascript",
        headers: { "Access-Control-Allow-Origin": "*" },
        body: captchaScript,
      });
    }
    return route.abort();
  });
  await page.goto("/#contact");
  const form = page.locator("#contact form");
  const field = (name: string) => form.locator(`[name="${name}"]`);
  const verify = form.getByRole("button", { name: "Verify offline" });
  const submit = form.getByRole("button", { name: /Send Message/i });
  await field("name").focus();
  await expect(verify).toBeVisible();
  const fill = async () => {
    for (const [name, value] of Object.entries(inquiry)) await field(name).fill(value);
  };
  return { form, field, verify, submit, fill, requests };
}

async function respond(route: Route, success: boolean, status = 200) {
  await route.fulfill({ status, headers: { "Access-Control-Allow-Origin": "*" }, json: { success } });
}

test("mobile validation, CAPTCHA and honeypot prevent invalid submissions", async ({ page, baseURL }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  const { form, field, verify, submit, fill, requests } = await openContact(page, baseURL!);
  await field("name").fill("   ");
  await field("email").fill("invalid@");
  await submit.click();
  for (const name of ["name", "email", "subject", "message"]) {
    await expect(field(name)).toHaveAttribute("aria-invalid", "true");
  }
  for (const name of ["company", "phone"]) await expect(field(name)).not.toHaveAttribute("aria-invalid", "true");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  await fill();
  await submit.click();
  await expect(form.getByRole("alert").first()).toBeVisible();
  const trap = field("botcheck");
  await expect(trap).toBeHidden();
  await expect(trap).toHaveAttribute("type", "checkbox");
  await trap.evaluate((input: HTMLInputElement) => { input.checked = true; });
  await verify.click();
  await submit.click();
  await expect(submit).toBeEnabled();
  expect(requests.length).toBe(0);
});

test("one POST carries all details and resets only after confirmed success", async ({ page, baseURL }) => {
  const { form, field, verify, submit, fill, requests } = await openContact(page, baseURL!);
  await fill();
  await verify.click();
  await submit.click();
  await expect.poll(() => requests.length).toBe(1);
  await expect(form.getByRole("button", { name: /sending/i })).toBeDisabled();
  await expect(form.getByText(/message sent/i)).toHaveCount(0);
  await expect(field("message")).toHaveValue(inquiry.message);
  await form.evaluate((element: HTMLFormElement) => element.requestSubmit());
  const request = requests[0].request();
  const data = await new Response(request.postData(), {
    headers: { "Content-Type": request.headers()["content-type"] },
  }).formData();
  expect(Boolean(data.get("access_key"))).toBe(true);
  expect(data.get("from_name")).toBe("Altaf Khan Portfolio");
  expect(data.get("replyto")).toBe(inquiry.email);
  expect(data.get("subject")).toMatch(/portfolio/i);
  expect(data.get("h-captcha-response")).toBe("offline-token");
  for (const [name, value] of Object.entries(inquiry)) expect(data.get(name)).toContain(value);
  await respond(requests[0], true);
  await expect(form.getByRole("status")).toContainText(/message sent/i);
  for (const name of Object.keys(inquiry)) await expect(field(name)).toHaveValue("");
  expect(requests.length).toBe(1);
});

test("API rejection and network failure retain the visitor’s details", async ({ page, baseURL }) => {
  const { form, field, verify, submit, fill, requests } = await openContact(page, baseURL!);
  await fill();
  for (let index = 0; index < 2; index++) {
    await verify.click();
    await submit.click();
    await expect.poll(() => requests.length).toBe(index + 1);
    if (index === 0) await respond(requests[index], false);
    else await requests[index].abort();
    await expect(form.getByRole("alert").first()).toBeVisible();
    await expect(submit).toBeEnabled();
    await expect(form.getByText(/message sent/i)).toHaveCount(0);
    for (const [name, value] of Object.entries(inquiry)) await expect(field(name)).toHaveValue(value);
  }
});

test("a non-JSON rate limit preserves the HTTP error and the inquiry", async ({ page, baseURL }) => {
  const { form, field, verify, submit, fill, requests } = await openContact(page, baseURL!);
  await fill();
  await verify.click();
  await submit.click();
  await expect.poll(() => requests.length).toBe(1);
  await requests[0].fulfill({
    status: 429,
    headers: { "Access-Control-Allow-Origin": "*" },
    contentType: "text/html",
    body: "<p>Too many requests</p>",
  });
  await expect(form.getByRole("alert")).toContainText("Too many attempts");
  await expect(field("message")).toHaveValue(inquiry.message);
  await submit.click();
  await expect(form.getByText("Complete the verification before sending.")).toBeVisible();
  expect(requests.length).toBe(1);
});
