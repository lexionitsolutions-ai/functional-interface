import { test, expect } from "@playwright/test";
test.beforeEach(async ({ page }) => {
  let batches = [],
    variations = [];
  await page.route("https://*.supabase.co/**", async (route) => {
    const req = route.request(),
      url = new URL(req.url()),
      body = req.postDataJSON();
    let data = [];
    if (url.pathname.startsWith("/auth/"))
      throw new Error("The public workspace must not request authentication");
    else if (url.pathname.includes("/rest/v1/fb_batches")) {
      if (req.method() === "POST") {
        const row = {
          ...body,
          id: "batch-1",
          updated_at: "2026-12-10T10:00:00Z",
        };
        batches.push(row);
        data = row;
      } else if (req.method() === "PATCH") {
        batches[0] = { ...batches[0], ...body };
        data = batches[0];
      } else if (req.method() === "DELETE") {
        batches = [];
        data = [];
      } else data = batches;
    } else if (url.pathname.includes("/rest/v1/fb_variations")) {
      if (req.method() === "POST") {
        const row = { ...body, id: "variation-1" };
        variations.push(row);
        data = row;
      } else data = variations;
    }
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(data),
    });
  });
  // Exercise the documented failure mode: the counter must still work without YouTube.
  await page.route("https://www.youtube.com/**", (route) => route.abort());
});
async function openWorkspace(page) {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "My batches." }),
  ).toBeVisible();
  await expect(
    page.locator('input[type="email"], input[type="password"]'),
  ).toHaveCount(0);
}

test("player switches between portrait crop and landscape controls when rotated", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openWorkspace(page);
  await page.locator("#newBatch").click();
  await page.getByLabel("Batch name", { exact: true }).fill("Layout check");
  await page.locator("#addExercise").click();
  await page.getByRole("button", { name: "Shoulder Tap  +", exact: true }).click();
  await page.getByRole("button", { name: "Add to batch", exact: true }).click();
  await page.locator("#previewBatch").click();
  await page.locator("#pauseWorkout").click();
  // YouTube is unavailable in this suite; use its replacement iframe to measure the crop.
  await page.locator("#youtubePlayer").evaluate(node => {
    const frame = document.createElement("iframe");
    frame.id = node.id;
    frame.title = "Layout test video";
    frame.srcdoc = '<body style="margin:0;background:linear-gradient(90deg,#172554,#f59e0b,#172554);display:grid;place-items:center;height:100vh;color:white;font:40px sans-serif">VIDEO CENTER</body>';
    node.replaceWith(frame);
  });
  const boxes = async () => ({
    video: await page.locator(".video-wrap").boundingBox(),
    frame: await page.locator("#youtubePlayer").boundingBox(),
    controls: await page.locator(".counter-panel").boundingBox(),
  });
  let layout = await boxes();
  expect(layout.controls.y).toBeGreaterThan(layout.video.y + layout.video.height);
  expect(layout.frame.width / layout.video.width).toBeCloseTo(256 / 81, 1);
  expect(Math.abs(layout.frame.x + layout.frame.width / 2 - layout.video.x - layout.video.width / 2)).toBeLessThan(2);
  await page.screenshot({ path: "artifacts/player-portrait.png" });
  for (const viewport of [{ width: 844, height: 390 }, { width: 1440, height: 900 }]) {
    await page.setViewportSize(viewport);
    layout = await boxes();
    expect(layout.controls.x).toBeGreaterThan(layout.video.x + layout.video.width);
    expect(Math.abs(layout.frame.width - layout.video.width)).toBeLessThan(3);
    await page.locator("#nextExercise").scrollIntoViewIfNeeded();
    await expect(page.locator("#nextExercise")).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({ path: `artifacts/player-landscape-${viewport.width}.png` });
  }
  page.once("dialog", dialog => dialog.accept());
  await page.locator("#quitWorkout").click();
  await expect(page.locator("#workspace")).toBeVisible();
});
test("workspace waits for configuration during a cold startup without showing login", async ({
  page,
}) => {
  await page.route("**/api/config", async (route) => {
    const response = await route.fetch();
    await new Promise((resolve) => setTimeout(resolve, 1500));
    await route.fulfill({ response });
  });
  await page.goto("/");
  await expect(page.locator("#startup")).toBeVisible();
  await expect(page.locator("#workspace")).toBeHidden();
  await expect(
    page.getByRole("heading", { name: "My batches." }),
  ).toBeVisible();
  await expect(
    page.locator('input[type="email"], input[type="password"]'),
  ).toHaveCount(0);
});
test("coach creates a variation and batch, edits sequence, runs and pauses without video", async ({
  page,
}) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await openWorkspace(page);
  await page
    .getByRole("button", { name: "Exercise library", exact: false })
    .click();
  await page.getByRole("button", { name: "+ Add variation" }).click();
  await page.getByLabel("Name", { exact: true }).fill("Coach Squat");
  await page
    .getByLabel("YouTube URL or video ID")
    .fill("https://youtu.be/LBp7ez0VzaI");
  await page
    .getByRole("button", { name: "Save variation", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Coach Squat" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "My batches", exact: false }).click();
  await page.getByRole("button", { name: "+ Create batch" }).click();
  await page.getByLabel("Batch name", { exact: true }).fill("Morning mobility");
  await page.getByLabel("Rest between exercises").fill("0");
  await page.getByRole("button", { name: "+ Add exercise" }).click();
  await page.getByRole("button", { name: "Coach Squat  +" }).click();
  await page.getByLabel("Repetitions", { exact: true }).fill("2");
  await page.getByLabel("Seconds per rep").fill("1");
  await page.getByRole("button", { name: "Add to batch", exact: true }).click();
  await expect(page.getByText("2 reps × 1s")).toBeVisible();
  await page.getByRole("button", { name: "Save batch", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Morning mobility" }),
  ).toBeVisible();
  await page.screenshot({
    path: "artifacts/batches-desktop.png",
    fullPage: true,
  });
  await page.getByRole("button", { name: "▶ Start class" }).click();
  await page.getByRole("button", { name: "Pause", exact: true }).click();
  await expect(page.getByText("PAUSED", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Resume", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Strong work." })).toBeVisible(
    { timeout: 12000 },
  );
  await page.getByRole("button", { name: "Back to batches →" }).click();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({
    path: "artifacts/batches-mobile.png",
    fullPage: true,
  });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  expect(errors).toEqual([]);
});
test("untrusted batch text renders safely in the open workspace", async ({
  page,
}) => {
  await openWorkspace(page);
  await page.getByRole("button", { name: "+ Create batch" }).click();
  await page
    .getByLabel("Batch name", { exact: true })
    .fill("<img src=x onerror=alert(1)>");
  await page.getByRole("button", { name: "+ Add exercise" }).click();
  await page
    .getByRole("button", { name: "Shoulder Tap  +", exact: true })
    .click();
  await page.getByRole("button", { name: "Add to batch", exact: true }).click();
  await page.getByRole("button", { name: "Save batch", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "<img src=x onerror=alert(1)>" }),
  ).toBeVisible();
  expect(await page.locator("#batchList img").count()).toBe(0);
  await expect(
    page.locator('input[type="email"], input[type="password"]'),
  ).toHaveCount(0);
});
