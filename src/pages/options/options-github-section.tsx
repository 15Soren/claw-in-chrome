// @ts-nocheck
// src/pages/options/options-github-section.tsx —— Batch ②③ 由 options.page.ts 按域拆分。
// GitHub 更新区与快捷键卡片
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

export const cpGithubUpdateSection = () => {
  const shared = globalThis.__CP_GITHUB_UPDATE_SHARED__;
  const intl = e();
  const locale = intl?.locale || "en-US";
  if (!shared || !globalThis.chrome?.runtime?.id) {
    return null;
  }
  const {
    STORAGE_KEYS: a,
    MESSAGE_TYPES: r,
    formatTimestamp: i,
    summarizeNotes: o,
    readStoredState: l,
    openReleasePage: d,
    openDownloadPage: c,
    createDefaultUpdateInfo: m,
  } = shared;
  const __cpOptionsGithubUpdateStorageKeys = a;
  const __cpOptionsGithubUpdateMessageTypes = r;
  const __cpOptionsGithubUpdateInfoStorageKey = a.INFO;
  const __cpOptionsGithubUpdateAutoCheckStorageKey = a.AUTO_CHECK_ENABLED;
  const __cpOptionsGithubUpdateCheckNowAction = r.CHECK_NOW;
  const h = cpGetGithubUpdateStrings(locale);
  const p = locale;
  const u = globalThis.chrome?.runtime?.getManifest?.().version || "";
  const [x, f] = s.useState(() => ({
    info: m(u),
    autoCheckEnabled: true,
  }));
  const [g, b] = s.useState("");
  const [y, v] = s.useState("");
  s.useEffect(() => {
    let e = true;
    const t = async () => {
      const t = await l();
      if (e) {
        f(t);
      }
    };
    t().catch(() => {});
    const s = (t, n) => {
      if (n !== "local") {
        return;
      }
      if (t[a.INFO] || t[a.AUTO_CHECK_ENABLED]) {
        l()
          .then((t) => {
            if (e) {
              f(t);
            }
          })
          .catch(() => {});
      }
    };
    chrome.storage.onChanged.addListener(s);
    return () => {
      e = false;
      chrome.storage.onChanged.removeListener(s);
    };
  }, [a.AUTO_CHECK_ENABLED, a.INFO, l]);
  const j = x?.info || m(u);
  const w = async (e) => {
    try {
      await chrome.storage.local.set({
        [a.AUTO_CHECK_ENABLED]: e,
      });
      f((t) => ({
        ...(t || {}),
        autoCheckEnabled: e,
        info: t?.info || j,
      }));
      v("success");
      b(e ? h.autoCheckSavedOn : h.autoCheckSavedOff);
    } catch (e) {
      v("error");
      b(
        cpGithubUpdateInterpolate(h.checkFailed, {
          message: String(e?.message || e || h.unknown),
        }),
      );
    }
  };
  const k = async () => {
    v("info");
    b(h.checking);
    const e = await cpGithubSendRuntimeMessage({
      type: r.CHECK_NOW,
    });
    if (!e?.ok) {
      v("error");
      b(
        cpGithubUpdateInterpolate(h.checkFailed, {
          message: e?.error || h.unknown,
        }),
      );
      return;
    }
    v("success");
    b(h.checkSucceeded);
    try {
      f(await l());
    } catch {}
  };
  const M = async () => {
    const e = await d(j);
    if (!e) {
      v("error");
      b(
        cpGithubUpdateInterpolate(h.openReleaseFailed, {
          message: h.unknown,
        }),
      );
    }
  };
  const N = async () => {
    const e = await c(j);
    if (!e) {
      v("error");
      b(
        cpGithubUpdateInterpolate(h.openDownloadFailed, {
          message: h.unknown,
        }),
      );
    }
  };
  const __cpOptionsGithubAutoCheckToggle = w;
  const __cpOptionsGithubManualCheckHandler = k;
  const __cpOptionsGithubOpenReleaseHandler = M;
  const __cpOptionsGithubOpenDownloadHandler = N;
  const C = {
    success: {
      color: "#166534",
      background: "rgba(220, 252, 231, 0.72)",
    },
    error: {
      color: "#b91c1c",
      background: "rgba(254, 226, 226, 0.8)",
    },
    info: {
      color: "#1d4ed8",
      background: "rgba(219, 234, 254, 0.8)",
    },
  }[y || "info"];
  const A = (e, t) =>
    n.jsxs("div", {
      style: {
        borderRadius: "16px",
        border: "1px solid var(--border-subtle, rgba(148, 163, 184, 0.25))",
        background: "rgba(248, 250, 252, 0.55)",
        padding: "14px 16px",
        flex: "1 1 220px",
        minWidth: "0",
      },
      children: [
        n.jsx("div", {
          style: {
            fontSize: "12px",
            lineHeight: "1.5",
            color: "#64748b",
          },
          children: e,
        }),
        n.jsx("div", {
          style: {
            marginTop: "6px",
            fontSize: "14px",
            lineHeight: "1.55",
            color: "#0f172a",
            wordBreak: "break-word",
          },
          children: t || h.unknown,
        }),
      ],
    });
  return n.jsx("div", {
    className: "mb-6",
    children: n.jsxs("section", {
      className:
        "cp-page-card cp-page-panel bg-bg-100 border border-border-300 rounded-xl px-6 pt-6 pb-6 md:px-8 md:pt-8 md:pb-8",
      children: [
        n.jsxs("div", {
          className: "cp-page-stack",
          style: {
            display: "flex",
            flexDirection: "column",
            gap: "16px",
          },
          children: [
            n.jsxs("div", {
              children: [
                n.jsx("h3", {
                  className: "cp-page-heading text-text-100 font-xl-bold",
                  children: h.title,
                }),
                n.jsx("p", {
                  className: "cp-page-subheading text-text-300 font-base",
                  children: h.subtitle,
                }),
              ],
            }),
            n.jsx("div", {
              className: "cp-page-meta",
              "data-tone": j.hasUpdate ? "ready" : "loading",
              children: j.hasUpdate ? h.updateAvailable : h.latestReady,
            }),
            n.jsxs("div", {
              style: {
                display: "flex",
                flexWrap: "wrap",
                gap: "12px",
              },
              children: [
                A(h.currentVersion, j.currentVersion || h.unknown),
                A(h.latestVersion, j.latestVersion || h.latestReady),
                A(
                  h.lastCheckedAt,
                  j.lastCheckedAt ? i(j.lastCheckedAt, p) : h.neverChecked,
                ),
              ],
            }),
            n.jsxs("div", {
              className: "cp-page-field",
              children: [
                n.jsx("div", {
                  className: "cp-page-label",
                  children: h.notes,
                }),
                n.jsx("div", {
                  style: {
                    marginTop: "6px",
                    fontSize: "14px",
                    lineHeight: "1.55",
                    color: "#0f172a",
                    wordBreak: "break-word",
                    whiteSpace: "pre-wrap",
                  },
                  children: j.notes ? o(j.notes, 600) : h.notesFallback,
                }),
              ],
            }),
            n.jsxs("div", {
              className: "cp-page-row",
              children: [
                n.jsxs("div", {
                  className: "cp-page-row-copy",
                  children: [
                    n.jsx("div", {
                      className: "cp-page-row-title",
                      children: h.autoCheckLabel,
                    }),
                    n.jsx("p", {
                      className: "cp-page-row-help",
                      children: h.autoCheckHelp,
                    }),
                  ],
                }),
                n.jsxs("div", {
                  style: {
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.75rem",
                    flex: "0 0 auto",
                  },
                  children: [
                    n.jsx("div", {
                      className: "cp-page-meta",
                      "data-tone": x.autoCheckEnabled ? "ready" : "",
                      children: x.autoCheckEnabled
                        ? h.autoCheckOn
                        : h.autoCheckOff,
                    }),
                    n.jsx("button", {
                      type: "button",
                      className: "cp-page-toggle",
                      "data-enabled": x.autoCheckEnabled ? "true" : "false",
                      role: "switch",
                      "aria-checked": x.autoCheckEnabled ? "true" : "false",
                      "aria-label": h.autoCheckLabel,
                      title: h.autoCheckLabel,
                      onClick: () => {
                        w(!x.autoCheckEnabled);
                      },
                    }),
                  ],
                }),
              ],
            }),
            g
              ? n.jsx("div", {
                  style: {
                    borderRadius: "14px",
                    padding: "10px 12px",
                    fontSize: "12px",
                    lineHeight: "1.55",
                    ...C,
                  },
                  children: g,
                })
              : null,
            n.jsxs("div", {
              className: "cp-page-btn-row",
              children: [
                n.jsx("button", {
                  type: "button",
                  className:
                    "px-6 py-3 bg-brand-100 text-oncolor-100 rounded-xl hover:bg-brand-100/90 transition-all font-large disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2",
                  onClick: N,
                  children: h.downloadZip,
                }),
                n.jsx("button", {
                  type: "button",
                  className:
                    "px-6 py-3 bg-bg-100 text-text-200 border border-border-300 rounded-xl hover:bg-bg-200 hover:text-text-100 transition-all font-large disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2",
                  onClick: M,
                  children: h.viewRelease,
                }),
                n.jsx("button", {
                  type: "button",
                  className:
                    "px-6 py-3 bg-bg-100 text-text-200 border border-border-300 rounded-xl hover:bg-bg-200 hover:text-text-100 transition-all font-large disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2",
                  onClick: k,
                  children: h.checkNow,
                }),
              ],
            }),
          ],
        }),
      ],
    }),
  });
};

export const cpKeyboardShortcutCard = () => {
  const [e, a] = s.useState();
  s.useEffect(() => {
    const e = () => {
      chrome.commands.getAll((e) => {
        const t = e.find((e) => e.name === "toggle-side-panel");
        a(t?.shortcut);
      });
    };
    e();
    const t = () => {
      if (document.visibilityState === "visible") {
        e();
      }
    };
    document.addEventListener("visibilitychange", t);
    return () => document.removeEventListener("visibilitychange", t);
  }, []);
  return n.jsxs("div", {
    className:
      "bg-bg-100 border border-border-300 rounded-xl px-6 pt-6 pb-6 md:px-8 md:pt-8 md:pb-8",
    children: [
      n.jsx("h3", {
        className: "text-text-100 font-xl-bold",
        children: n.jsx(t, {
          defaultMessage: "Keyboard shortcut",
          id: "rHyMT1rizz",
        }),
      }),
      n.jsx("p", {
        className: "text-text-300 font-base mt-2 mb-6",
        children: n.jsx(t, {
          defaultMessage:
            "Configure the keyboard shortcut used to open Claw in Chrome.",
          id: "CcjsWsUTac",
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
                  defaultMessage: "Open side panel",
                  id: "MihpzFiE1j",
                }),
              }),
              n.jsx("div", {
                className: "text-text-400 font-base-sm mt-1",
                children: e
                  ? n.jsx(t, {
                      defaultMessage: "Current shortcut: {shortcut}",
                      id: "2x8xsy/VJk",
                      values: {
                        shortcut: n.jsx("kbd", {
                          className:
                            "px-1.5 py-0.5 bg-bg-300 border border-border-300 rounded text-text-200 font-mono text-xs",
                          children: e,
                        }),
                      },
                    })
                  : n.jsx(t, {
                      defaultMessage: "No shortcut configured",
                      id: "7/3PxH3ltB",
                    }),
              }),
            ],
          }),
          n.jsxs("button", {
            onClick: () => {
              chrome.tabs.create({
                url: "chrome://extensions/shortcuts",
              });
            },
            className:
              "flex items-center gap-2 px-4 py-2 text-text-200 hover:bg-bg-200 hover:text-text-100 border border-border-300 rounded-lg transition-all font-base",
            children: [
              n.jsx($, {
                className: "w-4 h-4",
              }),
              n.jsx(t, {
                defaultMessage: "Configure",
                id: "9t1iivhk67",
              }),
            ],
          }),
        ],
      }),
    ],
  });
};

