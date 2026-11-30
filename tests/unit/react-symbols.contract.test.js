"use strict";
/*
 * react-symbols.contract.test.js
 * ---------------------------------------------------------------------------
 * Phase 3 station1 —— 9+8 导出符号「黄金指纹契约测试」。
 *
 * 作用：确保 index-BVS4T5_D.js（React 单例桶）与 index-5uYI7rOK.js
 *       （react-dom + react-intl + 第一方 i18n 融合块）重建后，对外暴露的
 *       符号在 名称 / 类型 / 结构 / 版本 / 关键语义关系 上与真人产物完全等价。
 *
 * 数据源：tests/fixtures/react-symbols.golden.json（从真人 assets 生成，勿随意重写）
 * 待测目录：env REACT_SYMBOL_DIR（默认 项目根/assets）
 *
 * 只断言「环境无关」事实；随环境变化的键值（globalThis、定时器对象）改用
 * 语义关系断言（=== globalThis 等）。任何不一致 → 抛错退出码 1。
 */
const path = require("node:path");
const fs = require("node:fs");
const assert = require("node:assert");

const probe = require("../helpers/react-symbol-probe.cjs");

const ROOT = path.resolve(__dirname, "../..");
const GOLDEN = path.join(ROOT, "tests/fixtures/react-symbols.golden.json");
const TARGET_DIR = path.resolve(ROOT, process.env.REACT_SYMBOL_DIR || "assets");

function fail(msg) {
  throw new Error(msg);
}

function cmpExport(chunkName, name, want, got) {
  const where = `${chunkName}#${name}`;
  if (!got) fail(`${where}: 缺少该导出`);
  if (want.type !== got.type) fail(`${where}: type 期望 ${want.type} 实得 ${got.type}`);

  if (want.special) {
    if (got.special !== want.special)
      fail(`${where}: special 期望 ${want.special} 实得 ${got.special || "(none)"}`);
    return;
  }
  if (want.type === "function") {
    assert.strictEqual(got.length, want.length, `${where}: 参数个数 length 不一致`);
    assert.strictEqual(got.displayName, want.displayName, `${where}: displayName 不一致`);
    return;
  }
  if (want.type === "object") {
    if (want.isArray) {
      assert.strictEqual(got.isArray, true, `${where}: 期望数组`);
      assert.deepStrictEqual(got.value, want.value, `${where}: 数组内容不一致`);
      assert.strictEqual(got.length, want.length, `${where}: 数组长度不一致`);
      return;
    }
    if (want.memo) {
      assert.strictEqual(got.memo, true, `${where}: 期望 memo 对象`);
      assert.strictEqual(got.$$typeof, want.$$typeof, `${where}: $$typeof 不一致`);
      assert.strictEqual(got.displayName, want.displayName, `${where}: memo displayName 不一致`);
      assert.strictEqual(got.typeDisplayName, want.typeDisplayName, `${where}: memo type.displayName 不一致`);
      return;
    }
    assert.strictEqual(got.keyCount, want.keyCount, `${where}: 键数量 ${got.keyCount} != ${want.keyCount}`);
    assert.deepStrictEqual(got.keys, want.keys, `${where}: 键集合不一致`);
    if (want.version !== undefined)
      assert.strictEqual(got.version, want.version, `${where}: version 不一致`);
    return;
  }
  // 其它原始类型
  assert.deepStrictEqual(got.value, want.value, `${where}: 值不一致`);
}

async function main() {
  const golden = JSON.parse(fs.readFileSync(GOLDEN, "utf8"));
  assert.ok(fs.existsSync(path.join(TARGET_DIR, probe.BARREL)), `目标目录缺少 ${probe.BARREL}：${TARGET_DIR}`);
  assert.ok(fs.existsSync(path.join(TARGET_DIR, probe.I18N)), `目标目录缺少 ${probe.I18N}：${TARGET_DIR}`);

  const { bvs, i18n } = await probe.loadChunks(TARGET_DIR);
  const actual = {
    [probe.BARREL]: probe.describeModule(bvs),
    [probe.I18N]: probe.describeModule(i18n),
  };

  let checked = 0;
  for (const chunkName of [probe.BARREL, probe.I18N]) {
    const wantChunk = golden.exports[chunkName];
    const gotChunk = actual[chunkName];
    const wantNames = Object.keys(wantChunk).sort();
    const gotNames = Object.keys(gotChunk).sort();
    assert.deepStrictEqual(
      gotNames,
      wantNames,
      `${chunkName}: 导出名称集合不一致\n  期望 ${wantNames.join(",")}\n  实得 ${gotNames.join(",")}`
    );
    for (const name of wantNames) {
      cmpExport(chunkName, name, wantChunk[name], gotChunk[name]);
      checked++;
    }
  }

  /* ---------------- 关键语义关系（无法用 JSON 表达的不变式） ---------------- */
  // 桶：r === R；d.default === R；a() === R；c === globalThis；j 有 jsx
  assert.strictEqual(bvs.r, bvs.R, "桶: r 必须 === R");
  assert.strictEqual(bvs.d.default, bvs.R, "桶: d.default 必须 === R");
  assert.strictEqual(bvs.a(), bvs.R, "桶: a() 必须 === R");
  assert.strictEqual(bvs.c, globalThis, "桶: c 必须 === globalThis");
  assert.strictEqual(typeof bvs.j.jsx, "function", "桶: j.jsx 必为函数");
  assert.strictEqual(typeof bvs.e, "function", "桶: e 必须为函数(__toESM)");
  assert.strictEqual(typeof bvs.g, "function", "桶: g 必须为函数(getDefaultExportFromCjs)");

  // 融合块：R = react-dom/client（createRoot/hydrateRoot/version），
  //         r() = 完整 react-dom（createRoot + createPortal 合并在一个模块）
  assert.strictEqual(typeof i18n.R.createRoot, "function", "融合块: R.createRoot 缺失");
  assert.strictEqual(typeof i18n.R.hydrateRoot, "function", "融合块: R.hydrateRoot 缺失");
  assert.strictEqual(i18n.R.version, "19.2.4", "融合块: R.version 必须 19.2.4");
  const fullDom = i18n.r();
  // 注意：React 19 里 react-dom 主入口不再导出 createRoot（它在 react-dom/client），
  // 主入口导出 createPortal / flushSync / version 等；R 才是 client 侧。
  assert.strictEqual(typeof fullDom.createPortal, "function", "融合块: r().createPortal 缺失");
  assert.strictEqual(typeof fullDom.flushSync, "function", "融合块: r().flushSync 缺失");
  assert.strictEqual(fullDom.version, "19.2.4", "融合块: r().version 必须 19.2.4");
  // 第一方 i18n 语义：A 为首选语言即为默认 en-US；L 含中/英两语言（2026-12-01 收敛）；M 为 memo 组件
  assert.strictEqual(i18n.A[0], "en-US", "融合块: A[0] 必须 en-US");
  assert.strictEqual(i18n.L["zh-CN"], "简体中文", '融合块: L["zh-CN"] 必须 简体中文');
  assert.strictEqual(i18n.M.$$typeof, Symbol.for("react.memo"), "融合块: M.$$typeof 必须 react.memo");

  console.log(`react-symbols contract: OK (${checked} exports across 2 chunks) — dir=${path.relative(ROOT, TARGET_DIR) || "."}`);
}

main().catch((e) => {
  console.error("[react-symbols contract] FAILED:\n" + (e && e.stack ? e.stack : e));
  process.exitCode = 1;
});
