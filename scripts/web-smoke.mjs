import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { execFileSync } from "node:child_process";

const browser = await chromium.launch();
const dir = mkdtempSync(join(tmpdir(), "context-web-"));
try {
  const path = join(dir, "report.html");
  execFileSync(process.execPath, ["dist/cli/index.js", "ui", "--out", path]);
  const page = await browser.newPage({
    viewport: { width: 1360, height: 930 },
    offline: true,
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(pathToFileURL(path).href);
  await page.getByRole("button", { name: /^src · .*Open folder/ }).waitFor();
  if (process.env.SCREENSHOT)
    await page.screenshot({ path: process.env.SCREENSHOT });
  await page.getByRole("button", { name: /^src · .*Open folder/ }).click();
  await page.getByRole("button", { name: "Clear folder" }).click();
  assert.equal(await page.getByLabel("Include src/tree.ts").isChecked(), false);
  await page.getByLabel("Search paths").fill("src/tree.ts");
  assert.equal(await page.locator("tbody tr").count(), 1);
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: /Download/ }).click();
  assert.equal((await download).suggestedFilename(), "context.xml");
  await page.setViewportSize({ width: 390, height: 844 });
  assert.equal(
    await page.evaluate(() => document.documentElement.scrollWidth),
    390,
  );
  assert.deepEqual(errors, []);
  console.log(
    "Offline navigation, selection, search, download and mobile width passed.",
  );
} finally {
  await browser.close();
  rmSync(dir, { force: true, recursive: true });
}
