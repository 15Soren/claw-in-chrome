"use strict";
/*
 * react-symbol-probe.cjs
 * ---------------------------------------------------------------------------
 * 共享探针：在不启动浏览器的情况下，用最小 DOM 桩加载两个目标 ESM chunk，
 * 抽取出「与运行环境无关」的导出符号指纹（descriptor）。
 *
 * 设计原则：golden 只记录稳定事实（type / 排序后的自有可枚举 keys / version /
 * 数组值 / memo 标记），绝不记录随环境变化的键值（如 globalThis、定时器对象），
 * 这类只记录 special 标记，由契约测试用语义断言（=== globalThis 等）校验。
 *
 * 同时被：
 *   - tools/gen-react-golden.mjs        （生成 golden）
 *   - tests/unit/react-symbols.contract.test.js （比对 golden）
 * 复用，保证「生成口径」与「校验口径」完全一致。
 */
const path = require("node:path");
const fs = require("node:fs");
const os = require("node:os");
const { pathToFileURL } = require("node:url");

const BARREL = "index-BVS4T5_D.js";
const I18N = "index-5uYI7rOK.js";

/* ------------------------------------------------------------------ DOM 桩 */
function installDomStubs() {
  if (globalThis.__REACT_SYMBOL_STUB__) return;
  const g = globalThis;

  function makeClassList() {
    return {
      add() {},
      remove() {},
      toggle() {},
      contains() {
        return false;
      },
    };
  }
  function makeElement(tag) {
    const el = {
      tagName: String(tag || "div").toUpperCase(),
      nodeType: 1,
      style: {},
      dataset: {},
      children: [],
      childNodes: [],
      relList: { supports: () => true, add() {}, remove() {} },
      classList: makeClassList(),
      attributes: {},
      setAttribute(k, v) {
        this.attributes[k] = v;
      },
      getAttribute(k) {
        return k in this.attributes ? this.attributes[k] : null;
      },
      removeAttribute(k) {
        delete this.attributes[k];
      },
      hasAttribute(k) {
        return k in this.attributes;
      },
      appendChild(c) {
        this.children.push(c);
        this.childNodes.push(c);
        return c;
      },
      removeChild(c) {
        const i = this.children.indexOf(c);
        if (i >= 0) this.children.splice(i, 1);
        return c;
      },
      insertBefore(c) {
        this.children.unshift(c);
        this.childNodes.unshift(c);
        return c;
      },
      addEventListener() {},
      removeEventListener() {},
      dispatchEvent() {
        return true;
      },
      getElementsByTagName() {
        return [];
      },
      querySelector() {
        return null;
      },
      querySelectorAll() {
        return [];
      },
      focus() {},
      blur() {},
      click() {},
    };
    return el;
  }

  const documentEl = makeElement("html");
  const headEl = makeElement("head");
  const bodyEl = makeElement("body");
  const documentStub = {
    documentElement: documentEl,
    head: headEl,
    body: bodyEl,
    nodeType: 9,
    readyState: "complete",
    createElement: (t) => makeElement(t),
    createElementNS: (_ns, t) => makeElement(t),
    createTextNode: (t) => ({ nodeType: 3, textContent: String(t) }),
    createDocumentFragment: () => makeElement("fragment"),
    getElementById: () => null,
    getElementsByTagName: () => [],
    querySelector: () => null,
    querySelectorAll: () => [],
    addEventListener() {},
    removeEventListener() {},
    createEvent: () => ({ initEvent() {} }),
    implementation: { createHTMLDocument: () => documentStub },
  };

  class MutationObserverStub {
    constructor(cb) {
      this.cb = cb;
    }
    observe() {}
    disconnect() {}
    takeRecords() {
      return [];
    }
  }
  class CustomEventStub {
    constructor(type, opts) {
      this.type = type;
      this.detail = (opts && opts.detail) || null;
    }
  }
  class EventStub {
    constructor(type) {
      this.type = type;
    }
  }

  g.window = g;
  g.self = g;
  g.document = documentStub;
  g.MutationObserver = MutationObserverStub;
  g.CustomEvent = CustomEventStub;
  g.Event = EventStub;
  g.HTMLElement = function HTMLElement() {};
  g.Node = function Node() {};
  g.requestAnimationFrame = (cb) => setTimeout(() => cb(Date.now()), 0);
  g.cancelAnimationFrame = (id) => clearTimeout(id);
  try {
    Object.defineProperty(g, "navigator", {
      configurable: true,
      get() {
        return { language: "en-US", languages: ["en-US"], userAgent: "node" };
      },
    });
  } catch {}
  if (!g.location) {
    try {
      g.location = { href: "http://localhost/", protocol: "http:" };
    } catch {}
  }
  // chrome.* 最小桩（第一方 i18n 只在 effect 中访问，探测阶段不触发；此处防御性提供）
  if (!g.chrome) {
    g.chrome = {
      storage: {
        local: {
          async get() {
            return {};
          },
          async set() {},
        },
        onChanged: { addListener() {}, removeListener() {} },
      },
      runtime: { getURL: (p) => p, lastError: null },
    };
  }

  g.__REACT_SYMBOL_STUB__ = true;
}

/* ------------------------------------------------------------------ 加载 */
// 项目 package.json 为 "type":"commonjs"，assets/*.js 无独立 module 声明，
// 直接 import 会被当作 CJS 解析而 SyntaxError。做法：把目标 chunk 复制到
// 临时目录并改名为 .mjs（同时把 i18n 对内桶的相对 import 改写为 .mjs），
// 再以 ESM 动态导入。不改动原文件，扫描口径不变。
function prepareMjsDir(dir) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "react-symbol-probe-"));
  const barrelMjs = BARREL.replace(/\.js$/, ".mjs");
  for (const f of [BARREL, I18N]) {
    let code = fs.readFileSync(path.join(dir, f), "utf8");
    // 兼容单/双引号两种 bundler 输出（esbuild 用双引号、rollup 用单引号）
    code = code.replace(new RegExp(`(['\"])\\./${BARREL.replace('.', '\\.')}\\1`, 'g'), `$1./${barrelMjs}$1`);
    fs.writeFileSync(path.join(tmp, f.replace(/\.js$/, ".mjs")), code, "utf8");
  }
  return tmp;
}

async function loadChunks(dir) {
  installDomStubs();
  const tmp = prepareMjsDir(dir);
  const bvs = await import(pathToFileURL(path.join(tmp, BARREL.replace(/\.js$/, ".mjs"))).href);
  const i18n = await import(pathToFileURL(path.join(tmp, I18N.replace(/\.js$/, ".mjs"))).href);
  return { bvs, i18n };
}

/* ------------------------------------------------------------------ 指纹 */
function stableValue(v) {
  try {
    return JSON.parse(JSON.stringify(v));
  } catch {
    return null;
  }
}

function describeExport(value) {
  const t = typeof value;
  if (value === null) return { type: "null" };
  if (t === "function") {
    return {
      type: "function",
      length: value.length,
      displayName: typeof value.displayName === "string" ? value.displayName : null,
    };
  }
  if (t !== "object") {
    return { type: t, value: typeof value === "number" ? value : stableValue(value) };
  }
  // 对象
  if (value === globalThis) {
    return { type: "object", special: "globalThis" };
  }
  if (Array.isArray(value)) {
    return {
      type: "object",
      isArray: true,
      length: value.length,
      value: stableValue(value),
    };
  }
  const keys = Object.keys(value).sort();
  const desc = { type: "object", isArray: false, keyCount: keys.length, keys };
  if (typeof value.version === "string") desc.version = value.version;
  if (value.$$typeof) {
    desc.memo = true;
    desc.$$typeof = String(value.$$typeof);
    desc.displayName = typeof value.displayName === "string" ? value.displayName : null;
    desc.typeDisplayName =
      value.type && typeof value.type.displayName === "string" ? value.type.displayName : null;
    delete desc.keys; // memo 对象只关心标记，不锁 internal keys
    delete desc.keyCount;
  }
  return desc;
}

function describeModule(mod) {
  const out = {};
  for (const name of Object.keys(mod).sort()) {
    out[name] = describeExport(mod[name]);
  }
  return out;
}

async function describeDir(dir) {
  const { bvs, i18n } = await loadChunks(dir);
  return {
    meta: {
      barrel: BARREL,
      i18n: I18N,
      generatedBy: "tests/helpers/react-symbol-probe.cjs",
    },
    exports: {
      [BARREL]: describeModule(bvs),
      [I18N]: describeModule(i18n),
    },
  };
}

module.exports = {
  BARREL,
  I18N,
  installDomStubs,
  loadChunks,
  describeExport,
  describeModule,
  describeDir,
};
