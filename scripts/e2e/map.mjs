import { expect } from "./report.mjs";

/** Signs a person in through a generated sign-in link and checks they land ready to place a tag. */
export async function signIn(context, link) {
  const page = await context.newPage();
  await page.goto(link, { waitUntil: "load" });
  await page.getByRole("button", { name: "Place my tag here" }).waitFor({ timeout: 45000 });
  return page;
}

/** Walks the add-your-tag steps from "Place my tag here" to "You are on the map". */
export async function placeTag(page, name) {
  await page.getByRole("button", { name: "Find me" }).click();
  await page.waitForTimeout(4000);
  await page.getByRole("button", { name: "Place my tag here" }).click();
  await page.getByRole("checkbox", { name: "Lived in Japan" }).check();
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByLabel("Name", { exact: true }).fill(name);
  const next = page.getByRole("button", { name: "Next" });
  await expectEnabled(next);
  await next.click();
  await page.getByRole("checkbox", { name: "Food and cooking" }).check();
  await page.getByRole("button", { name: "Add me to the map" }).click();
  await page.getByRole("heading", { name: "You are on the map" }).waitFor({ timeout: 20000 });
  await page.getByRole("button", { name: "Look around" }).click();
  await page.getByRole("button", { name: "Your pin" }).waitFor({ timeout: 10000 });
}

async function expectEnabled(button) {
  for (let tries = 0; tries < 30; tries += 1) {
    if (await button.isEnabled()) return;
    await button.page().waitForTimeout(500);
  }
  throw new Error("the Next button never became available");
}

export async function postGathering(page) {
  await page.getByRole("button", { name: "Post a gathering" }).click();
  await page.getByRole("button", { name: "This spot" }).click();
  await page.getByLabel("What it is").fill("E2E test gathering");
  await page.getByLabel("Where to find you").fill("Test location");
  await page.getByRole("button", { name: "Post it" }).click();
  await page.getByRole("button", { name: "Done" }).click({ timeout: 15000 });
}

/**
 * Opens another person's card through the invisible keyboard buttons over each
 * pin. A group in the way is opened until the person's own button shows.
 */
export async function openPersonCard(page, name) {
  await page.goto(page.url().split("?")[0], { waitUntil: "load" });
  for (let round = 0; round < 6; round += 1) {
    await page.waitForTimeout(3500);
    const person = page.getByRole("button", { name: new RegExp(name) });
    if (await person.count()) {
      await person.first().focus();
      await page.keyboard.press("Enter");
      await page.getByRole("heading", { name }).waitFor({ timeout: 10000 });
      return;
    }
    const groups = page.getByRole("button", { name: /^Open this group of/ });
    expect(await groups.count(), `${name} is not on the map in view`);
    await groups.first().focus();
    await page.keyboard.press("Enter");
  }
  throw new Error(`could not reach ${name}'s tag`);
}

export async function sendMessage(page, name) {
  await page.getByRole("button", { name: `Message ${name}` }).click();
  await page.getByLabel(`Your message to ${name}`).fill("Hello from the end-to-end test. Please ignore.");
  await page.getByRole("button", { name: "Send message" }).click();
  await page.getByText(/^Sent\./).waitFor({ timeout: 15000 });
}
