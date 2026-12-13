import { test, expect } from "@playwright/test";
test("home and GraphQL proxy respond", async ({ page, request }) => {
  const response = await request.post("/api/graphql", {
    data: { query: "{ hello }" },
  });
  expect(await response.json()).toEqual({ data: { hello: "Hello, world!" } });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();
});
