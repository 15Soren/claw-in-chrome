// tools/compare-bundles.mjs
// Phase 0 · 构建产物等价性比对（骨架，只读）。
// 用途：把「当前发行产物」与新构建产物（如 dist/）对比，尽早发现：
//   ① 语义锚点收缩（= 可能丢逻辑）② manifest 入口被改坏 ③ 页面引用的脚本/样式在目标目录缺失 ④ chunk 文件集合漂移。
//
// 用法:
//   node tools/compare-bundles.mjs <dirA> <dirB> [--strict]
//   - 省略 <dirB> 时默认 dirB=dirA（自检，应零差异、exit 0）
//   - --strict: 连文件内容哈希差异也判为失败（仅自检场景用；跨构建哈希本就不同）
//   exit: 0 = 通过(无致命差异)；1 = 存在致命差异(锚点收缩 / 入口缺失 / manifest 关键字段变化)
import path from 'node:path';
import { scanRepo } from './lib/scan.mjs';

const args = process.argv.slice(2);
const dirs = args.filter((a) => !a.startsWith('--'));
const strict = args.includes('--strict');
const dirA = path.resolve(dirs[0] || process.cwd());
const dirB = path.resolve(dirs[1] || dirA);

const A = scanRepo(dirA);
const B = scanRepo(dirB);

const setDiff = (listA, listB) => {
  const sa = new Set(listA), sb = new Set(listB);
  return {
    removed: [...sa].filter((x) => !sb.has(x)),
    added: [...sb].filter((x) => !sa.has(x)),
  };
};

const line = (s) => console.log(s);
let fatal = false;
const fail = (msg) => { fatal = true; line('  ❌ ' + msg); };
const ok = (msg) => line('  ✅ ' + msg);
const info = (msg) => line('  • ' + msg);

line(`[compare] A = ${dirA}`);
line(`[compare] B = ${dirB}${dirA === dirB ? '  (自检模式)' : ''}`);
line('');

// 1) 语义锚点
line('① 语义锚点集合');
{
  const d = setDiff(A.anchors, B.anchors);
  info(`A=${A.anchors.length}  B=${B.anchors.length}`);
  if (d.removed.length) fail(`B 缺失 ${d.removed.length} 个锚点（语义可能丢失）: ${d.removed.slice(0, 20).join(', ')}${d.removed.length > 20 ? ' …' : ''}`);
  else ok('无锚点丢失');
  if (d.added.length) info(`B 新增 ${d.added.length} 个锚点: ${d.added.slice(0, 10).join(', ')}${d.added.length > 10 ? ' …' : ''}`);
}

// 2) manifest 入口完整性
line('\n② manifest 关键入口');
{
  if (!B.manifest) fail('B 缺少 manifest.json');
  else {
    if (JSON.stringify(A.manifest?.background) === JSON.stringify(B.manifest.background)) ok(`background.service_worker 一致 (${B.manifest.background})`);
    else fail(`background.service_worker 变化: ${A.manifest?.background} -> ${B.manifest.background}`);
    const cspA = A.manifest?.csp ?? null, cspB = B.manifest?.csp ?? null;
    if (cspA === cspB) ok('CSP extension_pages 一致'); else fail(`CSP 变化: ${cspA} -> ${cspB}`);
    const csA = JSON.stringify(A.manifest?.content_scripts?.map((c) => c.js));
    const csB = JSON.stringify(B.manifest?.content_scripts?.map((c) => c.js));
    if (csA === csB) ok('content_scripts.js 一致'); else fail('content_scripts.js 变化');
  }
}

// 3) 页面引用的脚本/样式在 B 中是否存在
line('\n③ 页面引用可解析性（B 内部）');
{
  const bAssetNames = new Set(B.assetJs.map((f) => f.name));
  const bRootNames = new Set(B.rootJs.map((f) => f.name));
  const bCssNames = new Set([...B.assetCss, ...B.rootCss].map((f) => f.name));
  let missing = 0;
  for (const [page, refs] of Object.entries(B.htmlRefs)) {
    for (const s of refs.scripts) {
      const name = s.replace(/^.*\//, '');
      if (!bAssetNames.has(name) && !bRootNames.has(name)) { fail(`页面 ${page} 引用的脚本缺失: ${s}`); missing++; }
    }
    for (const s of refs.styles) {
      const name = s.replace(/^.*\//, '');
      if (!bCssNames.has(name)) { fail(`页面 ${page} 引用的样式缺失: ${s}`); missing++; }
    }
  }
  if (!missing) ok('所有页面引用的脚本/样式均可在 B 中解析');
}

// 4) chunk 文件集合漂移
line('\n④ chunk 文件集合');
{
  const d = setDiff(A.assetJs.map((f) => f.name), B.assetJs.map((f) => f.name));
  info(`A=${A.assetJs.length}  B=${B.assetJs.length}`);
  if (d.removed.length) info(`B 移除 ${d.removed.length} 个 chunk: ${d.removed.join(', ')}`);
  if (d.added.length) info(`B 新增 ${d.added.length} 个 chunk: ${d.added.join(', ')}`);
  if (!d.removed.length && !d.added.length) ok('chunk 文件集合一致');
}

// 5) （可选 strict）内容哈希
if (strict) {
  line('\n⑤ 内容哈希（strict）');
  const mapA = new Map(A.assetJs.map((f) => [f.name, f.sha256]));
  let diff = 0;
  for (const f of B.assetJs) {
    if (mapA.has(f.name) && mapA.get(f.name) !== f.sha256) { diff++; info(`内容变化: ${f.name}`); }
  }
  if (diff) fail(`${diff} 个同名 chunk 内容哈希不一致`);
  else ok('同名 chunk 内容哈希完全一致');
}

line('');
line(fatal ? '[compare] 结果: FAIL（存在致命差异，需修复后重跑）' : '[compare] 结果: PASS');
process.exit(fatal ? 1 : 0);
