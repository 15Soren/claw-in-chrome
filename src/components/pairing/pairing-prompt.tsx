// src/components/pairing/pairing-prompt.tsx
// PairingPrompt：浏览器命名输入与回调组件（第一方业务/UI）。
// 源码化说明：
//   · 组件只负责「输入浏览器名称 → 回调 onConfirm / onDismiss」，不直接决定 runtime message；
//     sidepanel 内联模式与独立 pairing.html 都会复用它，真正发
//     pairing_confirmed / pairing_dismissed 的是调用方。
//   · React 经单例桶（assets/index-BVS4T5_D.js）提供，i18n 经融合块（assets/index-5uYI7rOK.js）提供，
//     二者在构建期被 external，保证全应用只有一份 React、一份 i18n。
//   · 下方 `__cp*` 为“语义锚点/保真锚点”：既有 anchor 回归测试按字面匹配这些声明行，
//     迁移为 TSX 时**原样保留变量名与声明顺序**，并配合 rollup treeshake:false 防止被摇树删除。
import * as React from "react";
import { useIntl, FormattedMessage } from "@claw/i18n";

// 语义锚点：pairing prompt 的 client_type 与展示名映射
const __cpPairingClientTypeClaudeCode = "claude-code";
const __cpPairingClientLabelClaudeCode = "Claude Code";
const __cpPairingClientLabelDesktop = "Claude Desktop";

// 语义锚点：pairing prompt 输入框提交按键
const __cpPairingPromptSubmitKey = "Enter";

export interface PairingPromptProps {
  requestId: string;
  clientType: string;
  currentName?: string;
  onConfirm: (requestId: string, name: string) => void;
  onDismiss: (requestId: string) => void;
}

// 语义锚点：PairingPrompt 组件只负责浏览器命名输入与回调，不直接决定 runtime message。
// sidepanel 内联模式与独立 pairing.html 都会复用它，但真正发 pairing_confirmed / pairing_dismissed 的是调用方。
function r({
  requestId: r,
  clientType: a,
  currentName: l,
  onConfirm: n,
  onDismiss: d,
}: PairingPromptProps) {
  const c = useIntl();
  const [i, x] = React.useState(l || "");
  const u = React.useRef<HTMLInputElement>(null);
  const __cpPairingPromptInputRef = u;
  React.useEffect(() => {
    // 语义锚点：pairing 对话框打开后，默认把焦点放到浏览器命名输入框。
    __cpPairingPromptInputRef.current?.focus();
  }, []);
  const b = React.useCallback(() => {
    // 语义锚点：确认分支会先 trim 浏览器名称；空字符串不会触发上层 onConfirm。
    const e = i.trim();
    if (e) {
      n(r, e);
    }
  }, [i, r, n]);
  const __cpPairingPromptConfirmHandler = b;
  const f = React.useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === __cpPairingPromptSubmitKey) {
        __cpPairingPromptConfirmHandler();
      }
    },
    [__cpPairingPromptConfirmHandler],
  );
  const __cpPairingPromptKeydownHandler = f;
  const g =
    a === __cpPairingClientTypeClaudeCode
      ? __cpPairingClientLabelClaudeCode
      : __cpPairingClientLabelDesktop;
  const __cpPairingPromptResolvedClientLabel = g;
  return (
    <div className="flex flex-col gap-4 p-5 bg-bg-100 rounded-xl border border-border-300 shadow-lg">
      <div className="flex flex-col gap-1">
        <h3 className="text-base font-medium text-text-000">
          <FormattedMessage
            defaultMessage="{clientLabel} wants to connect"
            id="NkHG2fB0cW"
            values={{ clientLabel: __cpPairingPromptResolvedClientLabel }}
          />
        </h3>
        <p className="text-sm text-text-300">
          <FormattedMessage
            defaultMessage="Name this browser so you can identify it later."
            id="nF7/NB+ws3"
          />
        </p>
      </div>
      <input
        ref={__cpPairingPromptInputRef}
        type="text"
        value={i}
        onChange={(e) => x(e.target.value)}
        onKeyDown={__cpPairingPromptKeydownHandler}
        placeholder={c.formatMessage({
          defaultMessage: 'e.g., "Work laptop", "Personal Chrome"',
          id: "HnoThnsyPP",
        })}
        className="w-full px-3 py-2 text-sm rounded-lg border border-border-300 bg-bg-000 text-text-000 placeholder:text-text-400 focus:outline-none focus:ring-2 focus:ring-brand-100 focus:border-transparent"
      />
      <div className="flex gap-2 justify-end">
        <button
          onClick={() => d(r)}
          className="px-4 py-2 text-sm rounded-lg border border-border-300 text-text-200 hover:bg-bg-200 transition-colors"
        >
          <FormattedMessage defaultMessage="Ignore" id="paBpxNk4t8" />
        </button>
        <button
          onClick={__cpPairingPromptConfirmHandler}
          disabled={!i.trim()}
          className="px-4 py-2 text-sm rounded-lg bg-brand-100 text-oncolor-100 hover:bg-brand-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <FormattedMessage defaultMessage="Connect" id="+vVZ/G11Zg" />
        </button>
      </div>
    </div>
  );
}
// 语义锚点：PairingPrompt 组件导出（供 pairing 页面引用）
const __cpPairingPromptExportedComponent = r;
export { r as P };
