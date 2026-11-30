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
