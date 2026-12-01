// @ts-nocheck
// src/pages/options/options-nav-locale.ts —— Batch ①：导航/语言/哈希/运行时消息等纯工具（自 options 页逐字迁出）
export const cpGithubUpdateStrings = {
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
    unknown: "未知",
  },
  en: {
    title: "Extension updates",
    subtitle:
      "GitHub builds are updated manually. Check for new releases here and jump to the release page to download the latest ZIP.",
    currentVersion: "Current version",
    latestVersion: "Latest version",
    lastCheckedAt: "Last checked",
    notes: "Release notes",
    latestReady: "You are on the latest version",
    updateAvailable:
      "A newer version is available. Manual upgrade is recommended.",
    neverChecked: "No update check yet",
    notesFallback: "This release does not include detailed notes.",
    autoCheckLabel: "Auto-check updates",
    autoCheckHelp:
      "When enabled, the extension checks GitHub Releases on startup and once every 24 hours.",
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
    unknown: "Unknown",
  },
};
export function cpGithubUpdateInterpolate(e, t) {
  return String(e || "").replace(/\{(\w+)\}/g, (e, a) =>
    t && t[a] != null ? String(t[a]) : "",
  );
}
export function cpGetOptionsLocaleKey(e) {
  return String(e || "")
    .toLowerCase()
    .startsWith("zh")
    ? "zh"
    : "en";
}
export function cpGetGithubUpdateStrings(e) {
  return cpGithubUpdateStrings[cpGetOptionsLocaleKey(e)];
}
export const cpOptionsNavStrings = {
  zh: {
    provider: "模型供应商",
    session: "会话管理",
    prompt: "提示词修改",
    mcp: "MCP",
  },
  en: {
    provider: "Model provider",
    session: "Session management",
    prompt: "Prompt overrides",
    mcp: "MCP",
  },
};
export function cpGetOptionsNavStrings(e) {
  return cpOptionsNavStrings[cpGetOptionsLocaleKey(e)];
}
// ------------------------------
// options.html hash 路由协议（页面内导航）
//
// 1) 一级 Tab：
//   - #permissions | #prompts | #options | #internal
//   - 未命中时回退到 permissions
//
// 2) options 二级子视图：
//   - #options?provider=true      -> provider 子视图（自定义供应商 / 模型）
//   - #options?provider=session   -> session 子视图
//   - #options?provider=prompt    -> prompt 子视图
//   - #options?provider=mcp       -> MCP 子视图
//
// 3) 其它 query：
// ------------------------------
export const __cpOptionsSettingsTabTokenPermissions = "permissions";
export const __cpOptionsSettingsTabTokenPrompts = "prompts";
export const __cpOptionsSettingsTabTokenOptions = "options";
export const __cpOptionsSettingsTabTokenInternal = "internal";
export const __cpOptionsSettingsTabTokens = [
  __cpOptionsSettingsTabTokenPermissions,
  __cpOptionsSettingsTabTokenPrompts,
  __cpOptionsSettingsTabTokenOptions,
  __cpOptionsSettingsTabTokenInternal,
];
export const __cpOptionsSettingsTabDefaultToken =
  __cpOptionsSettingsTabTokenPermissions;
export const __cpOptionsSettingsTabWhitelist = __cpOptionsSettingsTabTokens;
export const __cpOptionsHashParamProviderKey = "provider";
export const __cpOptionsHashParamTruthyValue = "true";
export const __cpOptionsHashParamProviderAliasSessions = "sessions";
export const __cpOptionsHashParamProviderAliasPrompts = "prompts";
export const __cpOptionsHashChangeEventName = "hashchange";
export function cpGetSettingsTabFromHash(e) {
  const t = String(e || window.location.hash || "")
    .replace(/^#/, "")
    .split("?")[0];
  return __cpOptionsSettingsTabWhitelist.includes(t)
    ? t
    : __cpOptionsSettingsTabDefaultToken;
}
export function cpGetOptionsSubviewFromHash(e) {
  const t = String(e || window.location.hash || "").replace(/^#/, "");
  const a = t.split("?");
  if (
    (a[0] || __cpOptionsSettingsTabDefaultToken).toLowerCase() !==
    __cpOptionsSettingsTabTokenOptions
  ) {
    return "";
  }
  const s = String(
    new URLSearchParams(a[1] || "").get(__cpOptionsHashParamProviderKey) || "",
  )
    .trim()
    .toLowerCase();
  if (
    s === __cpOptionsHashParamTruthyValue ||
    s === __cpOptionsProviderSubviewToken
  ) {
    return __cpOptionsProviderSubviewToken;
  }
  if (
    s === __cpOptionsSessionSubviewToken ||
    s === __cpOptionsHashParamProviderAliasSessions
  ) {
    return __cpOptionsSessionSubviewToken;
  }
  if (
    s === __cpOptionsPromptSubviewToken ||
    s === __cpOptionsHashParamProviderAliasPrompts
  ) {
    return __cpOptionsPromptSubviewToken;
  }
  if (s === __cpOptionsMcpSubviewToken) {
    return __cpOptionsMcpSubviewToken;
  }
  return "";
}
export const __cpOptionsSettingsTabHashParser = cpGetSettingsTabFromHash;
export const __cpOptionsSubviewHashParser = cpGetOptionsSubviewFromHash;
export const __cpOptionsProviderSubviewToken = "provider";
export const __cpOptionsSessionSubviewToken = "session";
export const __cpOptionsPromptSubviewToken = "prompt";
export const __cpOptionsMcpSubviewToken = "mcp";
export function cpGithubSendRuntimeMessage(e) {
  return new Promise((t) => {
    try {
      chrome.runtime.sendMessage(e, (a) => {
        if (chrome.runtime.lastError) {
          t({
            ok: false,
            error: chrome.runtime.lastError.message,
          });
          return;
        }
        t(
          a || {
            ok: true,
          },
        );
      });
    } catch (e) {
      t({
        ok: false,
        error: String(e?.message || e || ""),
      });
    }
  });
}
export const __cpOptionsGithubRuntimeMessageBridge = cpGithubSendRuntimeMessage;
