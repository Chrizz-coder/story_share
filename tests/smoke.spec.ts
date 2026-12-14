import { test, expect } from "@playwright/test";
test("home and GraphQL proxy respond", async ({ page, request }) => {
  const response = await request.post("/api/graphql", {
    data: { query: "{ hello }" },
  });
  expect(await response.json()).toEqual({ data: { hello: "Hello, world!" } });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();
});

test("API limits browser origins and proxy ignores unsigned identities", async ({
  request,
}) => {
  const api = "http://127.0.0.1:4000/graphql";
  const allowed = await request.fetch(api, {
    method: "OPTIONS",
    headers: {
      Origin: "http://127.0.0.1:3000",
      "Access-Control-Request-Method": "POST",
    },
  });
  expect(allowed.status()).toBe(204);
  expect(allowed.headers()["access-control-allow-origin"]).toBe(
    "http://127.0.0.1:3000",
  );
  const blocked = await request.post(api, {
    headers: { Origin: "https://unrelated.vercel.app" },
    data: { query: "{hello}" },
  });
  expect(blocked.status()).toBe(403);
  const response = await request.post("/api/graphql", {
    headers: { "x-story-user": "unsigned" },
    data: { query: "{myStories{id}}" },
  });
  expect((await response.json()).errors[0].message).toMatch(/sign in/i);
});
