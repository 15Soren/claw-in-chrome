// tools/probe-react.mjs  (只读探针：把两个目标 chunk 以 ESM 方式加载并结构化导出符号)
// 目的：为 golden 指纹与 shim 设计提供 ground truth。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const tmp = path.join(root, '.vite-build', 'esmprobe');
fs.rmSync(tmp, { recursive: true, force: true });
fs.mkdirSync(tmp, { recursive: true });

function copyAsMjs(srcFile, outName) {
  let txt = fs.readFileSync(path.join(root, 'assets', srcFile), 'utf8');
  // 内部相对 import 的 .js -> .mjs
  txt = txt.replace(/from\s*"(\.[^"]+)\.js"/g, 'from "$1.mjs"');
  txt = txt.replace(/import\(\s*"(\.[^"]+)\.js"\s*\)/g, 'import("$1.mjs")');
  fs.writeFileSync(path.join(tmp, outName), txt);
}

copyAsMjs('index-BVS4T5_D.js', 'index-BVS4T5_D.mjs');
copyAsMjs('index-5uYI7rOK.js', 'index-5uYI7rOK.mjs');

function desc(v) {
  const t = typeof v;
  const d = { type: t };
  try {
    if (t === 'object' || t === 'function') {
      const keys = v == null ? [] : Object.keys(v);
      d.keyCount = keys.length;
      d.keys = keys.sort();
    }
  } catch (e) { d.keysErr = String(e); }
  try { if (v && v.version !== undefined) d.version = v.version; } catch {}
  try { if (v && v.$$typeof !== undefined) d.$$typeof = String(v.$$typeof); } catch {}
  try { if (v && v.displayName !== undefined) d.displayName = v.displayName; } catch {}
  try { if (v && v.type && v.type.displayName !== undefined) d.typeDisplayName = v.type.displayName; } catch {}
  try { if (t === 'function') { d.length = v.length; d.name = v.name; } } catch {}
  try { if (Array.isArray(v)) d.arrayValue = v.slice(); } catch {}
  return d;
}

const out = { generatedAt: new Date().toISOString() };

// 最小 DOM 桩：满足 ①5uYI7rOK 顶部 modulepreload polyfill（supports=true 短路）
// ②react-dom@19 模块初始化时对 input 元素的 canUseDOM 探测（setAttribute/removeAttribute 等）。
function makeEl(tag) {
  const e = {
    tagName: String(tag || 'div').toUpperCase(),
    nodeName: String(tag || 'div').toUpperCase(),
    style: {}, attributes: {}, dataset: {},
    relList: { supports: () => true },
    childNodes: [], children: [], firstChild: null, lastChild: null,
    nextSibling: null, previousSibling: null, parentNode: null, ownerDocument: null,
    nodeType: 1, textContent: '',
    setAttribute(k, v) { this.attributes[k] = v; },
    removeAttribute(k) { delete this.attributes[k]; },
    getAttribute(k) { return k in this.attributes ? this.attributes[k] : null; },
    hasAttribute(k) { return k in this.attributes; },
    appendChild(c) { this.childNodes.push(c); return c; },
    removeChild(c) { return c; },
    insertBefore(c) { return c; },
    replaceChild(c) { return c; },
    cloneNode() { return makeEl(tag); },
    contains() { return false; },
    addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true; },
    focus() {}, blur() {}, click() {},
    getBoundingClientRect() { return { top: 0, left: 0, right: 0, bottom: 0, width: 0, height: 0 }; },
  };
  return e;
}
globalThis.window = globalThis;
globalThis.self = globalThis;
try { Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'node', product: 'Node', platform: 'node', language: 'en-US' }, configurable: true }); } catch {}
try { globalThis.location = { href: 'http://localhost/', protocol: 'http:' }; } catch {}
globalThis.document = {
  createElement: (t) => makeEl(t),
  createElementNS: (ns, t) => makeEl(t),
  createTextNode: (t) => ({ nodeType: 3, textContent: t }),
  createComment: () => ({ nodeType: 8 }),
  querySelectorAll: () => [], querySelector: () => null,
  getElementById: () => null,
  documentElement: makeEl('html'), head: makeEl('head'), body: makeEl('body'),
  addEventListener() {}, removeEventListener() {},
};
globalThis.MutationObserver = class { observe() {} disconnect() {} takeRecords() { return []; } };

const bvs = await import(pathToFileURL(path.join(tmp, 'index-BVS4T5_D.mjs')).href);
const i18n = await import(pathToFileURL(path.join(tmp, 'index-5uYI7rOK.mjs')).href);

out.bvs = {};
for (const k of Object.keys(bvs).sort()) out.bvs[k] = desc(bvs[k]);
out.i18n = {};
for (const k of Object.keys(i18n).sort()) out.i18n[k] = desc(i18n[k]);

// 身份关系
out.identity = {
  'R === r (bvs)': bvs.R === bvs.r,
  'd.default === R': bvs.d && bvs.d.default === bvs.R,
  'R.default === R': bvs.R && bvs.R.default === bvs.R,
  'R.version': bvs.R && bvs.R.version,
  'r.version': bvs.r && bvs.r.version,
  'j keys': bvs.j ? Object.keys(bvs.j) : null,
  'c(timers) keys': bvs.c ? Object.keys(bvs.c) : null,
  'c.setTimeout === globalThis.setTimeout': bvs.c && bvs.c.setTimeout === globalThis.setTimeout,
  'c.global === globalThis': bvs.c && bvs.c.global === globalThis,
  'typeof bvs.a()': typeof bvs.a(),
  'bvs.a() === R': bvs.a() === bvs.R,
  'typeof bvs.b()': typeof bvs.b(),
  'bvs.b() has jsx': bvs.b() && typeof bvs.b().jsx,
  'bvs.e({default:1})': bvs.e ? Object.keys(bvs.e({ default: 1 })) : null,
  'bvs.g({__esModule:true,default:7})': bvs.g ? bvs.g({ __esModule: true, default: 7 }) : null,
  'react-dom R version': i18n.R && i18n.R.version,
  'react-dom createRoot': i18n.R && typeof i18n.R.createRoot,
  'react-dom hydrateRoot': i18n.R && typeof i18n.R.hydrateRoot,
  'react-dom createPortal': i18n.R && typeof i18n.R.createPortal,
  'react-dom flushSync': i18n.R && typeof i18n.R.flushSync,
  'i18n.r() === i18n.R': i18n.r && i18n.r() === i18n.R,
  'A array': i18n.A,
  'L keys': i18n.L ? Object.keys(i18n.L) : null,
  'L[zh-CN]': i18n.L && i18n.L['zh-CN'],
  'L[en-US]': i18n.L && i18n.L['en-US'],
  'M $$typeof': i18n.M && String(i18n.M.$$typeof),
  'M displayName': i18n.M && i18n.M.displayName,
  'M.type.displayName': i18n.M && i18n.M.type && i18n.M.type.displayName,
};

fs.writeFileSync(path.join(root, '.vite-build', 'probe-react.json'), JSON.stringify(out, null, 2));
console.log('bvs export names:', Object.keys(bvs).sort().join(','));
console.log('i18n export names:', Object.keys(i18n).sort().join(','));
console.log('identity:', JSON.stringify(out.identity, null, 2));
console.log('R keyCount:', out.bvs.R.keyCount, ' react-dom keyCount:', out.i18n.R.keyCount);
