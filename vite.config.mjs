// vite.config.mjs
// Phase 1 · 直通构建配置（可被 tools/build-extension.mjs 以编程方式调用，也可作 CLI 参考）。
//
// 设计：4 个页面（sidepanel/options/visualizer/pairing）作为 Vite 原生多入口；
// 其余产物（assets/ 根级模块 / i18n / 图标 / manifest / offscreen·gif_viewer·blocked 页面）全部走
// publicDir 原样复制。页面里对 `/assets/*`、`/xxx.js`、`/xxx.css` 的引用在 publicDir 中都能命中，
// 因此 Vite 会把它们当作 public 资源原样保留 —— 运行行为零变化。
//
// 注意：publicDir 指向由 tools/build-extension.mjs 生成的暂存目录（.vite-build/public），
// 以免把整个仓库 / node_modules / 测试 / 工具链复制进扩展产物。
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function makeConfig({ root = __dirname, publicDir, outDir = 'dist' } = {}) {
  const entry = (f) => path.resolve(root, f);
  return {
    root,
    configFile: false,
    publicDir,
    appType: 'mpa',
    build: {
      outDir: path.resolve(root, outDir),
      emptyOutDir: true,
      minify: false,          // 直通阶段不压缩，尽量保持产物可读、引用不变
      target: 'es2022',
      assetsDir: 'assets',
      sourcemap: false,
      modulePreload: { polyfill: false },  // 不注入 modulepreload polyfill，保证 HTML 与源逐字节一致
      rollupOptions: {
        input: {
          sidepanel: entry('sidepanel.html'),
          options: entry('options.html'),
          visualizer: entry('visualizer.html'),
          pairing: entry('pairing.html'),
        },
      },
    },
    logLevel: 'info',
  };
}

// 供 `npx vite build` 直接引用（需先由 build 脚本完成 publicDir 暂存）
export default makeConfig({ publicDir: path.resolve(__dirname, '.vite-build/public') });
