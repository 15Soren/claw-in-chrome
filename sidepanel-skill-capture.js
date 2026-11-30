export function attachSkillRecorder(ticket, messageType) {
  const key = '__clawSkillRecorder';
  if (globalThis[key]?.ticket === ticket) {
    globalThis[key].renew();
    return;
  }
  if (globalThis[key]) throw new Error('Another recording is active');
  const controller = new AbortController();
  let expiry;
  const stop = () => {
    controller.abort();
    clearTimeout(expiry);
    delete globalThis[key];
  };
  const renew = () => {
    clearTimeout(expiry);
    expiry = setTimeout(stop, 12000);
  };
  globalThis[key] = { ticket, stop, renew };
  renew();
  function capture(event) {
    if (!event.isTrusted) return;
    const origin = event.target;
    if (!(origin instanceof Element)) return;
    const field = origin.closest('input, textarea, select, [contenteditable="true"], [role="textbox"]');
    const element = origin.closest('a, button, summary, label, [role="button"], [role="link"], [role="tab"], [role="menuitem"]');
    const target = field || element;
    if (!target || field?.type === 'password' || field?.type === 'hidden') return;
    const label = (target.getAttribute('aria-label') || target.labels?.[0]?.innerText || target.getAttribute('placeholder') || target.getAttribute('title') || (!field ? target.innerText : '') || target.localName).trim().replace(/\s+/g, ' ').slice(0, 120);
    if (!label) return;
    const action = event.type === 'change' ? (target.localName === 'select' || ['checkbox', 'radio'].includes(target.type) ? 'select' : 'edit') : 'click';
    if (action === 'click' && field && !['button', 'submit', 'reset'].includes(field.type)) return;
    let region;
    if (action === 'click' && !field && !target.closest('label')) {
      const box = target.getBoundingClientRect();
      const x = Math.max(0, box.left - 20, event.clientX - 270);
      const y = Math.max(0, box.top - 18, event.clientY - 140);
      const right = Math.min(innerWidth, box.right + 20, x + 540);
      const bottom = Math.min(innerHeight, box.bottom + 18, y + 280);
      const containsFields = [...document.querySelectorAll('input, textarea, select, [contenteditable], [role="textbox"], iframe')].some(element => {
        const area = element.getBoundingClientRect();
        return area.width > 0 && area.height > 0 && area.right > x && area.left < right && area.bottom > y && area.top < bottom;
      });
      if (!containsFields && right > x && bottom > y) region = { x, y, width: right - x, height: bottom - y, viewportWidth: innerWidth, viewportHeight: innerHeight };
    }
    chrome.runtime.sendMessage({ type: messageType, ticket, action, label, region }).catch(() => {});
  }
  for (const event of ['click', 'change']) {
    document.addEventListener(event, capture, { capture: true, signal: controller.signal });
  }
}

export function detachSkillRecorder(ticket) {
  const recorder = globalThis.__clawSkillRecorder;
  if (recorder?.ticket === ticket) recorder.stop();
}

export function safeSkillUrl(value) {
  try {
    const url = new URL(value);
    return ['http:', 'https:'].includes(url.protocol) ? `${url.origin}${url.pathname}` : '';
  } catch {
    return '';
  }
}

async function captureStepImage(api, tabId, activeDocument, url, region) {
  if (!region || !['x', 'y', 'width', 'height', 'viewportWidth', 'viewportHeight'].every(key => Number.isFinite(region[key]))) return null;
  if (region.x < 0 || region.y < 0 || region.width <= 0 || region.height <= 0 || region.width > 540 || region.height > 280 || region.x + region.width > region.viewportWidth || region.y + region.height > region.viewportHeight) return null;
  if (!activeDocument) return null;
  const tab = await api.tabs.get(tabId);
  const belongsToPage = async () => {
    const [activeTab] = await api.tabs.query({ active: true, windowId: tab.windowId });
    if (activeTab?.id !== tabId || activeTab.url !== url) return false;
    const frame = await api.webNavigation.getFrame({ tabId, frameId: 0 });
    return frame?.documentId === activeDocument;
  };
  if (!tab.active || !await belongsToPage()) return null;
  const data = await api.tabs.captureVisibleTab(tab.windowId, { format: 'jpeg', quality: 85 });
  if (!await belongsToPage()) return null;
  const image = new Image();
  image.src = data;
  await image.decode();
  const canvas = document.createElement('canvas');
  canvas.width = Math.min(480, Math.ceil(region.width));
  canvas.height = Math.max(1, Math.round(region.height * canvas.width / region.width));
  const dx = image.width / region.viewportWidth;
  const dy = image.height / region.viewportHeight;
  canvas.getContext('2d').drawImage(image, region.x * dx, region.y * dy, region.width * dx, region.height * dy, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.75);
}

export function createSkillRecorder(api, type, onLimit, onSteps) {
  const ticket = crypto.randomUUID();
  const steps = [];
  let tabId;
  let active = false;
  let bound = false;
  let stopped = false;
  let attaching = Promise.resolve();
  let timer;
  let imageCount = 0;
  let lastImageAt = 0;
  const images = new Set();
  const report = () => onSteps?.(steps.slice());
  let lastUrl;
  const inject = (func, ...args) => api.scripting.executeScript({ target: { tabId }, func, args });
  const attach = () => {
    attaching = attaching.catch(() => {}).then(() => active ? inject(attachSkillRecorder, ticket, type) : undefined);
    return attaching;
  };
  function add(step) {
    if (steps.length >= 60) return;
    steps.push(step);
    report();
    if (steps.length === 60) onLimit?.();
  }
  function navigate(value) {
    const url = safeSkillUrl(value);
    if (!url || url === lastUrl) return;
    lastUrl = url;
    add({ action: 'open', url });
  }
  function receive(message, sender) {
    if (!active || message?.type !== type || message.ticket !== ticket || sender?.tab?.id !== tabId || sender.frameId !== 0 || !safeSkillUrl(sender.url)) return;
    if (!['click', 'edit', 'select'].includes(message.action) || typeof message.label !== 'string') return;
    navigate(sender.url);
    if (steps.length >= 60) return;
    const step = { id: crypto.randomUUID(), action: message.action, label: message.label.slice(0, 120) };
    if (message.action === 'click' && message.region && imageCount < 12 && Date.now() - lastImageAt >= 540) {
      lastImageAt = Date.now();
      imageCount++;
      const image = captureStepImage(api, tabId, sender.documentId, sender.url, message.region).then(result => {
        if (result) { step.image = result; if (active) report(); }
      }).catch(() => {}).finally(() => images.delete(image));
      images.add(image);
    }
    add(step);
  }
  function updated(id, change, tab) {
    if (!active || id !== tabId) return;
    if (change.url) navigate(change.url);
    if (change.status === 'complete' && safeSkillUrl(tab.url)) attach().catch(() => {});
  }
  async function stop() {
    stopped = true;
    active = false;
    clearInterval(timer);
    if (bound) {
      bound = false;
      api.tabs.onUpdated.removeListener(updated);
      api.runtime.onMessage.removeListener(receive);
      await attaching.catch(() => {});
      await inject(detachSkillRecorder, ticket).catch(() => {});
    }
    await Promise.allSettled([...images]);
    return steps.slice();
  }
  return {
    async start(id) {
      const tab = await api.tabs.get(id);
      if (stopped) return;
      if (!safeSkillUrl(tab.url)) throw new Error('Unsupported tab');
      navigate(tab.url);
      tabId = id;
      active = bound = true;
      api.tabs.onUpdated.addListener(updated);
      api.runtime.onMessage.addListener(receive);
      try {
        await attach();
        if (active) timer = setInterval(() => attach().catch(() => {}), 4000);
      } catch (error) {
        await stop();
        throw error;
      }
    },
    stop
  };
}
