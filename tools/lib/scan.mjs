// tools/lib/scan.mjs
// 只读扫描仓库结构，为基线快照与构建产物比对提供统一事实来源。
// 纯读，不写、不执行扩展，不改任何业务/配置代码。
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

/** 完整 sha256（小写十六进制） */
export function sha256(file) {
  return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
}

/** 前 16 位短哈希，便于人读 */
export function shortHash(file) {
  return sha256(file).slice(0, 16);
}

function listFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isFile())
    .map((d) => d.name)
    .sort();
}

/** 扫描某个目录下的 *.js / *.css，产出 {name,size,sha256,short} 列表 */
export function listWithHashes(dir, exts) {
  return listFiles(dir)
    .filter((n) => exts.some((e) => n.endsWith(e)))
    .map((name) => {
      const p = path.join(dir, name);
      const size = fs.statSync(p).size;
      return { name, size, sha256: sha256(p), short: shortHash(p) };
    });
}

function readText(p) {
  try { return fs.readFileSync(p, 'utf8'); } catch { return ''; }
}

/** 从若干 JS 文本里抽取语义锚点：__cpXxx 标识符 与 globalThis.XXX */
export function extractAnchors(texts) {
  const anchors = new Set();
  const reCp = /__cp[A-Za-z0-9_]+/g;
  const reGlobal = /globalThis\.(__[A-Za-z0-9_]+)/g;
  for (const t of texts) {
    let m;
    while ((m = reCp.exec(t))) anchors.add(m[0]);
    while ((m = reGlobal.exec(t))) anchors.add('globalThis.' + m[1]);
  }
  return [...anchors].sort();
}

/** 解析根目录 HTML，抽取其引用的脚本/样式相对路径 */
export function extractHtmlRefs(root, htmlFiles) {
  const out = {};
  for (const f of htmlFiles) {
    const p = path.join(root, f);
    const txt = readText(p);
    const js = [...txt.matchAll(/<script[^>]+src="([^"]+)"/g)].map((m) => m[1]);
    const css = [...txt.matchAll(/<link[^>]+href="([^"]+\.css)"/g)].map((m) => m[1]);
    out[f] = { scripts: [...new Set(js)], styles: [...new Set(css)] };
  }
  return out;
}

/** 精简 manifest 中与「入口完整性」相关的字段 */
export function manifestSummary(root) {
  const p = path.join(root, 'manifest.json');
  if (!fs.existsSync(p)) return null;
  let m;
  try { m = JSON.parse(readText(p)); } catch { return null; }
  return {
    manifest_version: m.manifest_version,
    version: m.version,
    background: m.background?.service_worker || null,
    background_type: m.background?.type || null,
    content_scripts: (m.content_scripts || []).map((cs) => ({ matches: cs.matches, js: cs.js || [] })),
    side_panel: m.side_panel?.default_path || null,
    action: m.action || null,
    options_page: m.options_page || m.options_ui?.page || null,
    csp: m.content_security_policy?.extension_pages || null,
    host_permissions: m.host_permissions || [],
    externally_connectable: m.externally_connectable || null,
  };
}

/** 汇总某个根目录的结构事实 */
export function scanRepo(root) {
  const assetsDir = path.join(root, 'assets');
  const htmlFiles = listFiles(root).filter((n) => n.endsWith('.html'));

  const assetJs = listWithHashes(assetsDir, ['.js']);
  const assetCss = listWithHashes(assetsDir, ['.css']);
  const rootJs = listWithHashes(root, ['.js']);
  const rootCss = listWithHashes(root, ['.css']);

  const allJsTexts = [
    ...assetJs.map((f) => readText(path.join(assetsDir, f.name))),
    ...rootJs.map((f) => readText(path.join(root, f.name))),
  ];
  const anchors = extractAnchors(allJsTexts);

  // 测试清单
  const testsDir = path.join(root, 'tests');
  const suite = (name) => listFiles(path.join(testsDir, name)).filter((n) => n.endsWith('.test.js'));

  const i18nDir = path.join(root, 'i18n');
  const i18n = listFiles(i18nDir);

  return {
    root,
    generatedAt: new Date().toISOString(),
    manifest: manifestSummary(root),
    assetJs,
    assetCss,
    rootJs,
    rootCss,
    htmlRefs: extractHtmlRefs(root, htmlFiles),
    anchors,
    tests: { unit: suite('unit'), integration: suite('integration'), e2e: suite('e2e') },
    i18n,
    totals: {
      assetJsBytes: assetJs.reduce((s, f) => s + f.size, 0),
      assetCssBytes: assetCss.reduce((s, f) => s + f.size, 0),
      rootJsBytes: rootJs.reduce((s, f) => s + f.size, 0),
      rootCssBytes: rootCss.reduce((s, f) => s + f.size, 0),
      testCount: suite('unit').length + suite('integration').length + suite('e2e').length,
    },
  };
}

export { readText };
