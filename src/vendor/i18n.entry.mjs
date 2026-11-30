/*
 * i18n.entry.mjs —— index-5uYI7rOK.js 源码重建入口
 * ---------------------------------------------------------------------------
 * 行为 = React 渲染环境（react-dom / react-dom/client）+ 国际化运行时（react-intl）
 *        + 第一方 i18n（语言定义 / locale hook / Provider 包装）。
 *
 * 关键工程约束：本仓库既有的 anchor 回归测试（tests/unit/*-locale.regression.test.js
 * 等）按「旧 assets/index-5uYI7rOK.js 的字面文本」匹配第一方 i18n，例如：
 *   - const kn = [ "en-US", ... ];
 *   - document.documentElement.dataset.cpUiLocale = t;
 * 因此第一方 i18n 必须**逐字保留原标识符与 const**。而 esbuild 在 bundle 时会把
 * 多个模块拼接进同一作用域，对顶层 const 降级为 var、并对与依赖冲突的局部名做改名
 * （如把 cpSyncDocumentUiLocale 内的 t 改成 t2）。
 * 解决：把整段第一方 i18n 包进一个 IIFE（函数作用域）。函数作用域内 esbuild 会保留
 * const 与局部标识符名，从而既保持行为等价、又让 anchor 文本匹配。
 *
 * react / react/jsx-runtime 由桶 ./index-BVS4T5_D.js 提供（单例），别名沿用旧文件：
 *   import { a as e, g as t, r as n, j as r }  → n=React, r=jsx-runtime
 * react-dom / react-dom/client / react-intl 走 npm 规范依赖并打包进本 chunk，
 * 其内部 require('react') 由 esbuild 插件重定向到单例桥（见 tools/build-vendor.mjs）。
 *
 * 对外 8 个导出与旧 chunk 一致：
 *   A=kn  I=Nn  L=Tn  M=bn(memo FormattedMessage)  R=S(react-dom/client)
 *   a=Cn  r=v(getReactDOM)  u=dn(useIntl)
 */
import { r as n, j as r } from "./index-BVS4T5_D.js";
import { IntlProvider as En, FormattedMessage as bn, useIntl as dn } from "react-intl";
import ReactDOM from "react-dom";
import ReactDOMClient from "react-dom/client";

// R = react-dom/client 模块（createRoot / hydrateRoot / version）
const S = ReactDOMClient;
// r() = 完整 react-dom 模块（createPortal / flushSync / version …）
function v() {
  return ReactDOM;
}

/* ============ 第一方 i18n（逐字保留原文，包进 IIFE 以保 const/局部名） ============ */
const __i18n = (() => {
  const wn = "en-US";
  // 产品决策（2026-12-01）：语言收敛为中/英两种，其余语言不再在切换器中提供。
  const kn = [
    "en-US",
    "zh-CN",
  ];
  const Tn = {
    "en-US": "English",
    "zh-CN": "简体中文",
  };
  function Pn() {
    const e = navigator.language;
    if (kn.includes(e)) {
      return e;
    }
    const t = e.split("-")[0];
    return kn.find((e) => e.startsWith(t + "-")) || wn;
  }
  const _n = "preferred_locale";
  function cpSyncDocumentUiLocale(e) {
    if (typeof document > "u" || !document.documentElement) {
      return;
    }
    const t = kn.includes(e) ? e : wn;
    document.documentElement.lang = t;
    if (document.documentElement.dataset) {
      document.documentElement.dataset.cpUiLocale = t;
    } else if (typeof document.documentElement.setAttribute == "function") {
      document.documentElement.setAttribute("data-cp-ui-locale", t);
    }
    if (typeof window < "u" && typeof window.dispatchEvent == "function") {
      try {
        window.dispatchEvent(
          new CustomEvent("cp:ui-locale-changed", {
            detail: {
              locale: t,
            },
          }),
        );
      } catch {}
    }
  }
  function Cn() {
    const [e, t] = n.useState(wn);
    const [r, a] = n.useState(true);
    n.useEffect(() => {
      (async () => {
        try {
          const e = (await chrome.storage.local.get(_n))[_n];
          if (e && kn.includes(e)) {
            cpSyncDocumentUiLocale(e);
            t(e);
          } else {
            const e = Pn();
            cpSyncDocumentUiLocale(e);
            t(e);
          }
        } catch {
          const e = Pn();
          cpSyncDocumentUiLocale(e);
          t(e);
        } finally {
          a(false);
        }
      })();
      const e = (e, n) => {
        if (n === "local" && e[_n]) {
          const n = e[_n].newValue;
          if (n && kn.includes(n)) {
            cpSyncDocumentUiLocale(n);
            t(n);
          }
        }
      };
      chrome.storage.onChanged.addListener(e);
      return () => {
        chrome.storage.onChanged.removeListener(e);
      };
    }, []);
    return {
      locale: e,
      setLocale: n.useCallback(async (e) => {
        try {
          await chrome.storage.local.set({
            [_n]: e,
          });
          cpSyncDocumentUiLocale(e);
          t(e);
        } catch (n) {
          throw n;
        }
      }, []),
      isLoading: r,
    };
  }
  function Nn({ children: e }) {
    const { locale: t, isLoading: a } = Cn();
    const [l, o] = n.useState({});
    const [i, u] = n.useState(true);
    n.useEffect(() => {
      if (!a) {
        (async () => {
          u(true);
          try {
            const e = await fetch(chrome.runtime.getURL(`i18n/${t}.json`));
            if (e.ok) {
              const t = await e.json();
              o(t);
            } else {
              o({});
            }
          } catch {
            o({});
          } finally {
            u(false);
          }
        })();
      }
    }, [t, a]);
    if (a || i) {
      return null;
    } else {
      return r.jsx(En, {
        locale: t,
        defaultLocale: wn,
        messages: l,
        onError: An,
        children: e,
      });
    }
  }
  const Ln = new Set();
  function An(e) {
    if (e.message.includes("MISSING_TRANSLATION")) {
      if (Ln.has(e.message)) {
        return;
      }
      Ln.add(e.message);
    }
  }
  return { kn, Tn, Pn, Cn, Nn, An, Ln, wn, _n, cpSyncDocumentUiLocale };
})();
/* =================== 第一方 i18n 原文 end =================== */

const outA = __i18n.kn, outL = __i18n.Tn, outI = __i18n.Nn, outa = __i18n.Cn;

export { outA as A, outI as I, outL as L, outa as a, bn as M, S as R, v as r, dn as u };
