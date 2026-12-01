// 通用 headless 校验：加载扩展 dist 并打开某页面，收集 console error / pageerror / 正文。
// 用法: node tools/headless-check.mjs <distDir> <pagePath> [expectSubstr]
import { chromium } from "playwright";
import path from "node:path";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";

const distDir = path.resolve(process.argv[2] || "dist");
const pagePath = process.argv[3] || "options.html";
const expect = process.argv[4] || "";

function extIdFromKey() {
  try {
    const m = JSON.parse(fs.readFileSync(path.join(distDir, "manifest.json"), "utf8"));
    const der = Buffer.from(m.key, "base64");
    const h = crypto.createHash("sha256").update(der).digest("hex").slice(0, 32);
    return [...h].map((c) => String.fromCharCode(97 + parseInt(c, 16))).join("");
  } catch { return null; }
}

const userDir = path.join(".vite-build", "tmp", "hl-" + Date.now());
const ctx = await chromium.launchPersistentContext(userDir, {
  headless: true,
  executablePath: process.env.HL_CHROME || os.homedir() + "/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome",
  args: [
    `--disable-extensions-except=${distDir}`,
    `--load-extension=${distDir}`,
    "--no-sandbox",
  ],
});

let id = null;
try {
  let [sw] = ctx.serviceWorkers();
  if (!sw) sw = await ctx.waitForEvent("serviceworker", { timeout: 8000 });
  if (sw) id = new URL(sw.url()).host;
} catch {}
if (!id) id = extIdFromKey();

const page = await ctx.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push("pageerror: " + String(e)));
page.on("console", (m) => { if (m.type() === "error") errors.push("console.error: " + m.text()); });

let gotoErr = null;
try {
  await page.goto(`chrome-extension://${id}/${pagePath}`, { timeout: 15000 });
  await page.waitForTimeout(3500);
} catch (e) { gotoErr = String(e); }
const text = await page.evaluate(() => document.body ? document.body.innerText : "").catch(() => "");
const result = {
  id, pagePath, gotoErr,
  errCount: errors.length,
  errors: errors.slice(0, 8),
  textLen: text.length,
  head: text.slice(0, 200).replace(/\s+/g, " "),
  expect: expect ? text.includes(expect) : null,
};
console.log(JSON.stringify(result, null, 2));
await ctx.close();
