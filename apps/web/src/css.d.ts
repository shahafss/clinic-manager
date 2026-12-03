// Plain (non-module) stylesheet side-effect imports, e.g. `import '@/styles/x.css'`.
// TypeScript 6 checks side-effect imports by default (noUncheckedSideEffectImports),
// and Next's built-in types only declare `*.module.css`.
declare module '*.css';
