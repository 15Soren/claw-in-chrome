#!/usr/bin/env node
/*
 * gen-react-golden.mjs
 * 从指定目录（默认 assets/，即"真人 React 19.2.4 桶"）抽取 9+8 导出符号的
 * 环境无关指纹，写入 tests/fixtures/react-symbols.golden.json。
 *
 * 用法：
 *   node tools/gen-react-golden.mjs [sourceDir] [outFile]
 * 说明：golden 是"语义契约的黄金快照"，只在人工确认后重新生成；不要为了
 *       让契约测试变绿而随意重跑覆盖。
 */
import path from "node:path";
import fs from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const require = createRequire(import.meta.url);
const probe = require(path.join(ROOT, "tests/helpers/react-symbol-probe.cjs"));

const sourceDir = path.resolve(ROOT, process.argv[2] || "assets");
const outFile = path.resolve(ROOT, process.argv[3] || "tests/fixtures/react-symbols.golden.json");

const data = await probe.describeDir(sourceDir);
fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(outFile, JSON.stringify(data, null, 2) + "\n", "utf8");

const b = data.exports[probe.BARREL];
const i = data.exports[probe.I18N];
console.log(`[gen-react-golden] source = ${path.relative(ROOT, sourceDir)}`);
console.log(`[gen-react-golden] ${probe.BARREL}: ${Object.keys(b).length} exports -> ${Object.keys(b).join(",")}`);
console.log(`[gen-react-golden] ${probe.I18N}: ${Object.keys(i).length} exports -> ${Object.keys(i).join(",")}`);
console.log(`[gen-react-golden] wrote ${path.relative(ROOT, outFile)}`);
