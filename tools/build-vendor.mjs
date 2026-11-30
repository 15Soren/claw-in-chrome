// tools/build-vendor.mjs
// Phase 2 · 逐块 vendor 构建：把 src/vendor 下的转接层用 esbuild 打成
// 「与旧 assets chunk 同名同位置」的等价 chunk，随后由 tools/build-extension.mjs 原样复制进 dist。
//
// 当前登记：punycode
//   源: src/vendor/punycode.shim.mjs
//   目标: assets/punycode.es6-D49_gIz_.js   (名字必须与旧 chunk 完全一致，消费方 import 才不会断)
//   npm: punycode@2.3.1（精确）
//
// 用法: node tools/build-vendor.mjs   （或 npm run build:vendor）
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import esbuild from 'esbuild';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// 已剥离的叶子 vendor 登记表
const VENDORS = [
  {
    name: 'punycode',
    entry: 'src/vendor/punycode.shim.mjs',
    out: 'assets/punycode.es6-D49_gIz_.js',
  },
];

const log = (...a) => console.log('[vendor]', ...a);

async function main() {
  for (const v of VENDORS) {
    const entry = path.join(root, v.entry);
    const out = path.join(root, v.out);
    await esbuild.build({
      entryPoints: [entry],
      outfile: out,
      bundle: true,
      format: 'esm',
      platform: 'browser',
      target: 'es2020',
      minify: true,          // vendor 产物按常规压缩；可读源码在 src/vendor
      legalComments: 'none',
      logLevel: 'warning',
    });
    log(`built ${v.name}: ${v.entry} -> ${v.out}`);
  }
  log(`done (${VENDORS.length} vendor chunk(s))`);
}

main().catch((e) => { console.error(e); process.exit(1); });
