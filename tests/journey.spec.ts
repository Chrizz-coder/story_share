import { test, expect, Page } from "@playwright/test";
import { kinds, collection } from "../apps/web/lib/stories";
const button = (p: Page, name: string) =>
  p.getByRole("button", { name, exact: true });
const snap = async (p: Page, name: string) => {
  if (process.env.EVIDENCE) {
    await p.evaluate(async () => {
      await document.fonts.ready;
      for (const image of Array.from(document.images)) {
        const rect = image.getBoundingClientRect();
        if (rect.width && rect.top < innerHeight && rect.bottom > 0)
          await image.decode();
      }
    });
    await p.screenshot({
      path:
        "docs/evidence/after/" + name + "-" + p.viewportSize()!.width + ".jpg",
      quality: 82,
      animations: "disabled",
    });
  }
};
test.use({ reducedMotion: "reduce" });
for (const kind of kinds) {
  test("publish " + kind, async ({ page: p, browser }) => {
    const errors: string[] = [];
    p.on("pageerror", (e) => errors.push(e.message));
    const birthday = kind === "birthday";
    await p.setViewportSize(
      birthday ? { width: 390, height: 844 } : { width: 1440, height: 900 },
    );
    const press = async (name: string) =>
      button(p, name).click({ timeout: 15000 });
    await p.goto("/proposal/create?type=" + kind);
    await expect(button(p, "Continue")).toBeVisible();
    if (kind === "romantic" || birthday) await snap(p, "studio");
    await press("Continue");
    await press("Continue");
    await expect(p.locator("main").getByRole("alert")).toContainText(
      "both names",
    );
    await p.getByLabel("Recipient name").fill("Luna");
    await p.getByLabel("Your name").fill("Ari");
    if (kind === "invitation") {
      await p.getByLabel("Event title").fill("An evening concert");
      await p.getByLabel("Date and time at the venue").fill("2027-07-20T20:00");
      await p.getByLabel("Location").fill("Music Hall");
    }
    if (birthday) {
      await p.getByLabel("Age (optional)").fill("25");
      await p.getByLabel("Nickname").fill("Moon");
    }
    await press("Continue");
    await p
      .getByRole("textbox", { name: "Message", exact: true })
      .fill("Here’s to the quiet mornings we share.");
    if (kind === "romantic")
      await p.getByLabel(/Yes or no/).fill("Coffee tomorrow?");
    await p
      .locator("input[type=file]")
      .setInputFiles("apps/web/public/art/romantic.webp");
    await expect(button(p, "Remove photo")).toBeVisible();
    if (kind === "memory") {
      await p.getByLabel("Caption 1").fill("Trip to Capri");
      await p
        .locator("input[type=file]")
        .setInputFiles("apps/web/public/art/memory.webp");
      await p.getByLabel("Caption 2").fill("Evening light");
    }
    if (kind === "romantic" || birthday) await snap(p, "personalize");
    await press("Continue");
    await press("Preview");
    const d = p.getByRole("dialog");
    await d.getByRole("button", { name: "Play music" }).click();
    await d.getByRole("button", { name: "Mute music" }).click();
    await d.getByRole("button", { name: collection[kind].action }).click();
    if (kind === "invitation") await d.getByText("Open message").click();
    if (birthday) await d.getByText("Blow out the candle").click();
    if (kind === "memory") {
      await d.getByText("Next photo").click();
      await expect(d).toContainText("Evening light");
    }
    await d.getByText("Read the note").click();
    await expect(d).toContainText("quiet mornings");
    await p.keyboard.press("Escape");
    await press("Continue");
    await press("Start local test session");
    await press("Save draft and continue");
    await expect(button(p, "Publish for ₹29")).toBeVisible();
    if (kind === "romantic" || birthday) await snap(p, "checkout");
    await press("Publish for ₹29");
    await press("Cancel payment");
    await expect(p.getByRole("status")).toContainText("Payment cancelled");
    if (kind === "romantic" || birthday) await snap(p, "retry");
    await press("Check payment and retry");
    await press("Simulate success");
    const field = p.getByLabel("Recipient link");
    await expect(field).toHaveValue(/\/p\/[\w-]{32}$/);
    const url = await field.inputValue();
    await press("Copy link");
    await expect(p.getByRole("status")).toContainText(/Link copied|manually/);
    const recipient = await browser.newPage({
      reducedMotion: "reduce",
      viewport: p.viewportSize()!,
    });
    await recipient.goto(url);
    await expect(button(recipient, collection[kind].action)).toBeVisible();
    await button(recipient, collection[kind].action).click();
    if (kind === "invitation") {
      await expect(recipient.getByRole("article")).toContainText("Music Hall");
      await expect(recipient.getByRole("article")).toContainText("20:00");
      await snap(recipient, "ticket");
      await button(recipient, "Open message").click();
    }
    if (birthday) await button(recipient, "Blow out the candle").click();
    if (kind === "memory") {
      await expect(recipient.getByText("Trip to Capri")).toBeVisible();
      await button(recipient, "Next photo").click();
      await button(recipient, "Previous").click();
      await button(recipient, "Autoplay").click();
      await expect(recipient.getByText("Evening light")).toBeVisible();
      await snap(recipient, "film");
    }
    await button(recipient, "Read the note").click();
    if (birthday)
      await expect(recipient.getByRole("article")).toContainText("25 years");
    await snap(recipient, kind + "-letter");
    await button(recipient, "Continue").click();
    if (kind === "invitation") await button(recipient, "Yes").click();
    if (kind === "romantic") {
      // Deliver the decline to the API, then lose its acknowledgement once.
      await recipient.route(
        "**/api/graphql",
        async (route) => {
          const response = await route.fetch();
          expect(await response.json()).toEqual({ data: { respond: true } });
          await route.abort("failed");
        },
        { times: 1 },
      );
      await button(recipient, "No").click();
      await expect(
        recipient.getByRole("main").getByRole("alert"),
      ).toContainText("Could not save your answer");
      await button(recipient, "No").click();
      await expect(recipient.getByText("Answer sent · No")).toBeVisible();
    }
    await button(recipient, "Replay").click();
    await recipient.reload();
    await expect(button(recipient, collection[kind].action)).toBeVisible();
    await recipient.close();
    await p.goto("/stories");
    await expect(p.locator("article")).toContainText("1 open");
    const cover = p.locator("article > img");
    await expect(cover).toBeVisible();
    const size = await cover.boundingBox();
    expect(Math.abs(size!.height - size!.width)).toBeLessThan(1);
    if (kind === "romantic")
      await expect(p.locator("article")).toContainText("declined");
    if (kind === "invitation")
      await expect(p.locator("article")).toContainText("accepted");
    if (kind === "romantic" || birthday) await snap(p, "dashboard");
    await p.getByRole("link", { name: "Preview", exact: true }).click();
    await expect(p.getByLabel("Recipient link")).toHaveValue(url);
    expect(errors).toEqual([]);
  });
}
test("demo playback, keyboard and motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await button(page, "Next experience").click();
  await page.getByRole("link", { name: "Watch a demo" }).click();
  await expect(page).toHaveURL(/demo\/birthday/);
  const open = button(page, "Unwrap the gift");
  await open.focus();
  await page.keyboard.press("Enter");
  await expect(button(page, "Blow out the candle")).toBeVisible();
  await button(page, "Skip").click();
  await button(page, "Continue").click();
  await button(page, "Replay").click();
  await expect(open).toBeVisible();
});
test("draft survives refresh, can be edited and requires delete confirmation", async ({
  page: p,
}) => {
  const press = async (name: string) =>
    button(p, name).click({ timeout: 15000 });
  await p.goto("/create");
  await expect(p).toHaveURL(/proposal\/create/);
  await press("Continue");
  await p.getByLabel("Recipient name").fill("Luna");
  await p.getByLabel("Your name").fill("Ari");
  await press("Continue");
  await p
    .getByRole("textbox", { name: "Message", exact: true })
    .fill("First edition");
  await press("Continue");
  await press("Continue");
  await press("Start local test session");
  await press("Save draft and continue");
  await expect(button(p, "Publish for ₹29")).toBeVisible();
  await p.reload();
  await p.goto("/stories");
  await p.getByText("Edit draft").click();
  await expect(p.getByText("First edition", { exact: true })).toBeVisible();
  await press("← Back");
  await press("← Back");
  await p
    .getByRole("textbox", { name: "Message", exact: true })
    .fill("Second edition");
  await press("Continue");
  await press("Continue");
  await press("Save draft and continue");
  await expect(button(p, "Publish for ₹29")).toBeVisible();
  await p.goto("/stories");
  p.once("dialog", (d) => d.dismiss());
  await press("Delete draft");
  await expect(button(p, "Delete draft")).toBeVisible();
  p.once("dialog", (d) => d.accept());
  await press("Delete draft");
  await expect(p.getByText(/first story starts/)).toBeVisible();
});
test("connection failure and retry", async ({ page: p }) => {
  await p.route("**/api/graphql", (r) => r.abort(), { times: 1 });
  await p.goto("/p/invalid");
  await expect(button(p, "Try again")).toBeVisible();
  await p.route("**/api/graphql", async (r) => {
    const story = { ...require("./fixture.cjs"), photos: [], question: null };
    await r.fulfill({ json: { data: { story } } });
  });
  await button(p, "Try again").click();
  await expect(button(p, "Unwrap the gift")).toBeVisible();
});
for (const kind of kinds) {
  test("interactive demo without writes " + kind, async ({ page }) => {
    const requests: string[] = [];
    page.on("request", (req) => {
      if (req.url().endsWith("/api/graphql")) requests.push(req.method());
    });
    await page.goto("/demo/" + kind);
    await button(page, collection[kind].action).click();
    if (kind === "birthday") await button(page, "Blow out the candle").click();
    if (kind === "invitation") await button(page, "Open message").click();
    if (kind === "memory") {
      await button(page, "Next photo").click();
      await button(page, "Read the note").click();
    }
    await button(page, "Continue").click();
    if (kind === "romantic" || kind === "invitation")
      await button(page, "No").click();
    await button(page, "Replay").click();
    expect(requests).toEqual([]);
  });
}
