const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');
const { chromium } = require('playwright');

async function main() {
  const root = path.join(__dirname, '..', '..');
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'claw-skills-e2e-'));
  const profile = path.join(temp, 'profile');
  const extensionPath = path.join(temp, 'extension');
  const calls = [];
  const server = http.createServer((req, res) => {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.end(req.url?.split('?')[0] === '/next' ? '<title>Next view</title><button>Confirm tab</button>' : '<title>Inventory workspace</title><main><h1>Inventory workspace</h1><label>Product<input></label><a href="/next?token=never-retain">Next view</a></main>');
  });
  let context;
  try {
    const items = fs.readFileSync(path.join(root, '.github/release-package-items.txt'), 'utf8').split(/\r?\n/).map(line => line.trim());
    for (const item of items.filter(line => line && !line.startsWith('#'))) {
      fs.cpSync(path.join(root, item), path.join(extensionPath, item), { recursive: true });
    }
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    const site = `http://127.0.0.1:${server.address().port}`;
    context = await chromium.launchPersistentContext(profile, {
      headless: false,
      executablePath: process.env.CLAW_E2E_BROWSER_PATH || undefined,
      args: [`--disable-extensions-except=${extensionPath}`, `--load-extension=${extensionPath}`]
    });
    const worker = await (context.serviceWorkers()[0] || context.waitForEvent('serviceworker'));
    const extension = await worker.evaluate(() => chrome.runtime.getURL('').replace(/\/$/, ''));
    await context.route('https://mock.claw.test/**', async route => {
      const body = route.request().postDataJSON();
      const system = typeof body?.system === 'string' ? body.system : JSON.stringify(body?.system || '');
      const kind = system.includes('Write a reusable browser skill') ? 'skill' : body?.stream ? 'chat' : 'compact';
      calls.push({ kind, body });
      const latest = body?.messages?.findLast(message => message.role === 'user');
      const serialized = JSON.stringify(latest?.content || '');
      const toolInput = body?.stream && !serialized.includes('tool_result') && (serialized.includes('Create an inventory skill') ? { name: 'Inventory starter', prompt: 'Open the inventory and review the listed products.' } : serialized.includes('Edit the built-in creator') ? { id: 'builtin:web-skill-creator', name: '网页技能创建器', prompt: 'Ask about the weekly report before proposing a skill.' } : null);
      const text = kind === 'skill' ? 'Inventory reusable skill\nOpen the inventory and review the listed products.' : kind === 'compact' ? '<summary>Inventory conversation summary</summary>' : 'Inventory reviewed.';
      const message = { id: `msg_${calls.length}`, type: 'message', role: 'assistant', model: 'claude-fixture', content: [{ type: 'text', text }], stop_reason: 'end_turn', stop_sequence: null, usage: { input_tokens: 1000, output_tokens: 20 } };
      const headers = { 'access-control-allow-origin': '*' };
      if (body?.stream) {
        const events = [
          { type: 'message_start', message: { ...message, content: [], stop_reason: null } },
          { type: 'content_block_start', index: 0, content_block: toolInput ? { type: 'tool_use', id: `skill_${calls.length}`, name: 'save_skill', input: {} } : { type: 'text', text: '' } },
          { type: 'content_block_delta', index: 0, delta: toolInput ? { type: 'input_json_delta', partial_json: JSON.stringify(toolInput) } : { type: 'text_delta', text } },
          { type: 'content_block_stop', index: 0 },
          { type: 'message_delta', delta: { stop_reason: toolInput ? 'tool_use' : message.stop_reason, stop_sequence: null }, usage: message.usage },
          { type: 'message_stop' }
        ];
        await route.fulfill({ headers, contentType: 'text/event-stream', body: events.map(event => `event: ${event.type}\ndata: ${JSON.stringify(event)}\n\n`).join('') });
      } else {
        await route.fulfill({ headers, json: message });
      }
    });
    const website = await context.newPage();
    await website.goto(site);
    const tabId = await worker.evaluate(async ({ site }) => {
      await chrome.storage.local.set({
        customProviderConfig: { baseUrl: 'https://mock.claw.test', apiKey: 'fixture-key', defaultModel: 'claude-fixture', format: 'anthropic' },
        preferred_locale: 'zh-CN', browserControlPermissionAccepted: true, githubUpdateAutoCheckEnabled: false
      });
      return (await chrome.tabs.query({})).find(tab => tab.url === `${site}/`).id;
    }, { site });
    const panel = await context.newPage();
    panel.setDefaultTimeout(6000);
    await panel.route('**/github-update-sidepanel.js', route => route.fulfill({ contentType: 'text/javascript', body: '' }));
    const errors = [];
    panel.on('pageerror', error => errors.push(error.message));
    await panel.goto(`${extension}/sidepanel.html?tabId=${tabId}&mode=window`);
    const trigger = panel.locator('.claw-skill-trigger');
    await trigger.waitFor({ timeout: 12000 }).catch(async error => {
      throw new Error(JSON.stringify({ errors, ui: await panel.locator('body').innerText() }), { cause: error });
    });
    const dialog = panel.locator('.claw-skill-popover:popover-open');
    const search = panel.locator('.claw-skill-search');
    const action = key => panel.locator('.claw-skill-item').filter({ hasText: key });
    const recordLabel = /把操作录成技能|Record actions as a skill/;
    const conversationLabel = /把会话存成技能|Save conversation as a skill/;
    const compactLabel = /压缩会话上下文|Compact conversation context/;
    const save = panel.locator('.claw-skill-primary');
    const name = panel.locator('.claw-skill-form input');
    const instructions = panel.locator('.claw-skill-form textarea');
    await trigger.click();
    await dialog.waitFor();
    await panel.setViewportSize({ width: 300, height: 640 });
    await panel.waitForFunction(() => {
      const bounds = document.querySelector('.claw-skill-popover:popover-open')?.getBoundingClientRect();
      return bounds && bounds.left >= 0 && bounds.right <= window.innerWidth && bounds.top >= 0;
    });
    assert.equal(await panel.locator('.claw-skill-section').first().locator('.claw-skill-item').count(), 4);
    assert.equal(await action(compactLabel).isDisabled(), true);
    await search.fill('/page');
    assert.equal(await panel.locator('.claw-skill-item').count(), 1);
    await search.press('ArrowDown');
    await panel.locator('.claw-skill-item:focus').press('Enter');
    const editor = panel.locator('[data-test-id="message-input"]');
    const send = panel.locator('[data-test-id="send-button"]');
    const references = panel.locator('[data-chat-input-container] .claw-skill-reference');
    await references.first().waitFor();
    assert.equal((await editor.innerText()).trim(), '');
    await editor.fill('Create an inventory skill');
    await send.click();
    await save.waitFor();
    assert.match(await instructions.inputValue(), /review the listed products/);
    assert.ok(calls.find(call => call.body.tools?.some(tool => tool.name === 'save_skill')));
    assert.ok(calls.some(call => JSON.stringify(call.body.messages).includes('Help the user create a reusable skill')));
    await panel.getByRole('button', { name: /登记为内置技能|Register as a built-in skill/ }).click();
    await save.click();
    await action('Inventory starter').click();
    await references.filter({ hasText: 'Inventory starter' }).waitFor();
    assert.equal((await editor.innerText()).trim(), '');
    await editor.fill('Edit the built-in creator');
    await send.click();
    await save.waitFor();
    assert.match(await instructions.inputValue(), /weekly report/);
    await save.click();
    await action('Inventory starter').waitFor();
    await trigger.click();
    await trigger.click();
    await action(recordLabel).click();
    await trigger.locator('svg').waitFor();
    await panel.waitForFunction(() => document.querySelector('.claw-skill-trigger')?.dataset.recording === 'true');
    await website.getByRole('textbox').fill('do not record this value');
    await website.getByRole('link', { name: 'Next view' }).click();
    await website.waitForURL('**/next?*');
    await website.waitForLoadState('load');
    await worker.evaluate(async tabId => {
      for (let count = 0; count < 30; count++) {
        const [injected] = await chrome.scripting.executeScript({ target: { tabId }, func: () => Boolean(globalThis.__clawSkillRecorder) });
        if (injected.result) return;
        await new Promise(resolve => setTimeout(resolve, 100));
      }
      throw new Error('Recorder was not injected after navigation');
    }, tabId);
    await website.bringToFront();
    await website.getByRole('button', { name: 'Confirm tab' }).click();
    await panel.locator('.claw-skill-step-image').first().waitFor();
    await panel.bringToFront();
    await panel.locator('.claw-skill-workbench-actions .claw-skill-primary').click();
    await instructions.waitFor();
    const recorded = calls.find(call => call.body.messages[0]?.content?.[0]?.text?.includes('"sourceType":"recording"'));
    const captured = recorded.body.messages[0].content;
    const steps = captured[0].text;
    assert.match(steps, /Product/);
    assert.match(steps, /\/next/);
    assert.match(steps, /Confirm tab/);
    assert.doesNotMatch(steps, /never-retain|do not record this value/);
    assert.ok(captured.some(block => block.type === 'image'));
    await panel.locator('.claw-skill-step-copy input').last().fill('Confirm inventory');
    await name.fill('Inventory recording');
    await save.click();
    await action('Inventory recording').waitFor();
    await trigger.click();
    await editor.fill('Review this inventory');
    await panel.locator('[data-test-id="send-button"]').click();
    await panel.getByText('Inventory reviewed.', { exact: true }).last().waitFor();
    await trigger.waitFor({ state: 'visible' });
    await panel.waitForFunction(() => !document.querySelector('.claw-skill-trigger')?.disabled);
    await trigger.click();
    await action(conversationLabel).click();
    await instructions.waitFor();
    assert.match(JSON.stringify(calls.filter(call => call.kind === 'skill').at(-1).body), /Review this inventory/);
    await name.fill('Inventory conversation');
    await save.click();
    await action('Inventory conversation').waitFor();
    await editor.fill('Keep this draft');
    await trigger.click();
    await action(compactLabel).click();
    await panel.getByText(/^(Conversation compacted|对话已压缩|會話已壓縮|對話已壓縮)$/).first().waitFor().catch(async error => {
      throw new Error(JSON.stringify({ errors, calls: calls.map(call => call.kind), ui: await panel.locator('body').innerText() }), { cause: error });
    });
    assert.match(await editor.innerText(), /Keep this draft/);
    await panel.reload();
    await panel.locator('.claw-skill-reference').filter({ hasText: 'Inventory starter' }).last().waitFor();
    await trigger.click();
    for (const skill of ['Inventory starter', 'Inventory recording', 'Inventory conversation']) await action(skill).waitFor();
    await panel.waitForFunction(async () => {
      const key = globalThis.__CP_CONTRACT__.workflows.STORAGE_KEY;
      const entries = (await chrome.storage.local.get(key))[key]?.workflows || [];
      const overrides = (await chrome.storage.local.get(globalThis.__CP_CONTRACT__.workflows.BUILTIN_OVERRIDES_STORAGE_KEY))[globalThis.__CP_CONTRACT__.workflows.BUILTIN_OVERRIDES_STORAGE_KEY];
      return overrides?.['web-skill-creator']?.prompt?.includes('weekly report') && Object.values(overrides || {}).some(entry => entry.label === 'Inventory starter') && ['Inventory recording', 'Inventory conversation'].every(name => entries.some(entry => entry.label === name));
    });
    await panel.getByRole('button', { name: /(?:Edit|编辑) Inventory recording/ }).click();
    await panel.locator('.claw-skill-workbench[data-phase="review"] .claw-skill-step-image').first().waitFor();
    assert.equal(await panel.locator('.claw-skill-step-copy input').last().inputValue(), 'Confirm inventory');
    assert.equal(await panel.getByRole('button', { name: /Teach Claw/i }).count(), 0);
    const options = await context.newPage();
    options.on('pageerror', error => errors.push(error.message));
    await options.goto(`${extension}/options.html#permissions?requestMicrophone=true`);
    await options.getByText(/Permission settings|权限设置/).first().waitFor();
    assert.doesNotMatch(await options.locator('body').innerText(), /Microphone|麦克风|麥克風/i);
    assert.deepEqual(errors, []);
  } finally {
    await context?.close();
    await new Promise(resolve => server.close(resolve));
    fs.rmSync(temp, { recursive: true, force: true });
  }
}

main().then(() => console.log('sidepanel skills e2e passed')).catch(error => {
  console.error(error);
  process.exitCode = 1;
});
