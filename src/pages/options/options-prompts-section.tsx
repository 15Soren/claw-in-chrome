// @ts-nocheck
// src/pages/options/options-prompts-section.tsx —— Batch ②③ 由 options.page.ts 按域拆分。
// 提示词区 oe + 列表项 le + 编辑弹窗 de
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
import { cpKeyboardShortcutCard } from "./options-github-section";
import { ie } from "./options-primitives";

export function oe({
  showAddForm: a,
  setShowAddForm: r,
  editingPrompt: i,
  setEditingPrompt: o,
  isInModal: l = false,
  initialTab: d = "my-shortcuts",
} = {}) {
  const c = e();
  // prompts/shortcuts 页面内部的二级 tab（通过 hash query: ?tab=browse 切换）
  const __cpOptionsShortcutsHashParamTabKey = "tab";
  const __cpOptionsShortcutsTabTokenBrowse = "browse";
  const __cpOptionsShortcutsTabTokenMyShortcuts = "my-shortcuts";
  const __cpOptionsSavedPromptsApi = Z;
  const [m, h] = s.useState([]);
  const [p, u] = s.useState(null);
  const [g, b] = s.useState(false);
  const [y, v] = s.useState(
    (() => {
      if (l || d !== "my-shortcuts") {
        return d;
      }
      const e = window.location.hash;
      const t = e.indexOf("?");
      if (t !== -1) {
        if (
          new URLSearchParams(e.substring(t)).get(
            __cpOptionsShortcutsHashParamTabKey,
          ) === __cpOptionsShortcutsTabTokenBrowse
        ) {
          return __cpOptionsShortcutsTabTokenBrowse;
        } else {
          return __cpOptionsShortcutsTabTokenMyShortcuts;
        }
      }
      return __cpOptionsShortcutsTabTokenMyShortcuts;
    })(),
  );
  const j = i !== undefined ? i : p;
  const w = o || u;
  const k = a !== undefined ? a : g;
  const M = r || b;
  const { showToast: N } = {
    showToast: (e, t = "success") => {
      const a = window;
      if (a.showToast) {
        a.showToast(e, t);
      }
    },
  };
  const C = async () => {
    const e = await Z.getAllPrompts();
    h(e.sort((e, t) => t.createdAt - e.createdAt));
  };
  const A = m.filter((e) => e.repeatType && e.repeatType !== "none");
  const S = m.filter((e) => !e.repeatType || e.repeatType === "none");
  const E = (e) => {
    if (!e.repeatType || e.repeatType === "none") {
      return "";
    }
    const t = e.specificTime
      ? new Date(`2000-01-01T${e.specificTime}`).toLocaleTimeString("en-US", {
          hour: "numeric",
          minute: "2-digit",
          hour12: true,
        })
      : "";
    const a = [
      "Sunday",
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
    ];
    const s = [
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
      "Dec",
    ];
    const n = t ? ` at ${t}` : "";
    switch (e.repeatType) {
      case "once":
        if (e.specificDate) {
          const [t, a, r] = e.specificDate.split("-").map(Number);
          return `${s[a - 1]} ${r}, ${t}${n}`;
        }
        return `Once${n}`;
      case "daily":
        return `Daily${n}`;
      case "weekly":
        return `Weekly on ${a[e.dayOfWeek || 0]}${n}`;
      case "monthly":
        return `Monthly on day ${e.dayOfMonth || 1}${n}`;
      case "annually":
        if (e.monthAndDay) {
          const [t, a] = e.monthAndDay.split("-").map(Number);
          return `Annually on ${s[t - 1]} ${a}${n}`;
        }
        return `Annually${n}`;
      default:
        return "";
    }
  };
  s.useEffect(() => {
    const __cpOptionsPermissionManagerContract =
      globalThis.__CP_CONTRACT__?.permissionManager || {};
    const __cpOptionsPendingScheduledTaskStorageKey =
      __cpOptionsPermissionManagerContract.PENDING_SCHEDULED_TASK_STORAGE_KEY ||
      T.PENDING_SCHEDULED_TASK;
    C();
    (async () => {
      const e = await O(__cpOptionsPendingScheduledTaskStorageKey);
      if (e) {
        const t = new Date().toISOString().split("T")[0];
        const a = e.specificDate;
        w({
          ...e,
          command: e.command || "",
          prompt: e.prompt || "",
          createdAt: e.createdAt || Date.now(),
          usageCount: e.usageCount || 0,
          specificDate: a && a >= t ? a : undefined,
        });
        M(true);
        await I(__cpOptionsPendingScheduledTaskStorageKey);
      }
    })();
  }, [w, M]);
  const D = async (e) => {
    if (
      confirm(
        c.formatMessage({
          defaultMessage: "Are you sure you want to delete this prompt?",
          id: "eJFbw2HgHp",
        }),
      )
    ) {
      await Z.deletePrompt(e);
      if (j?.id === e) {
        w(null);
        M(false);
      }
      C();
      N(
        c.formatMessage({
          defaultMessage: "Shortcut deleted",
          id: "RRFjL3H23m",
        }),
      );
    }
  };
  return n.jsxs(n.Fragment, {
    children: [
      n.jsx(ie, {}),
      n.jsxs("div", {
        className: "space-y-6",
        children: [
          !l && n.jsx(cpKeyboardShortcutCard, {}),
          n.jsxs("div", {
            className: l
              ? "px-6 pt-6 pb-6"
              : "bg-bg-100 border-[0.5px] border-border-300 rounded-xl px-6 pt-6 pb-6 md:px-8 md:pt-8 md:pb-8",
            children: [
              !l &&
                n.jsxs("div", {
                  className: "flex items-start justify-between mb-2",
                  children: [
                    n.jsxs("div", {
                      children: [
                        n.jsx("h3", {
                          className: "text-text-100 font-xl-bold",
                          children: n.jsx(t, {
                            defaultMessage: "Shortcuts",
                            id: "7FAwwkYilD",
                          }),
                        }),
                        n.jsx("p", {
                          className: "text-text-300 font-base mt-1",
                          children: n.jsx(t, {
                            defaultMessage:
                              "Type / in the chat to use shortcuts or run them on schedule",
                            id: "YEk9i6AJuT",
                          }),
                        }),
                      ],
                    }),
                    n.jsx(x, {
                      onClick: () => {
                        w(null);
                        M(true);
                      },
                      prepend: n.jsx(Y, {
                        size: 16,
                      }),
                      size: "sm",
                      className: "ml-2",
                      children: n.jsx(t, {
                        defaultMessage: "Create shortcut",
                        id: "AzO4h7b149",
                      }),
                    }),
                  ],
                }),
              l &&
                n.jsx("p", {
                  className: "text-text-300 font-base mb-6",
                  children: n.jsx(t, {
                    defaultMessage:
                      "Type / to use shortcuts or run them on a schedule",
                    id: "lQnSmhAWv8",
                  }),
                }),
              false,
              n.jsxs("div", {
                className: "space-y-8 mt-6",
                children: [
                  A.length > 0 &&
                    n.jsxs("div", {
                      children: [
                        n.jsxs("div", {
                          className: "flex items-center gap-2 mb-4",
                          children: [
                            n.jsx(f, {
                              size: 16,
                              className: "text-text-300",
                            }),
                            n.jsx("h4", {
                              className: "text-text-200 font-base-bold",
                              children: n.jsx(t, {
                                defaultMessage: "Scheduled",
                                id: "cXAlMRerxW",
                              }),
                            }),
                          ],
                        }),
                        n.jsx("div", {
                          className:
                            "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4",
                          children: A.map((e) =>
                            n.jsx(
                              le,
                              {
                                prompt: e,
                                scheduleText: E(e),
                                onEdit: () => {
                                  w(e);
                                  M(true);
                                },
                                onDelete: () => D(e.id),
                              },
                              e.id,
                            ),
                          ),
                        }),
                      ],
                    }),
                  S.length > 0 &&
                    n.jsxs("div", {
                      children: [
                        A.length > 0 &&
                          n.jsxs("div", {
                            className: "flex items-center gap-2 mb-4",
                            children: [
                              n.jsx(W, {
                                size: 18,
                                weight: "light",
                                className: "text-text-300",
                              }),
                              n.jsx("h4", {
                                className: "text-text-200 font-base-bold",
                                children: n.jsx(t, {
                                  defaultMessage: "Other",
                                  id: "/VnDMl81rh",
                                }),
                              }),
                            ],
                          }),
                        n.jsx("div", {
                          className:
                            "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4",
                          children: S.map((e) =>
                            n.jsx(
                              le,
                              {
                                prompt: e,
                                onEdit: () => {
                                  w(e);
                                  M(true);
                                },
                                onDelete: () => D(e.id),
                              },
                              e.id,
                            ),
                          ),
                        }),
                      ],
                    }),
                  m.length === 0 &&
                    n.jsxs("div", {
                      className: "bg-bg-200 rounded-xl p-12 text-center",
                      children: [
                        n.jsxs("picture", {
                          children: [
                            n.jsx("source", {
                              srcSet:
                                "data:image/svg+xml,%3csvg%20width='80'%20height='69'%20viewBox='0%200%2080%2069'%20fill='none'%20xmlns='http://www.w3.org/2000/svg'%3e%3cg%20filter='url(%23filter0_d_5136_3558)'%3e%3cpath%20d='M5%2019C5%2013.3995%205%2010.5992%206.08993%208.46009C7.04867%206.57847%208.57847%205.04867%2010.4601%204.08993C12.5992%203%2015.3995%203%2021%203H59.0648C64.6654%203%2067.4656%203%2069.6047%204.08993C71.4864%205.04867%2073.0162%206.57847%2073.9749%208.46009C75.0648%2010.5992%2075.0648%2013.3995%2075.0648%2019V46C75.0648%2051.6005%2075.0648%2054.4008%2073.9749%2056.5399C73.0162%2058.4215%2071.4864%2059.9513%2069.6047%2060.9101C67.4656%2062%2064.6654%2062%2059.0648%2062H21C15.3995%2062%2012.5992%2062%2010.4601%2060.9101C8.57847%2059.9513%207.04867%2058.4215%206.08993%2056.5399C5%2054.4008%205%2051.6005%205%2046V19Z'%20fill='%2330302E'%20shape-rendering='crispEdges'/%3e%3cpath%20d='M59.0645%202.75C61.8606%202.75%2063.9733%202.74945%2065.6533%202.88672C67.3361%203.02421%2068.6072%203.30141%2069.7178%203.86719C71.6464%204.84987%2073.2146%206.41806%2074.1973%208.34668C74.7632%209.45736%2075.0402%2010.7291%2075.1777%2012.4121C75.315%2014.0921%2075.3145%2016.2041%2075.3145%2019V46C75.3145%2048.7959%2075.315%2050.9079%2075.1777%2052.5879C75.0402%2054.2709%2074.7632%2055.5426%2074.1973%2056.6533C73.2146%2058.5819%2071.6464%2060.1501%2069.7178%2061.1328C68.6072%2061.6986%2067.3361%2061.9758%2065.6533%2062.1133C63.9733%2062.2505%2061.8606%2062.25%2059.0645%2062.25H21C18.2041%2062.25%2016.0921%2062.2505%2014.4121%2062.1133C12.7292%2061.9758%2011.4573%2061.6987%2010.3467%2061.1328C8.41802%2060.1501%206.84989%2058.582%205.86719%2056.6533C5.30129%2055.5427%205.02422%2054.2708%204.88672%2052.5879C4.74949%2050.9079%204.75%2048.7959%204.75%2046V19C4.75%2016.2041%204.74949%2014.0921%204.88672%2012.4121C5.02422%2010.7292%205.30129%209.45734%205.86719%208.34668C6.84989%206.41802%208.41802%204.84989%2010.3467%203.86719C11.4573%203.30129%2012.7292%203.02422%2014.4121%202.88672C16.0921%202.74949%2018.2041%202.75%2021%202.75H59.0645Z'%20stroke='%23DEDCD1'%20stroke-opacity='0.3'%20stroke-width='0.5'%20shape-rendering='crispEdges'/%3e%3cpath%20d='M14.4844%2019.2899L16.6109%2012.6917L17.5147%2012.7101L15.3882%2019.3083L14.4844%2019.2899Z'%20fill='%23C2C0B6'/%3e%3crect%20x='22.9209'%20y='15'%20width='32.0373'%20height='2'%20rx='1'%20fill='%23DEDCD1'%20fill-opacity='0.15'/%3e%3cpath%20d='M14.4844%2030.2899L16.6109%2023.6917L17.5147%2023.7101L15.3882%2030.3083L14.4844%2030.2899Z'%20fill='%23C2C0B6'/%3e%3crect%20x='22.9209'%20y='26'%20width='44.1435'%20height='2'%20rx='1'%20fill='%23DEDCD1'%20fill-opacity='0.15'/%3e%3cpath%20d='M14.4844%2041.2899L16.6109%2034.6917L17.5147%2034.7101L15.3882%2041.3083L14.4844%2041.2899Z'%20fill='%23C2C0B6'/%3e%3crect%20x='22.9209'%20y='37'%20width='38.9607'%20height='2'%20rx='1'%20fill='%23DEDCD1'%20fill-opacity='0.15'/%3e%3cpath%20d='M14.4844%2052.2899L16.6109%2045.6917L17.5147%2045.7101L15.3882%2052.3083L14.4844%2052.2899Z'%20fill='%23C2C0B6'/%3e%3crect%20x='22.9209'%20y='48'%20width='34.6778'%20height='2'%20rx='1'%20fill='%23DEDCD1'%20fill-opacity='0.15'/%3e%3c/g%3e%3cdefs%3e%3cfilter%20id='filter0_d_5136_3558'%20x='0.5'%20y='0.5'%20width='79.0645'%20height='68'%20filterUnits='userSpaceOnUse'%20color-interpolation-filters='sRGB'%3e%3cfeFlood%20flood-opacity='0'%20result='BackgroundImageFix'/%3e%3cfeColorMatrix%20in='SourceAlpha'%20type='matrix'%20values='0%200%200%200%200%200%200%200%200%200%200%200%200%200%200%200%200%200%20127%200'%20result='hardAlpha'/%3e%3cfeOffset%20dy='2'/%3e%3cfeGaussianBlur%20stdDeviation='2'/%3e%3cfeComposite%20in2='hardAlpha'%20operator='out'/%3e%3cfeColorMatrix%20type='matrix'%20values='0%200%200%200%200%200%200%200%200%200%200%200%200%200%200%200%200%200%200.05%200'/%3e%3cfeBlend%20mode='normal'%20in2='BackgroundImageFix'%20result='effect1_dropShadow_5136_3558'/%3e%3cfeBlend%20mode='normal'%20in='SourceGraphic'%20in2='effect1_dropShadow_5136_3558'%20result='shape'/%3e%3c/filter%3e%3c/defs%3e%3c/svg%3e",
                              media: "(prefers-color-scheme: dark)",
                            }),
                            n.jsx("img", {
                              src: "data:image/svg+xml,%3csvg%20width='80'%20height='69'%20viewBox='0%200%2080%2069'%20fill='none'%20xmlns='http://www.w3.org/2000/svg'%3e%3cg%20filter='url(%23filter0_d_5136_3446)'%3e%3cpath%20d='M5%2019C5%2013.3995%205%2010.5992%206.08993%208.46009C7.04867%206.57847%208.57847%205.04867%2010.4601%204.08993C12.5992%203%2015.3995%203%2021%203H59.0648C64.6654%203%2067.4656%203%2069.6047%204.08993C71.4864%205.04867%2073.0162%206.57847%2073.9749%208.46009C75.0648%2010.5992%2075.0648%2013.3995%2075.0648%2019V46C75.0648%2051.6005%2075.0648%2054.4008%2073.9749%2056.5399C73.0162%2058.4215%2071.4864%2059.9513%2069.6047%2060.9101C67.4656%2062%2064.6654%2062%2059.0648%2062H21C15.3995%2062%2012.5992%2062%2010.4601%2060.9101C8.57847%2059.9513%207.04867%2058.4215%206.08993%2056.5399C5%2054.4008%205%2051.6005%205%2046V19Z'%20fill='white'%20shape-rendering='crispEdges'/%3e%3cpath%20d='M59.0645%202.75C61.8606%202.75%2063.9733%202.74945%2065.6533%202.88672C67.3361%203.02421%2068.6072%203.30141%2069.7178%203.86719C71.6464%204.84987%2073.2146%206.41806%2074.1973%208.34668C74.7632%209.45736%2075.0402%2010.7291%2075.1777%2012.4121C75.315%2014.0921%2075.3145%2016.2041%2075.3145%2019V46C75.3145%2048.7959%2075.315%2050.9079%2075.1777%2052.5879C75.0402%2054.2709%2074.7632%2055.5426%2074.1973%2056.6533C73.2146%2058.5819%2071.6464%2060.1501%2069.7178%2061.1328C68.6072%2061.6986%2067.3361%2061.9758%2065.6533%2062.1133C63.9733%2062.2505%2061.8606%2062.25%2059.0645%2062.25H21C18.2041%2062.25%2016.0921%2062.2505%2014.4121%2062.1133C12.7292%2061.9758%2011.4573%2061.6987%2010.3467%2061.1328C8.41802%2060.1501%206.84989%2058.582%205.86719%2056.6533C5.30129%2055.5427%205.02422%2054.2708%204.88672%2052.5879C4.74949%2050.9079%204.75%2048.7959%204.75%2046V19C4.75%2016.2041%204.74949%2014.0921%204.88672%2012.4121C5.02422%2010.7292%205.30129%209.45734%205.86719%208.34668C6.84989%206.41802%208.41802%204.84989%2010.3467%203.86719C11.4573%203.30129%2012.7292%203.02422%2014.4121%202.88672C16.0921%202.74949%2018.2041%202.75%2021%202.75H59.0645Z'%20stroke='%231F1E1D'%20stroke-opacity='0.3'%20stroke-width='0.5'%20shape-rendering='crispEdges'/%3e%3cpath%20d='M14.4844%2019.2899L16.6109%2012.6917L17.5147%2012.7101L15.3882%2019.3083L14.4844%2019.2899Z'%20fill='%233D3D3A'/%3e%3crect%20x='22.9209'%20y='15'%20width='32.0373'%20height='2'%20rx='1'%20fill='%231F1E1D'%20fill-opacity='0.15'/%3e%3cpath%20d='M14.4844%2030.2899L16.6109%2023.6917L17.5147%2023.7101L15.3882%2030.3083L14.4844%2030.2899Z'%20fill='%233D3D3A'/%3e%3crect%20x='22.9209'%20y='26'%20width='44.1435'%20height='2'%20rx='1'%20fill='%231F1E1D'%20fill-opacity='0.15'/%3e%3cpath%20d='M14.4844%2041.2899L16.6109%2034.6917L17.5147%2034.7101L15.3882%2041.3083L14.4844%2041.2899Z'%20fill='%233D3D3A'/%3e%3crect%20x='22.9209'%20y='37'%20width='38.9607'%20height='2'%20rx='1'%20fill='%231F1E1D'%20fill-opacity='0.15'/%3e%3cpath%20d='M14.4844%2052.2899L16.6109%2045.6917L17.5147%2045.7101L15.3882%2052.3083L14.4844%2052.2899Z'%20fill='%233D3D3A'/%3e%3crect%20x='22.9209'%20y='48'%20width='34.6778'%20height='2'%20rx='1'%20fill='%231F1E1D'%20fill-opacity='0.15'/%3e%3c/g%3e%3cdefs%3e%3cfilter%20id='filter0_d_5136_3446'%20x='0.5'%20y='0.5'%20width='79.0645'%20height='68'%20filterUnits='userSpaceOnUse'%20color-interpolation-filters='sRGB'%3e%3cfeFlood%20flood-opacity='0'%20result='BackgroundImageFix'/%3e%3cfeColorMatrix%20in='SourceAlpha'%20type='matrix'%20values='0%200%200%200%200%200%200%200%200%200%200%200%200%200%200%200%200%200%20127%200'%20result='hardAlpha'/%3e%3cfeOffset%20dy='2'/%3e%3cfeGaussianBlur%20stdDeviation='2'/%3e%3cfeComposite%20in2='hardAlpha'%20operator='out'/%3e%3cfeColorMatrix%20type='matrix'%20values='0%200%200%200%200%200%200%200%200%200%200%200%200%200%200%200%200%200%200.05%200'/%3e%3cfeBlend%20mode='normal'%20in2='BackgroundImageFix'%20result='effect1_dropShadow_5136_3446'/%3e%3cfeBlend%20mode='normal'%20in='SourceGraphic'%20in2='effect1_dropShadow_5136_3446'%20result='shape'/%3e%3c/filter%3e%3c/defs%3e%3c/svg%3e",
                              alt: c.formatMessage({
                                defaultMessage: "Tasks illustration",
                                id: "heKLO07Qz/",
                              }),
                              className: "w-24 h-24 mx-auto mb-1",
                            }),
                          ],
                        }),
                        n.jsx("p", {
                          className: "text-text-300 max-w-[200px] mx-auto",
                          children: n.jsx(t, {
                            defaultMessage:
                              "Create your first shortcut to get started",
                            id: "8Y2q4SsIpY",
                          }),
                        }),
                      ],
                    }),
                  false,
                ],
              }),
            ],
          }),
          k &&
            n.jsx(de, {
              prompt: j,
              onClose: () => {
                M(false);
                w(null);
              },
              onSave: (e) => {
                C();
                M(false);
                w(null);
                N(
                  e
                    ? c.formatMessage({
                        defaultMessage: "Shortcut updated",
                        id: "IV5WU06zbs",
                      })
                    : c.formatMessage({
                        defaultMessage: "Shortcut added",
                        id: "wn15NDyLWm",
                      }),
                );
              },
            }),
        ],
      }),
    ],
  });
}

export function le({ prompt: e, scheduleText: a, onEdit: s, onDelete: r }) {
  return n.jsxs("div", {
    onClick: s,
    className:
      "relative group bg-bg-000 border-[0.5px] border-border-300 rounded-2xl p-4 hover:border-border-200 transition-all shadow-[0_2px_4px_0_rgba(0,0,0,0.04)] hover:shadow-[0_4px_20px_0_rgba(0,0,0,0.08)] w-full cursor-pointer",
    children: [
      n.jsxs("div", {
        className: "flex items-start justify-between gap-2 mb-2",
        children: [
          n.jsx("div", {
            className: "flex-1 min-w-0 text-left",
            children:
              e.command &&
              n.jsxs("div", {
                className:
                  "font-large-bold text-text-200 relative overflow-hidden",
                children: [
                  n.jsxs("div", {
                    className: "whitespace-nowrap",
                    children: [
                      n.jsx("span", {
                        className: "text-text-500/50 font-mono",
                        children: n.jsx(t, {
                          defaultMessage: "/",
                          id: "XIbwNE7SSU",
                        }),
                      }),
                      n.jsx("span", {
                        className: "ml-0.5",
                        children: e.command,
                      }),
                    ],
                  }),
                  n.jsx("div", {
                    className:
                      "absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-bg-000 to-transparent pointer-events-none",
                  }),
                ],
              }),
          }),
          n.jsx("div", {
            onClick: (e) => e.stopPropagation(),
            children: n.jsxs(g, {
              unstyledTrigger: true,
              trigger: n.jsx("button", {
                className:
                  "hide-focus-ring p-1 hover:bg-bg-200 rounded transition-colors relative z-10 opacity-0 group-hover:opacity-100",
                children: n.jsx(j, {
                  size: 16,
                  className: "text-text-300",
                }),
              }),
              children: [
                n.jsx(b, {
                  icon: n.jsx(y, {
                    size: 14,
                  }),
                  onSelect: () => {
                    s();
                  },
                  children: n.jsx(t, {
                    defaultMessage: "Edit",
                    id: "wEQDC6Wv3/",
                  }),
                }),
                n.jsx(b, {
                  icon: n.jsx(v, {
                    size: 14,
                  }),
                  danger: true,
                  onSelect: () => {
                    r();
                  },
                  children: n.jsx(t, {
                    defaultMessage: "Delete",
                    id: "K3r6DQW7h+",
                  }),
                }),
              ],
            }),
          }),
        ],
      }),
      n.jsx("div", {
        className: "bg-bg-100 rounded-lg p-3 w-full text-left",
        children: n.jsx("div", {
          className:
            "text-sm text-text-300 h-24 overflow-y-auto whitespace-pre-wrap",
          children: e.prompt,
        }),
      }),
      a &&
        n.jsx("div", {
          className: "mt-3",
          children: n.jsx("div", {
            className: "text-text-300",
            children: n.jsx("span", {
              className: "text-xs",
              children: a,
            }),
          }),
        }),
    ],
  });
}

export function de({ prompt: a, onClose: r, onSave: i }) {
  const o = e();
  const [l, d] = s.useState(a?.command || "");
  const [c, m] = s.useState(a?.prompt || "");
  const [h, p] = s.useState("");
  const [u, f] = s.useState("");
  const [g, b] = s.useState(false);
  const y = !a?.id;
  const v = s.useRef(null);
  const [j, E] = s.useState(Boolean(a?.repeatType && a.repeatType !== "none"));
  const [D, L] = s.useState(
    a?.repeatType && a.repeatType !== "none" ? a.repeatType : "once",
  );
  const [H, T] = s.useState(a?.specificTime || "09:00");
  const [F, O] = s.useState(a?.dayOfWeek ?? 0);
  const [I, z] = s.useState(a?.dayOfMonth || 1);
  const [R, _] = s.useState(
    (a?.monthAndDay && parseInt(a.monthAndDay.split("-")[0])) || 1,
  );
  const [P, B] = s.useState(
    (a?.monthAndDay && parseInt(a.monthAndDay.split("-")[1])) || 1,
  );
  const [V, W] = s.useState(a?.specificDate || "");
  const [U, Y] = s.useState(a?.url || "");
  const $ = w();
  const __cpShortcutFallbackModelId = "claude-sonnet-4-5-20250929";
  const [q, G] = s.useState(
    a?.model || $.default || __cpShortcutFallbackModelId,
  );
  s.useEffect(() => {
    const e = String($.default || "").trim();
    if (!e) {
      return;
    }
    const t = Array.isArray($.options) ? $.options : [];
    G((n) => {
      const r = String(n || "").trim();
      if (a?.model && r === a.model) {
        return n;
      }
      const i = t.some((e) => {
        const t =
          typeof e == "string"
            ? e
            : String(e?.model || e?.value || "").trim();
        return t === r;
      });
      if (!r || r === __cpShortcutFallbackModelId || (t.length && !i)) {
        return e;
      }
      return n;
    });
  }, [a?.model, $.default, $.options]);
  s.useEffect(() => {
    setTimeout(() => {
      v.current?.focus();
    }, 100);
    if (!a || !!y) {
      chrome.tabs.query(
        {
          active: true,
          currentWindow: true,
        },
        (e) => {
          if (e[0]?.url) {
            try {
              const t = new URL(e[0].url).origin;
              if (t.startsWith("http")) {
                Y(t);
              }
            } catch {}
          }
        },
      );
    }
  }, [a, y]);
  s.useEffect(() => {
    const e = (e) => {
      if (e.key === "Enter") {
        const t = document.activeElement;
        if (t?.tagName !== "INPUT" && t?.tagName !== "TEXTAREA") {
          e.preventDefault();
          K();
        }
      }
    };
    document.addEventListener("keydown", e);
    return () => document.removeEventListener("keydown", e);
  }, [l, c]);
  const K = async () => {
    b(true);
    f("");
    if (l.trim() && c.trim()) {
      if (j && U.trim()) {
        const e = U.trim();
        if (!e.startsWith("http://") && !e.startsWith("https://")) {
          f(
            o.formatMessage({
              defaultMessage: "URL must start with http:// or https://",
              id: "PMPIVxGCgO",
            }),
          );
          return;
        }
        try {
          new URL(e);
        } catch {
          f(
            o.formatMessage({
              defaultMessage: "Invalid URL format",
              id: "Zx2+7F8Kf5",
            }),
          );
          return;
        }
      }
      try {
        if (a && !y) {
          const e = {
            prompt: c.trim(),
            command: l.trim(),
            url: U.trim() || undefined,
          };
          if (j) {
            e.repeatType = D;
            e.specificTime = H;
            e.model = q;
            if (D === "once") {
              e.specificDate = V;
            }
            if (D === "weekly") {
              e.dayOfWeek = F;
            }
            if (D === "monthly") {
              e.dayOfMonth = I;
            }
            if (D === "annually") {
              e.monthAndDay = `${R.toString().padStart(2, "0")}-${P.toString().padStart(2, "0")}`;
            }
          } else {
            e.repeatType = undefined;
            e.specificTime = undefined;
            e.specificDate = undefined;
            e.dayOfWeek = undefined;
            e.dayOfMonth = undefined;
            e.monthAndDay = undefined;
            e.model = undefined;
          }
          await Z.updatePrompt(a.id, e);
        } else {
          const e = {
            prompt: c.trim(),
            command: l.trim(),
            url: U.trim() || undefined,
            createdAt: Date.now(),
            usageCount: 0,
          };
          if (j) {
            e.repeatType = D;
            e.specificTime = H;
            e.model = q;
            if (D === "once") {
              e.specificDate = V;
            }
            if (D === "weekly") {
              e.dayOfWeek = F;
            }
            if (D === "monthly") {
              e.dayOfMonth = I;
            }
            if (D === "annually") {
              e.monthAndDay = `${R.toString().padStart(2, "0")}-${P.toString().padStart(2, "0")}`;
            }
          }
          await Z.savePrompt(e);
        }
        i(!!a && !y);
      } catch (e) {
        p(e instanceof Error ? e.message : "Failed to save");
      }
    }
  };
  return n.jsxs(k, {
    isOpen: true,
    onClose: r,
    title:
      a && !y
        ? o.formatMessage({
            defaultMessage: "Edit shortcut",
            id: "R592aOW18A",
          })
        : o.formatMessage({
            defaultMessage: "Create shortcut",
            id: "AzO4h7b149",
          }),
    modalSize: "lg",
    hasCloseButton: true,
    overlayClassName:
      "[background-color:hsl(var(--always-black)/0.5)!important]",
    children: [
      n.jsxs("div", {
        className: "space-y-4 mt-4",
        children: [
          n.jsxs("div", {
            children: [
              n.jsx("span", {
                className: "font-base text-text-200 block mb-1",
                children: n.jsx(t, {
                  defaultMessage: "Name",
                  id: "HAlOn1ZsuY",
                }),
              }),
              n.jsx(M, {
                ref: v,
                type: "text",
                value: l,
                onChange: (e) => {
                  const t = e.target.value
                    .replace(/\s/g, "-")
                    .replace(/[^a-zA-Z0-9-_]/g, "");
                  d(t);
                  if (h) {
                    p("");
                  }
                },
                prepend: n.jsx("span", {
                  className: "text-text-300",
                  children: n.jsx(t, {
                    defaultMessage: "/",
                    id: "XIbwNE7SSU",
                  }),
                }),
                placeholder: o.formatMessage({
                  defaultMessage: "task-name",
                  id: "zfW5u5DbnY",
                }),
                className: "w-full text-sm",
                error: (g && !l.trim()) || h?.includes("already in use"),
              }),
              ((g && !l.trim()) || h?.includes("already in use")) &&
                n.jsx(N, {
                  className: "mt-1",
                  children:
                    g && !l.trim()
                      ? n.jsx(t, {
                          defaultMessage: "Name is required",
                          id: "Gvxoji2HqE",
                        })
                      : h,
                }),
            ],
          }),
          n.jsxs("div", {
            children: [
              n.jsx("span", {
                className: "font-base text-text-200 block mb-1",
                children: n.jsx(t, {
                  defaultMessage: "Prompt",
                  id: "iWKE8shLIt",
                }),
              }),
              n.jsx(C, {
                required: true,
                value: c,
                onChange: (e) => m(e.target.value),
                className:
                  "min-h-32 max-h-64 overflow-y-auto font-large text-sm",
                placeholder: o.formatMessage({
                  defaultMessage: "Enter your prompt text...",
                  id: "xvBEtpDq86",
                }),
                error:
                  g && !c.trim()
                    ? o.formatMessage({
                        defaultMessage: "Prompt is required",
                        id: "E8uSl+czLg",
                      })
                    : undefined,
              }),
            ],
          }),
          n.jsx(A, {
            scheduleEnabled: j,
            setScheduleEnabled: E,
            repeatType: D,
            setRepeatType: L,
            specificDate: V,
            setSpecificDate: W,
            dayOfWeek: F,
            setDayOfWeek: O,
            dayOfMonth: I,
            setDayOfMonth: z,
            month: R,
            setMonth: _,
            day: P,
            setDay: B,
            specificTime: H,
            setSpecificTime: T,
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
              "December",
            ],
            daysOfWeekLabels: [
              "Sunday",
              "Monday",
              "Tuesday",
              "Wednesday",
              "Thursday",
              "Friday",
              "Saturday",
            ],
            url: U,
            setUrl: (e) => {
              Y(e);
              if (u) {
                f("");
              }
            },
            urlError: g ? u : undefined,
            compact: false,
            model: q,
            setModel: G,
            modelConfig: $,
          }),
          h &&
            !h.includes("already in use") &&
            n.jsx("div", {
              className: "text-danger-000 text-sm",
              children: h,
            }),
        ],
      }),
      n.jsxs(S, {
        children: [
          n.jsx(x, {
            onClick: r,
            variant: "secondary",
            children: n.jsx(t, {
              defaultMessage: "Cancel",
              id: "47FYwba+bI",
            }),
          }),
          n.jsx(x, {
            onClick: K,
            children:
              a && !y
                ? n.jsx(t, {
                    defaultMessage: "Save changes",
                    id: "X0ha1a+WYV",
                  })
                : n.jsx(t, {
                    defaultMessage: "Create shortcut",
                    id: "AzO4h7b149",
                  }),
          }),
        ],
      }),
    ],
  });
}

