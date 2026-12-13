import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { kinds } from "../apps/web/lib/stories";
const routes = {
  home: "/",
  studio: "/proposal/create",
  gallery: "/experiences",
  signin: "/stories",
  contact: "/contact",
  thankyou: "/thank-you",
  terms: "/terms",
  privacy: "/privacy",
  refund: "/refund-policy",
  invalid: "/p/invalid",
  missing: "/missing-page",
  ...Object.fromEntries(kinds.map((key) => [key, "/demo/" + key])),
};
for (const width of [1440, 390, 768, 320]) {
  test("layouts " + width, async ({ page }) => {
    test.setTimeout(210000);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({
      width,
      height:
        width === 1440 ? 900 : width === 768 ? 1024 : width === 390 ? 844 : 700,
    });
    const errors: string[] = [];
    page.on("console", (message) => {
      if (
        message.type() === "error" &&
        !message.text().includes("404 (Not Found)")
      )
        errors.push(message.text().slice(0, 160));
    });
    page.on("pageerror", (e) => errors.push(e.message));
    for (const [name, url] of Object.entries(routes)) {
      const ready = page.waitForResponse(
        (res) =>
          res.url().endsWith("/api/auth/session") && res.status() === 200,
        { timeout: 30000 },
      );
      await page.goto(url, { waitUntil: "domcontentloaded" });
      await ready;
      if (name === "signin")
        await expect(page.getByText("Start local test session")).toBeVisible();
      if (name === "invalid")
        await expect(page.getByText("Story unavailable")).toBeVisible();
      if (url.startsWith("/demo/"))
        await expect(page.getByRole("group")).toHaveCSS("opacity", "1");
      await page.evaluate(async () => {
        await document.fonts.ready;
        for (const image of Array.from(document.images)) {
          if (image.loading === "lazy")
            image.scrollIntoView({ block: "center" });
          await image.decode();
        }
        window.scrollTo(0, 0);
      });
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      );
      expect.soft(overflow, name).toBeLessThanOrEqual(1);
      if (process.env.EVIDENCE)
        await page.screenshot({
          path: "docs/evidence/after/" + name + "-" + width + ".jpg",
          quality: 80,
          animations: "disabled",
          fullPage: [
            "gallery",
            "contact",
            "thankyou",
            "missing",
            "signin",
          ].includes(name),
        });
      if (width === 390) {
        const report = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
          .analyze();
        expect
          .soft(
            report.violations.map((v) => [
              v.id,
              v.nodes.slice(0, 2).map((n) => n.target),
            ]),
            name,
          )
          .toEqual([]);
      }
      if (name === "home") {
        console.log(
          "home",
          width,
          await page.evaluate(() => ({
            paint: performance.getEntriesByName("first-contentful-paint")[0]
              ?.startTime,
            images: Array.from(document.images).map((i) => i.naturalWidth),
          })),
        );
        if (process.env.EVIDENCE)
          await page.screenshot({
            path: "docs/evidence/after/full-" + width + ".jpg",
            fullPage: true,
            quality: 77,
          });
      }
    }
    expect(errors).toEqual([]);
  });
}
