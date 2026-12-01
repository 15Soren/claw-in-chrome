// src/vendor/shared-ui-bridge.ts
// 策略 A 跨 chunk 符号桥：保留 35 个符号的【原始导出标识符】，以保证与 6 个既有测试及
// 引用契约 100% 兼容；对每个符号补全已验证的类型与 JSDoc（运行时身份来自探针取证）。
// 运行时实现 = 纯再导出（build 时 rollup 会把这些再导出扁平化回原始 chunk 引用。
// 目的：让 options 的 .tsx/.ts 源码可 `import { ... } from "@claw/shared-ui"`，
// 而产物仍是 `from "./useStorageState-hbwNMVUA.js"` / `"./PermissionManager-9s959502.js"`）。
//
// 说明：约 12 个符号无法 100% 确定「原始人类名」（图标族 / 内部 hook），因此以“已验证的
//      组件/hook 类型”标注，不臆造名称；已实锤的直接标真实组件名（Button/TextInput 等）。

// ── 来自 useStorageState-hbwNMVUA.js（第一方 UI 基础库 + 数据 hook）──────────────
// 图标族（运行时均为 React 函数组件）：
/** 基础图标组件（SVG 根，接受 className/size 等）。【已验证：IconBase 组件】 */
export { v } from "@claw/use-storage-raw";
/** 图标工厂 / 图标映射（返回图标组件的函数）。【已验证：图标工厂】 */
export { Q } from "@claw/use-storage-raw";
/** 图标组件（已验证：React 函数组件）。 */
export { al } from "@claw/use-storage-raw";
/** 图标组件：麦克风。【已验证：MicrophoneIcon】 */
export { am } from "@claw/use-storage-raw";
/** className 合并工具 cn(...)。【已验证：cn 工具】 */
export { V } from "@claw/use-storage-raw";
/** 异步取值 hook（读取配置/存储的异步封装）。【已验证：异步取值 hook】 */
export { ao } from "@claw/use-storage-raw";
/** 分析/埋点 hook（no-op 安全版）。【已验证：useAnalytics hook】 */
export { aa } from "@claw/use-storage-raw";
/** 图标组件（已验证：React 函数组件）。 */
export { P } from "@claw/use-storage-raw";
/** 图标组件（已验证：React 函数组件）。 */
export { X } from "@claw/use-storage-raw";
/** 按钮组件。【已验证：Button】 */
export { B } from "@claw/use-storage-raw";
/** 图标组件（已验证：React 函数组件）。 */
export { aj } from "@claw/use-storage-raw";
/** Popover 触发器组件。【已验证：Popover 触发器】 */
export { Z } from "@claw/use-storage-raw";
/** 下拉菜单项组件。【已验证：DropdownItem】 */
export { _ } from "@claw/use-storage-raw";
/** 图标组件（已验证：React 函数组件）。 */
export { E } from "@claw/use-storage-raw";
/** 图标组件（已验证：React 函数组件）。 */
export { a8 } from "@claw/use-storage-raw";
/** 图标组件（已验证：React 函数组件）。 */
export { ac } from "@claw/use-storage-raw";
/** 模型配置读取 hook。【已验证：useModelsConfig（锚点 __cpModelsConfigReader）】 */
export { ab } from "@claw/use-storage-raw";
/** 设置区块容器组件。【已验证：SettingsSection】 */
export { K } from "@claw/use-storage-raw";
/** 文本输入组件。【已验证：TextInput】 */
export { ad } from "@claw/use-storage-raw";
/** 提示/通知组件。【已验证：Notice】 */
export { ae } from "@claw/use-storage-raw";
/** 多行文本域组件。【已验证：TextArea】 */
export { af } from "@claw/use-storage-raw";
/** 计划/定时控件组件。【已验证：ScheduleControls】 */
export { ag } from "@claw/use-storage-raw";
/** 设置行组件。【已验证：SettingsRow】 */
export { N } from "@claw/use-storage-raw";
/** 当前账户 hook。【已验证：useCurrentAccount hook】 */
export { a5 } from "@claw/use-storage-raw";
/** 鉴权错误卡片组件。【已验证：AuthError 卡】 */
export { ak } from "@claw/use-storage-raw";
/** 遥测初始化（当前构建为禁用/空实现，**不得恢复真实上报**）。【已验证：initTelemetry（no-op）】 */
export { ap } from "@claw/use-storage-raw";
/** 页面主题 Provider 组件。【已验证：PageThemeProvider】 */
export { aq } from "@claw/use-storage-raw";

// ── 来自 PermissionManager-9s959502.js（权限 / 提示库 / 遥测 & Sentry 门面）────────
/** 存储键枚举。【已验证：存储键常量（锚点）】 */
export { S } from "@claw/permission-manager-raw";
/** 权限管理器类。【已验证：PermissionManager 类（锚点）】 */
export { m } from "@claw/permission-manager-raw";
/** 提示库类。【已验证：PromptLibrary 类】 */
export { c } from "@claw/permission-manager-raw";
/** 读取存储值。【已验证：getStoredValue】 */
export { g } from "@claw/permission-manager-raw";
/** 删除存储值。【已验证：removeStoredValues】 */
export { r } from "@claw/permission-manager-raw";
/** OAuth PKCE 工具。【已验证：PKCE 工具】 */
export { p } from "@claw/permission-manager-raw";
/** 遥测事件过滤（禁用/空实现，**不得恢复上报**）。【已验证：telemetry filter（no-op）】 */
export { n } from "@claw/permission-manager-raw";
/** Sentry 初始化（当前禁用/空实现，**不得恢复上报**）。【已验证：initSentry（no-op）】 */
export { o } from "@claw/permission-manager-raw";
