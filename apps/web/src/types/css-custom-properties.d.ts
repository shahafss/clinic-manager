import 'react';

declare module 'react' {
  interface CSSProperties {
    '--tint-bg'?: string;
    '--tint-fg'?: string;
  }
}
