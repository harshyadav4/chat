import { test, expect, type Page } from "@playwright/test";

/**
 * End-to-end happy path: two users sign up, start a DM, and a message sent by
 * one is received and persisted for the other.
 */

const stamp = Date.now();

const userA = {
  username: `e2ea${stamp}`.slice(0, 20),
  display: "E2E Ada",
};
const userB = {
  username: `e2eb${stamp}`.slice(0, 20),
  display: "E2E Bob",
};

async function signUp(
  page: Page,
  user: { username: string; display: string },
) {
  await page.goto("/signup");
  await page.getByLabel("Display name").fill(user.display);
  await page.getByLabel("Username").fill(user.username);
  await page.getByLabel("Email").fill(`${user.username}@example.com`);
  await page.getByLabel("Password").fill("supersecret123");
  await page.getByRole("button", { name: "Sign up" }).click();
  // Lands on the app shell.
  await expect(page).toHaveURL("/");
}

test("two users exchange a direct message", async ({ browser }) => {
  const contextA = await browser.newContext();
  const contextB = await browser.newContext();
  const pageA = await contextA.newPage();
  const pageB = await contextB.newPage();

  await signUp(pageA, userA);
  await signUp(pageB, userB);

  // A starts a conversation with B and sends a message.
  await pageA.getByRole("button", { name: "New chat" }).click();
  await pageA
    .getByPlaceholder("Search people by name or @username")
    .fill(userB.username);
  await pageA.getByRole("button", { name: new RegExp(userB.display) }).click();
  await expect(pageA).toHaveURL(/\/chat\//);

  const message = `hello-${stamp}`;
  await pageA.getByPlaceholder("Message").fill(message);
  await pageA.getByRole("button", { name: "Send message" }).click();
  // Scope to the chat area so we match the message bubble, not the composer.
  await expect(pageA.locator(".chat-wallpaper").getByText(message)).toBeVisible();

  // B opens the conversation and sees the message persisted.
  await pageB.goto("/");
  await pageB.getByText(userA.display).first().click();
  await expect(pageB.locator(".chat-wallpaper").getByText(message)).toBeVisible();

  await contextA.close();
  await contextB.close();
});
