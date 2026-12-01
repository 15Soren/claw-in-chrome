// 读 options 页「源码」拼接文本（src/pages/options/** 全部 .ts/.tsx/.js/.mjs/.cjs）。
// 目的：把 options 相关回归测试与「构建产物文本」解耦，改为对源码契约断言；
// 源码即原 chunk 逐字迁入，故既有字面断言保持不变即可通过。后续按域拆分模块后仍拼接全部源码。
const fs = require("node:fs");
const path = require("node:path");

const OPTIONS_SRC_DIR = path.join(__dirname, "..", "..", "src", "pages", "options");

function walk(dir) {
  const out = [];
  for (const name of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, name.name);
    if (name.isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
}

function readOptionsSource() {
  const files = walk(OPTIONS_SRC_DIR)
    .filter((f) => /\.(ts|tsx|js|mjs|cjs)$/.test(f))
    .sort();
  return files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
}

module.exports = { readOptionsSource, OPTIONS_SRC_DIR };
