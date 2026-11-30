// src/vendor/punycode.shim.mjs
// ─────────────────────────────────────────────────────────────────────────────
// Phase 2 · 叶子 vendor 转接层：punycode
//
// 目标：把旧产物里的 `assets/punycode.es6-D49_gIz_.js`（Rollup 从 npm
// `punycode@2.3.1` 的 ESM 构建打包而来）替换为「由本转接层 + npm 依赖重新构建」的
// 等价 chunk，从而把该库的源码归属收回 package.json，同时保持对外导出契约 100% 不变。
//
// 契约来源（旧 chunk 尾部实测，逐字对齐）：
//   const b = { version:"2.3.1", ucs2:{decode:f,encode:d}, decode:g, encode:v, toASCII:w, toUnicode:C };
//   const x = Object.freeze(Object.defineProperty(
//     { __proto__:null, decode:g, default:b, encode:v, toASCII:w, toUnicode:C, ucs2decode:f, ucs2encode:d },
//     Symbol.toStringTag, { value:"Module" }));
//   export { x as p, C as t };
//
// 消费方（实测）：
//   - `assets/index-DeoomIOo.js`  : import { p as a } from "./punycode.es6-D49_gIz_.js"
//   - `assets/sidepanel-BoLm9pmH.js`: import { t as an } from "./punycode.es6-D49_gIz_.js"
//   → `p` 必须是「模块命名空间」形状（含 default + decode/encode/toASCII/toUnicode/ucs2decode/ucs2encode），
//     `t` 必须是 `toUnicode` 函数本体。
//
// 依赖：npm `punycode@2.3.1`（与旧 chunk 内 `version:"2.3.1"` 精确一致）。
// ─────────────────────────────────────────────────────────────────────────────
import punycode, {
  decode,
  encode,
  toASCII,
  toUnicode,
  ucs2decode,
  ucs2encode,
} from "punycode/punycode.es6.js";

// 复刻旧 chunk 的模块命名空间对象 `x`（p）——键集/顺序/可冻结语义均与原始一致。
const ns = Object.freeze(
  Object.defineProperty(
    {
      __proto__: null,
      decode,
      default: punycode,
      encode,
      toASCII,
      toUnicode,
      ucs2decode,
      ucs2encode,
    },
    Symbol.toStringTag,
    { value: "Module" },
  ),
);

export { ns as p, toUnicode as t };
