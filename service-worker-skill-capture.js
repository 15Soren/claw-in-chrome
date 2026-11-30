import { K as debuggerClient } from './assets/mcpPermissions-qqAoJjJ8.js';

chrome.runtime.onMessage.addListener((message, sender, respond) => {
  if (message?.type !== globalThis.__CP_CONTRACT__.workflows.CAPTURE_MESSAGE_TYPE) return false;
  const page = chrome.runtime.getURL('sidepanel.html');
  if (!sender.url || new URL(sender.url).href.split('?')[0].split('#')[0] !== page || !Number.isInteger(message.tabId)) return false;
  const scope = Number(new URL(sender.url).searchParams.get('tabId') || message.scopeTabId);
  if (!Number.isInteger(scope) || scope <= 0) return false;
  (async () => {
    const main = await chrome.tabs.get(scope);
    const members = main.groupId >= 0 ? (await chrome.tabs.query({ groupId: main.groupId, windowId: main.windowId })).map(tab => tab.id) : [scope];
    if (!members.includes(message.tabId)) throw new Error('Recording tab is outside the side panel group');
    if (message.listTabs) return { tabs: members };
    const tab = await chrome.tabs.get(message.tabId);
    if (!/^https?:/.test(tab.url || '')) throw new Error('Recording requires an HTTP(S) page');
    const metrics = await debuggerClient.sendCommand(tab.id, 'Page.getLayoutMetrics');
    const image = await debuggerClient.sendCommand(tab.id, 'Page.captureScreenshot', { format: 'png' });
    return { data: `data:image/png;base64,${image.data}`, width: metrics.cssVisualViewport?.clientWidth || metrics.cssLayoutViewport?.clientWidth };
  })().then(respond, error => respond({ error: String(error.message || error) }));
  return true;
});
