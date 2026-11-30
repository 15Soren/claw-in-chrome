export function attachSkillRecorder(ticket, messageType, paused = false, recover = false) {
  const key = '__clawSkillRecorder';
  if (globalThis[key]?.ticket === ticket) { globalThis[key].renew(); globalThis[key].pause(paused); return; }
  if (globalThis[key]) {
    if (!recover) throw new Error('Another recording is active');
    globalThis[key].stop();
  }
  const controller = new AbortController();
  let expiry, pending, previous = '', active = !paused, mutationCount = 0;
  const signal = controller.signal;
  const renew = () => { clearTimeout(expiry); expiry = setTimeout(stop, 12000); };
  const send = payload => chrome.runtime.sendMessage({ type: messageType, ticket, ...payload }).catch(() => {});
  const sensitive = element => element.type === 'password' || element.matches('[autocomplete="current-password"], [autocomplete="new-password"], [autocomplete="one-time-code"], [data-private], [data-sensitive]') || /(?:password|passwd|secret|token|api[-_ ]?key|credential|密码|令牌)/i.test([element.name, element.id, element.getAttribute('aria-label'), element.getAttribute('placeholder')].join(' '));
  const selector = element => element.id ? `#${CSS.escape(element.id)}` : element.name ? `${element.localName}[name="${CSS.escape(element.name)}"]` : element.getAttribute('aria-label') ? `[aria-label="${CSS.escape(element.getAttribute('aria-label'))}"]` : element.localName;
  const label = element => (element.getAttribute('aria-label') || (element.getAttribute('aria-labelledby') || '').split(/\s+/).map(id => document.getElementById(id)?.textContent || '').join(' ').trim() || element.labels?.[0]?.textContent || element.getAttribute('placeholder') || element.getAttribute('title') || element.textContent || element.name || element.localName).trim().replace(/\s+/g, ' ').slice(0, 160);
  const isInput = element => element.matches('textarea,[contenteditable="true"],[role="textbox"]') || element.localName === 'input' && !['button', 'submit', 'reset', 'checkbox', 'radio', 'file', 'range', 'color', 'hidden'].includes(element.type);
  const detail = element => ({ label: label(element), selector: selector(element), role: element.getAttribute('role') || (element.localName === 'input' ? element.type : element.localName), url: location.href });
  const flush = () => {
    const element = pending;
    pending = null;
    if (!element) return;
    const secret = sensitive(element);
    const value = secret ? '' : String(element.value ?? element.textContent ?? '').slice(0, 2000);
    const signature = `${selector(element)}:${secret ? '[secret]' : value}`;
    if (signature === previous) return;
    previous = signature;
    send({ ...detail(element), action: 'edit', value, secret });
  };
  const recordClick = event => {
    if (!active || !event.isTrusted || event.type === 'click' && event.detail !== 0) return;
    const origin = event.composedPath()[0];
    if (!(origin instanceof Element)) return;
    const element = origin.closest('a[href],button,input,select,summary,label,[role="button"],[role="link"],[role="tab"],[role="menuitem"],[role="option"],[role="radio"],[role="checkbox"],[role="switch"],[role="combobox"]') || origin;
    if (isInput(element) || element.matches('html,body,main,nav,header,footer,form,section') || element.type === 'hidden') return;
    flush();
    const id = crypto.randomUUID();
    const rect = element.getBoundingClientRect();
    const click = event.type === 'pointerdown' ? { x: event.clientX, y: event.clientY, width: innerWidth, height: innerHeight } : { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2, width: innerWidth, height: innerHeight };
    const mutations = mutationCount;
    send({ ...detail(element), id, action: 'click', click });
    setTimeout(() => {
      if (!active || signal.aborted) return;
      const state = element.getAttribute('aria-checked') ?? (['checkbox', 'radio'].includes(element.type) ? String(element.checked) : undefined);
      send({ action: 'reaction', stepId: id, behavior: state !== undefined ? `Control after action: ${state === 'true' ? 'on/checked' : 'off/unchecked'}` : mutationCount > mutations ? 'Page DOM updated after action' : 'No observed DOM update; outcome not established' });
    }, 500);
  };
  const observer = new MutationObserver(records => { mutationCount += records.length; });
  observer.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-checked', 'checked', 'aria-expanded'], characterData: true });
  function stop() {
    flush(); controller.abort(); observer.disconnect(); clearTimeout(expiry); delete globalThis[key];
  }
  globalThis[key] = { ticket, stop, renew, pause: value => { if (active !== !value) { flush(); active = !value; } } };
  document.addEventListener('pointerdown', recordClick, { capture: true, signal });
  document.addEventListener('click', recordClick, { capture: true, signal });
  document.addEventListener('input', event => { if (active && event.isTrusted && event.target instanceof Element && isInput(event.target)) pending = event.target; }, { capture: true, signal });
  document.addEventListener('focusout', event => { if (event.target === pending) flush(); }, { capture: true, signal });
  document.addEventListener('change', event => {
    const element = event.target;
    if (!active || !event.isTrusted || !(element instanceof Element)) return;
    if (isInput(element)) { pending = element; flush(); }
    else if (element.localName === 'select') send({ ...detail(element), action: 'select', value: element.selectedOptions?.[0]?.textContent?.trim() || element.value });
  }, { capture: true, signal });
  document.addEventListener('keydown', event => {
    if (!active || !event.isTrusted || !['Enter', 'Tab'].includes(event.key)) return;
    flush(); send({ action: 'key', key: event.key, label: event.key, url: location.href });
  }, { capture: true, signal });
  window.addEventListener('pagehide', flush, { signal });
  renew();
}

export function safeSkillUrl(value) {
  try { const url = new URL(value); return ['http:', 'https:'].includes(url.protocol) ? `${url.origin}${url.pathname}` : ''; } catch { return ''; }
}

export function screenshotCrop(width, height, click, cssWidth = width) {
  const scale = cssWidth > 0 ? width / cssWidth : 1;
  const x = click?.x * scale, y = click?.y * scale;
  if (!Number.isFinite(x) || !Number.isFinite(y)) return { x: 0, y: 0, width, height, scale };
  const w = Math.min(width, Math.round(720 * scale));
  const h = Math.min(height, Math.round(460 * scale));
  return { x: Math.max(0, Math.min(Math.round(x - w * .72), width - w)), y: Math.max(0, Math.min(Math.round(y - h / 2), height - h)), width: w, height: h, point: { x, y }, scale };
}

function screenshotMasks() {
  return [...document.querySelectorAll('input,textarea,[contenteditable="true"],[role="textbox"],iframe,[data-private],[data-sensitive]')].filter(element => element.localName === 'iframe' || element.type === 'password' || element.matches('[autocomplete="current-password"],[autocomplete="new-password"],[autocomplete="one-time-code"]') || /(?:password|passwd|secret|token|api[-_ ]?key|credential|密码|令牌)/i.test([element.name, element.id, element.getAttribute('aria-label'), element.getAttribute('placeholder'), element.autocomplete].join(' ')) || element.matches('[data-private],[data-sensitive]')).map(element => { const rect = element.getBoundingClientRect(); return { x: rect.x, y: rect.y, width: rect.width, height: rect.height }; });
}

export async function captureStepImage(api, tabId, documentId, url, click, capture) {
  const target = documentId ? { tabId, documentIds: [documentId] } : { tabId, frameIds: [0] };
  const shotPromise = capture(tabId);
  const before = await api.scripting.executeScript({ target, func: screenshotMasks });
  const shot = await shotPromise;
  const frame = await api.webNavigation.getFrame({ tabId, frameId: 0 });
  if (documentId && frame?.documentId !== documentId || safeSkillUrl(frame?.url) !== safeSkillUrl(url)) return undefined;
  const after = await api.scripting.executeScript({ target, func: screenshotMasks });
  const image = new Image();
  image.src = shot.data;
  await image.decode();
  const crop = screenshotCrop(image.naturalWidth, image.naturalHeight, click, shot.width || click?.width);
  const canvas = document.createElement('canvas');
  const ratio = Math.min(1, 1568 / Math.max(crop.width, crop.height));
  canvas.width = Math.max(1, Math.round(crop.width * ratio)); canvas.height = Math.max(1, Math.round(crop.height * ratio));
  const ctx = canvas.getContext('2d');
  ctx.scale(ratio, ratio); ctx.drawImage(image, crop.x, crop.y, crop.width, crop.height, 0, 0, crop.width, crop.height);
  ctx.fillStyle = '#273142';
  for (const rect of [...(before?.[0]?.result || []), ...(after?.[0]?.result || [])]) ctx.fillRect(rect.x * crop.scale - crop.x, rect.y * crop.scale - crop.y, rect.width * crop.scale, rect.height * crop.scale);
  if (crop.point) {
    const radius = Math.min(110, Math.max(34, Math.round(Math.max(image.naturalWidth, image.naturalHeight) * .045)));
    ctx.beginPath(); ctx.arc(crop.point.x - crop.x, crop.point.y - crop.y, radius, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(37, 99, 235, 0.18)'; ctx.fill(); ctx.lineWidth = Math.max(3, Math.round(radius * .14)); ctx.strokeStyle = 'rgba(37, 99, 235, 0.95)'; ctx.stroke();
  }
  let quality = .75, result;
  do { result = canvas.toDataURL('image/jpeg', quality); quality -= .1; } while (result.length * .75 > 350000 && quality >= .4);
  return result;
}

export function createSkillRecorder(api, messageType, onLimit, onSteps, options = {}) {
  const ticket = crypto.randomUUID(), steps = [...(options.initialSteps || [])], jobs = new Set(), analysisQueue = [], members = new Set();
  const lastUrls = new Map();
  let tabId, timer, stopped = false, paused = false, analysisActive = 0;
  const reactionTimers = new Map(), analysisControllers = new Set();
  let allowAnalysis = true;
  const report = () => onSteps?.(steps.map(step => ({ ...step })));
  const track = promise => { jobs.add(promise); promise.then(() => jobs.delete(promise), () => jobs.delete(promise)); return promise; };
  const analyse = step => {
    if (!allowAnalysis || !options.describe || !step.image) return;
    analysisQueue.push(step);
    pump();
  };
  const pump = () => {
    while (allowAnalysis && analysisActive < 3 && analysisQueue.length) {
      const step = analysisQueue.shift(), controller = new AbortController(); analysisActive++;
      analysisControllers.add(controller);
      const timeout = setTimeout(() => controller.abort(), 20000);
      track(Promise.resolve().then(() => options.describe(step, controller.signal)).then(description => { if (description) { step.description = description; report(); } }, error => { step.analysisError = String(error.message || error); }).finally(() => { clearTimeout(timeout); analysisControllers.delete(controller); analysisActive--; pump(); }));
    }
  };
  const attach = id => api.scripting.executeScript({ target: { tabId: id }, func: attachSkillRecorder, args: [ticket, messageType, paused, !!options.initialSteps?.length] });
  const detach = async id => { try { await api.scripting.executeScript({ target: { tabId: id }, func: ticket => { if (globalThis.__clawSkillRecorder?.ticket === ticket) globalThis.__clawSkillRecorder.stop(); }, args: [ticket] }); } catch {} };
  const receive = (message, sender) => {
    if (stopped || paused || message?.type !== messageType || message.ticket !== ticket || !members.has(sender.tab?.id) || sender.frameId !== 0 || !safeSkillUrl(sender.url)) return;
    if (message.action === 'reaction') { const step = steps.find(step => step.id === message.stepId); if (step) { step.behavior = String(message.behavior).slice(0, 300); report(); } return; }
    if (!['click', 'edit', 'select', 'key'].includes(message.action)) return;
    if (steps.length >= 100) { onLimit?.(); return; }
    const currentTab = sender.tab.id;
    if (lastUrls.get(currentTab) !== safeSkillUrl(sender.url)) { lastUrls.set(currentTab, safeSkillUrl(sender.url)); steps.push({ id: crypto.randomUUID(), action: 'open', url: safeSkillUrl(sender.url), tabHandle: [...members].indexOf(currentTab) }); }
    const step = { tabHandle: [...members].indexOf(currentTab), id: typeof message.id === 'string' ? message.id : crypto.randomUUID(), action: message.action, label: String(message.label || '').slice(0, 160), selector: String(message.selector || '').slice(0, 500), role: String(message.role || '').slice(0, 80), url: safeSkillUrl(sender.url), secret: message.secret === true, key: message.key, ...(typeof message.value === 'string' && !message.secret && { value: message.value.slice(0, 2000) }) };
    const click = message.click;
    if (click && ['x', 'y', 'width', 'height'].every(key => Number.isFinite(click[key])) && click.width > 0 && click.height > 0 && click.x >= 0 && click.x <= click.width && click.y >= 0 && click.y <= click.height) step.click = click;
    steps.push(step); report();
    if (!options.capture) return;
    track(captureStepImage(api, currentTab, sender.documentId, sender.url, step.click, options.capture).then(image => { if (image) { step.image = image; report(); analyse(step); } }, error => { step.captureError = String(error.message || error); }));
    const previous = reactionTimers.get(currentTab);
    if (previous) { clearTimeout(previous.timer); previous.run(); }
    const run = () => {
      reactionTimers.delete(currentTab);
      if (stopped || paused) return;
      track(captureStepImage(api, currentTab, sender.documentId, sender.url, undefined, options.capture).then(image => { step.afterImage = image; report(); }, () => {}));
    };
    reactionTimers.set(currentTab, { timer: setTimeout(run, 500), run });
  };
  const updated = (id, info, tab) => {
    if (stopped || !members.has(id) || info.status !== 'complete') return;
    const url = safeSkillUrl(tab.url);
    if (url && lastUrls.get(id) !== url) { lastUrls.set(id, url); steps.push({ id: crypto.randomUUID(), action: 'open', url, tabHandle: [...members].indexOf(id) }); report(); }
    attach(id).catch(() => {});
  };
  const refresh = async () => {
    const ids = options.tabs ? await options.tabs(tabId) : [tabId];
    for (const id of ids) {
      if (!members.has(id)) {
        try { const tab = await api.tabs.get(id); if (!safeSkillUrl(tab.url)) continue; members.add(id); } catch { continue; }
      }
      attach(id).catch(() => {});
    }
    for (const id of [...members]) if (!ids.includes(id)) { members.delete(id); await detach(id); }
  };
  return {
    async start(id) {
      tabId = id;
      const tab = await api.tabs.get(id);
      if (!safeSkillUrl(tab.url) || !options.capture) throw new Error('Recording requires a normal webpage and screenshot support');
      await options.capture(id);
      members.add(id);
      lastUrls.set(id, safeSkillUrl(tab.url));
      if (!steps.length) steps.push({ id: crypto.randomUUID(), action: 'open', url: safeSkillUrl(tab.url), tabHandle: 0 });
      api.runtime.onMessage.addListener(receive); api.tabs.onUpdated.addListener(updated);
      try { await attach(id); await refresh(); timer = setInterval(() => { refresh().catch(() => {}); }, 3000); report(); } catch (error) { api.runtime.onMessage.removeListener(receive); api.tabs.onUpdated.removeListener(updated); throw error; }
    },
    async pause(value) {
      await Promise.all([...members].map(id => api.scripting.executeScript({ target: { tabId: id }, func: (ticket, paused) => { if (globalThis.__clawSkillRecorder?.ticket === ticket) globalThis.__clawSkillRecorder.pause(paused); }, args: [ticket, value] })));
      paused = value;
    },
    async stop() {
      await Promise.all([...members].map(detach));
      for (const pending of [...reactionTimers.values()]) { clearTimeout(pending.timer); pending.run(); }
      stopped = true; clearInterval(timer); reactionTimers.clear();
      api.runtime.onMessage.removeListener(receive); api.tabs.onUpdated.removeListener(updated);
      let deadline;
      await Promise.race([(async () => { while (jobs.size || analysisQueue.length) await Promise.allSettled([...jobs]); })(), new Promise(resolve => { deadline = setTimeout(resolve, 6000); })]);
      clearTimeout(deadline); allowAnalysis = false; analysisQueue.length = 0;
      for (const controller of analysisControllers) controller.abort();
      return steps.map(step => ({ ...step }));
    }
  };
}
