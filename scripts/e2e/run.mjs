/**
 * End-to-end test of the website and the map, run against a real deployment.
 *
 *   npm run e2e                                   the live site
 *   E2E_BASE_URL=http://localhost:3000 npm run e2e   a local server
 *
 * Without SUPABASE_SERVICE_ROLE_KEY it runs only the signed-out checks, which
 * write nothing. With the key (in .env.local, never on the command line) it
 * also makes two throwaway accounts on Resend's test inbox, signs each in
 * through a generated sign-in link, places both tags, posts a gathering, sends
 * a message from one to the other, and deletes both accounts at the end.
 *
 * Steps that need a person stay manual: reading a real sign-in email, the robot
 * check on the video form, and the moderation queue.
 */
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium } from "playwright-core";
import { PEOPLE, adminClient, createTestUser, pinCountFor, removeTestUser, signInLink } from "./accounts.mjs";
import { openPersonCard, placeTag, postGathering, removeOwnTag, sendMessage, signIn } from "./map.mjs";
import { publicChecks } from "./public.mjs";
import { createReport, expect } from "./report.mjs";

const BASE = (process.env.E2E_BASE_URL ?? "https://kanazawa-map-ten.vercel.app").replace(/\/+$/, "");

/** Two cities far apart, where neither tag joins a group with the other. */
const PLACES = {
  a: { latitude: 41.8781, longitude: -87.6298 },
  b: { latitude: 33.749, longitude: -84.388 },
};

function launch() {
  const executablePath = process.env.E2E_CHROME;
  return chromium.launch({
    ...(executablePath ? { executablePath } : { channel: "chrome" }),
    headless: process.env.E2E_HEADED !== "1",
    args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
  });
}

/** On a failure, keeps a picture of the screen in the system's temporary folder and says where. */
async function withScreenshot(page, name, run) {
  try {
    return await run();
  } catch (cause) {
    const path = join(tmpdir(), `nikkei-e2e-${name}.png`);
    await page.screenshot({ path }).catch(() => {});
    cause.message = `${cause.message}\nscreenshot: ${path}`;
    throw cause;
  }
}

function personContext(browser, where) {
  return browser.newContext({ viewport: { width: 1280, height: 860 }, geolocation: where, permissions: ["geolocation"] });
}

async function freshAccounts(admin, step) {
  const users = {};
  await step("old test accounts are cleared", async () => {
    const removed = [];
    for (const person of Object.values(PEOPLE)) if (await removeTestUser(admin, person.email)) removed.push(person.email);
    return removed.length ? `removed ${removed.length}` : "none left over";
  });
  for (const [key, person] of Object.entries(PEOPLE)) {
    await step(`test account ${key.toUpperCase()} is made`, async () => {
      users[key] = await createTestUser(admin, person.email);
    });
  }
  return users;
}

async function personJourney({ browser, admin, step, key, extra }) {
  const person = PEOPLE[key];
  const context = await personContext(browser, PLACES[key]);
  let page = null;
  const label = key.toUpperCase();
  await step(`${label}: the sign-in link lands on the map, ready to place a tag`, async () => {
    page = await signIn(context, await signInLink(admin, person.email, `${BASE}/counts/map?place=1`));
  });
  if (page) await step(`${label}: places a tag`, () => withScreenshot(page, `${key}-place`, () => placeTag(page, person.name)));
  if (page && extra) await extra(page);
  return { context, page };
}

async function pinCountNow() {
  const response = await fetch(`${BASE}/counts/api/pins`);
  return Number(response.headers.get("x-pin-count"));
}

async function signedInChecks({ browser, admin, step }) {
  const before = await pinCountNow();
  const users = await freshAccounts(admin, step);
  if (!users.a || !users.b) return;

  const a = await personJourney({
    browser, admin, step, key: "a",
    extra: (page) => step("A: posts a gathering", () => postGathering(page)),
  });
  const b = await personJourney({
    browser, admin, step, key: "b",
    extra: async (page) => {
      const opened = await step("B: opens A's card on the map", () => openPersonCard(page, PEOPLE.a.name));
      if (opened) await step("B: sends A a message", () => sendMessage(page, PEOPLE.a.name));
    },
  });

  await step("the pin list shows both new tags at once", async () => {
    const now = await pinCountNow();
    expect(now === before + 2, `${now} pins, expected ${before + 2}`);
  });
  await step("both tags are in the database", async () => {
    const counts = [await pinCountFor(admin, users.a.id), await pinCountFor(admin, users.b.id)];
    expect(counts.every((count) => count === 1), `pins: ${counts.join(", ")}`);
  });

  for (const [key, person] of [["A", a], ["B", b]]) {
    if (person.page) await step(`${key}: takes their own tag down`, () => removeOwnTag(person.page));
  }
  await step("the pin list drops both tags at once", async () => {
    const left = await pinCountNow();
    expect(left === before, `${left} pins, expected ${before}`);
  });

  await a.context.close();
  await b.context.close();
  await step("test accounts are deleted, with their tags", async () => {
    for (const person of Object.values(PEOPLE)) await removeTestUser(admin, person.email);
    expect((await pinCountFor(admin, users.a.id)) + (await pinCountFor(admin, users.b.id)) === 0, "tags were left behind");
  });
}

const report = createReport();
console.log(`End-to-end test of ${BASE}\n`);
const browser = await launch();
try {
  await publicChecks({ browser, base: BASE, step: report.step });
  const admin = adminClient();
  if (admin) await signedInChecks({ browser, admin, step: report.step });
  else report.skip("signed-in checks", "set SUPABASE_SERVICE_ROLE_KEY in .env.local to run them");
} finally {
  await browser.close();
}
console.log(report.failed() ? `\n${report.failed()} failed` : "\nAll passed");
process.exitCode = report.failed() ? 1 : 0;
