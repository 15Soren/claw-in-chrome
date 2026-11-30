"use strict";
/*
 * react-singleton-shim.cjs —— 构建期 React 单例桥（仅用于打包，不发行为）
 * ---------------------------------------------------------------------------
 * 现象：index-5uYI7rOK.js 需要把 react-dom / react-dom/client / react-intl
 *       一起打包进来；这些库内部会 `require("react")`。若让 esbuild 正常解析，
 *       它会在 5uY 里再打一份 React，导致运行时出现「两份 React」→
 *       Invalid hook call / dispatcher null → 整个侧边栏崩溃。
 * 做法：用 esbuild 插件把 "react" 重定向到本文件；本文件把 require 结果替换为
 *       「桶（index-BVS4T5_D.js）导出的那唯一一份 React」。
 *       桶在 5uY 的 entry 里是第一个 import，且会在自身模块求值时写
 *       globalThis.__CLAW_REACT_SINGLETON__，因此这里取值时一定已初始化。
 */
const R = globalThis.__CLAW_REACT_SINGLETON__;
if (!R) {
  throw new Error(
    "[react-singleton-shim] 桶 React 尚未初始化——请确认 index-BVS4T5_D.js 是 5uY 的第一个 import。"
  );
}
module.exports = R;
