declare module "react" {
  const React: any;
  export default React;
  export function useEffect(effect: () => void | (() => void), deps?: any[]): void;
  export function useMemo<T>(factory: () => T, deps: any[]): T;
  export function useState<S = undefined>(): [S | undefined, (value: S | undefined | ((previous: S | undefined) => S | undefined)) => void];
  export function useState<S>(initialState: S | (() => S)): [S, (value: S | ((previous: S) => S)) => void];
  export function useRef<T>(initialValue: T): { current: T };
}

declare module "react-dom/client" {
  export const createRoot: any;
}

declare module "react/jsx-runtime" {
  export const jsx: any;
  export const jsxs: any;
  export const Fragment: any;
}

interface ImportMeta {
  env: Record<string, string | undefined>;
}

declare namespace JSX {
  interface IntrinsicElements {
    [elementName: string]: any;
  }
}
