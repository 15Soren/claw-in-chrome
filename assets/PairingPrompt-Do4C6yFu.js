import * as barrel from './index-BVS4T5_D.js';
import * as i18n from './index-5uYI7rOK.js';

// src/vendor/jsx-runtime-api.mjs
// 把单例桶 (assets/index-BVS4T5_D.js) 的 jsx-runtime 导出（barrel.j = { jsx, jsxs, Fragment }）
// 暴露给 TSX 自动运行时。命名空间导入，避免产物顶层出现短名 j。

const jsx = barrel.j.jsx;
const jsxs = barrel.j.jsxs;
const Fragment = barrel.j.Fragment;

// src/vendor/react-api.mjs
// 把「React 单例桶」(assets/index-BVS4T5_D.js) 的 React 命名空间以可读 API 暴露给 TSX 源码。
// 构建期 rollup alias: "react" -> 本文件；本文件对 ./index-BVS4T5_D.js 的引用被标记 external。
// 用命名空间导入（import * as）避免把桶里的短导出名 r/j 引入产物顶层作用域，
// 从而不与组件内部局部变量（如 u/b/f/g）冲突、避免 rollup 改名破坏 anchor 文本。

const React = barrel.r;
const useState = React.useState;
const useRef = React.useRef;
const useEffect = React.useEffect;
const useCallback = React.useCallback;
const useMemo = React.useMemo;
const createElement = React.createElement;

// src/vendor/i18n-api.mjs
// 把 i18n 融合块 (assets/index-5uYI7rOK.js) 的可读出口暴露给 TSX 源码。
// 命名空间导入，避免把短名 u / M 引入产物顶层作用域（会与组件局部 u 冲突导致 rollup 改名）。

const useIntl = i18n.u;
const FormattedMessage = i18n.M;

// 语义锚点：pairing prompt 的 client_type 与展示名映射
const __cpPairingClientTypeClaudeCode = "claude-code";
const __cpPairingClientLabelClaudeCode = "Claude Code";
const __cpPairingClientLabelDesktop = "Claude Desktop";
// 语义锚点：pairing prompt 输入框提交按键
const __cpPairingPromptSubmitKey = "Enter";
// 语义锚点：PairingPrompt 组件只负责浏览器命名输入与回调，不直接决定 runtime message。
// sidepanel 内联模式与独立 pairing.html 都会复用它，但真正发 pairing_confirmed / pairing_dismissed 的是调用方。
function r({ requestId: r, clientType: a, currentName: l, onConfirm: n, onDismiss: d, }) {
    const c = useIntl();
    const [i, x] = useState(l || "");
    const u = useRef(null);
    const __cpPairingPromptInputRef = u;
    useEffect(() => {
        // 语义锚点：pairing 对话框打开后，默认把焦点放到浏览器命名输入框。
        __cpPairingPromptInputRef.current?.focus();
    }, []);
    const b = useCallback(() => {
        // 语义锚点：确认分支会先 trim 浏览器名称；空字符串不会触发上层 onConfirm。
        const e = i.trim();
        if (e) {
            n(r, e);
        }
    }, [i, r, n]);
    const __cpPairingPromptConfirmHandler = b;
    const f = useCallback((e) => {
        if (e.key === __cpPairingPromptSubmitKey) {
            __cpPairingPromptConfirmHandler();
        }
    }, [__cpPairingPromptConfirmHandler]);
    const __cpPairingPromptKeydownHandler = f;
    const g = a === __cpPairingClientTypeClaudeCode
        ? __cpPairingClientLabelClaudeCode
        : __cpPairingClientLabelDesktop;
    const __cpPairingPromptResolvedClientLabel = g;
    return (jsxs("div", { className: "flex flex-col gap-4 p-5 bg-bg-100 rounded-xl border border-border-300 shadow-lg", children: [jsxs("div", { className: "flex flex-col gap-1", children: [jsx("h3", { className: "text-base font-medium text-text-000", children: jsx(FormattedMessage, { defaultMessage: "{clientLabel} wants to connect", id: "NkHG2fB0cW", values: { clientLabel: __cpPairingPromptResolvedClientLabel } }) }), jsx("p", { className: "text-sm text-text-300", children: jsx(FormattedMessage, { defaultMessage: "Name this browser so you can identify it later.", id: "nF7/NB+ws3" }) })] }), jsx("input", { ref: __cpPairingPromptInputRef, type: "text", value: i, onChange: (e) => x(e.target.value), onKeyDown: __cpPairingPromptKeydownHandler, placeholder: c.formatMessage({
                    defaultMessage: 'e.g., "Work laptop", "Personal Chrome"',
                    id: "HnoThnsyPP",
                }), className: "w-full px-3 py-2 text-sm rounded-lg border border-border-300 bg-bg-000 text-text-000 placeholder:text-text-400 focus:outline-none focus:ring-2 focus:ring-brand-100 focus:border-transparent" }), jsxs("div", { className: "flex gap-2 justify-end", children: [jsx("button", { onClick: () => d(r), className: "px-4 py-2 text-sm rounded-lg border border-border-300 text-text-200 hover:bg-bg-200 transition-colors", children: jsx(FormattedMessage, { defaultMessage: "Ignore", id: "paBpxNk4t8" }) }), jsx("button", { onClick: __cpPairingPromptConfirmHandler, disabled: !i.trim(), className: "px-4 py-2 text-sm rounded-lg bg-brand-100 text-oncolor-100 hover:bg-brand-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed", children: jsx(FormattedMessage, { defaultMessage: "Connect", id: "+vVZ/G11Zg" }) })] })] }));
}
// 语义锚点：PairingPrompt 组件导出（供 pairing 页面引用）
const __cpPairingPromptExportedComponent = r;

export { r as P };
