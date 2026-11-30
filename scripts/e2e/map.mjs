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
  await chooseChip(page, "Lived in Japan");
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByLabel("Name", { exact: true }).fill(name);
  // The city comes back from a lookup; "Next" before it lands does nothing.
  await page.getByRole("radio").first().waitFor({ timeout: 20000 });
  const next = page.getByRole("button", { name: "Next" });
  await expectEnabled(next);
  await next.click();
  await page.getByRole("group", { name: "Your interests" }).waitFor({ timeout: 15000 });
  await chooseChip(page, "Food and cooking");
  await page.getByRole("button", { name: "Add me to the map" }).click();
  await page.getByRole("heading", { name: "You are on the map" }).waitFor({ timeout: 20000 });
  await page.getByRole("button", { name: "Look around" }).click();
  await page.getByRole("button", { name: "Your pin" }).waitFor({ timeout: 10000 });
}

/** Choices are chips over a hidden checkbox, so the test clicks the chip a person sees. */
async function chooseChip(page, label) {
  await page.locator("label").filter({ hasText: new RegExp(`^${label}$`) }).click();
  expect(await page.getByRole("checkbox", { name: label }).isChecked(), `${label} did not become selected`);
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
 * pin. A new tag clears the pin cache, so it should be there on the first load;
 * the test allows one more reload before calling it a failure, and says how
 * long the tag took to appear. A group in the way is opened until the person's
 * own button shows.
 */
export async function openPersonCard(page, name, { tries = 2 } = {}) {
  const started = Date.now();
  for (let attempt = 1; attempt <= tries; attempt += 1) {
    await page.goto(page.url().split("?")[0], { waitUntil: "load" });
    if (await reachPerson(page, name)) return `found on load ${attempt}, after ${Math.round((Date.now() - started) / 1000)} s`;
  }
  throw new Error(`${name} was not on the map after ${tries} loads`);
}

/** Zooms the map out one step from the keyboard, the way a person using only a keyboard would. */
async function zoomOut(page) {
  await page.locator(".maplibregl-canvas").focus();
  await page.keyboard.press("-");
}

/**
 * The map opens on the signed-in person's own area, so somebody in another
 * city is out of view at first. The map zooms out a step at a time until the
 * person, or a group holding them, is in view.
 */
async function reachPerson(page, name) {
  for (let round = 0; round < 12; round += 1) {
    await page.waitForTimeout(3500);
    const person = page.getByRole("button", { name: new RegExp(name) });
    if (await person.count()) {
      await person.first().focus();
      await page.keyboard.press("Enter");
      await page.getByRole("heading", { name }).waitFor({ timeout: 10000 });
      return true;
    }
    const groups = page.getByRole("button", { name: /^Open this group of/ });
    if (await groups.count()) {
      await groups.first().focus();
      await page.keyboard.press("Enter");
    } else {
      await zoomOut(page);
    }
  }
  return false;
}

export async function sendMessage(page, name) {
  await page.getByRole("button", { name: `Message ${name}` }).click();
  await page.getByLabel(`Your message to ${name}`).fill("Hello from the end-to-end test. Please ignore.");
  await page.getByRole("button", { name: "Send message" }).click();
  await page.getByText(/^Sent\./).waitFor({ timeout: 15000 });
}

/** Takes the person's tag down the way they would, which also clears the pin cache for everyone. */
export async function removeOwnTag(page) {
  // An open card hides the dock, so close whatever is open first.
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Your pin" }).click();
  await page.getByRole("button", { name: "Take myself off the map" }).click();
  await page.getByRole("button", { name: "Remove my pin" }).click();
  await page.getByRole("button", { name: "Put yourself on the map" }).or(page.getByRole("button", { name: "Place your tag" })).first().waitFor({ timeout: 15000 });
}
