// src/types/vendor-shims.d.ts
// 构建期由 rollup alias 把 "@claw/i18n" 解析到 src/vendor/i18n-api.mjs（运行时 external 到
// ./index-5uYI7rOK.js）。这里仅提供最小类型，供 tsc --noEmit 门禁使用；实现语义由原 i18n
// 融合块（react-intl 包装 + 第一方 locale hook）保证。

declare module "@claw/i18n" {
  import type { ReactNode } from "react";

  export interface IntlShapeLite {
    formatMessage(
      descriptor: { id: string; defaultMessage?: string; description?: string },
      values?: Record<string, unknown>,
    ): string;
    locale?: string;
  }

  export function useIntl(): IntlShapeLite;

  export const FormattedMessage: (props: {
    id: string;
    defaultMessage?: string;
    description?: string;
    values?: Record<string, unknown>;
    children?: ReactNode;
  }) => ReactNode;
}

// ── 构建期 raw 命名空间别名（真实实现来自同名旧 chunk；此处仅供 tsc --noEmit）────────
declare module "@claw/react-raw" {
  export const r: any; // React 命名空间
  export const j: any; // jsx-runtime（{Fragment,jsx,jsxs}）
  export const R: any; // React 命名空间（别名）
}
declare module "@claw/i18n-raw" {
  export const u: any; // useIntl
  export const M: any; // FormattedMessage
  export const R: any; // react-dom/client 命名空间
  export const a: any; // react（备用）
  export const A: any; // 语言码数组
  export const I: any; // IntlProvider 包装
  export const L: any; // 语言码→显示名
}
declare module "@claw/use-storage-raw" {
  export const v: any; export const Q: any; export const al: any; export const am: any;
  export const V: any; export const ao: any; export const aa: any; export const P: any;
  export const X: any; export const B: any; export const aj: any; export const Z: any;
  export const _: any; export const E: any; export const a8: any; export const ac: any;
  export const ab: any; export const K: any; export const ad: any; export const ae: any;
  export const af: any; export const ag: any; export const N: any; export const a5: any;
  export const ak: any; export const ap: any; export const aq: any;
}
declare module "@claw/permission-manager-raw" {
  export const S: any; export const m: any; export const c: any; export const g: any;
  export const r: any; export const p: any; export const n: any; export const o: any;
}
