// tools/build-extension.mjs
// Phase 1 · 旁路 Vite 直通构建。产出可加载运行的 dist/，且不改变运行行为。
//
// 流程：
//   1) 把「扩展静态载荷」暂存到 .vite-build/public（assets/ 根级模块 / i18n / 图标 / manifest /
//      offscreen·gif_viewer·blocked 页面）；
//   2) 用 Vite 原生多入口构建 4 个页面 HTML（其余脚本/样式都以 public 资源形式被原样保留）；
//   3) 校验产物：manifest 入口存在、页面引用的脚本/样式都能在 dist 解析、入口 HTML 引用集与源一致；
//   4) 写 dist/build-info.json（构建元数据）。
//
// 用法: node tools/build-extension.mjs   （或 npm run build）
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
import { makeConfig } from '../vite.config.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const staging = path.join(root, '.vite-build/public');
const dist = path.join(root, 'dist');

// Vite 处理的入口页面
const ENTRY_HTML = ['sidepanel.html', 'options.html', 'visualizer.html', 'pairing.html'];
// 原样复制的目录
const STATIC_DIRS = ['assets', 'i18n', 'sounds'];
// 原样复制的根级文件扩展
const ROOT_FILE_EXT = ['.js', '.css', '.png', '.svg', '.ico', '.woff2', '.woff', '.ttf'];

const log = (...a) => console.log('[build]', ...a);

function rmrf(dir) { fs.rmSync(dir, { recursive: true, force: true }); }
function mkdirp(dir) { fs.mkdirSync(dir, { recursive: true }); }

function copyDir(srcDir, dstDir) {
  mkdirp(dstDir);
  for (const name of fs.readdirSync(srcDir)) {
    const s = path.join(srcDir, name);
    const d = path.join(dstDir, name);
    if (fs.statSync(s).isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}

function stagePublic() {
  // 只清理 public 暂存目录，保留 .vite-build/metafile（单例门禁用）与 _backup_pre_phase3（改前备份）
  rmrf(staging);
  mkdirp(staging);
  for (const d of STATIC_DIRS) {
    const s = path.join(root, d);
    if (fs.existsSync(s)) copyDir(s, path.join(staging, d));
  }
  const entrySet = new Set(ENTRY_HTML);
  for (const name of fs.readdirSync(root)) {
    const p = path.join(root, name);
    if (!fs.statSync(p).isFile()) continue;
    const ext = path.extname(name).toLowerCase();
    const isManifest = name === 'manifest.json';
    const isNonEntryHtml = ext === '.html' && !entrySet.has(name);
    if (isManifest || isNonEntryHtml || ROOT_FILE_EXT.includes(ext)) {
      fs.copyFileSync(p, path.join(staging, name));
    }
  }
  log('staged static payload ->', path.relative(root, staging));
}

// 抽取 HTML 中所有「本地绝对引用」(/xxx) 与相对引用
function extractRefs(html) {
  const refs = new Set();
  for (const m of html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/g)) refs.add(m[1]);
  for (const m of html.matchAll(/<link\b[^>]*\bhref="([^"]+)"/g)) refs.add(m[1]);
  return [...refs];
}

// 把引用解析为 dist 下的相对路径（仅本地引用）
function localTarget(ref) {
  if (/^(https?:)?\/\//.test(ref) || ref.startsWith('data:')) return null;
  return ref.startsWith('/') ? ref.slice(1) : ref;
}

function verify(srcDir) {
  const problems = [];
  // 1) manifest 存在 + 所有可解析资源引用都存在
  const mfPath = path.join(dist, 'manifest.json');
  if (!fs.existsSync(mfPath)) problems.push('dist/manifest.json 缺失');
  else {
    const mf = JSON.parse(fs.readFileSync(mfPath, 'utf8'));
    const chk = (p) => { if (!p || /[*]/.test(p)) return; if (!fs.existsSync(path.join(dist, p))) problems.push(`manifest 引用缺失: ${p}`); };
    Object.values(mf.icons || {}).forEach(chk);
    if (mf.action) { Object.values(mf.action.default_icon || {}).forEach(chk); chk(mf.action.default_popup); }
    chk(mf.side_panel?.default_path); chk(mf.options_page); chk(mf.options_ui?.page);
    chk(mf.background?.service_worker);
    for (const cs of mf.content_scripts || []) { (cs.js || []).forEach(chk); (cs.css || []).forEach(chk); }
    for (const war of mf.web_accessible_resources || []) for (const r of war.resources || []) chk(r);
  }
  // 2) 入口 HTML 引用可解析 + 引用集与源一致
  for (const h of ENTRY_HTML) {
    const dstFile = path.join(dist, h);
    const srcFile = path.join(srcDir, h);
    if (!fs.existsSync(dstFile)) { problems.push(`产物缺失页面: ${h}`); continue; }
    const dstRefs = extractRefs(fs.readFileSync(dstFile, 'utf8'));
    for (const r of dstRefs) {
      const t = localTarget(r);
      if (t && !fs.existsSync(path.join(dist, t))) problems.push(`${h} 引用无法在 dist 解析: ${r}`);
    }
    const srcRefs = new Set(extractRefs(fs.readFileSync(srcFile, 'utf8')));
    const dstSet = new Set(dstRefs);
    const removed = [...srcRefs].filter((r) => !dstSet.has(r));
    if (removed.length) problems.push(`${h} 引用集被改动（源有产无）: ${removed.join(', ')}`);
  }
  // 3) 直通不变性：dist 每个文件都必须与源同名文件逐字节一致（build-info.json 除外）
  const walk = (d) => {
    for (const n of fs.readdirSync(d)) {
      const p = path.join(d, n);
      if (fs.statSync(p).isDirectory()) { walk(p); continue; }
      const rel = path.relative(dist, p);
      if (rel === 'build-info.json') continue;
      const src = path.join(srcDir, rel);
      if (!fs.existsSync(src)) { problems.push(`产物出现源没有的多余文件: ${rel}`); continue; }
      if (!fs.readFileSync(p).equals(fs.readFileSync(src))) problems.push(`产物内容与源不一致(非直通): ${rel}`);
    }
  };
  walk(dist);
  return problems;
}

function writeBuildInfo() {
  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  let viteVersion = 'unknown';
  try { viteVersion = JSON.parse(fs.readFileSync(path.join(root, 'node_modules/vite/package.json'), 'utf8')).version; } catch {}
  const info = {
    phase: 'Phase 1 · Vite 直通构建',
    generatedAt: new Date().toISOString(),
    node: process.version,
    vite: viteVersion,
    entryHtml: ENTRY_HTML,
    staticCopied: { dirs: STATIC_DIRS, rootFileExt: ROOT_FILE_EXT },
    project: pkg.name,
  };
  fs.writeFileSync(path.join(dist, 'build-info.json'), JSON.stringify(info, null, 2), 'utf8');
}

async function main() {
  log('root =', root);
  stagePublic();
  const cfg = makeConfig({ root, publicDir: staging, outDir: 'dist' });
  await build(cfg);
  log('vite build done ->', path.relative(root, dist));

  const problems = verify(root);
  if (problems.length) {
    console.error('\n[build] 产物校验失败：');
    for (const p of problems) console.error('  ❌ ' + p);
    process.exit(1);
  }
  log('产物校验通过：manifest 入口、页面引用、内容脚本均可解析，且入口引用集与源一致');

  writeBuildInfo();
  const files = [];
  (function walk(d) {
    for (const n of fs.readdirSync(d)) {
      const p = path.join(d, n);
      if (fs.statSync(p).isDirectory()) walk(p);
      else files.push(path.relative(dist, p));
    }
  })(dist);
  log(`dist 共 ${files.length} 个文件`);
}

main().catch((e) => { console.error(e); process.exit(1); });
