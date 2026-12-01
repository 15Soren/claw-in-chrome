// @ts-nocheck
// src/pages/options/options-subviews.tsx —— Batch ②③ 由 options.page.ts 按域拆分。
// 子视图分发 J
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
import { cpGithubUpdateSection } from "./options-github-section";

export const J = ({ subview: a }) => {
  const i = a === "provider";
  const o = a === "session";
  const l = a === "prompt";
  const d = a === "mcp";
  const m = !i && !o && !l && !d;
  const __cpOptionsProviderMountAnchorId = "cp-options-provider-anchor";
  const __cpOptionsSessionMountAnchorId = "cp-options-session-anchor";
  const __cpOptionsPromptMountAnchorId = "cp-options-prompt-anchor";
  const __cpOptionsMcpMountAnchorId = "cp-options-mcp-anchor";
  const __cpOptionsDebugMountAnchorId = "cp-options-debug-anchor";
  // custom-provider-settings.js / options-debug-logger.js 会依赖这些 DOM 挂载点做跨脚本注入。
  return n.jsxs("div", {
    className: "space-y-6",
    children: [
      n.jsx("div", {
        id: __cpOptionsProviderMountAnchorId,
        hidden: !i,
      }),
      n.jsx("div", {
        id: __cpOptionsSessionMountAnchorId,
        hidden: !o,
      }),
      n.jsx("div", {
        id: __cpOptionsPromptMountAnchorId,
        hidden: !l,
      }),
      n.jsx("div", {
        id: __cpOptionsMcpMountAnchorId,
        hidden: !d,
      }),
      n.jsxs("div", {
        className: "space-y-6",
        hidden: !m,
        children: [
          n.jsx(cpGithubUpdateSection, {}),
          n.jsx("div", {
            id: __cpOptionsDebugMountAnchorId,
            className: "space-y-6",
          }),
        ],
      }),
    ],
  });
};

