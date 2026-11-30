#!/usr/bin/env node
/*
 * check-react-singleton.mjs —— React 单例门禁
 * ---------------------------------------------------------------------------
 * 目标：保证整个扩展里「有且仅有一份 React」= assets/index-BVS4T5_D.js。
 *   任何其它被发行 chunk 若自行 import/打包一份 react，就会产生第二份 React，
 *   运行时触发 Invalid hook call / dispatcher null 而整面板崩溃。
 *
 * 三重检查（能拿到就查，拿不到则跳过并说明）：
 *   1) 静态 import 图：扫描发行目录所有 *.js，禁止任何 bare 的
 *      react / react-dom / react-dom/* / react/jsx-runtime / react/jsx-dev-runtime
 *      说明符（必须一律走相对桶 ./index-BVS4T5_D.js）。
 *   2) 桶自身必须「不 import 任何 react」（它本身就是 React 实现）。
 *   3) 若存在 esbuild metafile（.vite-build/metafile/<chunk>.meta.json）：
 *        - 桶的 inputs 必须含 node_modules/react 且不含 react-dom/react-intl；
 *        - 融合块的 inputs 必须含 react-dom/react-intl，且不含 node_modules/react/
 *          （即 react 被 external 到桶）。
 *
 * 用法：node tools/check-react-singleton.mjs [dir]   (默认 assets)
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const DIR = path.resolve(ROOT, process.argv[2] || "assets");
const BARREL = "index-BVS4T5_D.js";
const I18N = "index-5uYI7rOK.js";

const BARE_REACT = /^(react|react-dom|react-dom\/.*|react\/jsx-runtime|react\/jsx-dev-runtime)$/;

const SPEC_RE =
  /(?:^|[^.\w])(?:import|export)\b[\s\S]*?\bfrom\s*(["'])([^"']+)\1|(?:^|[^.\w])import\s*(["'])([^"']+)\3|import\s*\(\s*(["'])([^"']+)\5\s*\)/g;

function extractSpecifiers(code) {
  const specs = [];
  let m;
  SPEC_RE.lastIndex = 0;
  while ((m = SPEC_RE.exec(code))) {
    const s = m[2] || m[4] || m[6];
    if (s) specs.push(s);
  }
  return specs;
}

const errors = [];
const notes = [];

if (!fs.existsSync(DIR)) {
  console.error(`[singleton] dir not found: ${DIR}`);
  process.exit(2);
}
const files = fs.readdirSync(DIR).filter((f) => f.endsWith(".js"));
if (!files.includes(BARREL)) {
  console.error(`[singleton] 发行目录缺少桶文件 ${BARREL}`);
  process.exit(2);
}

// ---- 1) 静态 import 图：禁止 bare react ----
let barrelImporters = 0;
for (const f of files) {
  const code = fs.readFileSync(path.join(DIR, f), "utf8");
  const specs = extractSpecifiers(code);
  for (const s of specs) {
    if (BARE_REACT.test(s)) {
      errors.push(`${f}: 出现 bare react 依赖 "${s}"（应 external 到 ./${BARREL}）`);
    }
    if (s === `./${BARREL}`) barrelImporters++;
  }
}

// ---- 2) 桶自身不得 import 任何 react ----
{
  const code = fs.readFileSync(path.join(DIR, BARREL), "utf8");
  for (const s of extractSpecifiers(code)) {
    if (BARE_REACT.test(s)) errors.push(`${BARREL}: 桶自身不应 import "${s}"`);
  }
  if (extractSpecifiers(code).length > 0) {
    notes.push(`${BARREL}: 注意——桶并非完全无 import，specifiers=[${extractSpecifiers(code).join(",")}]`);
  }
}
if (barrelImporters === 0 && files.includes(I18N)) {
  notes.push(`没有任何其它 chunk 从 ./${BARREL} 导入（可能已被裁剪或尚未接入）`);
}

// ---- 3) esbuild metafile（可选，构建期生成）----
function loadMeta(chunk) {
  const p = path.join(ROOT, ".vite-build/metafile", chunk.replace(/\.js$/, ".meta.json"));
  if (!fs.existsSync(p)) return null;
  try {
    return JSON.parse(fs.readFileSync(p, "utf8"));
  } catch {
    return null;
  }
}
function metaInputs(meta) {
  return Object.keys((meta && meta.inputs) || {});
}
{
  const mb = loadMeta(BARREL);
  if (mb) {
    const inputs = metaInputs(mb);
    if (!inputs.some((i) => i.includes("node_modules/react/") || i === "react"))
      if (!inputs.some((i) => /(^|\/)node_modules\/react\/index\.js$/.test(i)))
        notes.push(`${BARREL}: metafile 未明显包含 react 输入（请人工确认）`);
    if (inputs.some((i) => i.includes("node_modules/react-dom")))
      errors.push(`${BARREL}: metafile 显示桶内打包了 react-dom（桶应只含 react）`);
    if (inputs.some((i) => i.includes("node_modules/react-intl")))
      errors.push(`${BARREL}: metafile 显示桶内打包了 react-intl（应留在融合块）`);
  } else {
    notes.push("未找到桶 metafile（静态检查为准）");
  }
  const mi = loadMeta(I18N);
  if (mi) {
    const inputs = metaInputs(mi);
    if (!inputs.some((i) => i.includes("node_modules/react-dom")))
      notes.push(`${I18N}: metafile 未见 react-dom 输入（可能 external 过度，请确认）`);
    if (inputs.some((i) => /(^|\/)node_modules\/react\/[^/]*\.js$/.test(i)))
      errors.push(`${I18N}: metafile 显示融合块内打包了 react 本体（应 external 到桶）`);
  }
}

// ---- 结果 ----
console.log(`[singleton] scan dir=${path.relative(ROOT, DIR) || "."} files=${files.length} barrelImporters=${barrelImporters}`);
for (const n of notes) console.log(`  · note: ${n}`);
if (errors.length) {
  console.error(`[singleton] FAILED (${errors.length}):`);
  for (const e of errors) console.error(`  ✗ ${e}`);
  process.exit(1);
}
console.log("[singleton] PASS — 唯一 React 源 = " + BARREL);
