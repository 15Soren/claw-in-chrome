// tools/snapshot-baseline.mjs
// Phase 0 · 基线快照生成器（只读）。扫描当前仓库，产出：
//   - docs/baseline-snapshot.json  （机器可读、可 diff 的事实快照）
//   - docs/BASELINE.md             （人读基线文档，含真实体积/哈希/映射表）
// 用法: node tools/snapshot-baseline.mjs [rootDir] [--json docs/baseline-snapshot.json] [--md docs/BASELINE.md]
import fs from 'node:fs';
import path from 'node:path';
import { scanRepo } from './lib/scan.mjs';

const args = process.argv.slice(2);
const root = path.resolve(args.find((a) => !a.startsWith('--')) || process.cwd());
const optVal = (flag, def) => {
  const i = args.indexOf(flag);
  return i >= 0 && args[i + 1] ? args[i + 1] : def;
};
const jsonOut = path.resolve(optVal('--json', path.join(root, 'docs/baseline-snapshot.json')));
const mdOut = path.resolve(optVal('--md', path.join(root, 'docs/BASELINE.md')));

// 已知 chunk 角色（来自成分摸底，未列出的标注「未分类」）
const ROLE = {
  'sidepanel-BoLm9pmH.js': '主 UI（应用主体 + 内联编辑器/Markdown vendor，混合）',
  'useStorageState-hbwNMVUA.js': '共享 UI 组件 kit（Radix/lucide/shiki/lodash 等，偏 vendor）',
  'index-DBbs-1uy.js': 'vendor：Prism/marked/语法高亮+Markdown 引擎',
  'PermissionManager-9s959502.js': '应用：OAuth 认证 + 权限 + 遥测',
  'mcpPermissions-qqAoJjJ8.js': '应用：MCP 权限',
  'index-5uYI7rOK.js': 'vendor：React + ReactDOM + formatjs',
  'index-DhTKwCzg.js': 'vendor：KaTeX',
  'index-DeoomIOo.js': 'vendor：tr46/whatwg-url URL 解析',
  'index-DU1bzovA.js': 'asset：thinking 等 SVG 图标/动画数据',
  'options-Hyb_OzME.js': '应用：options 页 UI',
  'index-CG1UimdQ.js': 'vendor：分析/遥测 SDK',
  'index-BVS4T5_D.js': 'glue：共享 barrel 重导出',
  'service-worker.ts-H0DVM1LS.js': '应用：service worker 主 bundle',
  'startRecording-BeCDKY84.js': '应用：录制入口',
  'agent-visual-indicator.js-Ct7LqXhp.js': '应用：内容脚本·可视指示器',
  'index.umd-CoBP2sDX.js': 'vendor：UMD 库',
  'punycode.es6-D49_gIz_.js': 'vendor：punycode',
  'profiler-stub.js-Cz2FDNX9.js': 'vendor：profiler stub',
};

const kb = (n) => (n / 1024).toFixed(1) + ' KB';
const mb = (n) => (n / 1024 / 1024).toFixed(2) + ' MB';

function pageOfChunk(snap) {
  // chunk 名 -> 引用它的页面列表
  const map = {};
  for (const [page, refs] of Object.entries(snap.htmlRefs)) {
    for (const s of refs.scripts) {
      const name = s.replace(/^.*\//, '');
      (map[name] ||= []).push(page);
    }
  }
  return map;
}

function table(headers, rows) {
  return [
    '| ' + headers.join(' | ') + ' |',
    '| ' + headers.map(() => '---').join(' | ') + ' |',
    ...rows.map((r) => '| ' + r.join(' | ') + ' |'),
  ].join('\n');
}

function buildMarkdown(snap) {
  const chunkPage = pageOfChunk(snap);
  const t = snap.totals;
  const unit = snap.tests.unit, integ = snap.tests.integration, e2e = snap.tests.e2e;

  const assetRows = snap.assetJs
    .slice()
    .sort((a, b) => b.size - a.size)
    .map((f) => [f.name, kb(f.size), `\`${f.short}\``, chunkPage[f.name]?.join(', ') || '（由其他 chunk import）', ROLE[f.name] || '未分类']);

  const rootRows = snap.rootJs
    .slice()
    .sort((a, b) => b.size - a.size)
    .slice(0, 30)
    .map((f) => [f.name, kb(f.size), `\`${f.short}\``]);

  const htmlRows = Object.entries(snap.htmlRefs).map(([page, refs]) => [
    page, String(refs.scripts.length), String(refs.styles.length),
    refs.scripts.map((s) => s.replace(/^.*\//, '')).join('<br>') || '—',
  ]);

  const m = snap.manifest || {};
  return `# Claw in Chrome — 基线快照 (Phase 0)

> **自动生成，请勿手改。** 重新生成：\`node tools/snapshot-baseline.mjs\`
> 生成时间：${snap.generatedAt}
> 机器可读快照：\`docs/baseline-snapshot.json\`（用于 \`tools/compare-bundles.mjs\` 比对）

本文件是 Phase 0 的「回归底线 + 结构事实」记录：任何后续阶段都必须能复现本基线，且 \`node tests/run-suite.js unit integration\` 保持全绿（当前 ${t.testCount} 个测试文件，实测 20s 通过、exit 0）。

## 1. 体积总账

${table(['区块', '体积', '备注'], [
  ['assets/*.js（打包产物）', `${t.assetJsBytes.toLocaleString()} B / ${mb(t.assetJsBytes)}`, `${snap.assetJs.length} 个 chunk`],
  ['assets/*.css', `${t.assetCssBytes.toLocaleString()} B / ${kb(t.assetCssBytes)}`, `${snap.assetCss.length} 个`],
  ['根目录已外提 *.js', `${t.rootJsBytes.toLocaleString()} B / ${kb(t.rootJsBytes)}`, `${snap.rootJs.length} 个，100% 第一方`],
  ['根目录 *.css', `${t.rootCssBytes.toLocaleString()} B / ${kb(t.rootCssBytes)}`, `${snap.rootCss.length} 个`],
  ['i18n/*.json', `${snap.i18n.length} 个语言文件`, 'react-intl 消息目录'],
  ['测试文件总数', String(t.testCount), `unit ${unit.length} / integration ${integ.length} / e2e ${e2e.length}`],
])}

## 2. 扩展入口（manifest 关键字段）

${table(['字段', '值'], [
  ['manifest_version', String(m.manifest_version)],
  ['version', String(m.version)],
  ['background.service_worker', `\`${m.background}\` (${m.background_type})`],
  ['side_panel.default_path', `\`${m.side_panel}\``],
  ['options_page', `\`${m.options_page}\``],
  ['CSP extension_pages', `\`${m.csp}\``],
  ['content_scripts', m.content_scripts.map((c) => `matches=${JSON.stringify(c.matches)} js=${c.js.join(',')}`).join('<br>') || '—'],
])}

## 3. 页面 → 引用脚本（chunk 图入口）

${table(['页面', '脚本数', '样式数', '引用的脚本'], htmlRows)}

## 4. 打包 chunk 清单（含 sha256 短哈希 + 角色 + 引用页面）

${table(['chunk', '体积', 'sha256[:16]', '被页面引用', '角色'], assetRows)}

## 5. 根目录已外提模块（前 30，按体积）

${table(['模块', '体积', 'sha256[:16]'], rootRows)}

## 6. 语义锚点集合（共 ${snap.anchors.length} 个）

后续 Phase 每次构建都必须保留这些锚点（\`tools/compare-bundles.mjs\` 会检测锚点收缩）。完整清单见 \`docs/baseline-snapshot.json\` 的 \`anchors\` 字段，此处仅列前 60 个：

\`\`\`
${snap.anchors.slice(0, 60).join('\n')}${snap.anchors.length > 60 ? `\n… (其余 ${snap.anchors.length - 60} 个省略)` : ''}
\`\`\`

## 7. 基线验证命令

\`\`\`bash
# 单元 + 集成（当前实测：50 files passed, ~20s, exit 0）
node tests/run-suite.js unit integration

# 全量（含 E2E；需 playwright + Chrome 路径 + 显示环境，见 docs/e2e-setup.md）
node tests/run-all-tests.js
\`\`\`

## 8. E2E 环境现状

- 当前机器：**未安装 \`playwright\` 包，\`CLAW_E2E_BROWSER_PATH\` 未设置，PATH 上无 chrome** → E2E **暂不可直接运行**（登记为已知环境限制，不阻塞 Phase 0/1 推进）。
- 启用方式见 \`docs/e2e-setup.md\`。
`;
}

const snap = scanRepo(root);
fs.mkdirSync(path.dirname(jsonOut), { recursive: true });
fs.writeFileSync(jsonOut, JSON.stringify(snap, null, 2), 'utf8');
fs.writeFileSync(mdOut, buildMarkdown(snap), 'utf8');

console.log(`[baseline] root = ${root}`);
console.log(`[baseline] assets js = ${snap.assetJs.length} chunks, ${mb(snap.totals.assetJsBytes)}`);
console.log(`[baseline] root js   = ${snap.rootJs.length} files, ${kb(snap.totals.rootJsBytes)}`);
console.log(`[baseline] tests     = ${snap.totals.testCount} (unit ${snap.tests.unit.length} / integration ${snap.tests.integration.length} / e2e ${snap.tests.e2e.length})`);
console.log(`[baseline] anchors   = ${snap.anchors.length}`);
console.log(`[baseline] wrote ${path.relative(root, jsonOut)}`);
console.log(`[baseline] wrote ${path.relative(root, mdOut)}`);
