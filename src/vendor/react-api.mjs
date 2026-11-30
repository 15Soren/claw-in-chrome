// src/vendor/react-api.mjs
// 把「React 单例桶」(assets/index-BVS4T5_D.js) 的 React 命名空间以可读 API 暴露给 TSX 源码。
// 构建期 rollup alias: "react" -> 本文件；本文件对 ./index-BVS4T5_D.js 的引用被标记 external。
// 用命名空间导入（import * as）避免把桶里的短导出名 r/j 引入产物顶层作用域，
// 从而不与组件内部局部变量（如 u/b/f/g）冲突、避免 rollup 改名破坏 anchor 文本。
import * as barrel from "./index-BVS4T5_D.js";

const React = barrel.r;
export default React;
export const useState = React.useState;
export const useRef = React.useRef;
export const useEffect = React.useEffect;
export const useCallback = React.useCallback;
export const useMemo = React.useMemo;
export const createElement = React.createElement;
