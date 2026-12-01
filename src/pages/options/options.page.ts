// @ts-nocheck
// src/pages/options/options.page.ts —— options 页入口（Batch ②③ 后仅保留：公共 import、bootstrap、挂载）。
// Batch ④ 图标 -> ./options-icons.tsx ；Batch ① 导航/语言工具 -> ./options-nav-locale.ts ；
// Batch ②③ 各 Section/Tab -> ./options-{primitives,github-section,general-section,prompts-section}.tsx ；页面壳 ce -> ./options-shell.tsx
// 跨 chunk 符号保持原相对引用（index-5uYI7rOK / index-BVS4T5_D / useStorageState-hbwNMVUA / PermissionManager-9s959502，同目录 assets/）。
import { u as e, M as t, R as a } from "./index-5uYI7rOK.js";
import { r as s, j as n, R as r } from "./index-BVS4T5_D.js";
import {
  v as i,
  Q as o,
  al as l,
  am as d,
  V as c,
  ao as m,
  aa as h,
  P as p,
  X as u,
  B as x,
  aj as f,
  Z as g,
  _ as b,
  E as y,
  a8 as v,
  ac as j,
  ab as w,
  K as k,
  ad as M,
  ae as N,
  af as C,
  ag as A,
  N as S,
  a5 as E,
  ak as D,
  ap as L,
  aq as H,
} from "./useStorageState-hbwNMVUA.js";
import {
  S as T,
  m as F,
  c as Z,
  g as O,
  r as I,
  p as z,
  n as R,
  o as _,
} from "./PermissionManager-9s959502.js";
const __cpOptionsDebugLog = (e, t, a) => {
  try {
    globalThis.__CP_OPTIONS_DEBUG__?.log(e, t, a);
  } catch {}
};
import { P, B, V, W, U, Y, $, q, G } from "./options-icons";
import { cpGithubUpdateStrings, cpGithubUpdateInterpolate, cpGetOptionsLocaleKey, cpGetGithubUpdateStrings, cpOptionsNavStrings, cpGetOptionsNavStrings, __cpOptionsSettingsTabTokenPermissions, __cpOptionsSettingsTabTokenPrompts, __cpOptionsSettingsTabTokenOptions, __cpOptionsSettingsTabTokenInternal, __cpOptionsSettingsTabTokens, __cpOptionsSettingsTabDefaultToken, __cpOptionsSettingsTabWhitelist, __cpOptionsHashParamProviderKey, __cpOptionsHashParamTruthyValue, __cpOptionsHashParamProviderAliasSessions, __cpOptionsHashParamProviderAliasPrompts, __cpOptionsHashChangeEventName, cpGetSettingsTabFromHash, cpGetOptionsSubviewFromHash, __cpOptionsSettingsTabHashParser, __cpOptionsSubviewHashParser, __cpOptionsProviderSubviewToken, __cpOptionsSessionSubviewToken, __cpOptionsPromptSubviewToken, __cpOptionsMcpSubviewToken, cpGithubSendRuntimeMessage, __cpOptionsGithubRuntimeMessageBridge } from "./options-nav-locale";
import { ce } from "./options-shell";

const __cpOptionsBootstrapRuntimeChain = [R, _, L];
const __cpOptionsRootComponent = ce;
const __cpOptionsAppShell = H;
R();
_();
L();
const __cpOptionsRootMountElementId = "root";
__cpOptionsDebugLog("options.bootstrap.before-render", {
  hasRoot: !!document.getElementById(__cpOptionsRootMountElementId),
  hash: window.location.hash,
});
a.createRoot(document.getElementById(__cpOptionsRootMountElementId)).render(
  n.jsx(r.StrictMode, {
    children: n.jsx(__cpOptionsAppShell, {
      pageName: "Options",
      children: n.jsx(__cpOptionsRootComponent, {}),
    }),
  }),
);
__cpOptionsDebugLog("options.bootstrap.after-render", {
  hash: window.location.hash,
});
export {};

