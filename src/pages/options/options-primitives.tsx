// @ts-nocheck
// src/pages/options/options-primitives.tsx —— Batch ②③ 由 options.page.ts 按域拆分。
// UI 原语：布局容器 Q、区段头 X、导航项 ne、Toast re/ie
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

export const Q = ({ children: e, className: t, narrow: a }) =>
  n.jsx("main", {
    className: c(
      "mx-auto mt-4 w-full flex-1 px-4 md:pl-8 lg:mt-6",
      a ? "max-w-4xl" : "max-w-7xl",
      t,
    ),
    children: e,
  });

export const X = ({
  children: e,
  className: t,
  contentClassName: a,
  sticky: s,
  fixed: r,
  mdTitle: i,
  large: o,
  narrow: l,
}) => {
  const d = !e && !i;
  const m = o;
  return n.jsx("header", {
    className: c(
      "flex w-full bg-bg-100",
      s && "sticky top-0 z-header",
      r && "fixed top-0 z-header",
      "h-12",
      m && ["mx-auto md:h-24 md:items-end", l ? "max-w-4xl" : "max-w-7xl"],
      t,
    ),
    "aria-hidden": d,
    children: n.jsx("div", {
      className: c(
        "flex w-full items-center justify-between gap-4",
        "pl-11 lg:pl-8",
        a,
        m ? "px-4 md:pl-8" : "pr-3",
      ),
      children: i
        ? n.jsxs(n.Fragment, {
            children: [
              n.jsx("h1", {
                className: c(
                  "text-text-200 flex items-center gap-2 max-md:hidden min-w-0",
                  "font-heading",
                  m ? "text-2xl" : "text-lg",
                ),
                children: n.jsx("span", {
                  className: "truncate",
                  children: i,
                }),
              }),
              n.jsx("div", {}),
              e,
            ],
          })
        : e,
    }),
  });
};

export const ne = ({ children: e, isActive: t, onClick: a }) =>
  n.jsx("button", {
    onClick: a,
    className: c(
      "block w-full text-left whitespace-nowrap transition-all ease-in-out active:scale-95 cursor-pointer",
      "font-base rounded-lg px-3 py-3",
      t
        ? "bg-bg-300 font-medium text-text-000"
        : "text-text-200 hover:bg-bg-200 hover:text-text-100",
    ),
    children: e,
  });
/**
 * @license lucide-react v0.525.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */

export function re({ toast: e, onClose: t }) {
  const [a, r] = s.useState(false);
  s.useEffect(() => {
    const e = setTimeout(() => {
      i();
    }, 3000);
    return () => clearTimeout(e);
  }, [e.id]);
  const i = () => {
    r(true);
    setTimeout(() => {
      t(e.id);
    }, 200);
  };
  return n.jsxs("div", {
    className: c(
      "flex items-center gap-2 px-4 py-3 rounded-xl shadow-lg",
      "bg-bg-000 border-[0.5px] border-border-300",
      "min-w-[300px] transition-all duration-200 ease-out",
      a
        ? ["opacity-0 translate-x-full"]
        : ["animate-toast-slide-in", "opacity-100 translate-x-0"],
    ),
    style: {
      animation: a ? undefined : "toast-slide-in 0.3s ease-out",
    },
    children: [
      e.type === "success" &&
        n.jsx(p, {
          size: 16,
          className: "text-accent-100 flex-shrink-0",
        }),
      n.jsx("p", {
        className: "text-text-200 font-base flex-1",
        children: e.message,
      }),
      n.jsx("button", {
        onClick: i,
        className:
          "p-1 hover:bg-bg-100 rounded transition-colors flex-shrink-0",
        children: n.jsx(u, {
          size: 14,
          className: "text-text-300",
        }),
      }),
    ],
  });
}

export function ie() {
  const [e, t] = s.useState([]);
  const a = (e, a = "success") => {
    const s = Date.now().toString();
    t((t) => [
      ...t,
      {
        id: s,
        message: e,
        type: a,
      },
    ]);
  };
  const r = (e) => {
    t((t) => t.filter((t) => t.id !== e));
  };
  s.useEffect(() => {
    window.showToast = a;
    return () => {
      delete window.showToast;
    };
  }, []);
  if (e.length === 0) {
    return null;
  } else {
    return n.jsx("div", {
      className: "fixed top-4 right-4 z-50 flex flex-col gap-2",
      children: e.map((e) =>
        n.jsx(
          re,
          {
            toast: e,
            onClose: r,
          },
          e.id,
        ),
      ),
    });
  }
}

