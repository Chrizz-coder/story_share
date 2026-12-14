import { expect, test } from "@playwright/test";
import { createRequire } from "node:module";
import path from "node:path";
import { kinds } from "../apps/web/lib/stories";
const sharp = createRequire(path.join(process.cwd(), "apps/api/package.json"))(
  "sharp",
);
// Compare downsampled RGB to tolerate JPEG noise and font rasterizer differences.
// Baselines are independent from EVIDENCE captures and must be reviewed manually.
async function pixels(src: Buffer | string): Promise<Buffer> {
  return sharp(src).resize(130, 281).removeAlpha().raw().toBuffer();
}
test.use({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
test("mobile opening scene visual regression", async ({ page }) => {
  for (const kind of kinds) {
    await page.goto("/demo/" + kind);
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(Array.from(document.images, (img) => img.decode()));
    });
    const base = await pixels("tests/visual/" + kind + "-390.jpg");
    const actual = await pixels(
      await page.screenshot({ animations: "disabled" }),
    );
    expect(actual.length).toEqual(base.length);
    const mean =
      actual.reduce((sum, n, i) => sum + Math.abs(n - base[i]), 0) /
      base.length;
    console.log(kind, "mean absolute channel difference", mean.toFixed(2));
    expect(mean, kind).toBeLessThan(4);
  }
});
