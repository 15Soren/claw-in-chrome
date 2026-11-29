const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { chromium } = require("playwright");

const repoRoot = path.join(__dirname, "..", "..");
const bundlePath = path.join("assets", "sidepanel-BoLm9pmH.js");

function prepareExtension(extensionPath) {
  const items = fs.readFileSync(path.join(repoRoot, ".github/release-package-items.txt"), "utf8")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#"));
  for (const item of items) {
    fs.cpSync(path.join(repoRoot, item), path.join(extensionPath, item), { recursive: true });
  }
  const target = path.join(extensionPath, bundlePath);
  const source = fs.readFileSync(target, "utf8").replace("children: l.jsx(o1, {})", "children: l.jsx(TimelineFixture, {})");
  assert.ok(source.includes("children: l.jsx(TimelineFixture, {})"));
  fs.writeFileSync(target, `${source}
function TimelineFixture() {
  const [messages, setMessages] = a.useState([]);
  const [running, setRunning] = a.useState(true);
  const context = __cpSidepanelBuildToolRenderContext(messages);
  globalThis.renderTimelineFixture = (messages, running) => {
    setMessages(messages);
    setRunning(running);
  };
  return l.jsx(__cpSidepanelRenderActiveToolTimeline, {
    messages,
    allMessages: messages,
    renderContext: context,
    startIndex: 0,
    endIndex: messages.length - 1,
    allMessagesLength: messages.length,
    isStreaming: running,
    isAgentRunning: running
  });
}
`);
}

function tool(id, name) {
  return { type: "tool_use", id, name, input: {} };
}

function result(id, text) {
  return { type: "tool_result", tool_use_id: id, content: text };
}

async function testToolTimeline() {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "claw-timeline-e2e-"));
  let context;
  try {
    const extensionPath = path.join(tempDir, "extension");
    prepareExtension(extensionPath);
    const manifest = JSON.parse(fs.readFileSync(path.join(extensionPath, "manifest.json"), "utf8"));
    const id = crypto.createHash("sha256").update(Buffer.from(manifest.key, "base64"))
      .digest("hex").slice(0, 32).replace(/./g, (char) => String.fromCharCode(97 + parseInt(char, 16)));
    context = await chromium.launchPersistentContext(path.join(tempDir, "profile"), {
      headless: false,
      executablePath: process.env.CLAW_E2E_BROWSER_PATH || undefined,
      locale: "en-US",
      viewport: { width: 390, height: 780 },
      args: [`--disable-extensions-except=${extensionPath}`, `--load-extension=${extensionPath}`]
    });
    const page = await context.newPage();
    const pageErrors = [];
    page.on("pageerror", (error) => pageErrors.push(error.message));
    await page.goto(`chrome-extension://${id}/sidepanel.html`);
    await page.waitForFunction(() => typeof globalThis.renderTimelineFixture === "function");
    const messages = [
      { role: "assistant", content: [tool("early-read", "get_page_text")] },
      { role: "user", content: [result("early-read", "First page result")] },
      { role: "assistant", content: [tool("answer", "turn_answer_start"), tool("late-read", "get_page_text"), tool("js-1", "javascript_tool")] },
      { role: "user", content: [result("late-read", "Second page result"), result("js-1", "First script result")] },
      { role: "assistant", content: [tool("js-2", "javascript_tool")] }
    ];
    await page.evaluate((messages) => globalThis.renderTimelineFixture(messages, true), messages);

    const readRows = page.getByRole("button", { name: "Extract page text", exact: true });
    const scriptRows = page.getByRole("button", { name: "Execute JavaScript", exact: true });
    const scriptCards = scriptRows.and(page.locator("[aria-expanded]"));
    const scriptDetails = scriptRows.and(page.locator(":not([aria-expanded])"));
    await scriptRows.nth(1).waitFor();
    assert.equal(await readRows.count(), 2);
    assert.equal(await scriptRows.count(), 2);
    const rows = await Promise.all([readRows.nth(0), readRows.nth(1), scriptRows.nth(0), scriptRows.nth(1)]
      .map((row) => row.boundingBox()));
    for (let index = 1; index < rows.length; index += 1) {
      assert.ok(rows[index].y >= rows[index - 1].y + rows[index - 1].height, "tool rows must not overlap");
    }
    await scriptCards.nth(1).click();
    await page.getByText("Executing...", { exact: true }).waitFor();
    await scriptCards.first().click();
    await scriptDetails.click();
    await page.getByText("First script result", { exact: true }).waitFor();
    assert.equal(await page.getByText(/^Tool:\s+(get_page_text|javascript_tool)$/).count(), 0);

    messages.push(
      { role: "user", content: [result("js-2", "Second script result")] },
      { role: "assistant", content: [{ type: "text", text: "Final timeline answer" }], stop_reason: "end_turn" }
    );
    await page.evaluate((messages) => globalThis.renderTimelineFixture(messages, false), messages);
    await page.getByText("Final timeline answer", { exact: true }).waitFor();
    const summary = page.getByRole("button", { name: "1 step", exact: true });
    await summary.click();
    await readRows.first().waitFor();
    assert.ok((await readRows.first().boundingBox()).y < (await readRows.nth(1).boundingBox()).y);
    assert.equal(await readRows.count(), 2);
    assert.equal(await scriptCards.count(), 2);
    await scriptDetails.nth(1).click();
    await page.getByText("Second script result", { exact: true }).waitFor();
    assert.equal(await page.getByText(/^Tool:\s+(get_page_text|javascript_tool)$/).count(), 0);
    assert.deepEqual(pageErrors, []);
  } finally {
    try {
      await context?.close();
    } finally {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  }
}

testToolTimeline().then(() => {
  console.log("sidepanel tool timeline e2e test passed");
}).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
