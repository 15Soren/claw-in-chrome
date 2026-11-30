const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');
const { chromium } = require('playwright');

async function main() {
  const root = path.join(__dirname, '..', '..');
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'claw-skills-e2e-'));
  const extensionPath = path.join(temp, 'extension');
  const calls = [], errors = [];
  let summaryAttempts = 0, context;
  const server = http.createServer((req, res) => {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.end(`<!doctype html><title>Sub2API key fixture</title><style>body{font:18px sans-serif;margin:60px;background:#eef2f5}main{padding:32px;background:white}button,input,select{font:inherit;margin:12px;padding:10px}dialog{width:500px}label{display:block}</style><main><h1>API 密钥</h1><p>为应用创建指定厂商与分组的 API 密钥。</p><button id="start">创建密钥</button><p id="result"></p><button id="unrelated">不应录制的操作</button></main><dialog id="form"><h2>创建 API 密钥</h2><label>名称<input id="key-name"></label><label>厂商<select id="vendor"><option>选择厂商</option><option>OpenAI</option></select></label><label>分组<button id="groups">选择分组</button></label><div id="options" hidden><button id="group">GPT Plus号池</button></div><label>密码<input type="password" id="password"></label><button id="create">创建</button><button id="cancel">取消</button></dialog><script>start.onclick=()=>form.showModal();groups.onclick=()=>options.hidden=false;group.onclick=()=>{groups.textContent='GPT Plus号池';options.hidden=true};create.onclick=()=>{form.close();result.textContent='创建成功'};cancel.onclick=()=>form.close();</script>`);
  });
  try {
    for (const item of fs.readFileSync(path.join(root, '.github/release-package-items.txt'), 'utf8').split(/\r?\n/).map(line => line.trim()).filter(line => line && !line.startsWith('#'))) fs.cpSync(path.join(root, item), path.join(extensionPath, item), { recursive: true });
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    const site = `http://127.0.0.1:${server.address().port}`;
    context = await chromium.launchPersistentContext(path.join(temp, 'profile'), { headless: false, executablePath: process.env.CLAW_E2E_BROWSER_PATH || undefined, args: [`--disable-extensions-except=${extensionPath}`, `--load-extension=${extensionPath}`] });
    const worker = context.serviceWorkers()[0] || await context.waitForEvent('serviceworker');
    const extension = await worker.evaluate(() => chrome.runtime.getURL('').replace(/\/$/, ''));
    await context.route('https://mock.claw.test/**', async route => {
      const body = route.request().postDataJSON();
      const system = typeof body.system === 'string' ? body.system : JSON.stringify(body.system || '');
      const kind = body.tools?.some(tool => tool.name === 'emit_skill') ? 'distill' : system.includes('<description>这一步') ? 'step' : system.includes('干净路径') ? 'conversation' : body.stream ? 'chat' : 'compact';
      calls.push({ kind, body });
      let content, stop = 'end_turn';
      if (kind === 'distill') {
        summaryAttempts++;
        if (summaryAttempts === 1) { await route.fulfill({ status: 400, json: { error: { type: 'invalid_request_error', message: 'fixture rejects multimodal summary' } } }); return; }
        const source = JSON.parse(body.messages[0].content[0].text).source;
        const ids = source.map(step => step.id);
        content = [{ type: 'tool_use', id: 'emit', name: 'emit_skill', input: { name: '新建 API 密钥', description: '在控制台创建指定名称、厂商和分组的密钥。', prompt: '在 API 密钥页创建 {{key_name}}，选择 {{vendor}} 和 {{group_name}}，保持高级设置默认，提交并确认创建成功。', inputs: [{ name: 'key_name', label: '密钥名称', default: '111' }, { name: 'vendor', label: '厂商', default: 'OpenAI' }, { name: 'group_name', label: '分组', default: 'GPT Plus号池' }], steps: [{ instruction: '在 API 密钥页为应用新建密钥。', sourceStepIds: ids.slice(0, 1) }, { instruction: '点击创建密钥，打开弹窗。', sourceStepIds: ids.slice(1, 2) }, { instruction: '名称设为 {{key_name}}，厂商选 {{vendor}}，分组选 {{group_name}}。', sourceStepIds: ids.slice(2, -1) }, { instruction: '保持其他设置默认。' }, { instruction: '提交创建并确认成功提示。', sourceStepIds: ids.slice(-1) }], notes: '需要登录并具备创建权限；创建操作会真实生成密钥。' } }]; stop = 'tool_use';
      } else if (kind === 'step') {
        const evidence = JSON.parse(body.messages[0].content[0].text);
        content = [{ type: 'text', text: `<description>${evidence.action === 'edit' ? `在“${evidence.labelHint}”中输入“${evidence.value || ''}”` : `操作“${evidence.labelHint}”控件`}。</description>` }];
      } else if (kind === 'conversation') content = [{ type: 'text', text: '<name>会话密钥技能</name><description>管理应用密钥。</description><task>从密钥页开始，创建指定应用的密钥并确认结果。</task><notes>需要登录。</notes>' }];
      else if (kind === 'compact') content = [{ type: 'text', text: '<summary>保留创建密钥的要求和参数。</summary>' }];
      else {
        const serialized = JSON.stringify(body.messages.at(-1)?.content || '');
        const propose = !serialized.includes('tool_result') && serialized.includes('Create an inventory skill');
        const requested = serialized.includes('Run saved inventory');
        const planApproved = serialized.includes('User has approved your plan');
        const plan = requested && !serialized.includes('tool_result');
        const runRecipe = planApproved;
        content = plan ? [{ type: 'tool_use', id: 'plan', name: 'update_plan', input: { domains: ['127.0.0.1'], approach: ['Run the verified inventory recipe once.'] } }] : runRecipe ? [{ type: 'tool_use', id: 'run', name: 'run_saved_skill', input: { name: 'Inventory starter', args: {} } }] : propose ? [{ type: 'tool_use', id: 'save', name: 'save_skill', input: { name: 'Inventory starter', description: 'Review inventory', body: 'Open the inventory and review products.', recipe: { entry_url: `${site}/`, script: 'document.body.dataset.recipeRan = "yes"; return { title: document.title };', params: [] } } }] : [{ type: 'text', text: 'Inventory reviewed.' }];
        stop = propose || plan || runRecipe ? 'tool_use' : 'end_turn';
      }
      const message = { id: `msg_${calls.length}`, type: 'message', role: 'assistant', model: 'claude-fixture', content, stop_reason: stop, stop_sequence: null, usage: { input_tokens: 1000, output_tokens: 100 } };
      if (body.stream) {
        const block = content[0];
        const events = [{ type: 'message_start', message: { ...message, content: [], stop_reason: null } }, { type: 'content_block_start', index: 0, content_block: block.type === 'tool_use' ? { ...block, input: {} } : { type: 'text', text: '' } }, { type: 'content_block_delta', index: 0, delta: block.type === 'tool_use' ? { type: 'input_json_delta', partial_json: JSON.stringify(block.input) } : { type: 'text_delta', text: block.text } }, { type: 'content_block_stop', index: 0 }, { type: 'message_delta', delta: { stop_reason: stop, stop_sequence: null }, usage: message.usage }, { type: 'message_stop' }];
        await route.fulfill({ contentType: 'text/event-stream', body: events.map(event => `event: ${event.type}\ndata: ${JSON.stringify(event)}\n\n`).join('') });
      } else await route.fulfill({ json: message });
    });
    const website = await context.newPage(); await website.goto(site);
    const tabId = await worker.evaluate(async site => {
      await chrome.storage.local.set({ customProviderConfig: { baseUrl: 'https://mock.claw.test', apiKey: 'fixture-key', defaultModel: 'claude-fixture', format: 'anthropic' }, preferred_locale: 'zh-CN', browserControlPermissionAccepted: true, githubUpdateAutoCheckEnabled: false, savedPrompts: [{ id: 'legacy-fixture', command: 'Legacy shortcut', prompt: 'Review inventory', createdAt: Date.now() }] });
      return (await chrome.tabs.query({})).find(tab => tab.url === `${site}/`).id;
    }, site);
    const panel = await context.newPage(); panel.setDefaultTimeout(10000);
    panel.on('pageerror', error => errors.push(error.message));
    await panel.route('**/github-update-sidepanel.js', route => route.fulfill({ contentType: 'text/javascript', body: '' }));
    await panel.goto(`${extension}/sidepanel.html?tabId=${tabId}&mode=window`);
    const trigger = panel.locator('.claw-skill-trigger'); await trigger.waitFor({ timeout: 15000 });
    const action = text => panel.locator('.claw-skill-item').filter({ hasText: text });
    const workspace = panel.locator('.claw-skill-workspace:popover-open');
    const save = panel.locator('.claw-skill-primary');
    const editor = panel.locator('[data-test-id="message-input"]');
    await trigger.click(); assert.equal(await panel.locator('.claw-skill-section').first().locator('.claw-skill-item').count(), 4);
    assert.equal(await action(/压缩会话上下文|Compact conversation/).isDisabled(), true);
    await panel.keyboard.press('Escape');
    await editor.fill('/web-skill');
    await panel.getByRole('button', { name: /把网页变成技能|Turn page into skill/ }).last().click();
    await panel.locator('.claw-skill-reference').first().waitFor();
    await panel.waitForFunction(() => !document.querySelector('[data-test-id="message-input"]')?.innerText.trim());
    await editor.fill('Create an inventory skill'); await panel.locator('[data-test-id="send-button"]').click();
    await workspace.waitFor(); await panel.locator('.claw-skill-form textarea').first().waitFor();
    assert.ok(calls.some(call => JSON.stringify(call.body.messages).includes('VERIFY a concrete recipe')));
    await panel.getByRole('button', { name: /登记为内置技能|Register as a built-in/ }).click(); await save.click();
    await action('Inventory starter').waitFor();
    await trigger.click();
    await editor.fill('Run saved inventory'); await panel.locator('[data-test-id="send-button"]').click();
    await panel.getByRole('button', { name: /批准计划|Approve plan/i }).first().click();
    await website.waitForFunction(() => document.body.dataset.recipeRan === 'yes');
    await panel.waitForFunction(() => !document.querySelector('.claw-skill-trigger')?.disabled);
    await trigger.click();
    await action(/把操作录成技能|Record actions as/).click();
    await panel.waitForFunction(() => document.querySelector('.claw-skill-trigger')?.dataset.recording === 'true');
    await website.bringToFront(); await website.getByRole('button', { name: '创建密钥', exact: true }).click();
    await website.locator('#key-name').fill('111'); await website.locator('#vendor').focus(); await website.locator('#vendor').press('o'); await website.locator('#vendor').press('Tab');
    await website.locator('#groups').click(); await website.locator('#group').click();
    await website.locator('#password').fill('never-send-this-secret'); await website.locator('#key-name').click();
    await panel.bringToFront(); await panel.getByRole('button', { name: /^(暂停|Pause)$/ }).click();
    const count = await panel.locator('.claw-skill-timeline > li').count();
    await website.bringToFront(); await website.locator('#key-name').fill('paused-value');
    await panel.bringToFront(); await panel.getByRole('button', { name: /^(继续|Resume)$/ }).click();
    assert.equal(await panel.locator('.claw-skill-timeline > li').count(), count);
    await website.bringToFront(); await website.locator('#key-name').fill('111'); await website.locator('#create').click();
    await panel.locator('.claw-skill-step-image').first().waitFor();
    await panel.waitForFunction(() => [...document.querySelectorAll('.claw-skill-step-copy')].some(node => node.textContent.includes('控件')));
    const crop = await panel.locator('.claw-skill-step-image').first().evaluate(async image => { await image.decode(); return { width: image.naturalWidth, height: image.naturalHeight }; });
    assert.ok(crop.width >= 720 && crop.width <= 750 && Math.abs(crop.width / crop.height - 720 / 460) < .01, JSON.stringify(crop));
    await panel.setViewportSize({ width: 380, height: 780 });
    const box = await workspace.boundingBox(); assert.ok(box.width >= 375 && box.width <= 380 && box.height >= 775);
    assert.ok(await panel.locator('.claw-skill-step-image').first().evaluate(async image => {
      await image.decode();
      const canvas = document.createElement('canvas'); canvas.width = image.naturalWidth; canvas.height = image.naturalHeight;
      const ctx = canvas.getContext('2d'); ctx.drawImage(image, 0, 0);
      const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let blue = 0; for (let i = 0; i < pixels.length; i += 4) if (pixels[i + 2] > 160 && pixels[i + 2] > pixels[i + 1] + 65 && pixels[i] < 95) blue++;
      return blue > 40;
    }), 'Local screenshot must contain the blue click circle');
    if (process.env.CLAW_SKILL_SCREENSHOTS) await panel.screenshot({ path: `${process.env.CLAW_SKILL_SCREENSHOTS}/recording.png` });
    await panel.bringToFront(); await panel.locator('.claw-skill-workspace-footer .claw-skill-primary').click();
    await panel.waitForFunction(() => document.querySelector('.claw-skill-workspace')?.dataset.phase === 'review');
    assert.equal(summaryAttempts, 2);
    const summaries = calls.filter(call => call.kind === 'distill');
    assert.ok(summaries[0].body.messages[0].content.some(block => block.type === 'image'));
    assert.ok(!summaries[1].body.messages[0].content.some(block => block.type === 'image'));
    assert.doesNotMatch(JSON.stringify(summaries), /never-send-this-secret|paused-value/);
    assert.match(JSON.stringify(summaries), /111|OpenAI|GPT Plus/);
    assert.equal(await panel.locator('.claw-skill-readonly-parameter').count(), 3);
    assert.equal(await panel.locator('.claw-skill-readonly-parameter input').count(), 0);
    assert.equal(await panel.locator('.claw-skill-review-step').count(), 5);
    assert.ok(await panel.locator('.claw-skill-step-shots img').count() >= 3);
    await panel.locator('.claw-skill-review-step textarea').last().fill('提交创建并确认成功；不要重复创建。');
    if (process.env.CLAW_SKILL_SCREENSHOTS) {
      await panel.screenshot({ path: `${process.env.CLAW_SKILL_SCREENSHOTS}/review.png` });
      await panel.evaluate(() => { document.documentElement.dataset.mode = 'dark'; });
      await panel.screenshot({ path: `${process.env.CLAW_SKILL_SCREENSHOTS}/review-dark.png` });
      await panel.evaluate(() => { document.documentElement.dataset.mode = 'light'; });
    }
    await panel.locator('.claw-skill-step-shots button').first().click(); await panel.locator('dialog.claw-skill-shot-preview:modal').waitFor(); await panel.locator('dialog.claw-skill-shot-preview button').click();
    await panel.waitForTimeout(180);
    await panel.reload(); await panel.locator('.claw-skill-workspace[data-phase="review"]:popover-open').waitFor();
    assert.match(await panel.locator('.claw-skill-review-step textarea').last().inputValue(), /不要重复创建/);
    await save.click(); await action('新建 API 密钥').waitFor();
    await action('新建 API 密钥').click(); await panel.locator('.claw-skill-form input').first().fill('222'); await save.click();
    assert.equal((await editor.innerText()).trim(), '');
    const sent = panel.waitForRequest(request => request.url().startsWith('https://mock.claw.test/') && request.postDataJSON()?.stream);
    await editor.fill('执行此技能'); await panel.locator('[data-test-id="send-button"]').click();
    const sentRequest = await sent;
    assert.match(JSON.stringify(sentRequest.postDataJSON().messages), /222/);
    await (await sentRequest.response()).finished();
    await panel.waitForFunction(() => !document.querySelector('.claw-skill-trigger')?.disabled);
    await panel.waitForFunction(() => !document.querySelector('.claw-skill-trigger')?.disabled);
    await trigger.click(); await action(/把会话存成技能|Save conversation/).click(); await workspace.waitFor();
    await panel.waitForFunction(() => document.querySelector('.claw-skill-form input')?.value === '会话密钥技能'); await save.click();
    await action('会话密钥技能').waitFor(); await trigger.click();
    await editor.fill('Keep this draft'); await trigger.click(); await action(/压缩会话上下文|Compact conversation/).click();
    await panel.getByText(/^(Conversation compacted|对话已压缩|會話已壓縮|對話已壓縮)$/).first().waitFor(); assert.match(await editor.innerText(), /Keep this draft/);
    await editor.fill('/compact 保留密钥参数');
    const compactRequest = panel.waitForRequest(request => request.url().startsWith('https://mock.claw.test/') && JSON.stringify(request.postDataJSON()?.messages).includes('Additional compaction focus from the user:\\n保留密钥参数'));
    await panel.locator('[data-test-id="send-button"]').click();
    await compactRequest;
    await panel.waitForFunction(() => !document.querySelector('.claw-skill-trigger')?.disabled);
    await panel.reload(); await trigger.waitFor(); await trigger.click();
    await panel.getByRole('button', { name: /(?:编辑|Edit) 新建 API 密钥/ }).click();
    await panel.locator('.claw-skill-review-step textarea').last().waitFor(); assert.match(await panel.locator('.claw-skill-review-step textarea').last().inputValue(), /不要重复创建/);
    await panel.locator('.claw-skill-workspace-footer').getByRole('button', { name: /^(取消|Cancel)$/ }).click();
    for (const name of ['Inventory starter', '新建 API 密钥', 'Legacy shortcut']) {
      await panel.getByRole('button', { name: new RegExp(`(?:删除|Delete) ${name}`, 'i') }).click(); await panel.locator('.claw-skill-delete-confirm').getByRole('button', { name: /^(删除|Delete)$/ }).click(); await action(name).waitFor({ state: 'hidden' });
    }
    await panel.reload(); await trigger.click(); await action('会话密钥技能').waitFor();
    await action(/把操作录成技能|Record actions as/).click();
    await panel.waitForFunction(() => document.querySelector('.claw-skill-trigger')?.dataset.recording === 'true');
    const sibling = await context.newPage(); await sibling.goto(`${site}/second`);
    await worker.evaluate(async ({ tabId, site }) => {
      const main = await chrome.tabs.get(tabId);
      const sibling = (await chrome.tabs.query({})).find(tab => tab.url === `${site}/second`);
      await chrome.tabs.group({ tabIds: [sibling.id], groupId: main.groupId });
    }, { tabId, site });
    await worker.evaluate(async site => {
      const sibling = (await chrome.tabs.query({})).find(tab => tab.url === `${site}/second`);
      for (let attempt = 0; attempt < 40; attempt++) {
        const [state] = await chrome.scripting.executeScript({ target: { tabId: sibling.id }, func: () => Boolean(globalThis.__clawSkillRecorder) });
        if (state.result) return;
        await new Promise(resolve => setTimeout(resolve, 100));
      }
      throw new Error('Same-group sibling was not armed');
    }, site);
    await sibling.getByRole('button', { name: '创建密钥', exact: true }).click();
    await panel.locator('.claw-skill-timeline').getByText(/second/).waitFor();
    await panel.waitForTimeout(200);
    await panel.reload();
    await panel.locator('.claw-skill-workspace[data-phase="review"]:popover-open').waitFor();
    await panel.locator('.claw-skill-workspace-footer').getByRole('button', { name: /^(继续|Resume)$/ }).click();
    await panel.waitForFunction(() => document.querySelector('.claw-skill-trigger')?.dataset.recording === 'true');
    await sibling.locator('#key-name').fill('resumed-name'); await sibling.locator('#cancel').click();
    await panel.locator('.claw-skill-timeline').getByText(/resumed-name/).waitFor();
    await panel.locator('.claw-skill-workspace-footer').getByRole('button', { name: /^(丢弃|Discard)$/ }).click();
    await trigger.click(); await action('会话密钥技能').waitFor();
    assert.equal(await action('新建 API 密钥').count(), 0);
    assert.equal(await panel.getByRole('button', { name: /Teach Claw/ }).count(), 0);
    const options = await context.newPage(); await options.goto(`${extension}/options.html#permissions?requestMicrophone=true`); await options.getByText(/Permission settings|权限设置/).first().waitFor(); assert.doesNotMatch(await options.locator('body').innerText(), /Microphone|麦克风|麥克風/i);
    assert.deepEqual(errors, []);
  } catch (error) { console.error('Browser errors:', errors); if (context) { const w = context.serviceWorkers()[0]; if (w) console.error('Debugger state', await w.evaluate(async () => { const targets = await chrome.debugger.getTargets(); return Promise.all(targets.filter(t => t.tabId).map(async t => { try { return { ...t, probe: await chrome.debugger.sendCommand({ tabId: t.tabId }, 'Page.getLayoutMetrics') }; } catch (error) { return { ...t, error: error.message }; } })); })); } console.error('Calls:', calls.map(call => call.kind)); console.error('Tool results', JSON.stringify(calls.filter(call => call.kind === 'chat').at(-1)?.body.messages.flatMap(message => Array.isArray(message.content) ? message.content.filter(block => block.type === 'tool_result') : []))); if (context) for (const page of context.pages()) if (page.url().includes('sidepanel.html')) console.error((await page.locator('body').innerText()).slice(-9000)); throw error; }
  finally { await context?.close(); await new Promise(resolve => server.close(resolve)); fs.rmSync(temp, { recursive: true, force: true }); }
}
main().then(() => console.log('sidepanel skills e2e passed')).catch(error => { console.error(error); process.exitCode = 1; });
