"use strict";
/*
 * jsx-runtime-singleton-shim.cjs —— 构建期 jsx-runtime 单例桥
 * 把被打包依赖对 "react/jsx-runtime" / "react/jsx-dev-runtime" 的 require
 * 指向桶里导出的同一份 jsx 运行时（{ Fragment, jsx, jsxs }）。
 */
const j = globalThis.__CLAW_JSX_SINGLETON__;
if (!j) {
  throw new Error(
    "[jsx-runtime-singleton-shim] 桶 jsx-runtime 尚未初始化——请确认 index-BVS4T5_D.js 是 5uY 的第一个 import。"
  );
}
module.exports = j;
