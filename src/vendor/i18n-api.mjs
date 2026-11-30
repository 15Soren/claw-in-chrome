// src/vendor/i18n-api.mjs
// 把 i18n 融合块 (assets/index-5uYI7rOK.js) 的可读出口暴露给 TSX 源码。
// 命名空间导入，避免把短名 u / M 引入产物顶层作用域（会与组件局部 u 冲突导致 rollup 改名）。
import * as i18n from "./index-5uYI7rOK.js";

export const useIntl = i18n.u;
export const FormattedMessage = i18n.M;
