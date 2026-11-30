import { expect } from "./report.mjs";

const PAGES = ["/", "/programs", "/about", "/faq", "/support-us", "/immigrantinfluencer", "/counts", "/counts/map"];

/** Everything a visitor can do without signing in. Nothing here writes to the database or sends an email. */
export async function publicChecks({ browser, base, step }) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  page.on("pageerror", (error) => errors.push(String(error)));

  for (const path of PAGES) {
    await step(`page ${path} loads`, async () => {
      const response = await page.goto(`${base}${path}`, { waitUntil: "load" });
      expect(response?.ok(), `status ${response?.status()}`);
      expect(errors.length === 0, `script error: ${errors.splice(0).join(" | ").slice(0, 160)}`);
    });
  }

  await step("pins load as packed data", async () => {
    const response = await page.request.get(`${base}/counts/api/pins`);
    expect(response.ok(), `status ${response.status()}`);
    return `${response.headers()["x-pin-count"]} pins`;
  });

  await step("the email address copies itself", async () => {
    await page.context().grantPermissions(["clipboard-read", "clipboard-write"], { origin: base });
    await page.goto(`${base}/faq`, { waitUntil: "load" });
    await page.getByRole("button", { name: /^Copy .+@/ }).first().click();
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied.includes("@"), `clipboard holds "${copied}"`);
  });

  await step("the map invites people to join, centred", async () => {
    await page.goto(`${base}/counts/map`, { waitUntil: "load" });
    const dock = page.getByRole("group", { name: "Join the map" });
    await dock.waitFor({ timeout: 30000 });
    const box = await dock.boundingBox();
    expect(Math.abs(box.x + box.width / 2 - 720) < 4, `dock centre at ${Math.round(box.x + box.width / 2)}`);
  });

  await step("joining opens sign-in on the map", async () => {
    await page.getByRole("button", { name: "Put yourself on the map" }).click();
    await page.getByRole("dialog", { name: "Sign in" }).waitFor({ timeout: 5000 });
  });

  await step("the upload route refuses a request without a robot check", async () => {
    const response = await page.request.post(`${base}/api/videos`, {
      data: { firstName: "E2E", lastName: "Check", email: "delivered@resend.dev", consent: true, file: { name: "a.mp4", type: "video/mp4", size: 1000 } },
    });
    expect([400, 503].includes(response.status()), `status ${response.status()}`);
    return response.status() === 503 ? "uploads are not set up" : "robot check required";
  });

  await page.close();
}
