// src/vendor/jsx-runtime-api.mjs
// 把单例桶 (assets/index-BVS4T5_D.js) 的 jsx-runtime 导出（barrel.j = { jsx, jsxs, Fragment }）
// 暴露给 TSX 自动运行时。命名空间导入，避免产物顶层出现短名 j。
import * as barrel from "./index-BVS4T5_D.js";

export const jsx = barrel.j.jsx;
export const jsxs = barrel.j.jsxs;
export const Fragment = barrel.j.Fragment;
