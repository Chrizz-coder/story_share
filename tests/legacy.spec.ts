import { test, expect } from "@playwright/test";
import { createRequire } from "node:module";
import path from "node:path";

// Resolve the API workspace's installed driver without adding a second MongoDB installation.
const api = createRequire(path.join(process.cwd(), "apps/api/package.json"));
const mongoose = api("mongoose");
const fixture = require("./fixture.cjs");
test("issued birthday URLs still resolve and legacy status stays intact", async ({
  page,
  request,
}) => {
  const health = await request.get("http://127.0.0.1:4000/health");
  expect((await health.json()).env).toBe("development");
  const db = await mongoose
    .createConnection("mongodb://127.0.0.1:27017/storyshare_v2_test")
    .asPromise();
  const proposals = db.collection("proposals");
  const id = new mongoose.Types.ObjectId();
  try {
    await proposals.insertOne({
      ...fixture,
      _id: id,
      accepted: true,
      viewCount: 0,
      createdAt: new Date(),
    });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/proposal/" + id);
    await expect(page).toHaveURL("http://127.0.0.1:3000/p/" + id);
    await page.getByRole("button", { name: "Unwrap the gift" }).click();
    await page.getByRole("button", { name: "Blow out the candle" }).click();
    await expect(page.getByRole("article")).toContainText("Moon");
    await expect(page.getByRole("article")).toContainText("25 years");
    const row = await proposals.findOne({ _id: id });
    expect(row.shareUnlocked).toBe(true);
    expect(row.accepted).toBe(true);
    await page.goto("/p/" + id + "/status");
    await expect(page).toHaveURL(/\/stories$/);
    await expect(page.getByText("Start local test session")).toBeVisible();
    await expect(page.getByText("Moon")).toHaveCount(0);
  } finally {
    await proposals.deleteOne({ _id: id });
    await db.close();
  }
});
