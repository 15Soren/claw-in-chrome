// @ts-nocheck
// src/pages/options/options-general-section.tsx —— Batch ②③ 由 options.page.ts 按域拆分。
// 常规设置区 te + 权限行 ae/se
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

export const te = () => {
  const a = e();
  const [r, i] = s.useState(() => ({
    netloc: [],
    domain_transition: [],
  }));
  const [o, l] = s.useState(true);
  const [d, c] = m(T.NOTIFICATIONS_ENABLED, undefined);
  const __cpOptionsPermissionManagerContract =
    globalThis.__CP_CONTRACT__?.permissionManager || {};
  const __cpOptionsNotificationsEnabledStorageKey = T.NOTIFICATIONS_ENABLED;
  const __cpOptionsAutoApproveAllPermissionRequestsStorageKey =
    __cpOptionsPermissionManagerContract.AUTO_APPROVE_ALL_REQUESTS_STORAGE_KEY ||
    "autoApprovePermissionRequests";
  const __cpOptionsLastPermissionModePreferenceStorageKey =
    __cpOptionsPermissionManagerContract.LAST_PERMISSION_MODE_PREFERENCE_STORAGE_KEY ||
    "lastPermissionModePreference";
  const [
    __cpOptionsAutoApproveAllPermissionRequests,
    __cpSetOptionsAutoApproveAllPermissionRequests,
  ] = m(__cpOptionsAutoApproveAllPermissionRequestsStorageKey, false);
  const { analytics: p } = h();
  const u = s.useMemo(() => new F(() => false), []);
  const x = s.useCallback(async () => {
    l(true);
    try {
      await u.loadPermissions();
      const e = u.getPermissionsByScope();
      i({
        netloc: e.netloc.filter((e) => !e.toolUseId),
        domain_transition: e.domain_transition.filter((e) => !e.toolUseId),
      });
    } catch (e) {
    } finally {
      l(false);
    }
  }, [u]);
  s.useEffect(() => {
    x();
  }, [x]);
  const f = async (e) => {
    await u.revokePermission(e);
    x();
  };
  const __cpHandleOptionsAutoApproveToggle = s.useCallback(
    async (e) => {
      await __cpSetOptionsAutoApproveAllPermissionRequests(e);
      await chrome.storage.local.set({
        [__cpOptionsLastPermissionModePreferenceStorageKey]: e
          ? "skip_all_permission_checks"
          : "ask",
      });
      p?.track?.("claude_chrome.settings.permission_auto_approve_toggled", {
        enabled: e,
      });
    },
    [
      __cpSetOptionsAutoApproveAllPermissionRequests,
      __cpOptionsLastPermissionModePreferenceStorageKey,
      p,
    ],
  );
  const g = (e) =>
    e.scope.type === "domain_transition"
      ? `${e.scope.fromDomain} → ${e.scope.toDomain}`
      : e.scope.netloc ||
        a.formatMessage({
          defaultMessage: "Unknown domain",
          id: "FMvJL9TokP",
        });
  return n.jsx("div", {
    className: "permissions-tab",
    children: n.jsxs("div", {
      className: "space-y-6",
      children: [
        n.jsxs("div", {
          className:
            "bg-bg-100 border border-border-300 rounded-xl px-6 pt-6 pb-6 md:px-8 md:pt-8 md:pb-8",
          children: [
            n.jsx("h3", {
              className: "text-text-100 font-xl-bold",
              children: n.jsx(t, {
                defaultMessage: "Notifications",
                id: "NAidKbB0vi",
              }),
            }),
            n.jsx("p", {
              className: "text-text-300 font-base mt-2 mb-6",
              children: n.jsx(t, {
                defaultMessage:
                  "Get notified when tasks complete or need your input",
                id: "YxhKVgP/H4",
              }),
            }),
            n.jsxs("div", {
              className: "flex items-center justify-between py-4",
              children: [
                n.jsxs("div", {
                  className: "flex-1",
                  children: [
                    n.jsx("div", {
                      className: "font-large text-text-100",
                      children: n.jsx(t, {
                        defaultMessage: "Task completion notifications",
                        id: "u18BzaOjgu",
                      }),
                    }),
                    n.jsx("div", {
                      className: "text-text-400 font-base-sm mt-1",
                      children:
                        d === "enabled"
                          ? n.jsx(t, {
                              defaultMessage:
                                "You'll receive notifications when tasks finish",
                              id: "fhFmwPnm6J",
                            })
                          : d === "disabled"
                            ? n.jsx(t, {
                                defaultMessage: "Notifications are turned off",
                                id: "GzejKCwLFI",
                              })
                            : n.jsx(t, {
                                defaultMessage:
                                  "You haven't set your notification preference yet",
                                id: "Dh7mYgVZea",
                              }),
                    }),
                  ],
                }),
                n.jsxs("label", {
                  className:
                    "relative inline-flex items-center cursor-pointer ml-4",
                  children: [
                    n.jsx("input", {
                      type: "checkbox",
                      className: "sr-only peer",
                      checked: d === "enabled",
                      onChange: (e) =>
                        (async (e) => {
                          const t = e ? "enabled" : "disabled";
                          await c(t);
                        })(e.target.checked),
                    }),
                    n.jsx("div", {
                      className:
                        "w-11 h-6 bg-bg-300 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-accent-100 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-border-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-accent-100",
                    }),
                  ],
                }),
              ],
            }),
          ],
        }),
        n.jsxs("div", {
          className:
            "bg-bg-100 border border-border-300 rounded-xl px-6 pt-6 pb-6 md:px-8 md:pt-8 md:pb-8",
          children: [
            n.jsx("h3", {
              className: "text-text-100 font-xl-bold",
              children: n.jsx(t, {
                defaultMessage: "Permission settings",
                id: "Ik6gCYf6Og",
              }),
            }),
            n.jsx("p", {
              className: "text-text-300 font-base mt-2 mb-6",
              children: n.jsx(t, {
                defaultMessage:
                  "Choose whether Claw should ask before future browser permission requests.",
                id: "gJsw6oh4TA",
              }),
            }),
            n.jsxs("div", {
              className: "flex items-center justify-between py-4",
              children: [
                n.jsxs("div", {
                  className: "flex-1",
                  children: [
                    n.jsx("div", {
                      className: "font-large text-text-100",
                      children: n.jsx(t, {
                        defaultMessage:
                          "Automatically approve future permission requests",
                        id: "lA0hYw8dJm",
                      }),
                    }),
                    n.jsx("div", {
                      className: "text-text-400 font-base-sm mt-1",
                      children:
                        __cpOptionsAutoApproveAllPermissionRequests === true
                          ? n.jsx(t, {
                              defaultMessage:
                                "Future browser permission requests will be approved automatically until you turn this off.",
                              id: "PQK4NNXwVt",
                            })
                          : n.jsx(t, {
                              defaultMessage:
                                "Claw will keep asking before it browses, clicks, types, or navigates on new sites.",
                              id: "Rr4v7Xc1iT",
                            }),
                    }),
                  ],
                }),
                n.jsxs("label", {
                  className:
                    "relative inline-flex items-center cursor-pointer ml-4",
                  children: [
                    n.jsx("input", {
                      type: "checkbox",
                      className: "sr-only peer",
                      checked:
                        __cpOptionsAutoApproveAllPermissionRequests === true,
                      onChange: (e) =>
                        __cpHandleOptionsAutoApproveToggle(
                          e.target.checked,
                        ),
                    }),
                    n.jsx("div", {
                      className:
                        "w-11 h-6 bg-bg-300 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-accent-100 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-border-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-accent-100",
                    }),
                  ],
                }),
              ],
            }),
            n.jsx("div", {
              className: "text-text-400 font-base-sm mt-1",
              children: n.jsx(t, {
                defaultMessage:
                  "Turning this on also sets the default permission mode to skip permission checks. You can still revoke individual site permissions below.",
                id: "BvsF9JQ8oT",
              }),
            }),
          ],
        }),
        n.jsxs("div", {
          className:
            "bg-bg-100 border border-border-300 rounded-xl px-6 pt-6 pb-2 md:px-8 md:pt-8 md:pb-3",
          children: [
            n.jsx("h3", {
              className: "text-text-100 font-xl-bold",
              children: n.jsx(t, {
                defaultMessage: "Your approved sites",
                id: "NFf/0A3zf+",
              }),
            }),
            n.jsx("p", {
              className: "text-text-300 font-base mt-2 mb-6",
              children: n.jsx(t, {
                defaultMessage:
                  "You have allowed Claw to take all actions (browse, click, type) on these sites.",
                id: "7W74V502ms",
              }),
            }),
            o
              ? n.jsx("div", {
                  className: "text-text-400 font-base-sm pb-5",
                  children: n.jsx(t, {
                    defaultMessage: "Loading permissions...",
                    id: "481hO7jC9z",
                  }),
                })
              : r.netloc.length > 0
                ? n.jsx(ae, {
                    permissions: r.netloc,
                    onRevoke: f,
                    formatScope: g,
                  })
                : n.jsx("div", {
                    className: "text-text-400 font-base-sm pb-5",
                    children: n.jsx(t, {
                      defaultMessage: "No sites have been approved yet",
                      id: "B2ROp8L071",
                    }),
                  }),
          ],
        }),
        !o &&
          r.domain_transition.length > 0 &&
          n.jsxs("div", {
            className:
              "bg-bg-100 border border-border-300 rounded-xl px-6 pt-6 pb-2 md:px-8 md:pt-8 md:pb-3",
            children: [
              n.jsx("h3", {
                className: "text-text-100 font-xl-bold",
                children: n.jsx(t, {
                  defaultMessage: "Domain Transitions",
                  id: "uYztQwXf/+",
                }),
              }),
              n.jsx("p", {
                className: "text-text-300 font-base mt-2 mb-6",
                children: n.jsx(t, {
                  defaultMessage:
                    "Permissions for navigating between different domains.",
                  id: "fxDu88cBut",
                }),
              }),
              n.jsx(se, {
                permissions: r.domain_transition,
                onRevoke: f,
                formatScope: g,
              }),
            ],
          }),
        false,
      ],
    }),
  });
};

export const ae = ({ permissions: e, onRevoke: a, formatScope: s }) =>
  n.jsx("div", {
    children: e.map((i, o) =>
      n.jsxs(
        r.Fragment,
        {
          children: [
            n.jsxs("div", {
              className: "py-4 flex items-center justify-between",
              children: [
                n.jsxs("div", {
                  className: "flex-1",
                  children: [
                    n.jsx("div", {
                      className: "font-large text-text-100",
                      children: s(i),
                    }),
                    i.lastUsed &&
                      n.jsx("div", {
                        className: "text-xs text-text-400 mt-1",
                        children: n.jsx(t, {
                          defaultMessage: "Last used: {date}",
                          id: "VbVJvDFrU4",
                          values: {
                            date: new Date(i.lastUsed).toLocaleString(),
                          },
                        }),
                      }),
                  ],
                }),
                n.jsx("button", {
                  onClick: () => a(i.id),
                  className:
                    "ml-4 px-4 py-2 text-danger-000 hover:bg-danger-000/10 rounded-lg transition-all font-base",
                  children: n.jsx(t, {
                    defaultMessage: "Revoke",
                    id: "tnRDuUFRQw",
                  }),
                }),
              ],
            }),
            o < e.length - 1 &&
              n.jsx("div", {
                className: "border-b border-border-400",
              }),
          ],
        },
        i.id,
      ),
    ),
  });

export const se = ({ permissions: e, onRevoke: a, formatScope: s }) =>
  n.jsx("div", {
    children: e.map((i, o) =>
      n.jsxs(
        r.Fragment,
        {
          children: [
            n.jsxs("div", {
              className: "py-4 flex items-center justify-between",
              children: [
                n.jsxs("div", {
                  className: "flex-1",
                  children: [
                    n.jsx("div", {
                      className: "font-large text-text-100",
                      children: s(i),
                    }),
                    i.lastUsed &&
                      n.jsx("div", {
                        className: "text-xs text-text-400 mt-1",
                        children: n.jsx(t, {
                          defaultMessage: "Last used: {date}",
                          id: "VbVJvDFrU4",
                          values: {
                            date: new Date(i.lastUsed).toLocaleString(),
                          },
                        }),
                      }),
                  ],
                }),
                n.jsx("button", {
                  onClick: () => a(i.id),
                  className:
                    "ml-4 px-4 py-2 text-danger-000 hover:bg-danger-000/10 rounded-lg transition-all font-base",
                  children: n.jsx(t, {
                    defaultMessage: "Revoke",
                    id: "tnRDuUFRQw",
                  }),
                }),
              ],
            }),
            o < e.length - 1 &&
              n.jsx("div", {
                className: "border-b border-border-400",
              }),
          ],
        },
        i.id,
      ),
    ),
  });

