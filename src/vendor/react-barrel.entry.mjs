/*
 * react-barrel.entry.mjs —— React 单例桶（index-BVS4T5_D.js）源码重建入口
 * ---------------------------------------------------------------------------
 * 目标：把真人产物 assets/index-BVS4T5_D.js 的 9 个导出
 *       { R, a, b, c, d, e, g, j, r } 用 npm react@19.2.4 重新构建出来，
 *       语义/结构/版本/关系与真人桶完全等价（由 react-symbols.contract.test.js 门禁）。
 *
 * 9 导出语义（来自运行时取证）：
 *   R = React 命名空间（react 的 module.exports，42 键，version 19.2.4）
 *   r = 同 R（r === R）
 *   d = __toESM(react) 命名空间（含 default===R，共 43 键）
 *   j = react/jsx-runtime 命名空间 { Fragment, jsx, jsxs }
 *   a = getReact()   -> R
 *   b = getJsxRuntime()-> j 内含 jsx
 *   e = __toESM 辅助函数（CJS 互操作）
 *   g = getDefaultExportFromCjs 辅助函数
 *   c = globalThis
 *
 * 注意：这里 export 的名字必须精确为 R/a/b/c/d/e/g/j/r（下游 12+ chunk 静态依赖）。
 */
import React from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";

// __toESM：CJS 互操作，产出一个 default=module.exports 的命名空间对象。
function toESM(mod) {
  if (mod && mod.__esModule) return mod;
  const ns = Object.create(null);
  Object.defineProperty(ns, "__esModule", { value: true });
  for (const k of Object.keys(mod)) {
    if (k !== "default") {
      Object.defineProperty(ns, k, {
        enumerable: true,
        get() {
          return mod[k];
        },
      });
    }
  }
  Object.defineProperty(ns, "default", { enumerable: true, value: mod });
  return ns;
}

// getDefaultExportFromCjs
function getDefaultExportFromCjs(mod) {
  return mod && mod.__esModule && Object.prototype.hasOwnProperty.call(mod, "default")
    ? mod.default
    : mod;
}

const c = globalThis;
const d = toESM(React);
const jsxRuntime = { Fragment, jsx, jsxs };

// —— 构建期 React 单例桥 ——
// 让 index-5uYI7rOK.js 里「被打包的 react-dom / react-intl」能 require 到
// 与组件共用「同一个」React 实例（而不是各自打包出第二份 React）。
// 5uY 的 entry 会把本桶作为【第一个 import】引入，因此本模块求值（即下面两行）
// 一定先于 5uY 内部 react-dom 的懒加载 __require('react') 执行。
globalThis.__CLAW_REACT_SINGLETON__ = React;
globalThis.__CLAW_JSX_SINGLETON__ = jsxRuntime;

function getReact() {
  return React;
}
function getJsxRuntime() {
  return jsxRuntime;
}

export {
  React as R,
  React as r,
  d,
  jsxRuntime as j,
  getReact as a,
  getJsxRuntime as b,
  toESM as e,
  getDefaultExportFromCjs as g,
  c,
};
