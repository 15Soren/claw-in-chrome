// tools/build-vendor.mjs
// 逐块 vendor 构建：把 src/vendor 下的转接层/重写层打成「与旧 assets chunk 同名同位置」
// 的等价 chunk，随后由 tools/build-extension.mjs 原样复制进 dist。
//
// 两个 bundler：
//   · esbuild —— 用于 punycode（真叶子库）与 react-barrel（React 单例桶）。
//   · rollup  —— 用于 i18n 融合块。原因：旧 assets/index-5uYI7rOK.js 是**未压缩**产物，
//     既有 anchor 回归测试按字面匹配第一方文本（const kn / dataset.cpUiLocale = t; /
//     kn.find((e) => …) / 中文标签）。esbuild 在 bundle 时会把顶层 const 降级为 var、
//     并对与依赖冲突/同名遮蔽的局部名做改名（t→t2、e→e3…），破坏这些文本锚点；
//     rollup 保留 ESM 顶层 const 与函数内标识符与遮蔽语义（CJS 依赖被包进函数作用域），
//     与原始 Vite/rollup 产物一致，从而 anchor 测试无需改动即可通过。
//
// 每个产物同时落一份 esbuild 兼容的 metafile 到 .vite-build/metafile/<chunk>.meta.json，
// 供 tools/check-react-singleton.mjs 做「React 只在桶内、融合块 external 到桶」的门禁。
//
// 用法: node tools/build-vendor.mjs   （或 npm run build:vendor）
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import esbuild from 'esbuild';
import { rollup } from 'rollup';
import nodeResolve from '@rollup/plugin-node-resolve';
import commonjs from '@rollup/plugin-commonjs';
import ts from 'typescript';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const metaDir = path.join(root, '.vite-build/metafile');

const shimReact = path.join(root, 'src/vendor/react-singleton-shim.cjs');
const shimJsx = path.join(root, 'src/vendor/jsx-runtime-singleton-shim.cjs');

// 把被打包依赖内部对 react / react/jsx-runtime 的 require 重定向到单例桥，
// 并把桶 ./index-BVS4T5_D.js 标记 external（运行时按相对路径解析到同目录桶）。
const singletonPlugin = {
  name: 'react-singleton',
  setup(build) {
    build.onResolve({ filter: /^react$/ }, () => ({ path: shimReact }));
    build.onResolve({ filter: /^react\/jsx-runtime$/ }, () => ({ path: shimJsx }));
    build.onResolve({ filter: /^react\/jsx-dev-runtime$/ }, () => ({ path: shimJsx }));
    build.onResolve({ filter: /(^|\/)index-BVS4T5_D\.js$/ }, () => ({ path: './index-BVS4T5_D.js', external: true }));
  },
};
// rollup 版单例插件（resolveId 形态）
const singletonPluginRollup = {
  name: 'react-singleton',
  resolveId(source) {
    if (source === 'react') return shimReact;
    if (source === 'react/jsx-runtime' || source === 'react/jsx-dev-runtime') return shimJsx;
    if (/(^|\/)index-BVS4T5_D\.js$/.test(source)) return { id: './index-BVS4T5_D.js', external: true };
    return null;
  },
};
// 把 process.env.NODE_ENV 固定为 "production"（浏览器无 process）
const nodeEnvPlugin = {
  name: 'node-env',
  transform(code) { return { code: code.replace(/process\.env\.NODE_ENV/g, '"production"'), map: null }; },
};
// react-intl 的 intl Context 用**全局单例**承载（与原 index-5uYI7rOK.js 及 useStorageState 等
// 其它 chunk 内自带的 react-intl 副本共享同一个 context）。原因：旧产物里 react-intl 被重复
// 打进多个 chunk，作者用 `window.__REACT_INTL_CONTEXT__ ||= createContext(null)` 让它们共享
// 同一个 context；若重建块用 npm 私有 context，则其它 chunk（如 useStorageState 的弹窗）
// 的 useIntl 读不到 Provider → 抛 "[React Intl] Could not find required intl object" →
// React 19 卸载整根（表现为点“语言”后 UI 消失卡死）。此处等价还原该全局单例约定。
const intlContextSingletonPlugin = {
  name: 'intl-context-singleton',
  transform(code, id) {
    if (
      /[\\/]node_modules[\\/]react-intl[\\/]index\.js$/.test(id) &&
      code.includes('const IntlContext = React.createContext(null);')
    ) {
      return {
        code: code.replace(
          'const IntlContext = React.createContext(null);',
          'const IntlContext = (globalThis.__REACT_INTL_CONTEXT__ ||= React.createContext(null));',
        ),
        map: null,
      };
    }
    return null;
  },
};

// TSX 转译（单文件 transform，不 bundle）：用 TypeScript 官方 transpileModule，
// 保留注释与标识符（anchor 文本不变），仅把 JSX 编译为 react/jsx-runtime 调用。
// 类型检查由独立的 `tsc --noEmit` 门禁负责，这里只做转译。
const tsPlugin = {
  name: 'tsx-transpile',
  transform(code, id) {
    if (!/\.(tsx|ts)$/.test(id) || id.endsWith('.d.ts')) return null;
    const out = ts.transpileModule(code, {
      compilerOptions: {
        jsx: ts.JsxEmit.ReactJSX,
        target: ts.ScriptTarget.ES2022,
        module: ts.ModuleKind.ESNext,
        moduleResolution: ts.ModuleResolutionKind.Bundler,
        esModuleInterop: true,
        removeComments: false,
        isolatedModules: true,
      },
    });
    return { code: out.outputText, map: null };
  },
};

// PairingPrompt(TSX) 专用：把可读 import 说明符接到「单例桶 / i18n 融合块」的转接模块，
// 并把桶与 i18n 块本身标记 external（产物保持 `./index-BVS4T5_D.js` / `./index-5uYI7rOK.js`）。
const pathReactApi = path.join(root, 'src/vendor/react-api.mjs');
const pathJsxApi = path.join(root, 'src/vendor/jsx-runtime-api.mjs');
const pathI18nApi = path.join(root, 'src/vendor/i18n-api.mjs');
const pairingAliasPlugin = {
  name: 'pairing-alias',
  resolveId(source) {
    if (source === 'react') return pathReactApi;
    if (source === 'react/jsx-runtime' || source === 'react/jsx-dev-runtime') return pathJsxApi;
    if (source === '@claw/i18n') return pathI18nApi;
    if (/(^|\/)index-BVS4T5_D\.js$/.test(source)) return { id: './index-BVS4T5_D.js', external: true };
    if (/(^|\/)index-5uYI7rOK\.js$/.test(source)) return { id: './index-5uYI7rOK.js', external: true };
    return null;
  },
};

// Options 页专用：4 个兄弟 chunk 的 import 在 esbuild 侧标记 external（原样保留相对引用）。
// 用 esbuild（而非 rollup）打包：esbuild 保留源码的 import 别名与局部短名，不改写为导出名，
// 从而保证 __cp* 锚点与 `r.CHECK_NOW` 等文本与原产物一致（rollup 会把外部导入重挂到导出名、
// 与页面内同名顶层 const 冲突后加 $1 后缀，破坏锚点）。
const optionsExternalPlugin = {
  name: 'options-external',
  setup(build) {
    build.onResolve(
      { filter: /(?:^|\/)(index-5uYI7rOK|index-BVS4T5_D|useStorageState-hbwNMVUA|PermissionManager-9s959502)\.js$/ },
      (args) => ({ path: args.path, external: true }),
    );
  },
};

const VENDORS = [
  {
    name: 'punycode',
    bundler: 'esbuild',
    entry: 'src/vendor/punycode.shim.mjs',
    out: 'assets/punycode.es6-D49_gIz_.js',
  },
  {
    name: 'react-barrel',
    bundler: 'esbuild',
    entry: 'src/vendor/react-barrel.entry.mjs',
    out: 'assets/index-BVS4T5_D.js',
    define: { 'process.env.NODE_ENV': '"production"' },
  },
  {
    name: 'i18n',
    bundler: 'rollup',
    entry: 'src/vendor/i18n.entry.mjs',
    out: 'assets/index-5uYI7rOK.js',
  },
  {
    // 第一方 TSX 组件样板站：从源码还原，构建为与旧 chunk 同名同位置的等价 chunk。
    name: 'pairing-prompt',
    bundler: 'rollup',
    entry: 'src/components/pairing/pairing-prompt.tsx',
    out: 'assets/PairingPrompt-Do4C6yFu.js',
    treeshake: false, // 保留全部 __cp* 保真锚点声明，避免被摇树删除
    plugins: [pairingAliasPlugin, tsPlugin],
  },
  {
    // Batch ①+④：options 页已按域拆到 src/pages/options/（options-icons.tsx / options-nav-locale.ts
    // 由 options.page.ts import）。此处用 esbuild 从源码打包为同名 chunk：4 个兄弟 chunk 走
    // optionsExternalPlugin 原样 external，保持本项目“React 单例桶 + i18n 融合块”不变。
    // 不走 rollup：rollup 会把外部导入重挂到导出名并与页面同名顶层 const 冲突（加 $1 后缀）。
    name: 'options-page',
    bundler: 'esbuild',
    entry: 'src/pages/options/options.page.ts',
    out: 'assets/options-Hyb_OzME.js',
    target: 'es2022',
    minify: false,
    treeShaking: false, // 保留 __cp* 保真锚点声明，避免被摇树删除
    plugins: [optionsExternalPlugin],
  },
];

const log = (...a) => console.log('[vendor]', ...a);
const metaPathFor = (out) => path.join(metaDir, path.basename(out).replace(/\.js$/, '.meta.json'));

async function buildEsbuild(v) {
  const entry = path.join(root, v.entry);
  const out = path.join(root, v.out);
  const result = await esbuild.build({
    entryPoints: [entry],
    outfile: out,
    bundle: true,
    format: 'esm',
    platform: 'browser',
    target: v.target || 'es2020',
    minify: v.minify !== false,
    legalComments: 'none',
    charset: 'utf8',
    metafile: true,
    treeShaking: v.treeShaking === undefined ? true : v.treeShaking,
    plugins: v.plugins || [],
    define: v.define || {},
    logLevel: 'warning',
  });
  fs.writeFileSync(metaPathFor(out), JSON.stringify(result.metafile, null, 2) + '\n', 'utf8');
}

async function buildRollup(v) {
  const entry = path.join(root, v.entry);
  const out = path.join(root, v.out);
  const bundle = await rollup({
    input: entry,
    treeshake: v.treeshake === undefined ? true : v.treeshake,
    external: v.external || [],
    plugins: [
      ...(v.plugins || []),
      singletonPluginRollup,
      nodeEnvPlugin,
      intlContextSingletonPlugin,
      nodeResolve({ browser: true, preferBuiltins: false }),
      commonjs(),
    ],
    onwarn() {},
  });
  const { output } = await bundle.generate({
    format: 'esm',
    exports: 'named',
    sourcemap: false,
    paths: v.outputPaths || {},
  });
  const code = output.map((o) => o.code || '').join('');
  fs.writeFileSync(out, code, 'utf8');
  // 合成 esbuild 兼容 metafile（inputs 取 rollup 模块 id）
  const ids = (bundle.cache && bundle.cache.modules ? bundle.cache.modules.map((m) => m.id) : []);
  const inputs = {};
  for (const id of ids) inputs[id] = { bytes: 0 };
  inputs[entry] = { bytes: code.length };
  fs.writeFileSync(metaPathFor(out), JSON.stringify({ inputs }, null, 2) + '\n', 'utf8');
  await bundle.close();
}

async function buildCopy(v) {
  const entry = path.join(root, v.entry);
  const out = path.join(root, v.out);
  fs.copyFileSync(entry, out);
}

async function main() {
  fs.mkdirSync(metaDir, { recursive: true });
  for (const v of VENDORS) {
    if (v.bundler === 'rollup') await buildRollup(v);
    else if (v.bundler === 'copy') await buildCopy(v);
    else await buildEsbuild(v);
    log(`built ${v.name} (${v.bundler}): ${v.entry} -> ${v.out}  (+metafile)`);
  }
  log(`done (${VENDORS.length} vendor chunk(s))`);
}

main().catch((e) => { console.error(e); process.exit(1); });
