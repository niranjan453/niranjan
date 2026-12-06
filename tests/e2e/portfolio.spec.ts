import { expect, test } from "@playwright/test";

const pages = [
  "/", "/about", "/projects", "/services", "/experience", "/contact", "/privacy", "/resume",
  ...["infurnus", "udrah", "spring-bridge-ai", "appti-core", "air-route", "resume-analyzer", "documind-ai"].map((slug) => "/projects/" + slug),
];
const widths = [320, 375, 390, 430, 768, 1024, 1280, 1440, 1920];

test("all pages render without overflow at the requested widths", async ({ page }, testInfo) => {
  test.setTimeout(240_000);
  await page.route("https://challenges.cloudflare.com/turnstile/**", (route) => route.fulfill({
    contentType: "application/javascript", body: "window.turnstile={render(){return 'visual-test';},remove(){}};",
  }));
  for (const path of pages) {
    const response = await page.goto(path);
    expect(response?.status(), path).toBe(200);
    await expect(page.locator("h1"), path).toHaveCount(1);
    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 });
      const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(scrollWidth, path + " at " + width + "px").toBeLessThanOrEqual(width);
      if ((width === 390 || width === 1440) && ["Chrome", "Chromium"].includes(testInfo.project.name)) {
        for (const image of await page.locator("main img").all()) {
          await image.scrollIntoViewIfNeeded();
          await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.naturalWidth)).toBeGreaterThan(0);
        }
        await page.evaluate(() => scrollTo(0, 0));
        await page.screenshot({ animations: "disabled", fullPage: true, path: testInfo.outputPath((path.slice(1).replaceAll("/", "-") || "home") + "-" + width + ".png") });
      }
    }
  }
});

test("mobile menu, focus and persistent theme", async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 390, height: 840 });
  await page.goto("/");
  await expect(page.locator("#main-navigation")).toBeHidden();
  const toggle = page.getByRole("button", { name: "Open menu" });
  await toggle.click();
  await expect(page.getByRole("navigation", { name: "Main navigation" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(toggle).toBeFocused();
  await toggle.click();
  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "Projects" }).click();
  await expect(page).toHaveURL(/\/projects$/);
  const theme = page.getByRole("button", { name: /cycle color theme/i });
  await expect(page.locator("html")).toHaveClass(/light/);
  await theme.click();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await page.reload();
  await expect(page.locator("html")).toHaveClass(/dark/);
  if (["Chrome", "Chromium"].includes(testInfo.project.name)) {
    await page.goto("/");
    await expect(page.locator("html")).toHaveClass(/dark/);
    await page.screenshot({ path: testInfo.outputPath("home-dark-390.png") });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.screenshot({ path: testInfo.outputPath("home-dark-1440.png") });
  }
  await page.emulateMedia({ colorScheme: "light" });
  await theme.click();
  await expect(page.locator("html")).toHaveClass(/light/);
});

test("project navigation discovers exactly six case studies", async ({ page }) => {
  await page.goto("/projects");
  await expect(page.getByRole("link", { name: /View case study for .+/ })).toHaveCount(6);
  await page.getByRole("link", { name: "View case study for Air Route" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Air Route");
  await expect(page.getByRole("navigation", { name: "Breadcrumb" })).toBeVisible();
});

test("contact validates, handles failure and retries successfully", async ({ page }) => {
  await page.route("https://challenges.cloudflare.com/turnstile/**", (route) => route.fulfill({
    contentType: "application/javascript",
    body: "window.turnstile={render(el,options){this.callback=options.callback;this.callback('stub-token');return 'stub';},reset(){setTimeout(()=>this.callback('retry-token'),0);},remove(){}};",
  }));
  let attempts = 0;
  await page.route("**/api/contact", (route) => {
    attempts++;
    return attempts === 1
      ? route.fulfill({ status: 503, json: { ok: false, message: "Please retry." } })
      : route.fulfill({ status: 202, json: { ok: true, reference: "TEST-REFERENCE" } });
  });
  await page.goto("/contact?service=backend");
  await expect(page.getByLabel("Required service")).toHaveValue("backend");
  await page.getByRole("button", { name: "Send enquiry" }).click();
  await expect(page.getByText("Enter your full name.")).toBeVisible();
  await expect(page.getByLabel("Full name")).toBeFocused();
  await page.getByLabel("Full name").fill("Ada Example");
  await page.getByLabel("Email address").fill("ada@example.com");
  await page.getByLabel("Subject").fill("Catalogue API");
  await page.getByLabel("Message or project description").fill("A customer dashboard for order management.");
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Send enquiry" }).click();
  await expect(page.getByText("Please retry.")).toBeVisible();
  await page.getByRole("button", { name: "Send enquiry" }).click();
  await expect(page.getByText(/TEST-REFERENCE/)).toBeVisible();
  expect(attempts).toBe(2);
});

test("custom 404 and security headers", async ({ page }) => {
  const response = await page.goto("/projects/unknown-case-study");
  expect(response?.status()).toBe(404);
  expect(response?.headers()["content-security-policy"]).toContain("frame-ancestors 'none'");
  await expect(page.getByRole("heading", { level: 1, name: "Page not found." })).toBeVisible();
});

test("service details expand and the enquiry carries the chosen service", async ({ page }) => {
  await page.route("https://challenges.cloudflare.com/turnstile/**", (route) => route.fulfill({
    contentType: "application/javascript", body: "window.turnstile={render(){return 'test-widget';},remove(){}};",
  }));
  await page.goto("/services#frontend");
  const service = page.locator("#frontend");
  await expect(service.getByText("Responsive UI", { exact: false })).toBeHidden();
  await service.getByText("Capabilities and deliverables").click();
  await expect(service.getByText("Responsive UI", { exact: false })).toBeVisible();
  await service.getByRole("link", { name: "Enquire about this service" }).click();
  await expect(page.getByLabel("Required service")).toHaveValue("frontend");
});

test("both approved resumes serve PDFs and offer named downloads", async ({ page }) => {
  await page.goto("/resume");
  const cards = page.locator(".resume-list article");
  await expect(cards).toHaveCount(2);
  const names = ["niranjan-kumar-ai-ml-resume.pdf", "niranjan-kumar-full-stack-resume.pdf"];
  for (const [index, name] of names.entries()) {
    const card = cards.nth(index);
    const href = await card.getByRole("link", { name: /View resume PDF/ }).getAttribute("href");
    expect(href).toBe("/resumes/" + name);
    const pdf = await page.request.get(href!);
    expect(pdf.headers()["content-type"]).toContain("application/pdf");
    expect((await pdf.body()).subarray(0, 5).toString()).toBe("%PDF-");
    const download = page.waitForEvent("download");
    await card.getByRole("link", { name: "Download PDF" }).click();
    expect((await download).suggestedFilename()).toBe(name);
  }
});

test("resume email selection is carried forward and requires consent", async ({ page }) => {
  await page.route("https://challenges.cloudflare.com/turnstile/**", (route) => route.fulfill({
    contentType: "application/javascript",
    body: "window.turnstile={render(el,options){options.callback('stub-token');return 'stub';},reset(){},remove(){}};",
  }));
  await page.route("**/api/resume/send", (route) => {
    expect(route.request().postDataJSON()).toMatchObject({ resume: "both", consent: true });
    return route.fulfill({ status: 202, json: { ok: true, reference: "RESUME-TEST" } });
  });
  await page.goto("/resume");
  await page.getByRole("link", { name: "Send to my email" }).first().click();
  await expect(page.getByLabel("Resume preference")).toHaveValue("ai-ml");
  await page.getByLabel("Full name").fill("Ada Example");
  await page.getByLabel("Email address").fill("ada@example.com");
  await page.getByRole("button", { name: "Send to my email" }).click();
  await expect(page.getByText("Consent is required.")).toBeVisible();
  await page.getByRole("checkbox").check();
  await page.getByLabel("Resume preference").selectOption("both");
  await page.getByRole("button", { name: "Send to my email" }).click();
  await expect(page.getByText(/RESUME-TEST/)).toBeVisible();
});

test("recruitment enquiries omit project fields and old project URLs redirect", async ({ page }) => {
  await page.route("https://challenges.cloudflare.com/turnstile/**", (route) => route.abort());
  await page.goto("/contact?purpose=full-time");
  await expect(page.getByLabel("Purpose of contact")).toHaveValue("full-time");
  await expect(page.getByLabel("Required service")).toHaveCount(0);
  await expect(page.getByLabel("Estimated budget")).toHaveCount(0);
  await page.goto("/projects/airroute");
  await expect(page).toHaveURL(/\/projects\/air-route$/);
  await expect(page.getByText(/First prize at the Hackathon/)).toBeVisible();
});
