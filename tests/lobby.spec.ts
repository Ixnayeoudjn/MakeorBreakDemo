import { test, expect } from "@playwright/test";

test("lobby page loads and contains basic UI elements", async ({ page }) => {
  // Navigate to lobby page
  await page.goto("/lobby");

  // Check for the main page heading
  const heading = page.locator("h2");
  await expect(heading).toContainText("Game Lobby");

  // Verify the Create Room action button exists
  const createButton = page.locator("button", { hasText: "Create Room" });
  await expect(createButton).toBeVisible();

  // Verify the Join button exists
  const joinButton = page.locator("button", { hasText: "Join" });
  await expect(joinButton).toBeVisible();
});
