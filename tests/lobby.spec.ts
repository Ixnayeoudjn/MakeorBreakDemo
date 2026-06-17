import { test, expect } from "@playwright/test";

test("lobby page loads and contains basic UI elements", async ({ page }) => {
  // Navigate to lobby page
  await page.goto("/lobby");

  // Check for the main page heading
  const heading = page.locator("h1");
  await expect(heading).toContainText("Game Lobby");

  // Verify the display name input exists
  const nameInput = page.locator("input[placeholder='Enter display name...']");
  await expect(nameInput).toBeVisible();

  // Verify the matchmaking/configuration action button exists
  const actionButton = page.locator("button", { hasText: "Awaiting Configuration" });
  await expect(actionButton).toBeVisible();
});
