// src/pages/options/options-nav-locale.ts
var cpGithubUpdateStrings = {
  zh: {
    title: "扩展更新",
    subtitle: "你可以在这里检查新版本，并跳转到发布页下载最新版插件。",
    currentVersion: "当前版本",
    latestVersion: "最新版本",
    lastCheckedAt: "最后检查",
    notes: "更新说明",
    latestReady: "已是最新版本",
    updateAvailable: "发现新版本，建议尽快手动升级。",
    neverChecked: "尚未检查更新",
    notesFallback: "当前发布没有附带详细更新说明。",
    autoCheckLabel: "自动检查更新",
    autoCheckHelp: "开启后会在启动扩展时和每 24 小时自动检查 GitHub Release。",
    autoCheckOn: "已开启",
    autoCheckOff: "已关闭",
    autoCheckSavedOn: "已开启自动检查更新。",
    autoCheckSavedOff: "已关闭自动检查更新。",
    viewRelease: "查看发布页",
    downloadZip: "下载最新版本",
    checkNow: "立即检查更新",
    checking: "正在检查 GitHub Release...",
    checkFailed: "检查更新失败：{message}",
    checkSucceeded: "已刷新到最新发布信息。",
    openReleaseFailed: "打开发布页失败：{message}",
    openDownloadFailed: "打开下载页失败：{message}",
    unknown: "未知"
  },
  en: {
    title: "Extension updates",
    subtitle: "GitHub builds are updated manually. Check for new releases here and jump to the release page to download the latest ZIP.",
    currentVersion: "Current version",
    latestVersion: "Latest version",
    lastCheckedAt: "Last checked",
    notes: "Release notes",
    latestReady: "You are on the latest version",
    updateAvailable: "A newer version is available. Manual upgrade is recommended.",
    neverChecked: "No update check yet",
    notesFallback: "This release does not include detailed notes.",
    autoCheckLabel: "Auto-check updates",
    autoCheckHelp: "When enabled, the extension checks GitHub Releases on startup and once every 24 hours.",
    autoCheckOn: "Enabled",
    autoCheckOff: "Disabled",
    autoCheckSavedOn: "Automatic update checks enabled.",
    autoCheckSavedOff: "Automatic update checks disabled.",
    viewRelease: "Open release",
    downloadZip: "Download ZIP",
    checkNow: "Check now",
    checking: "Checking GitHub Release...",
    checkFailed: "Update check failed: {message}",
    checkSucceeded: "Release metadata refreshed.",
    openReleaseFailed: "Failed to open release page: {message}",
    openDownloadFailed: "Failed to open download page: {message}",
    unknown: "Unknown"
  }
};
function cpGithubUpdateInterpolate(e8, t8) {
  return String(e8 || "").replace(
    /\{(\w+)\}/g,
    (e9, a8) => t8 && t8[a8] != null ? String(t8[a8]) : ""
  );
}
function cpGetOptionsLocaleKey(e8) {
  return String(e8 || "").toLowerCase().startsWith("zh") ? "zh" : "en";
}
function cpGetGithubUpdateStrings(e8) {
  return cpGithubUpdateStrings[cpGetOptionsLocaleKey(e8)];
}
var cpOptionsNavStrings = {
  zh: {
    provider: "模型供应商",
    session: "会话管理",
    prompt: "提示词修改",
    mcp: "MCP"
  },
  en: {
    provider: "Model provider",
    session: "Session management",
    prompt: "Prompt overrides",
    mcp: "MCP"
  }
};
function cpGetOptionsNavStrings(e8) {
  return cpOptionsNavStrings[cpGetOptionsLocaleKey(e8)];
}
var __cpOptionsSettingsTabTokenPermissions = "permissions";
var __cpOptionsSettingsTabTokenPrompts = "prompts";
var __cpOptionsSettingsTabTokenOptions = "options";
var __cpOptionsSettingsTabTokenInternal = "internal";
var __cpOptionsSettingsTabTokens = [
  __cpOptionsSettingsTabTokenPermissions,
  __cpOptionsSettingsTabTokenPrompts,
  __cpOptionsSettingsTabTokenOptions,
  __cpOptionsSettingsTabTokenInternal
];
var __cpOptionsSettingsTabDefaultToken = __cpOptionsSettingsTabTokenPermissions;
var __cpOptionsSettingsTabWhitelist = __cpOptionsSettingsTabTokens;
var __cpOptionsHashParamProviderKey = "provider";
var __cpOptionsHashParamTruthyValue = "true";
var __cpOptionsHashParamProviderAliasSessions = "sessions";
var __cpOptionsHashParamProviderAliasPrompts = "prompts";
var __cpOptionsHashChangeEventName = "hashchange";
function cpGetSettingsTabFromHash(e8) {
  const t8 = String(e8 || window.location.hash || "").replace(/^#/, "").split("?")[0];
  return __cpOptionsSettingsTabWhitelist.includes(t8) ? t8 : __cpOptionsSettingsTabDefaultToken;
}
function cpGetOptionsSubviewFromHash(e8) {
  const t8 = String(e8 || window.location.hash || "").replace(/^#/, "");
  const a8 = t8.split("?");
  if ((a8[0] || __cpOptionsSettingsTabDefaultToken).toLowerCase() !== __cpOptionsSettingsTabTokenOptions) {
    return "";
  }
  const s9 = String(
    new URLSearchParams(a8[1] || "").get(__cpOptionsHashParamProviderKey) || ""
  ).trim().toLowerCase();
  if (s9 === __cpOptionsHashParamTruthyValue || s9 === __cpOptionsProviderSubviewToken) {
    return __cpOptionsProviderSubviewToken;
  }
  if (s9 === __cpOptionsSessionSubviewToken || s9 === __cpOptionsHashParamProviderAliasSessions) {
    return __cpOptionsSessionSubviewToken;
  }
  if (s9 === __cpOptionsPromptSubviewToken || s9 === __cpOptionsHashParamProviderAliasPrompts) {
    return __cpOptionsPromptSubviewToken;
  }
  if (s9 === __cpOptionsMcpSubviewToken) {
    return __cpOptionsMcpSubviewToken;
  }
  return "";
}
var __cpOptionsSettingsTabHashParser = cpGetSettingsTabFromHash;
var __cpOptionsSubviewHashParser = cpGetOptionsSubviewFromHash;
var __cpOptionsProviderSubviewToken = "provider";
var __cpOptionsSessionSubviewToken = "session";
var __cpOptionsPromptSubviewToken = "prompt";
var __cpOptionsMcpSubviewToken = "mcp";
function cpGithubSendRuntimeMessage(e8) {
  return new Promise((t8) => {
    try {
      chrome.runtime.sendMessage(e8, (a8) => {
        if (chrome.runtime.lastError) {
          t8({
            ok: false,
            error: chrome.runtime.lastError.message
          });
          return;
        }
        t8(
          a8 || {
            ok: true
          }
        );
      });
    } catch (e9) {
      t8({
        ok: false,
        error: String(e9?.message || e9 || "")
      });
    }
  });
}
var __cpOptionsGithubRuntimeMessageBridge = cpGithubSendRuntimeMessage;

// src/pages/options/options-icons.tsx
import { r as s } from "./index-BVS4T5_D.js";
import { v as i, Q as o } from "./useStorageState-hbwNMVUA.js";
var P = /* @__PURE__ */ new Map([
  [
    "bold",
    s.createElement(
      s.Fragment,
      null,
      s.createElement("path", {
        d: "M76,64A12,12,0,0,1,88,52H216a12,12,0,0,1,0,24H88A12,12,0,0,1,76,64Zm140,52H88a12,12,0,0,0,0,24H216a12,12,0,0,0,0-24Zm0,64H88a12,12,0,0,0,0,24H216a12,12,0,0,0,0-24ZM44,112a16,16,0,1,0,16,16A16,16,0,0,0,44,112Zm0-64A16,16,0,1,0,60,64,16,16,0,0,0,44,48Zm0,128a16,16,0,1,0,16,16A16,16,0,0,0,44,176Z"
      })
    )
  ],
  [
    "duotone",
    s.createElement(
      s.Fragment,
      null,
      s.createElement("path", {
        d: "M216,64V192H88V64Z",
        opacity: "0.2"
      }),
      s.createElement("path", {
        d: "M80,64a8,8,0,0,1,8-8H216a8,8,0,0,1,0,16H88A8,8,0,0,1,80,64Zm136,56H88a8,8,0,1,0,0,16H216a8,8,0,0,0,0-16Zm0,64H88a8,8,0,1,0,0,16H216a8,8,0,0,0,0-16ZM44,52A12,12,0,1,0,56,64,12,12,0,0,0,44,52Zm0,64a12,12,0,1,0,12,12A12,12,0,0,0,44,116Zm0,64a12,12,0,1,0,12,12A12,12,0,0,0,44,180Z"
      })
    )
  ],
  [
    "fill",
    s.createElement(
      s.Fragment,
      null,
      s.createElement("path", {
        d: "M208,32H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32ZM68,188a12,12,0,1,1,12-12A12,12,0,0,1,68,188Zm0-48a12,12,0,1,1,12-12A12,12,0,0,1,68,140Zm0-48A12,12,0,1,1,80,80,12,12,0,0,1,68,92Zm124,92H104a8,8,0,0,1,0-16h88a8,8,0,0,1,0,16Zm0-48H104a8,8,0,0,1,0-16h88a8,8,0,0,1,0,16Zm0-48H104a8,8,0,0,1,0-16h88a8,8,0,0,1,0,16Z"
      })
    )
  ],
  [
    "light",
    s.createElement(
      s.Fragment,
      null,
      s.createElement("path", {
        d: "M82,64a6,6,0,0,1,6-6H216a6,6,0,0,1,0,12H88A6,6,0,0,1,82,64Zm134,58H88a6,6,0,0,0,0,12H216a6,6,0,0,0,0-12Zm0,64H88a6,6,0,0,0,0,12H216a6,6,0,0,0,0-12ZM44,54A10,10,0,1,0,54,64,10,10,0,0,0,44,54Zm0,128a10,10,0,1,0,10,10A10,10,0,0,0,44,182Zm0-64a10,10,0,1,0,10,10A10,10,0,0,0,44,118Z"
      })
    )
  ],
  [
    "regular",
    s.createElement(
      s.Fragment,
      null,
      s.createElement("path", {
        d: "M80,64a8,8,0,0,1,8-8H216a8,8,0,0,1,0,16H88A8,8,0,0,1,80,64Zm136,56H88a8,8,0,0,0,0,16H216a8,8,0,0,0,0-16Zm0,64H88a8,8,0,0,0,0,16H216a8,8,0,0,0,0-16ZM44,52A12,12,0,1,0,56,64,12,12,0,0,0,44,52Zm0,64a12,12,0,1,0,12,12A12,12,0,0,0,44,116Zm0,64a12,12,0,1,0,12,12A12,12,0,0,0,44,180Z"
      })
    )
  ],
  [
    "thin",
    s.createElement(
      s.Fragment,
      null,
      s.createElement("path", {
        d: "M84,64a4,4,0,0,1,4-4H216a4,4,0,0,1,0,8H88A4,4,0,0,1,84,64Zm132,60H88a4,4,0,0,0,0,8H216a4,4,0,0,0,0-8Zm0,64H88a4,4,0,0,0,0,8H216a4,4,0,0,0,0-8ZM44,120a8,8,0,1,0,8,8A8,8,0,0,0,44,120Zm0-64a8,8,0,1,0,8,8A8,8,0,0,0,44,56Zm0,128a8,8,0,1,0,8,8A8,8,0,0,0,44,184Z"
      })
    )
  ]
]);
var B = /* @__PURE__ */ new Map([
  [
    "bold",
    s.createElement(
      s.Fragment,
      null,
      s.createElement("path", {
        d: "M228,128a12,12,0,0,1-12,12H140v76a12,12,0,0,1-24,0V140H40a12,12,0,0,1,0-24h76V40a12,12,0,0,1,24,0v76h76A12,12,0,0,1,228,128Z"
      })
    )
  ],
  [
    "duotone",
    s.createElement(
      s.Fragment,
      null,
      s.createElement("path", {
        d: "M216,56V200a16,16,0,0,1-16,16H56a16,16,0,0,1-16-16V56A16,16,0,0,1,56,40H200A16,16,0,0,1,216,56Z",
        opacity: "0.2"
      }),
      s.createElement("path", {
        d: "M224,128a8,8,0,0,1-8,8H136v80a8,8,0,0,1-16,0V136H40a8,8,0,0,1,0-16h80V40a8,8,0,0,1,16,0v80h80A8,8,0,0,1,224,128Z"
      })
    )
  ],
  [
    "fill",
    s.createElement(
      s.Fragment,
      null,
      s.createElement("path", {
        d: "M208,32H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32ZM184,136H136v48a8,8,0,0,1-16,0V136H72a8,8,0,0,1,0-16h48V72a8,8,0,0,1,16,0v48h48a8,8,0,0,1,0,16Z"
      })
    )
  ],
  [
    "light",
    s.createElement(
      s.Fragment,
      null,
      s.createElement("path", {
        d: "M222,128a6,6,0,0,1-6,6H134v82a6,6,0,0,1-12,0V134H40a6,6,0,0,1,0-12h82V40a6,6,0,0,1,12,0v82h82A6,6,0,0,1,222,128Z"
      })
    )
  ],
  [
    "regular",
    s.createElement(
      s.Fragment,
      null,
      s.createElement("path", {
        d: "M224,128a8,8,0,0,1-8,8H136v80a8,8,0,0,1-16,0V136H40a8,8,0,0,1,0-16h80V40a8,8,0,0,1,16,0v80h80A8,8,0,0,1,224,128Z"
      })
    )
  ],
  [
    "thin",
    s.createElement(
      s.Fragment,
      null,
      s.createElement("path", {
        d: "M220,128a4,4,0,0,1-4,4H132v84a4,4,0,0,1-8,0V132H40a4,4,0,0,1,0-8h84V40a4,4,0,0,1,8,0v84h84A4,4,0,0,1,220,128Z"
      })
    )
  ]
]);
var V = s.forwardRef(
  (e8, t8) => s.createElement(i, {
    ref: t8,
    ...e8,
    weights: P
  })
);
V.displayName = "ListBulletsIcon";
var W = V;
var U = s.forwardRef(
  (e8, t8) => s.createElement(i, {
    ref: t8,
    ...e8,
    weights: B
  })
);
U.displayName = "PlusIcon";
var Y = U;
var $ = o("keyboard", [
  [
    "path",
    {
      d: "M10 8h.01",
      key: "1r9ogq"
    }
  ],
  [
    "path",
    {
      d: "M12 12h.01",
      key: "1mp3jc"
    }
  ],
  [
    "path",
    {
      d: "M14 8h.01",
      key: "1primd"
    }
  ],
  [
    "path",
    {
      d: "M16 12h.01",
      key: "1l6xoz"
    }
  ],
  [
    "path",
    {
      d: "M18 8h.01",
      key: "emo2bl"
    }
  ],
  [
    "path",
    {
      d: "M6 8h.01",
      key: "x9i8wu"
    }
  ],
  [
    "path",
    {
      d: "M7 16h10",
      key: "wp8him"
    }
  ],
  [
    "path",
    {
      d: "M8 12h.01",
      key: "czm47f"
    }
  ],
  [
    "rect",
    {
      width: "20",
      height: "16",
      x: "2",
      y: "4",
      rx: "2",
      key: "18n3k1"
    }
  ]
]);
var q = o("log-out", [
  [
    "path",
    {
      d: "m16 17 5-5-5-5",
      key: "1bji2h"
    }
  ],
  [
    "path",
    {
      d: "M21 12H9",
      key: "dn1m92"
    }
  ],
  [
    "path",
    {
      d: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4",
      key: "1uf3rs"
    }
  ]
]);
var G = o("user", [
  [
    "path",
    {
      d: "M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2",
      key: "975kel"
    }
  ],
  [
    "circle",
    {
      cx: "12",
      cy: "7",
      r: "4",
      key: "17ys0d"
    }
  ]
]);

// src/pages/options/options-github-section.tsx
import { u as e, M as t } from "./index-5uYI7rOK.js";
import { r as s2, j as n } from "./index-BVS4T5_D.js";
var __cpOptionsDebugLog = (e8, t8, a8) => {
  try {
    globalThis.__CP_OPTIONS_DEBUG__?.log(e8, t8, a8);
  } catch {
  }
};
var cpGithubUpdateSection = () => {
  const shared = globalThis.__CP_GITHUB_UPDATE_SHARED__;
  const intl = e();
  const locale = intl?.locale || "en-US";
  if (!shared || !globalThis.chrome?.runtime?.id) {
    return null;
  }
  const {
    STORAGE_KEYS: a8,
    MESSAGE_TYPES: r8,
    formatTimestamp: i9,
    summarizeNotes: o9,
    readStoredState: l8,
    openReleasePage: d8,
    openDownloadPage: c8,
    createDefaultUpdateInfo: m8
  } = shared;
  const __cpOptionsGithubUpdateStorageKeys = a8;
  const __cpOptionsGithubUpdateMessageTypes = r8;
  const __cpOptionsGithubUpdateInfoStorageKey = a8.INFO;
  const __cpOptionsGithubUpdateAutoCheckStorageKey = a8.AUTO_CHECK_ENABLED;
  const __cpOptionsGithubUpdateCheckNowAction = r8.CHECK_NOW;
  const h8 = cpGetGithubUpdateStrings(locale);
  const p8 = locale;
  const u8 = globalThis.chrome?.runtime?.getManifest?.().version || "";
  const [x8, f8] = s2.useState(() => ({
    info: m8(u8),
    autoCheckEnabled: true
  }));
  const [g8, b8] = s2.useState("");
  const [y8, v8] = s2.useState("");
  s2.useEffect(() => {
    let e8 = true;
    const t8 = async () => {
      const t9 = await l8();
      if (e8) {
        f8(t9);
      }
    };
    t8().catch(() => {
    });
    const s9 = (t9, n8) => {
      if (n8 !== "local") {
        return;
      }
      if (t9[a8.INFO] || t9[a8.AUTO_CHECK_ENABLED]) {
        l8().then((t10) => {
          if (e8) {
            f8(t10);
          }
        }).catch(() => {
        });
      }
    };
    chrome.storage.onChanged.addListener(s9);
    return () => {
      e8 = false;
      chrome.storage.onChanged.removeListener(s9);
    };
  }, [a8.AUTO_CHECK_ENABLED, a8.INFO, l8]);
  const j8 = x8?.info || m8(u8);
  const w8 = async (e8) => {
    try {
      await chrome.storage.local.set({
        [a8.AUTO_CHECK_ENABLED]: e8
      });
      f8((t8) => ({
        ...t8 || {},
        autoCheckEnabled: e8,
        info: t8?.info || j8
      }));
      v8("success");
      b8(e8 ? h8.autoCheckSavedOn : h8.autoCheckSavedOff);
    } catch (e9) {
      v8("error");
      b8(
        cpGithubUpdateInterpolate(h8.checkFailed, {
          message: String(e9?.message || e9 || h8.unknown)
        })
      );
    }
  };
  const k8 = async () => {
    v8("info");
    b8(h8.checking);
    const e8 = await cpGithubSendRuntimeMessage({
      type: r8.CHECK_NOW
    });
    if (!e8?.ok) {
      v8("error");
      b8(
        cpGithubUpdateInterpolate(h8.checkFailed, {
          message: e8?.error || h8.unknown
        })
      );
      return;
    }
    v8("success");
    b8(h8.checkSucceeded);
    try {
      f8(await l8());
    } catch {
    }
  };
  const M8 = async () => {
    const e8 = await d8(j8);
    if (!e8) {
      v8("error");
      b8(
        cpGithubUpdateInterpolate(h8.openReleaseFailed, {
          message: h8.unknown
        })
      );
    }
  };
  const N8 = async () => {
    const e8 = await c8(j8);
    if (!e8) {
      v8("error");
      b8(
        cpGithubUpdateInterpolate(h8.openDownloadFailed, {
          message: h8.unknown
        })
      );
    }
  };
  const __cpOptionsGithubAutoCheckToggle = w8;
  const __cpOptionsGithubManualCheckHandler = k8;
  const __cpOptionsGithubOpenReleaseHandler = M8;
  const __cpOptionsGithubOpenDownloadHandler = N8;
  const C8 = {
    success: {
      color: "#166534",
      background: "rgba(220, 252, 231, 0.72)"
    },
    error: {
      color: "#b91c1c",
      background: "rgba(254, 226, 226, 0.8)"
    },
    info: {
      color: "#1d4ed8",
      background: "rgba(219, 234, 254, 0.8)"
    }
  }[y8 || "info"];
  const A8 = (e8, t8) => n.jsxs("div", {
    style: {
      borderRadius: "16px",
      border: "1px solid var(--border-subtle, rgba(148, 163, 184, 0.25))",
      background: "rgba(248, 250, 252, 0.55)",
      padding: "14px 16px",
      flex: "1 1 220px",
      minWidth: "0"
    },
    children: [
      n.jsx("div", {
        style: {
          fontSize: "12px",
          lineHeight: "1.5",
          color: "#64748b"
        },
        children: e8
      }),
      n.jsx("div", {
        style: {
          marginTop: "6px",
          fontSize: "14px",
          lineHeight: "1.55",
          color: "#0f172a",
          wordBreak: "break-word"
        },
        children: t8 || h8.unknown
      })
    ]
  });
  return n.jsx("div", {
    className: "mb-6",
    children: n.jsxs("section", {
      className: "cp-page-card cp-page-panel bg-bg-100 border border-border-300 rounded-xl px-6 pt-6 pb-6 md:px-8 md:pt-8 md:pb-8",
      children: [
        n.jsxs("div", {
          className: "cp-page-stack",
          style: {
            display: "flex",
            flexDirection: "column",
            gap: "16px"
          },
          children: [
            n.jsxs("div", {
              children: [
                n.jsx("h3", {
                  className: "cp-page-heading text-text-100 font-xl-bold",
                  children: h8.title
                }),
                n.jsx("p", {
                  className: "cp-page-subheading text-text-300 font-base",
                  children: h8.subtitle
                })
              ]
            }),
            n.jsx("div", {
              className: "cp-page-meta",
              "data-tone": j8.hasUpdate ? "ready" : "loading",
              children: j8.hasUpdate ? h8.updateAvailable : h8.latestReady
            }),
            n.jsxs("div", {
              style: {
                display: "flex",
                flexWrap: "wrap",
                gap: "12px"
              },
              children: [
                A8(h8.currentVersion, j8.currentVersion || h8.unknown),
                A8(h8.latestVersion, j8.latestVersion || h8.latestReady),
                A8(
                  h8.lastCheckedAt,
                  j8.lastCheckedAt ? i9(j8.lastCheckedAt, p8) : h8.neverChecked
                )
              ]
            }),
            n.jsxs("div", {
              className: "cp-page-field",
              children: [
                n.jsx("div", {
                  className: "cp-page-label",
                  children: h8.notes
                }),
                n.jsx("div", {
                  style: {
                    marginTop: "6px",
                    fontSize: "14px",
                    lineHeight: "1.55",
                    color: "#0f172a",
                    wordBreak: "break-word",
                    whiteSpace: "pre-wrap"
                  },
                  children: j8.notes ? o9(j8.notes, 600) : h8.notesFallback
                })
              ]
            }),
            n.jsxs("div", {
              className: "cp-page-row",
              children: [
                n.jsxs("div", {
                  className: "cp-page-row-copy",
                  children: [
                    n.jsx("div", {
                      className: "cp-page-row-title",
                      children: h8.autoCheckLabel
                    }),
                    n.jsx("p", {
                      className: "cp-page-row-help",
                      children: h8.autoCheckHelp
                    })
                  ]
                }),
                n.jsxs("div", {
                  style: {
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.75rem",
                    flex: "0 0 auto"
                  },
                  children: [
                    n.jsx("div", {
                      className: "cp-page-meta",
                      "data-tone": x8.autoCheckEnabled ? "ready" : "",
                      children: x8.autoCheckEnabled ? h8.autoCheckOn : h8.autoCheckOff
                    }),
                    n.jsx("button", {
                      type: "button",
                      className: "cp-page-toggle",
                      "data-enabled": x8.autoCheckEnabled ? "true" : "false",
                      role: "switch",
                      "aria-checked": x8.autoCheckEnabled ? "true" : "false",
                      "aria-label": h8.autoCheckLabel,
                      title: h8.autoCheckLabel,
                      onClick: () => {
                        w8(!x8.autoCheckEnabled);
                      }
                    })
                  ]
                })
              ]
            }),
            g8 ? n.jsx("div", {
              style: {
                borderRadius: "14px",
                padding: "10px 12px",
                fontSize: "12px",
                lineHeight: "1.55",
                ...C8
              },
              children: g8
            }) : null,
            n.jsxs("div", {
              className: "cp-page-btn-row",
              children: [
                n.jsx("button", {
                  type: "button",
                  className: "px-6 py-3 bg-brand-100 text-oncolor-100 rounded-xl hover:bg-brand-100/90 transition-all font-large disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2",
                  onClick: N8,
                  children: h8.downloadZip
                }),
                n.jsx("button", {
                  type: "button",
                  className: "px-6 py-3 bg-bg-100 text-text-200 border border-border-300 rounded-xl hover:bg-bg-200 hover:text-text-100 transition-all font-large disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2",
                  onClick: M8,
                  children: h8.viewRelease
                }),
                n.jsx("button", {
                  type: "button",
                  className: "px-6 py-3 bg-bg-100 text-text-200 border border-border-300 rounded-xl hover:bg-bg-200 hover:text-text-100 transition-all font-large disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2",
                  onClick: k8,
                  children: h8.checkNow
                })
              ]
            })
          ]
        })
      ]
    })
  });
};
var cpKeyboardShortcutCard = () => {
  const [e8, a8] = s2.useState();
  s2.useEffect(() => {
    const e9 = () => {
      chrome.commands.getAll((e10) => {
        const t9 = e10.find((e11) => e11.name === "toggle-side-panel");
        a8(t9?.shortcut);
      });
    };
    e9();
    const t8 = () => {
      if (document.visibilityState === "visible") {
        e9();
      }
    };
    document.addEventListener("visibilitychange", t8);
    return () => document.removeEventListener("visibilitychange", t8);
  }, []);
  return n.jsxs("div", {
    className: "bg-bg-100 border border-border-300 rounded-xl px-6 pt-6 pb-6 md:px-8 md:pt-8 md:pb-8",
    children: [
      n.jsx("h3", {
        className: "text-text-100 font-xl-bold",
        children: n.jsx(t, {
          defaultMessage: "Keyboard shortcut",
          id: "rHyMT1rizz"
        })
      }),
      n.jsx("p", {
        className: "text-text-300 font-base mt-2 mb-6",
        children: n.jsx(t, {
          defaultMessage: "Configure the keyboard shortcut used to open Claw in Chrome.",
          id: "CcjsWsUTac"
        })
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
                  id: "MihpzFiE1j"
                })
              }),
              n.jsx("div", {
                className: "text-text-400 font-base-sm mt-1",
                children: e8 ? n.jsx(t, {
                  defaultMessage: "Current shortcut: {shortcut}",
                  id: "2x8xsy/VJk",
                  values: {
                    shortcut: n.jsx("kbd", {
                      className: "px-1.5 py-0.5 bg-bg-300 border border-border-300 rounded text-text-200 font-mono text-xs",
                      children: e8
                    })
                  }
                }) : n.jsx(t, {
                  defaultMessage: "No shortcut configured",
                  id: "7/3PxH3ltB"
                })
              })
            ]
          }),
          n.jsxs("button", {
            onClick: () => {
              chrome.tabs.create({
                url: "chrome://extensions/shortcuts"
              });
            },
            className: "flex items-center gap-2 px-4 py-2 text-text-200 hover:bg-bg-200 hover:text-text-100 border border-border-300 rounded-lg transition-all font-base",
            children: [
              n.jsx($, {
                className: "w-4 h-4"
              }),
              n.jsx(t, {
                defaultMessage: "Configure",
                id: "9t1iivhk67"
              })
            ]
          })
        ]
      })
    ]
  });
};

// src/pages/options/options-subviews.tsx
import { j as n2 } from "./index-BVS4T5_D.js";
var __cpOptionsDebugLog2 = (e8, t8, a8) => {
  try {
    globalThis.__CP_OPTIONS_DEBUG__?.log(e8, t8, a8);
  } catch {
  }
};
var J = ({ subview: a8 }) => {
  const i9 = a8 === "provider";
  const o9 = a8 === "session";
  const l8 = a8 === "prompt";
  const d8 = a8 === "mcp";
  const m8 = !i9 && !o9 && !l8 && !d8;
  const __cpOptionsProviderMountAnchorId = "cp-options-provider-anchor";
  const __cpOptionsSessionMountAnchorId = "cp-options-session-anchor";
  const __cpOptionsPromptMountAnchorId = "cp-options-prompt-anchor";
  const __cpOptionsMcpMountAnchorId = "cp-options-mcp-anchor";
  const __cpOptionsDebugMountAnchorId = "cp-options-debug-anchor";
  return n2.jsxs("div", {
    className: "space-y-6",
    children: [
      n2.jsx("div", {
        id: __cpOptionsProviderMountAnchorId,
        hidden: !i9
      }),
      n2.jsx("div", {
        id: __cpOptionsSessionMountAnchorId,
        hidden: !o9
      }),
      n2.jsx("div", {
        id: __cpOptionsPromptMountAnchorId,
        hidden: !l8
      }),
      n2.jsx("div", {
        id: __cpOptionsMcpMountAnchorId,
        hidden: !d8
      }),
      n2.jsxs("div", {
        className: "space-y-6",
        hidden: !m8,
        children: [
          n2.jsx(cpGithubUpdateSection, {}),
          n2.jsx("div", {
            id: __cpOptionsDebugMountAnchorId,
            className: "space-y-6"
          })
        ]
      })
    ]
  });
};

// src/pages/options/options-primitives.tsx
import { r as s4, j as n3 } from "./index-BVS4T5_D.js";
import {
  V as c3,
  P as p3,
  X as u3
} from "./useStorageState-hbwNMVUA.js";
var __cpOptionsDebugLog3 = (e8, t8, a8) => {
  try {
    globalThis.__CP_OPTIONS_DEBUG__?.log(e8, t8, a8);
  } catch {
  }
};
var Q = ({ children: e8, className: t8, narrow: a8 }) => n3.jsx("main", {
  className: c3(
    "mx-auto mt-4 w-full flex-1 px-4 md:pl-8 lg:mt-6",
    a8 ? "max-w-4xl" : "max-w-7xl",
    t8
  ),
  children: e8
});
var X = ({
  children: e8,
  className: t8,
  contentClassName: a8,
  sticky: s9,
  fixed: r8,
  mdTitle: i9,
  large: o9,
  narrow: l8
}) => {
  const d8 = !e8 && !i9;
  const m8 = o9;
  return n3.jsx("header", {
    className: c3(
      "flex w-full bg-bg-100",
      s9 && "sticky top-0 z-header",
      r8 && "fixed top-0 z-header",
      "h-12",
      m8 && ["mx-auto md:h-24 md:items-end", l8 ? "max-w-4xl" : "max-w-7xl"],
      t8
    ),
    "aria-hidden": d8,
    children: n3.jsx("div", {
      className: c3(
        "flex w-full items-center justify-between gap-4",
        "pl-11 lg:pl-8",
        a8,
        m8 ? "px-4 md:pl-8" : "pr-3"
      ),
      children: i9 ? n3.jsxs(n3.Fragment, {
        children: [
          n3.jsx("h1", {
            className: c3(
              "text-text-200 flex items-center gap-2 max-md:hidden min-w-0",
              "font-heading",
              m8 ? "text-2xl" : "text-lg"
            ),
            children: n3.jsx("span", {
              className: "truncate",
              children: i9
            })
          }),
          n3.jsx("div", {}),
          e8
        ]
      }) : e8
    })
  });
};
var ne = ({ children: e8, isActive: t8, onClick: a8 }) => n3.jsx("button", {
  onClick: a8,
  className: c3(
    "block w-full text-left whitespace-nowrap transition-all ease-in-out active:scale-95 cursor-pointer",
    "font-base rounded-lg px-3 py-3",
    t8 ? "bg-bg-300 font-medium text-text-000" : "text-text-200 hover:bg-bg-200 hover:text-text-100"
  ),
  children: e8
});
function re({ toast: e8, onClose: t8 }) {
  const [a8, r8] = s4.useState(false);
  s4.useEffect(() => {
    const e9 = setTimeout(() => {
      i9();
    }, 3e3);
    return () => clearTimeout(e9);
  }, [e8.id]);
  const i9 = () => {
    r8(true);
    setTimeout(() => {
      t8(e8.id);
    }, 200);
  };
  return n3.jsxs("div", {
    className: c3(
      "flex items-center gap-2 px-4 py-3 rounded-xl shadow-lg",
      "bg-bg-000 border-[0.5px] border-border-300",
      "min-w-[300px] transition-all duration-200 ease-out",
      a8 ? ["opacity-0 translate-x-full"] : ["animate-toast-slide-in", "opacity-100 translate-x-0"]
    ),
    style: {
      animation: a8 ? void 0 : "toast-slide-in 0.3s ease-out"
    },
    children: [
      e8.type === "success" && n3.jsx(p3, {
        size: 16,
        className: "text-accent-100 flex-shrink-0"
      }),
      n3.jsx("p", {
        className: "text-text-200 font-base flex-1",
        children: e8.message
      }),
      n3.jsx("button", {
        onClick: i9,
        className: "p-1 hover:bg-bg-100 rounded transition-colors flex-shrink-0",
        children: n3.jsx(u3, {
          size: 14,
          className: "text-text-300"
        })
      })
    ]
  });
}
function ie() {
  const [e8, t8] = s4.useState([]);
  const a8 = (e9, a9 = "success") => {
    const s9 = Date.now().toString();
    t8((t9) => [
      ...t9,
      {
        id: s9,
        message: e9,
        type: a9
      }
    ]);
  };
  const r8 = (e9) => {
    t8((t9) => t9.filter((t10) => t10.id !== e9));
  };
  s4.useEffect(() => {
    window.showToast = a8;
    return () => {
      delete window.showToast;
    };
  }, []);
  if (e8.length === 0) {
    return null;
  } else {
    return n3.jsx("div", {
      className: "fixed top-4 right-4 z-50 flex flex-col gap-2",
      children: e8.map(
        (e9) => n3.jsx(
          re,
          {
            toast: e9,
            onClose: r8
          },
          e9.id
        )
      )
    });
  }
}

// src/pages/options/options-general-section.tsx
import { u as e4, M as t4 } from "./index-5uYI7rOK.js";
import { r as s5, j as n4, R as r4 } from "./index-BVS4T5_D.js";
import {
  ao as m4,
  aa as h4
} from "./useStorageState-hbwNMVUA.js";
import {
  S as T4,
  m as F4
} from "./PermissionManager-9s959502.js";
var __cpOptionsDebugLog4 = (e8, t8, a8) => {
  try {
    globalThis.__CP_OPTIONS_DEBUG__?.log(e8, t8, a8);
  } catch {
  }
};
var te = () => {
  const a8 = e4();
  const [r8, i9] = s5.useState(() => ({
    netloc: [],
    domain_transition: []
  }));
  const [o9, l8] = s5.useState(true);
  const [d8, c8] = m4(T4.NOTIFICATIONS_ENABLED, void 0);
  const __cpOptionsPermissionManagerContract = globalThis.__CP_CONTRACT__?.permissionManager || {};
  const __cpOptionsNotificationsEnabledStorageKey = T4.NOTIFICATIONS_ENABLED;
  const __cpOptionsAutoApproveAllPermissionRequestsStorageKey = __cpOptionsPermissionManagerContract.AUTO_APPROVE_ALL_REQUESTS_STORAGE_KEY || "autoApprovePermissionRequests";
  const __cpOptionsLastPermissionModePreferenceStorageKey = __cpOptionsPermissionManagerContract.LAST_PERMISSION_MODE_PREFERENCE_STORAGE_KEY || "lastPermissionModePreference";
  const [
    __cpOptionsAutoApproveAllPermissionRequests,
    __cpSetOptionsAutoApproveAllPermissionRequests
  ] = m4(__cpOptionsAutoApproveAllPermissionRequestsStorageKey, false);
  const { analytics: p8 } = h4();
  const u8 = s5.useMemo(() => new F4(() => false), []);
  const x8 = s5.useCallback(async () => {
    l8(true);
    try {
      await u8.loadPermissions();
      const e8 = u8.getPermissionsByScope();
      i9({
        netloc: e8.netloc.filter((e9) => !e9.toolUseId),
        domain_transition: e8.domain_transition.filter((e9) => !e9.toolUseId)
      });
    } catch (e8) {
    } finally {
      l8(false);
    }
  }, [u8]);
  s5.useEffect(() => {
    x8();
  }, [x8]);
  const f8 = async (e8) => {
    await u8.revokePermission(e8);
    x8();
  };
  const __cpHandleOptionsAutoApproveToggle = s5.useCallback(
    async (e8) => {
      await __cpSetOptionsAutoApproveAllPermissionRequests(e8);
      await chrome.storage.local.set({
        [__cpOptionsLastPermissionModePreferenceStorageKey]: e8 ? "skip_all_permission_checks" : "ask"
      });
      p8?.track?.("claude_chrome.settings.permission_auto_approve_toggled", {
        enabled: e8
      });
    },
    [
      __cpSetOptionsAutoApproveAllPermissionRequests,
      __cpOptionsLastPermissionModePreferenceStorageKey,
      p8
    ]
  );
  const g8 = (e8) => e8.scope.type === "domain_transition" ? `${e8.scope.fromDomain} → ${e8.scope.toDomain}` : e8.scope.netloc || a8.formatMessage({
    defaultMessage: "Unknown domain",
    id: "FMvJL9TokP"
  });
  return n4.jsx("div", {
    className: "permissions-tab",
    children: n4.jsxs("div", {
      className: "space-y-6",
      children: [
        n4.jsxs("div", {
          className: "bg-bg-100 border border-border-300 rounded-xl px-6 pt-6 pb-6 md:px-8 md:pt-8 md:pb-8",
          children: [
            n4.jsx("h3", {
              className: "text-text-100 font-xl-bold",
              children: n4.jsx(t4, {
                defaultMessage: "Notifications",
                id: "NAidKbB0vi"
              })
            }),
            n4.jsx("p", {
              className: "text-text-300 font-base mt-2 mb-6",
              children: n4.jsx(t4, {
                defaultMessage: "Get notified when tasks complete or need your input",
                id: "YxhKVgP/H4"
              })
            }),
            n4.jsxs("div", {
              className: "flex items-center justify-between py-4",
              children: [
                n4.jsxs("div", {
                  className: "flex-1",
                  children: [
                    n4.jsx("div", {
                      className: "font-large text-text-100",
                      children: n4.jsx(t4, {
                        defaultMessage: "Task completion notifications",
                        id: "u18BzaOjgu"
                      })
                    }),
                    n4.jsx("div", {
                      className: "text-text-400 font-base-sm mt-1",
                      children: d8 === "enabled" ? n4.jsx(t4, {
                        defaultMessage: "You'll receive notifications when tasks finish",
                        id: "fhFmwPnm6J"
                      }) : d8 === "disabled" ? n4.jsx(t4, {
                        defaultMessage: "Notifications are turned off",
                        id: "GzejKCwLFI"
                      }) : n4.jsx(t4, {
                        defaultMessage: "You haven't set your notification preference yet",
                        id: "Dh7mYgVZea"
                      })
                    })
                  ]
                }),
                n4.jsxs("label", {
                  className: "relative inline-flex items-center cursor-pointer ml-4",
                  children: [
                    n4.jsx("input", {
                      type: "checkbox",
                      className: "sr-only peer",
                      checked: d8 === "enabled",
                      onChange: (e8) => (async (e9) => {
                        const t8 = e9 ? "enabled" : "disabled";
                        await c8(t8);
                      })(e8.target.checked)
                    }),
                    n4.jsx("div", {
                      className: "w-11 h-6 bg-bg-300 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-accent-100 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-border-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-accent-100"
                    })
                  ]
                })
              ]
            })
          ]
        }),
        n4.jsxs("div", {
          className: "bg-bg-100 border border-border-300 rounded-xl px-6 pt-6 pb-6 md:px-8 md:pt-8 md:pb-8",
          children: [
            n4.jsx("h3", {
              className: "text-text-100 font-xl-bold",
              children: n4.jsx(t4, {
                defaultMessage: "Permission settings",
                id: "Ik6gCYf6Og"
              })
            }),
            n4.jsx("p", {
              className: "text-text-300 font-base mt-2 mb-6",
              children: n4.jsx(t4, {
                defaultMessage: "Choose whether Claw should ask before future browser permission requests.",
                id: "gJsw6oh4TA"
              })
            }),
            n4.jsxs("div", {
              className: "flex items-center justify-between py-4",
              children: [
                n4.jsxs("div", {
                  className: "flex-1",
                  children: [
                    n4.jsx("div", {
                      className: "font-large text-text-100",
                      children: n4.jsx(t4, {
                        defaultMessage: "Automatically approve future permission requests",
                        id: "lA0hYw8dJm"
                      })
                    }),
                    n4.jsx("div", {
                      className: "text-text-400 font-base-sm mt-1",
                      children: __cpOptionsAutoApproveAllPermissionRequests === true ? n4.jsx(t4, {
                        defaultMessage: "Future browser permission requests will be approved automatically until you turn this off.",
                        id: "PQK4NNXwVt"
                      }) : n4.jsx(t4, {
                        defaultMessage: "Claw will keep asking before it browses, clicks, types, or navigates on new sites.",
                        id: "Rr4v7Xc1iT"
                      })
                    })
                  ]
                }),
                n4.jsxs("label", {
                  className: "relative inline-flex items-center cursor-pointer ml-4",
                  children: [
                    n4.jsx("input", {
                      type: "checkbox",
                      className: "sr-only peer",
                      checked: __cpOptionsAutoApproveAllPermissionRequests === true,
                      onChange: (e8) => __cpHandleOptionsAutoApproveToggle(
                        e8.target.checked
                      )
                    }),
                    n4.jsx("div", {
                      className: "w-11 h-6 bg-bg-300 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-accent-100 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-border-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-accent-100"
                    })
                  ]
                })
              ]
            }),
            n4.jsx("div", {
              className: "text-text-400 font-base-sm mt-1",
              children: n4.jsx(t4, {
                defaultMessage: "Turning this on also sets the default permission mode to skip permission checks. You can still revoke individual site permissions below.",
                id: "BvsF9JQ8oT"
              })
            })
          ]
        }),
        n4.jsxs("div", {
          className: "bg-bg-100 border border-border-300 rounded-xl px-6 pt-6 pb-2 md:px-8 md:pt-8 md:pb-3",
          children: [
            n4.jsx("h3", {
              className: "text-text-100 font-xl-bold",
              children: n4.jsx(t4, {
                defaultMessage: "Your approved sites",
                id: "NFf/0A3zf+"
              })
            }),
            n4.jsx("p", {
              className: "text-text-300 font-base mt-2 mb-6",
              children: n4.jsx(t4, {
                defaultMessage: "You have allowed Claw to take all actions (browse, click, type) on these sites.",
                id: "7W74V502ms"
              })
            }),
            o9 ? n4.jsx("div", {
              className: "text-text-400 font-base-sm pb-5",
              children: n4.jsx(t4, {
                defaultMessage: "Loading permissions...",
                id: "481hO7jC9z"
              })
            }) : r8.netloc.length > 0 ? n4.jsx(ae, {
              permissions: r8.netloc,
              onRevoke: f8,
              formatScope: g8
            }) : n4.jsx("div", {
              className: "text-text-400 font-base-sm pb-5",
              children: n4.jsx(t4, {
                defaultMessage: "No sites have been approved yet",
                id: "B2ROp8L071"
              })
            })
          ]
        }),
        !o9 && r8.domain_transition.length > 0 && n4.jsxs("div", {
          className: "bg-bg-100 border border-border-300 rounded-xl px-6 pt-6 pb-2 md:px-8 md:pt-8 md:pb-3",
          children: [
            n4.jsx("h3", {
              className: "text-text-100 font-xl-bold",
              children: n4.jsx(t4, {
                defaultMessage: "Domain Transitions",
                id: "uYztQwXf/+"
              })
            }),
            n4.jsx("p", {
              className: "text-text-300 font-base mt-2 mb-6",
              children: n4.jsx(t4, {
                defaultMessage: "Permissions for navigating between different domains.",
                id: "fxDu88cBut"
              })
            }),
            n4.jsx(se, {
              permissions: r8.domain_transition,
              onRevoke: f8,
              formatScope: g8
            })
          ]
        }),
        false
      ]
    })
  });
};
var ae = ({ permissions: e8, onRevoke: a8, formatScope: s9 }) => n4.jsx("div", {
  children: e8.map(
    (i9, o9) => n4.jsxs(
      r4.Fragment,
      {
        children: [
          n4.jsxs("div", {
            className: "py-4 flex items-center justify-between",
            children: [
              n4.jsxs("div", {
                className: "flex-1",
                children: [
                  n4.jsx("div", {
                    className: "font-large text-text-100",
                    children: s9(i9)
                  }),
                  i9.lastUsed && n4.jsx("div", {
                    className: "text-xs text-text-400 mt-1",
                    children: n4.jsx(t4, {
                      defaultMessage: "Last used: {date}",
                      id: "VbVJvDFrU4",
                      values: {
                        date: new Date(i9.lastUsed).toLocaleString()
                      }
                    })
                  })
                ]
              }),
              n4.jsx("button", {
                onClick: () => a8(i9.id),
                className: "ml-4 px-4 py-2 text-danger-000 hover:bg-danger-000/10 rounded-lg transition-all font-base",
                children: n4.jsx(t4, {
                  defaultMessage: "Revoke",
                  id: "tnRDuUFRQw"
                })
              })
            ]
          }),
          o9 < e8.length - 1 && n4.jsx("div", {
            className: "border-b border-border-400"
          })
        ]
      },
      i9.id
    )
  )
});
var se = ({ permissions: e8, onRevoke: a8, formatScope: s9 }) => n4.jsx("div", {
  children: e8.map(
    (i9, o9) => n4.jsxs(
      r4.Fragment,
      {
        children: [
          n4.jsxs("div", {
            className: "py-4 flex items-center justify-between",
            children: [
              n4.jsxs("div", {
                className: "flex-1",
                children: [
                  n4.jsx("div", {
                    className: "font-large text-text-100",
                    children: s9(i9)
                  }),
                  i9.lastUsed && n4.jsx("div", {
                    className: "text-xs text-text-400 mt-1",
                    children: n4.jsx(t4, {
                      defaultMessage: "Last used: {date}",
                      id: "VbVJvDFrU4",
                      values: {
                        date: new Date(i9.lastUsed).toLocaleString()
                      }
                    })
                  })
                ]
              }),
              n4.jsx("button", {
                onClick: () => a8(i9.id),
                className: "ml-4 px-4 py-2 text-danger-000 hover:bg-danger-000/10 rounded-lg transition-all font-base",
                children: n4.jsx(t4, {
                  defaultMessage: "Revoke",
                  id: "tnRDuUFRQw"
                })
              })
            ]
          }),
          o9 < e8.length - 1 && n4.jsx("div", {
            className: "border-b border-border-400"
          })
        ]
      },
      i9.id
    )
  )
});

// src/pages/options/options-prompts-section.tsx
import { u as e5, M as t5 } from "./index-5uYI7rOK.js";
import { r as s6, j as n5 } from "./index-BVS4T5_D.js";
import {
  B as x5,
  aj as f5,
  Z as g5,
  _ as b5,
  E as y5,
  a8 as v5,
  ac as j5,
  ab as w5,
  K as k5,
  ad as M5,
  ae as N5,
  af as C5,
  ag as A5,
  N as S5
} from "./useStorageState-hbwNMVUA.js";
import {
  S as T5,
  c as Z5,
  g as O5,
  r as I5
} from "./PermissionManager-9s959502.js";
var __cpOptionsDebugLog5 = (e8, t8, a8) => {
  try {
    globalThis.__CP_OPTIONS_DEBUG__?.log(e8, t8, a8);
  } catch {
  }
};
function oe({
  showAddForm: a8,
  setShowAddForm: r8,
  editingPrompt: i9,
  setEditingPrompt: o9,
  isInModal: l8 = false,
  initialTab: d8 = "my-shortcuts"
} = {}) {
  const c8 = e5();
  const __cpOptionsShortcutsHashParamTabKey = "tab";
  const __cpOptionsShortcutsTabTokenBrowse = "browse";
  const __cpOptionsShortcutsTabTokenMyShortcuts = "my-shortcuts";
  const __cpOptionsSavedPromptsApi = Z5;
  const [m8, h8] = s6.useState([]);
  const [p8, u8] = s6.useState(null);
  const [g8, b8] = s6.useState(false);
  const [y8, v8] = s6.useState(
    (() => {
      if (l8 || d8 !== "my-shortcuts") {
        return d8;
      }
      const e8 = window.location.hash;
      const t8 = e8.indexOf("?");
      if (t8 !== -1) {
        if (new URLSearchParams(e8.substring(t8)).get(
          __cpOptionsShortcutsHashParamTabKey
        ) === __cpOptionsShortcutsTabTokenBrowse) {
          return __cpOptionsShortcutsTabTokenBrowse;
        } else {
          return __cpOptionsShortcutsTabTokenMyShortcuts;
        }
      }
      return __cpOptionsShortcutsTabTokenMyShortcuts;
    })()
  );
  const j8 = i9 !== void 0 ? i9 : p8;
  const w8 = o9 || u8;
  const k8 = a8 !== void 0 ? a8 : g8;
  const M8 = r8 || b8;
  const { showToast: N8 } = {
    showToast: (e8, t8 = "success") => {
      const a9 = window;
      if (a9.showToast) {
        a9.showToast(e8, t8);
      }
    }
  };
  const C8 = async () => {
    const e8 = await Z5.getAllPrompts();
    h8(e8.sort((e9, t8) => t8.createdAt - e9.createdAt));
  };
  const A8 = m8.filter((e8) => e8.repeatType && e8.repeatType !== "none");
  const S8 = m8.filter((e8) => !e8.repeatType || e8.repeatType === "none");
  const E8 = (e8) => {
    if (!e8.repeatType || e8.repeatType === "none") {
      return "";
    }
    const t8 = e8.specificTime ? (/* @__PURE__ */ new Date(`2000-01-01T${e8.specificTime}`)).toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true
    }) : "";
    const a9 = [
      "Sunday",
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday"
    ];
    const s9 = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec"
    ];
    const n8 = t8 ? ` at ${t8}` : "";
    switch (e8.repeatType) {
      case "once":
        if (e8.specificDate) {
          const [t9, a10, r9] = e8.specificDate.split("-").map(Number);
          return `${s9[a10 - 1]} ${r9}, ${t9}${n8}`;
        }
        return `Once${n8}`;
      case "daily":
        return `Daily${n8}`;
      case "weekly":
        return `Weekly on ${a9[e8.dayOfWeek || 0]}${n8}`;
      case "monthly":
        return `Monthly on day ${e8.dayOfMonth || 1}${n8}`;
      case "annually":
        if (e8.monthAndDay) {
          const [t9, a10] = e8.monthAndDay.split("-").map(Number);
          return `Annually on ${s9[t9 - 1]} ${a10}${n8}`;
        }
        return `Annually${n8}`;
      default:
        return "";
    }
  };
  s6.useEffect(() => {
    const __cpOptionsPermissionManagerContract = globalThis.__CP_CONTRACT__?.permissionManager || {};
    const __cpOptionsPendingScheduledTaskStorageKey = __cpOptionsPermissionManagerContract.PENDING_SCHEDULED_TASK_STORAGE_KEY || T5.PENDING_SCHEDULED_TASK;
    C8();
    (async () => {
      const e8 = await O5(__cpOptionsPendingScheduledTaskStorageKey);
      if (e8) {
        const t8 = (/* @__PURE__ */ new Date()).toISOString().split("T")[0];
        const a9 = e8.specificDate;
        w8({
          ...e8,
          command: e8.command || "",
          prompt: e8.prompt || "",
          createdAt: e8.createdAt || Date.now(),
          usageCount: e8.usageCount || 0,
          specificDate: a9 && a9 >= t8 ? a9 : void 0
        });
        M8(true);
        await I5(__cpOptionsPendingScheduledTaskStorageKey);
      }
    })();
  }, [w8, M8]);
  const D8 = async (e8) => {
    if (confirm(
      c8.formatMessage({
        defaultMessage: "Are you sure you want to delete this prompt?",
        id: "eJFbw2HgHp"
      })
    )) {
      await Z5.deletePrompt(e8);
      if (j8?.id === e8) {
        w8(null);
        M8(false);
      }
      C8();
      N8(
        c8.formatMessage({
          defaultMessage: "Shortcut deleted",
          id: "RRFjL3H23m"
        })
      );
    }
  };
  return n5.jsxs(n5.Fragment, {
    children: [
      n5.jsx(ie, {}),
      n5.jsxs("div", {
        className: "space-y-6",
        children: [
          !l8 && n5.jsx(cpKeyboardShortcutCard, {}),
          n5.jsxs("div", {
            className: l8 ? "px-6 pt-6 pb-6" : "bg-bg-100 border-[0.5px] border-border-300 rounded-xl px-6 pt-6 pb-6 md:px-8 md:pt-8 md:pb-8",
            children: [
              !l8 && n5.jsxs("div", {
                className: "flex items-start justify-between mb-2",
                children: [
                  n5.jsxs("div", {
                    children: [
                      n5.jsx("h3", {
                        className: "text-text-100 font-xl-bold",
                        children: n5.jsx(t5, {
                          defaultMessage: "Shortcuts",
                          id: "7FAwwkYilD"
                        })
                      }),
                      n5.jsx("p", {
                        className: "text-text-300 font-base mt-1",
                        children: n5.jsx(t5, {
                          defaultMessage: "Type / in the chat to use shortcuts or run them on schedule",
                          id: "YEk9i6AJuT"
                        })
                      })
                    ]
                  }),
                  n5.jsx(x5, {
                    onClick: () => {
                      w8(null);
                      M8(true);
                    },
                    prepend: n5.jsx(Y, {
                      size: 16
                    }),
                    size: "sm",
                    className: "ml-2",
                    children: n5.jsx(t5, {
                      defaultMessage: "Create shortcut",
                      id: "AzO4h7b149"
                    })
                  })
                ]
              }),
              l8 && n5.jsx("p", {
                className: "text-text-300 font-base mb-6",
                children: n5.jsx(t5, {
                  defaultMessage: "Type / to use shortcuts or run them on a schedule",
                  id: "lQnSmhAWv8"
                })
              }),
              false,
              n5.jsxs("div", {
                className: "space-y-8 mt-6",
                children: [
                  A8.length > 0 && n5.jsxs("div", {
                    children: [
                      n5.jsxs("div", {
                        className: "flex items-center gap-2 mb-4",
                        children: [
                          n5.jsx(f5, {
                            size: 16,
                            className: "text-text-300"
                          }),
                          n5.jsx("h4", {
                            className: "text-text-200 font-base-bold",
                            children: n5.jsx(t5, {
                              defaultMessage: "Scheduled",
                              id: "cXAlMRerxW"
                            })
                          })
                        ]
                      }),
                      n5.jsx("div", {
                        className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4",
                        children: A8.map(
                          (e8) => n5.jsx(
                            le,
                            {
                              prompt: e8,
                              scheduleText: E8(e8),
                              onEdit: () => {
                                w8(e8);
                                M8(true);
                              },
                              onDelete: () => D8(e8.id)
                            },
                            e8.id
                          )
                        )
                      })
                    ]
                  }),
                  S8.length > 0 && n5.jsxs("div", {
                    children: [
                      A8.length > 0 && n5.jsxs("div", {
                        className: "flex items-center gap-2 mb-4",
                        children: [
                          n5.jsx(W, {
                            size: 18,
                            weight: "light",
                            className: "text-text-300"
                          }),
                          n5.jsx("h4", {
                            className: "text-text-200 font-base-bold",
                            children: n5.jsx(t5, {
                              defaultMessage: "Other",
                              id: "/VnDMl81rh"
                            })
                          })
                        ]
                      }),
                      n5.jsx("div", {
                        className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4",
                        children: S8.map(
                          (e8) => n5.jsx(
                            le,
                            {
                              prompt: e8,
                              onEdit: () => {
                                w8(e8);
                                M8(true);
                              },
                              onDelete: () => D8(e8.id)
                            },
                            e8.id
                          )
                        )
                      })
                    ]
                  }),
                  m8.length === 0 && n5.jsxs("div", {
                    className: "bg-bg-200 rounded-xl p-12 text-center",
                    children: [
                      n5.jsxs("picture", {
                        children: [
                          n5.jsx("source", {
                            srcSet: "data:image/svg+xml,%3csvg%20width='80'%20height='69'%20viewBox='0%200%2080%2069'%20fill='none'%20xmlns='http://www.w3.org/2000/svg'%3e%3cg%20filter='url(%23filter0_d_5136_3558)'%3e%3cpath%20d='M5%2019C5%2013.3995%205%2010.5992%206.08993%208.46009C7.04867%206.57847%208.57847%205.04867%2010.4601%204.08993C12.5992%203%2015.3995%203%2021%203H59.0648C64.6654%203%2067.4656%203%2069.6047%204.08993C71.4864%205.04867%2073.0162%206.57847%2073.9749%208.46009C75.0648%2010.5992%2075.0648%2013.3995%2075.0648%2019V46C75.0648%2051.6005%2075.0648%2054.4008%2073.9749%2056.5399C73.0162%2058.4215%2071.4864%2059.9513%2069.6047%2060.9101C67.4656%2062%2064.6654%2062%2059.0648%2062H21C15.3995%2062%2012.5992%2062%2010.4601%2060.9101C8.57847%2059.9513%207.04867%2058.4215%206.08993%2056.5399C5%2054.4008%205%2051.6005%205%2046V19Z'%20fill='%2330302E'%20shape-rendering='crispEdges'/%3e%3cpath%20d='M59.0645%202.75C61.8606%202.75%2063.9733%202.74945%2065.6533%202.88672C67.3361%203.02421%2068.6072%203.30141%2069.7178%203.86719C71.6464%204.84987%2073.2146%206.41806%2074.1973%208.34668C74.7632%209.45736%2075.0402%2010.7291%2075.1777%2012.4121C75.315%2014.0921%2075.3145%2016.2041%2075.3145%2019V46C75.3145%2048.7959%2075.315%2050.9079%2075.1777%2052.5879C75.0402%2054.2709%2074.7632%2055.5426%2074.1973%2056.6533C73.2146%2058.5819%2071.6464%2060.1501%2069.7178%2061.1328C68.6072%2061.6986%2067.3361%2061.9758%2065.6533%2062.1133C63.9733%2062.2505%2061.8606%2062.25%2059.0645%2062.25H21C18.2041%2062.25%2016.0921%2062.2505%2014.4121%2062.1133C12.7292%2061.9758%2011.4573%2061.6987%2010.3467%2061.1328C8.41802%2060.1501%206.84989%2058.582%205.86719%2056.6533C5.30129%2055.5427%205.02422%2054.2708%204.88672%2052.5879C4.74949%2050.9079%204.75%2048.7959%204.75%2046V19C4.75%2016.2041%204.74949%2014.0921%204.88672%2012.4121C5.02422%2010.7292%205.30129%209.45734%205.86719%208.34668C6.84989%206.41802%208.41802%204.84989%2010.3467%203.86719C11.4573%203.30129%2012.7292%203.02422%2014.4121%202.88672C16.0921%202.74949%2018.2041%202.75%2021%202.75H59.0645Z'%20stroke='%23DEDCD1'%20stroke-opacity='0.3'%20stroke-width='0.5'%20shape-rendering='crispEdges'/%3e%3cpath%20d='M14.4844%2019.2899L16.6109%2012.6917L17.5147%2012.7101L15.3882%2019.3083L14.4844%2019.2899Z'%20fill='%23C2C0B6'/%3e%3crect%20x='22.9209'%20y='15'%20width='32.0373'%20height='2'%20rx='1'%20fill='%23DEDCD1'%20fill-opacity='0.15'/%3e%3cpath%20d='M14.4844%2030.2899L16.6109%2023.6917L17.5147%2023.7101L15.3882%2030.3083L14.4844%2030.2899Z'%20fill='%23C2C0B6'/%3e%3crect%20x='22.9209'%20y='26'%20width='44.1435'%20height='2'%20rx='1'%20fill='%23DEDCD1'%20fill-opacity='0.15'/%3e%3cpath%20d='M14.4844%2041.2899L16.6109%2034.6917L17.5147%2034.7101L15.3882%2041.3083L14.4844%2041.2899Z'%20fill='%23C2C0B6'/%3e%3crect%20x='22.9209'%20y='37'%20width='38.9607'%20height='2'%20rx='1'%20fill='%23DEDCD1'%20fill-opacity='0.15'/%3e%3cpath%20d='M14.4844%2052.2899L16.6109%2045.6917L17.5147%2045.7101L15.3882%2052.3083L14.4844%2052.2899Z'%20fill='%23C2C0B6'/%3e%3crect%20x='22.9209'%20y='48'%20width='34.6778'%20height='2'%20rx='1'%20fill='%23DEDCD1'%20fill-opacity='0.15'/%3e%3c/g%3e%3cdefs%3e%3cfilter%20id='filter0_d_5136_3558'%20x='0.5'%20y='0.5'%20width='79.0645'%20height='68'%20filterUnits='userSpaceOnUse'%20color-interpolation-filters='sRGB'%3e%3cfeFlood%20flood-opacity='0'%20result='BackgroundImageFix'/%3e%3cfeColorMatrix%20in='SourceAlpha'%20type='matrix'%20values='0%200%200%200%200%200%200%200%200%200%200%200%200%200%200%200%200%200%20127%200'%20result='hardAlpha'/%3e%3cfeOffset%20dy='2'/%3e%3cfeGaussianBlur%20stdDeviation='2'/%3e%3cfeComposite%20in2='hardAlpha'%20operator='out'/%3e%3cfeColorMatrix%20type='matrix'%20values='0%200%200%200%200%200%200%200%200%200%200%200%200%200%200%200%200%200%200.05%200'/%3e%3cfeBlend%20mode='normal'%20in2='BackgroundImageFix'%20result='effect1_dropShadow_5136_3558'/%3e%3cfeBlend%20mode='normal'%20in='SourceGraphic'%20in2='effect1_dropShadow_5136_3558'%20result='shape'/%3e%3c/filter%3e%3c/defs%3e%3c/svg%3e",
                            media: "(prefers-color-scheme: dark)"
                          }),
                          n5.jsx("img", {
                            src: "data:image/svg+xml,%3csvg%20width='80'%20height='69'%20viewBox='0%200%2080%2069'%20fill='none'%20xmlns='http://www.w3.org/2000/svg'%3e%3cg%20filter='url(%23filter0_d_5136_3446)'%3e%3cpath%20d='M5%2019C5%2013.3995%205%2010.5992%206.08993%208.46009C7.04867%206.57847%208.57847%205.04867%2010.4601%204.08993C12.5992%203%2015.3995%203%2021%203H59.0648C64.6654%203%2067.4656%203%2069.6047%204.08993C71.4864%205.04867%2073.0162%206.57847%2073.9749%208.46009C75.0648%2010.5992%2075.0648%2013.3995%2075.0648%2019V46C75.0648%2051.6005%2075.0648%2054.4008%2073.9749%2056.5399C73.0162%2058.4215%2071.4864%2059.9513%2069.6047%2060.9101C67.4656%2062%2064.6654%2062%2059.0648%2062H21C15.3995%2062%2012.5992%2062%2010.4601%2060.9101C8.57847%2059.9513%207.04867%2058.4215%206.08993%2056.5399C5%2054.4008%205%2051.6005%205%2046V19Z'%20fill='white'%20shape-rendering='crispEdges'/%3e%3cpath%20d='M59.0645%202.75C61.8606%202.75%2063.9733%202.74945%2065.6533%202.88672C67.3361%203.02421%2068.6072%203.30141%2069.7178%203.86719C71.6464%204.84987%2073.2146%206.41806%2074.1973%208.34668C74.7632%209.45736%2075.0402%2010.7291%2075.1777%2012.4121C75.315%2014.0921%2075.3145%2016.2041%2075.3145%2019V46C75.3145%2048.7959%2075.315%2050.9079%2075.1777%2052.5879C75.0402%2054.2709%2074.7632%2055.5426%2074.1973%2056.6533C73.2146%2058.5819%2071.6464%2060.1501%2069.7178%2061.1328C68.6072%2061.6986%2067.3361%2061.9758%2065.6533%2062.1133C63.9733%2062.2505%2061.8606%2062.25%2059.0645%2062.25H21C18.2041%2062.25%2016.0921%2062.2505%2014.4121%2062.1133C12.7292%2061.9758%2011.4573%2061.6987%2010.3467%2061.1328C8.41802%2060.1501%206.84989%2058.582%205.86719%2056.6533C5.30129%2055.5427%205.02422%2054.2708%204.88672%2052.5879C4.74949%2050.9079%204.75%2048.7959%204.75%2046V19C4.75%2016.2041%204.74949%2014.0921%204.88672%2012.4121C5.02422%2010.7292%205.30129%209.45734%205.86719%208.34668C6.84989%206.41802%208.41802%204.84989%2010.3467%203.86719C11.4573%203.30129%2012.7292%203.02422%2014.4121%202.88672C16.0921%202.74949%2018.2041%202.75%2021%202.75H59.0645Z'%20stroke='%231F1E1D'%20stroke-opacity='0.3'%20stroke-width='0.5'%20shape-rendering='crispEdges'/%3e%3cpath%20d='M14.4844%2019.2899L16.6109%2012.6917L17.5147%2012.7101L15.3882%2019.3083L14.4844%2019.2899Z'%20fill='%233D3D3A'/%3e%3crect%20x='22.9209'%20y='15'%20width='32.0373'%20height='2'%20rx='1'%20fill='%231F1E1D'%20fill-opacity='0.15'/%3e%3cpath%20d='M14.4844%2030.2899L16.6109%2023.6917L17.5147%2023.7101L15.3882%2030.3083L14.4844%2030.2899Z'%20fill='%233D3D3A'/%3e%3crect%20x='22.9209'%20y='26'%20width='44.1435'%20height='2'%20rx='1'%20fill='%231F1E1D'%20fill-opacity='0.15'/%3e%3cpath%20d='M14.4844%2041.2899L16.6109%2034.6917L17.5147%2034.7101L15.3882%2041.3083L14.4844%2041.2899Z'%20fill='%233D3D3A'/%3e%3crect%20x='22.9209'%20y='37'%20width='38.9607'%20height='2'%20rx='1'%20fill='%231F1E1D'%20fill-opacity='0.15'/%3e%3cpath%20d='M14.4844%2052.2899L16.6109%2045.6917L17.5147%2045.7101L15.3882%2052.3083L14.4844%2052.2899Z'%20fill='%233D3D3A'/%3e%3crect%20x='22.9209'%20y='48'%20width='34.6778'%20height='2'%20rx='1'%20fill='%231F1E1D'%20fill-opacity='0.15'/%3e%3c/g%3e%3cdefs%3e%3cfilter%20id='filter0_d_5136_3446'%20x='0.5'%20y='0.5'%20width='79.0645'%20height='68'%20filterUnits='userSpaceOnUse'%20color-interpolation-filters='sRGB'%3e%3cfeFlood%20flood-opacity='0'%20result='BackgroundImageFix'/%3e%3cfeColorMatrix%20in='SourceAlpha'%20type='matrix'%20values='0%200%200%200%200%200%200%200%200%200%200%200%200%200%200%200%200%200%20127%200'%20result='hardAlpha'/%3e%3cfeOffset%20dy='2'/%3e%3cfeGaussianBlur%20stdDeviation='2'/%3e%3cfeComposite%20in2='hardAlpha'%20operator='out'/%3e%3cfeColorMatrix%20type='matrix'%20values='0%200%200%200%200%200%200%200%200%200%200%200%200%200%200%200%200%200%200.05%200'/%3e%3cfeBlend%20mode='normal'%20in2='BackgroundImageFix'%20result='effect1_dropShadow_5136_3446'/%3e%3cfeBlend%20mode='normal'%20in='SourceGraphic'%20in2='effect1_dropShadow_5136_3446'%20result='shape'/%3e%3c/filter%3e%3c/defs%3e%3c/svg%3e",
                            alt: c8.formatMessage({
                              defaultMessage: "Tasks illustration",
                              id: "heKLO07Qz/"
                            }),
                            className: "w-24 h-24 mx-auto mb-1"
                          })
                        ]
                      }),
                      n5.jsx("p", {
                        className: "text-text-300 max-w-[200px] mx-auto",
                        children: n5.jsx(t5, {
                          defaultMessage: "Create your first shortcut to get started",
                          id: "8Y2q4SsIpY"
                        })
                      })
                    ]
                  }),
                  false
                ]
              })
            ]
          }),
          k8 && n5.jsx(de, {
            prompt: j8,
            onClose: () => {
              M8(false);
              w8(null);
            },
            onSave: (e8) => {
              C8();
              M8(false);
              w8(null);
              N8(
                e8 ? c8.formatMessage({
                  defaultMessage: "Shortcut updated",
                  id: "IV5WU06zbs"
                }) : c8.formatMessage({
                  defaultMessage: "Shortcut added",
                  id: "wn15NDyLWm"
                })
              );
            }
          })
        ]
      })
    ]
  });
}
function le({ prompt: e8, scheduleText: a8, onEdit: s9, onDelete: r8 }) {
  return n5.jsxs("div", {
    onClick: s9,
    className: "relative group bg-bg-000 border-[0.5px] border-border-300 rounded-2xl p-4 hover:border-border-200 transition-all shadow-[0_2px_4px_0_rgba(0,0,0,0.04)] hover:shadow-[0_4px_20px_0_rgba(0,0,0,0.08)] w-full cursor-pointer",
    children: [
      n5.jsxs("div", {
        className: "flex items-start justify-between gap-2 mb-2",
        children: [
          n5.jsx("div", {
            className: "flex-1 min-w-0 text-left",
            children: e8.command && n5.jsxs("div", {
              className: "font-large-bold text-text-200 relative overflow-hidden",
              children: [
                n5.jsxs("div", {
                  className: "whitespace-nowrap",
                  children: [
                    n5.jsx("span", {
                      className: "text-text-500/50 font-mono",
                      children: n5.jsx(t5, {
                        defaultMessage: "/",
                        id: "XIbwNE7SSU"
                      })
                    }),
                    n5.jsx("span", {
                      className: "ml-0.5",
                      children: e8.command
                    })
                  ]
                }),
                n5.jsx("div", {
                  className: "absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-bg-000 to-transparent pointer-events-none"
                })
              ]
            })
          }),
          n5.jsx("div", {
            onClick: (e9) => e9.stopPropagation(),
            children: n5.jsxs(g5, {
              unstyledTrigger: true,
              trigger: n5.jsx("button", {
                className: "hide-focus-ring p-1 hover:bg-bg-200 rounded transition-colors relative z-10 opacity-0 group-hover:opacity-100",
                children: n5.jsx(j5, {
                  size: 16,
                  className: "text-text-300"
                })
              }),
              children: [
                n5.jsx(b5, {
                  icon: n5.jsx(y5, {
                    size: 14
                  }),
                  onSelect: () => {
                    s9();
                  },
                  children: n5.jsx(t5, {
                    defaultMessage: "Edit",
                    id: "wEQDC6Wv3/"
                  })
                }),
                n5.jsx(b5, {
                  icon: n5.jsx(v5, {
                    size: 14
                  }),
                  danger: true,
                  onSelect: () => {
                    r8();
                  },
                  children: n5.jsx(t5, {
                    defaultMessage: "Delete",
                    id: "K3r6DQW7h+"
                  })
                })
              ]
            })
          })
        ]
      }),
      n5.jsx("div", {
        className: "bg-bg-100 rounded-lg p-3 w-full text-left",
        children: n5.jsx("div", {
          className: "text-sm text-text-300 h-24 overflow-y-auto whitespace-pre-wrap",
          children: e8.prompt
        })
      }),
      a8 && n5.jsx("div", {
        className: "mt-3",
        children: n5.jsx("div", {
          className: "text-text-300",
          children: n5.jsx("span", {
            className: "text-xs",
            children: a8
          })
        })
      })
    ]
  });
}
function de({ prompt: a8, onClose: r8, onSave: i9 }) {
  const o9 = e5();
  const [l8, d8] = s6.useState(a8?.command || "");
  const [c8, m8] = s6.useState(a8?.prompt || "");
  const [h8, p8] = s6.useState("");
  const [u8, f8] = s6.useState("");
  const [g8, b8] = s6.useState(false);
  const y8 = !a8?.id;
  const v8 = s6.useRef(null);
  const [j8, E8] = s6.useState(Boolean(a8?.repeatType && a8.repeatType !== "none"));
  const [D8, L8] = s6.useState(
    a8?.repeatType && a8.repeatType !== "none" ? a8.repeatType : "once"
  );
  const [H8, T8] = s6.useState(a8?.specificTime || "09:00");
  const [F8, O8] = s6.useState(a8?.dayOfWeek ?? 0);
  const [I8, z8] = s6.useState(a8?.dayOfMonth || 1);
  const [R8, _8] = s6.useState(
    a8?.monthAndDay && parseInt(a8.monthAndDay.split("-")[0]) || 1
  );
  const [P9, B9] = s6.useState(
    a8?.monthAndDay && parseInt(a8.monthAndDay.split("-")[1]) || 1
  );
  const [V9, W8] = s6.useState(a8?.specificDate || "");
  const [U9, Y8] = s6.useState(a8?.url || "");
  const $8 = w5();
  const __cpShortcutFallbackModelId = "claude-sonnet-4-5-20250929";
  const [q9, G9] = s6.useState(
    a8?.model || $8.default || __cpShortcutFallbackModelId
  );
  s6.useEffect(() => {
    const e8 = String($8.default || "").trim();
    if (!e8) {
      return;
    }
    const t8 = Array.isArray($8.options) ? $8.options : [];
    G9((n8) => {
      const r9 = String(n8 || "").trim();
      if (a8?.model && r9 === a8.model) {
        return n8;
      }
      const i10 = t8.some((e9) => {
        const t9 = typeof e9 == "string" ? e9 : String(e9?.model || e9?.value || "").trim();
        return t9 === r9;
      });
      if (!r9 || r9 === __cpShortcutFallbackModelId || t8.length && !i10) {
        return e8;
      }
      return n8;
    });
  }, [a8?.model, $8.default, $8.options]);
  s6.useEffect(() => {
    setTimeout(() => {
      v8.current?.focus();
    }, 100);
    if (!a8 || !!y8) {
      chrome.tabs.query(
        {
          active: true,
          currentWindow: true
        },
        (e8) => {
          if (e8[0]?.url) {
            try {
              const t8 = new URL(e8[0].url).origin;
              if (t8.startsWith("http")) {
                Y8(t8);
              }
            } catch {
            }
          }
        }
      );
    }
  }, [a8, y8]);
  s6.useEffect(() => {
    const e8 = (e9) => {
      if (e9.key === "Enter") {
        const t8 = document.activeElement;
        if (t8?.tagName !== "INPUT" && t8?.tagName !== "TEXTAREA") {
          e9.preventDefault();
          K();
        }
      }
    };
    document.addEventListener("keydown", e8);
    return () => document.removeEventListener("keydown", e8);
  }, [l8, c8]);
  const K = async () => {
    b8(true);
    f8("");
    if (l8.trim() && c8.trim()) {
      if (j8 && U9.trim()) {
        const e8 = U9.trim();
        if (!e8.startsWith("http://") && !e8.startsWith("https://")) {
          f8(
            o9.formatMessage({
              defaultMessage: "URL must start with http:// or https://",
              id: "PMPIVxGCgO"
            })
          );
          return;
        }
        try {
          new URL(e8);
        } catch {
          f8(
            o9.formatMessage({
              defaultMessage: "Invalid URL format",
              id: "Zx2+7F8Kf5"
            })
          );
          return;
        }
      }
      try {
        if (a8 && !y8) {
          const e8 = {
            prompt: c8.trim(),
            command: l8.trim(),
            url: U9.trim() || void 0
          };
          if (j8) {
            e8.repeatType = D8;
            e8.specificTime = H8;
            e8.model = q9;
            if (D8 === "once") {
              e8.specificDate = V9;
            }
            if (D8 === "weekly") {
              e8.dayOfWeek = F8;
            }
            if (D8 === "monthly") {
              e8.dayOfMonth = I8;
            }
            if (D8 === "annually") {
              e8.monthAndDay = `${R8.toString().padStart(2, "0")}-${P9.toString().padStart(2, "0")}`;
            }
          } else {
            e8.repeatType = void 0;
            e8.specificTime = void 0;
            e8.specificDate = void 0;
            e8.dayOfWeek = void 0;
            e8.dayOfMonth = void 0;
            e8.monthAndDay = void 0;
            e8.model = void 0;
          }
          await Z5.updatePrompt(a8.id, e8);
        } else {
          const e8 = {
            prompt: c8.trim(),
            command: l8.trim(),
            url: U9.trim() || void 0,
            createdAt: Date.now(),
            usageCount: 0
          };
          if (j8) {
            e8.repeatType = D8;
            e8.specificTime = H8;
            e8.model = q9;
            if (D8 === "once") {
              e8.specificDate = V9;
            }
            if (D8 === "weekly") {
              e8.dayOfWeek = F8;
            }
            if (D8 === "monthly") {
              e8.dayOfMonth = I8;
            }
            if (D8 === "annually") {
              e8.monthAndDay = `${R8.toString().padStart(2, "0")}-${P9.toString().padStart(2, "0")}`;
            }
          }
          await Z5.savePrompt(e8);
        }
        i9(!!a8 && !y8);
      } catch (e8) {
        p8(e8 instanceof Error ? e8.message : "Failed to save");
      }
    }
  };
  return n5.jsxs(k5, {
    isOpen: true,
    onClose: r8,
    title: a8 && !y8 ? o9.formatMessage({
      defaultMessage: "Edit shortcut",
      id: "R592aOW18A"
    }) : o9.formatMessage({
      defaultMessage: "Create shortcut",
      id: "AzO4h7b149"
    }),
    modalSize: "lg",
    hasCloseButton: true,
    overlayClassName: "[background-color:hsl(var(--always-black)/0.5)!important]",
    children: [
      n5.jsxs("div", {
        className: "space-y-4 mt-4",
        children: [
          n5.jsxs("div", {
            children: [
              n5.jsx("span", {
                className: "font-base text-text-200 block mb-1",
                children: n5.jsx(t5, {
                  defaultMessage: "Name",
                  id: "HAlOn1ZsuY"
                })
              }),
              n5.jsx(M5, {
                ref: v8,
                type: "text",
                value: l8,
                onChange: (e8) => {
                  const t8 = e8.target.value.replace(/\s/g, "-").replace(/[^a-zA-Z0-9-_]/g, "");
                  d8(t8);
                  if (h8) {
                    p8("");
                  }
                },
                prepend: n5.jsx("span", {
                  className: "text-text-300",
                  children: n5.jsx(t5, {
                    defaultMessage: "/",
                    id: "XIbwNE7SSU"
                  })
                }),
                placeholder: o9.formatMessage({
                  defaultMessage: "task-name",
                  id: "zfW5u5DbnY"
                }),
                className: "w-full text-sm",
                error: g8 && !l8.trim() || h8?.includes("already in use")
              }),
              (g8 && !l8.trim() || h8?.includes("already in use")) && n5.jsx(N5, {
                className: "mt-1",
                children: g8 && !l8.trim() ? n5.jsx(t5, {
                  defaultMessage: "Name is required",
                  id: "Gvxoji2HqE"
                }) : h8
              })
            ]
          }),
          n5.jsxs("div", {
            children: [
              n5.jsx("span", {
                className: "font-base text-text-200 block mb-1",
                children: n5.jsx(t5, {
                  defaultMessage: "Prompt",
                  id: "iWKE8shLIt"
                })
              }),
              n5.jsx(C5, {
                required: true,
                value: c8,
                onChange: (e8) => m8(e8.target.value),
                className: "min-h-32 max-h-64 overflow-y-auto font-large text-sm",
                placeholder: o9.formatMessage({
                  defaultMessage: "Enter your prompt text...",
                  id: "xvBEtpDq86"
                }),
                error: g8 && !c8.trim() ? o9.formatMessage({
                  defaultMessage: "Prompt is required",
                  id: "E8uSl+czLg"
                }) : void 0
              })
            ]
          }),
          n5.jsx(A5, {
            scheduleEnabled: j8,
            setScheduleEnabled: E8,
            repeatType: D8,
            setRepeatType: L8,
            specificDate: V9,
            setSpecificDate: W8,
            dayOfWeek: F8,
            setDayOfWeek: O8,
            dayOfMonth: I8,
            setDayOfMonth: z8,
            month: R8,
            setMonth: _8,
            day: P9,
            setDay: B9,
            specificTime: H8,
            setSpecificTime: T8,
            monthLabels: [
              "January",
              "February",
              "March",
              "April",
              "May",
              "June",
              "July",
              "August",
              "September",
              "October",
              "November",
              "December"
            ],
            daysOfWeekLabels: [
              "Sunday",
              "Monday",
              "Tuesday",
              "Wednesday",
              "Thursday",
              "Friday",
              "Saturday"
            ],
            url: U9,
            setUrl: (e8) => {
              Y8(e8);
              if (u8) {
                f8("");
              }
            },
            urlError: g8 ? u8 : void 0,
            compact: false,
            model: q9,
            setModel: G9,
            modelConfig: $8
          }),
          h8 && !h8.includes("already in use") && n5.jsx("div", {
            className: "text-danger-000 text-sm",
            children: h8
          })
        ]
      }),
      n5.jsxs(S5, {
        children: [
          n5.jsx(x5, {
            onClick: r8,
            variant: "secondary",
            children: n5.jsx(t5, {
              defaultMessage: "Cancel",
              id: "47FYwba+bI"
            })
          }),
          n5.jsx(x5, {
            onClick: K,
            children: a8 && !y8 ? n5.jsx(t5, {
              defaultMessage: "Save changes",
              id: "X0ha1a+WYV"
            }) : n5.jsx(t5, {
              defaultMessage: "Create shortcut",
              id: "AzO4h7b149"
            })
          })
        ]
      })
    ]
  });
}

// src/pages/options/options-shell.tsx
import { u as e6, M as t6 } from "./index-5uYI7rOK.js";
import { r as s7, j as n6 } from "./index-BVS4T5_D.js";
import {
  a5 as E6
} from "./useStorageState-hbwNMVUA.js";
import {
  S as T6,
  g as O6
} from "./PermissionManager-9s959502.js";
var __cpOptionsDebugLog6 = (e8, t8, a8) => {
  try {
    globalThis.__CP_OPTIONS_DEBUG__?.log(e8, t8, a8);
  } catch {
  }
};
function ce() {
  const intl = e6();
  const navStrings = cpGetOptionsNavStrings(intl?.locale || "en-US");
  const { isAuthenticated: a8 } = E6();
  const i9 = false;
  const [o9, l8] = s7.useState("");
  const [d8, c8] = s7.useState(
    () => cpGetSettingsTabFromHash(window.location.hash)
  );
  const [providerSubview, setProviderSubview] = s7.useState(
    () => cpGetOptionsSubviewFromHash(window.location.hash)
  );
  const __cpOptionsProviderNavItemId = "cp-options-provider-nav-item";
  const __cpOptionsSessionNavItemId = "cp-options-session-nav-item";
  const __cpOptionsPromptNavItemId = "cp-options-prompt-nav-item";
  const __cpOptionsMcpNavItemId = "cp-options-mcp-nav-item";
  const __cpOptionsNavHrefPermissions = "/settings/permissions";
  const __cpOptionsNavHrefPrompts = "/settings/prompts";
  const __cpOptionsNavHrefOptions = "/settings/options";
  const __cpOptionsNavHrefOptionsProvider = "/settings/options?provider=true";
  const __cpOptionsNavHrefOptionsSession = "/settings/options?provider=session";
  const __cpOptionsNavHrefOptionsPrompt = "/settings/options?provider=prompt";
  const __cpOptionsNavHrefOptionsMcp = "/settings/options?provider=mcp";
  const __cpOptionsHashFragmentOptions = "options";
  const __cpOptionsHashFragmentOptionsProvider = "options?provider=true";
  const __cpOptionsHashFragmentOptionsSession = "options?provider=session";
  const __cpOptionsHashFragmentOptionsPrompt = "options?provider=prompt";
  const __cpOptionsHashFragmentOptionsMcp = "options?provider=mcp";
  const __cpOptionsCustomProviderContract = globalThis.__CP_CONTRACT__?.customProvider || {};
  const __cpOptionsAccountBootstrapStorageKey = __cpOptionsCustomProviderContract.ANTHROPIC_API_KEY_STORAGE_KEY || T6.ANTHROPIC_API_KEY;
  const __cpOptionsAccountBootstrapReader = O6;
  s7.useEffect(() => {
    __cpOptionsDebugLog6("options.page.mount", {
      hash: window.location.hash,
      isAuthenticated: a8
    });
    return () => {
      __cpOptionsDebugLog6("options.page.unmount", {
        hash: window.location.hash
      });
    };
  }, []);
  s7.useEffect(() => {
    __cpOptionsAccountBootstrapReader(__cpOptionsAccountBootstrapStorageKey).then((e8) => {
      __cpOptionsDebugLog6("options.page.apiKey.loaded", {
        hasApiKey: !!e8
      });
      if (e8) {
        l8(e8);
      }
    }).catch((e8) => {
      __cpOptionsDebugLog6(
        "options.page.apiKey.error",
        {
          error: e8
        },
        "error"
      );
    });
  }, []);
  s7.useEffect(() => {
    const e8 = () => {
      const e9 = window.location.hash.slice(1);
      const [t9, a10] = e9.split("?");
      const s9 = __cpOptionsSettingsTabWhitelist.includes(t9) ? t9 : __cpOptionsSettingsTabDefaultToken;
      let i10 = "";
      if (a10) {
        const e10 = new URLSearchParams(a10);
        const s10 = String(e10.get(__cpOptionsHashParamProviderKey) || "").trim().toLowerCase();
        if (s10 === __cpOptionsHashParamTruthyValue || s10 === __cpOptionsProviderSubviewToken) {
          i10 = __cpOptionsProviderSubviewToken;
        } else if (s10 === __cpOptionsSessionSubviewToken || s10 === __cpOptionsHashParamProviderAliasSessions) {
          i10 = __cpOptionsSessionSubviewToken;
        } else if (s10 === __cpOptionsPromptSubviewToken || s10 === __cpOptionsHashParamProviderAliasPrompts) {
          i10 = __cpOptionsPromptSubviewToken;
        } else if (s10 === __cpOptionsMcpSubviewToken) {
          i10 = __cpOptionsMcpSubviewToken;
        }
      }
      return {
        tab: s9,
        optionsSubview: s9 === __cpOptionsSettingsTabTokenOptions ? i10 : ""
      };
    };
    const __cpOptionsHashStateReader = e8;
    const t8 = () => {
      const {
        tab: t9,
        optionsSubview: r9
      } = __cpOptionsHashStateReader();
      __cpOptionsDebugLog6("options.page.hash.parsed", {
        hash: window.location.hash,
        tab: t9,
        optionsSubview: r9
      });
      c8(t9);
      setProviderSubview(r9);
    };
    const {
      tab: a9,
      optionsSubview: r8
    } = __cpOptionsHashStateReader();
    __cpOptionsDebugLog6("options.page.hash.initial", {
      hash: window.location.hash,
      tab: a9,
      optionsSubview: r8
    });
    c8(a9);
    setProviderSubview(r8);
    window.addEventListener(__cpOptionsHashChangeEventName, t8);
    return () => {
      window.removeEventListener(__cpOptionsHashChangeEventName, t8);
    };
  }, []);
  const f8 = (e8) => {
    __cpOptionsDebugLog6("options.page.tab.click", {
      nextTab: e8,
      previousTab: d8
    });
    c8(e8);
    setProviderSubview("");
    window.location.hash = e8;
  };
  const __cpOptionsSettingsTabHashWriter = f8;
  const g8 = (e8) => {
    __cpOptionsDebugLog6("options.page.subview.click", {
      nextSubview: e8,
      previousSubview: providerSubview,
      previousTab: d8
    });
    c8(__cpOptionsSettingsTabTokenOptions);
    setProviderSubview(e8);
    window.location.hash = e8 === __cpOptionsProviderSubviewToken ? __cpOptionsHashFragmentOptionsProvider : e8 === __cpOptionsSessionSubviewToken ? __cpOptionsHashFragmentOptionsSession : e8 === __cpOptionsPromptSubviewToken ? __cpOptionsHashFragmentOptionsPrompt : e8 === __cpOptionsMcpSubviewToken ? __cpOptionsHashFragmentOptionsMcp : __cpOptionsHashFragmentOptions;
  };
  const __cpOptionsSubviewHashWriter = g8;
  s7.useEffect(() => {
    __cpOptionsDebugLog6("options.page.state.tab", {
      activeTab: d8,
      optionsSubview: providerSubview,
      hasApiKey: !!o9,
      isAuthenticated: a8
    });
  }, [d8, providerSubview, o9, a8]);
  return n6.jsxs("div", {
    "data-theme": "claude",
    children: [
      n6.jsxs(X, {
        large: true,
        mdTitle: n6.jsx("div", {
          className: "flex flex-col pl-3",
          children: n6.jsx("span", {
            children: n6.jsx(t6, {
              defaultMessage: "Claw in Chrome settings",
              id: "eDHTgRaIJG"
            })
          })
        }),
        sticky: true,
        children: []
      }),
      n6.jsxs(Q, {
        children: [
          n6.jsx("div", {
            className: "mb-4 md:hidden pl-3",
            children: n6.jsx("h1", {
              className: "font-heading text-text-200 flex items-center gap-1.5",
              children: n6.jsx(t6, {
                defaultMessage: "Settings",
                id: "D3idYvSLF9"
              })
            })
          }),
          n6.jsxs("div", {
            className: "grid md:grid-cols-[220px_minmax(0px,_1fr)] gap-x-8 w-full max-w-6xl my-4 md:my-8",
            children: [
              n6.jsxs("nav", {
                className: "w-full overflow-x-auto -m-2 p-2 self-start md:sticky md:top-4 relative z-10 mb-4 md:mb-0",
                children: [
                  n6.jsxs("ul", {
                    className: "flex gap-1 md:flex-col mb-0",
                    children: [
                      n6.jsx("li", {
                        children: n6.jsx(ne, {
                          href: __cpOptionsNavHrefPermissions,
                          isActive: d8 === __cpOptionsSettingsTabTokenPermissions,
                          onClick: () => f8(__cpOptionsSettingsTabTokenPermissions),
                          children: n6.jsx(t6, {
                            defaultMessage: "Permissions",
                            id: "SFuk1vRI4X"
                          })
                        })
                      }),
                      n6.jsx("li", {
                        children: n6.jsx(ne, {
                          href: __cpOptionsNavHrefPrompts,
                          isActive: d8 === __cpOptionsSettingsTabTokenPrompts,
                          onClick: () => f8(__cpOptionsSettingsTabTokenPrompts),
                          children: n6.jsx(t6, {
                            defaultMessage: "Shortcuts",
                            id: "7FAwwkYilD"
                          })
                        })
                      }),
                      n6.jsx("li", {
                        children: n6.jsx(ne, {
                          href: __cpOptionsNavHrefOptions,
                          isActive: d8 === __cpOptionsSettingsTabTokenOptions && providerSubview === "",
                          onClick: () => f8(__cpOptionsSettingsTabTokenOptions),
                          children: n6.jsx(t6, {
                            defaultMessage: "Options",
                            id: "NDV5MqT9ww"
                          })
                        })
                      }),
                      n6.jsx("li", {
                        id: __cpOptionsProviderNavItemId,
                        children: n6.jsx(ne, {
                          href: __cpOptionsNavHrefOptionsProvider,
                          isActive: d8 === __cpOptionsSettingsTabTokenOptions && providerSubview === __cpOptionsProviderSubviewToken,
                          onClick: () => g8(__cpOptionsProviderSubviewToken),
                          children: navStrings.provider
                        })
                      }),
                      n6.jsx("li", {
                        id: __cpOptionsSessionNavItemId,
                        children: n6.jsx(ne, {
                          href: __cpOptionsNavHrefOptionsSession,
                          isActive: d8 === __cpOptionsSettingsTabTokenOptions && providerSubview === __cpOptionsSessionSubviewToken,
                          onClick: () => g8(__cpOptionsSessionSubviewToken),
                          children: navStrings.session
                        })
                      }),
                      n6.jsx("li", {
                        id: __cpOptionsPromptNavItemId,
                        children: n6.jsx(ne, {
                          href: __cpOptionsNavHrefOptionsPrompt,
                          isActive: d8 === __cpOptionsSettingsTabTokenOptions && providerSubview === __cpOptionsPromptSubviewToken,
                          onClick: () => g8(__cpOptionsPromptSubviewToken),
                          children: navStrings.prompt
                        })
                      }),
                      n6.jsx("li", {
                        id: __cpOptionsMcpNavItemId,
                        children: n6.jsx(ne, {
                          href: __cpOptionsNavHrefOptionsMcp,
                          isActive: d8 === __cpOptionsSettingsTabTokenOptions && providerSubview === __cpOptionsMcpSubviewToken,
                          onClick: () => g8(__cpOptionsMcpSubviewToken),
                          children: navStrings.mcp
                        })
                      }),
                      i9
                    ]
                  })
                ]
              }),
              n6.jsxs("div", {
                children: [
                  d8 === __cpOptionsSettingsTabTokenPermissions && n6.jsx(te, {}),
                  d8 === __cpOptionsSettingsTabTokenPrompts && n6.jsx(oe, {}),
                  d8 === __cpOptionsSettingsTabTokenOptions && n6.jsx(J, {
                    subview: providerSubview
                  }),
                  d8 === __cpOptionsSettingsTabTokenInternal && i9
                ]
              })
            ]
          })
        ]
      })
    ]
  });
}
[
  {
    category: "general",
    label: "General",
    prompts: [
      {
        prompt: "Summarize this page and extract the key insights, main arguments, and important data points.",
        command: "summarize"
      },
      {
        prompt: "Research this topic by visiting multiple authoritative websites and gathering key information. Open each source in a new tab, read through the content, and summarize the main findings from each source.",
        command: "research"
      },
      {
        prompt: "Compare prices and features for this product across at least 5 different websites. Create a comparison table showing: price, shipping costs, delivery time, return policy, and any special features or bundles. Highlight the best overall value and explain why.",
        command: "compare-prices"
      },
      {
        prompt: "Fill out this form or application with the information I provide. Before submitting, show me a screenshot of the completed form for review. If there are multiple steps, take a screenshot at each step so I can verify the information is correct.",
        command: "fill-form"
      },
      {
        prompt: "Extract all the important data from this page (tables, lists, contact info, prices, etc.) and organize it in a clear, structured format that I can easily copy.",
        command: "extract"
      },
      {
        prompt: "Find and click through all the links on this page to discover what's available. Create a summary of what each major section or link leads to.",
        command: "explore"
      }
    ]
  },
  {
    category: "email",
    label: "Email",
    prompts: [
      {
        prompt: `Go through my recent emails and help me unsubscribe from promotional/marketing emails. 

Focus on: retail promotions, marketing newsletters, sales emails, and automated promotional content. DO NOT unsubscribe from: transactional emails (receipts, shipping notifications), account security emails, or emails that appear to be personal/conversational. 

Start with emails from the last 2 weeks. Before unsubscribing from anything, give me a full list of the different emails you plan to unsubscribe from so I can confirm you're identifying the right types of emails. When you do this, make sure to ask me if there's any of those emails you should not unsubscribe from.

For each promotional email you find: (1) Look for and click the native "unsubscribe" button from google (top of the email, next to sender email address); (2) Keep a running list of what you've unsubscribed from.`,
        command: "unsubscribe"
      },
      {
        prompt: `Go through my email inbox and archive all emails where: (A) I don't need to take any actions; AND (B) where the email does not appear to be from an actual human (personal tone, specific to me, conversational).

If an email only meets one of those two criteria, don't archive it.

Emails to archive covers things like general notifications, calendar invitations / acceptances, promotions etc.

Remember – the archive button is the one that is second on the left. It has a down arrow sign within a folder. Make sure that you are not clicking the 'labels' button (second from the right, rectangular type of button that points right), and don't press "move to" as well (third from the right, folder icon with right arrow). DO NOT MARK AS SPAM (which is third button from left, the exclamation mark ("report spam" button).

Before you click to archive the first time, take a screenshot when you hover on the "archive" button to confirm that you are taking the action intended.

After you click to archive, make sure to take a screenshot before taking any further actions so that you don't get lost.

Also archive any google automatic reminder emails for following up on emails I've sent in the past that haven't gotten a response.`,
        command: "archive"
      },
      {
        prompt: `Go through my inbox and draft thoughtful responses to emails that require my attention. For each email that needs a response: 

1) Read the full context and any previous thread messages within that same email chain; (2) Draft a response that maintains my professional tone while being warm and helpful; (3) Save as a draft but DO NOT send. Once you've written the draft, Click on the "back" button in the top bar, which is the far left button and directly on left of the archive button, which takes you back to inbox and automatically saves the draft. Focus on emails from the last 3 days.

Only click into emails that you think need a response when looking at the sender and subject line – don't click into automated notifications, calendar invites etc.

For an email that needs a response, make sure you click in and expand each of the previous emails within the chain. You can see the collapsed preview state in the middle / top side of the email chain, with the number of how many previous emails are in the thread. Make sure to click into each one to get all the context, don't skip out on this.

After you've drafted the email, click on the "back to inbox" button (left pointing arrow) that is the far left button on the top bar (the button is on the left of the archive button). This will take you back to inbox, and you can then go onto the next email.`,
        command: "draft-responses"
      },
      {
        prompt: "Extract action items and deadlines from all unread emails and create a prioritized task list.",
        command: "actions"
      },
      {
        prompt: "Go through my sent emails from the last week and identify any that haven't received a response. Create a list of who I'm waiting to hear back from and what about.",
        command: "follow-ups"
      },
      {
        prompt: "Review my email drafts folder and help me finish or send any drafts that have been sitting there. Show me each draft and ask what action to take.",
        command: "review-drafts"
      }
    ]
  },
  {
    category: "docs",
    label: "Docs",
    prompts: [
      {
        prompt: "Create a comprehensive document from my outline, researching and writing each section with proper formatting.",
        command: "create-doc"
      },
      {
        prompt: "Review this document for clarity, grammar, structure, and factual accuracy, then implement improvements.",
        command: "review"
      },
      {
        prompt: "Generate an executive summary and key takeaways from this long document.",
        command: "summarize-doc"
      },
      {
        prompt: "Convert this document to different formats while preserving all formatting, images, and data.",
        command: "convert"
      },
      {
        prompt: "Merge multiple documents into one cohesive file, removing duplicates and organizing content logically.",
        command: "merge"
      },
      {
        prompt: "Create a presentation from this document with slides, speaker notes, and visual elements.",
        command: "present"
      }
    ]
  },
  {
    category: "calendar",
    label: "Calendar",
    prompts: [
      {
        prompt: "Find the optimal meeting time for all participants across different time zones and schedule it.",
        command: "schedule"
      },
      {
        prompt: "Analyze my calendar patterns and suggest ways to optimize for productivity and work-life balance.",
        command: "optimize"
      },
      {
        prompt: "Resolve all scheduling conflicts by proposing alternative times and notifying affected parties.",
        command: "conflicts"
      },
      {
        prompt: "Block focus time for deep work based on my priorities and energy patterns throughout the day.",
        command: "focus"
      },
      {
        prompt: "Plan a multi-day event with sessions, breaks, and logistics, sending invites to all participants.",
        command: "event"
      },
      {
        prompt: "Create recurring meetings with smart scheduling that avoids holidays and conflicts.",
        command: "recurring"
      }
    ]
  },
  {
    category: "linkedin",
    label: "LinkedIn",
    prompts: [
      {
        prompt: "Write an engaging LinkedIn post about this topic that will resonate with my professional network.",
        command: "post"
      },
      {
        prompt: "Optimize my entire LinkedIn profile with keywords, compelling descriptions, and strategic positioning.",
        command: "profile"
      },
      {
        prompt: "Identify and connect with relevant professionals in my industry with personalized messages.",
        command: "network"
      },
      {
        prompt: "Search for jobs matching my skills, apply with tailored resumes, and track application status.",
        command: "jobs"
      },
      {
        prompt: "Research this company's culture, recent news, and key employees to prepare for outreach or interviews.",
        command: "company"
      },
      {
        prompt: "Analyze my LinkedIn analytics and suggest content strategies to increase engagement and reach.",
        command: "analytics"
      }
    ]
  }
].flatMap((e8) => e8.prompts);

// src/pages/options/options.page.ts
import { R as a7 } from "./index-5uYI7rOK.js";
import { j as n7, R as r7 } from "./index-BVS4T5_D.js";
import {
  ap as L7,
  aq as H7
} from "./useStorageState-hbwNMVUA.js";
import {
  n as R7,
  o as _7
} from "./PermissionManager-9s959502.js";
var __cpOptionsDebugLog7 = (e8, t8, a8) => {
  try {
    globalThis.__CP_OPTIONS_DEBUG__?.log(e8, t8, a8);
  } catch {
  }
};
var __cpOptionsBootstrapRuntimeChain = [R7, _7, L7];
var __cpOptionsRootComponent = ce;
var __cpOptionsAppShell = H7;
R7();
_7();
L7();
var __cpOptionsRootMountElementId = "root";
__cpOptionsDebugLog7("options.bootstrap.before-render", {
  hasRoot: !!document.getElementById(__cpOptionsRootMountElementId),
  hash: window.location.hash
});
a7.createRoot(document.getElementById(__cpOptionsRootMountElementId)).render(
  n7.jsx(r7.StrictMode, {
    children: n7.jsx(__cpOptionsAppShell, {
      pageName: "Options",
      children: n7.jsx(__cpOptionsRootComponent, {})
    })
  })
);
__cpOptionsDebugLog7("options.bootstrap.after-render", {
  hash: window.location.hash
});
