import type { JSX } from 'react';
export function RouteLoadingSpinner(): JSX.Element {
  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-71px)] bg-canvas cm-root">
      <div
        className="block w-10 h-10 rounded-full border-[3px] border-line border-t-terra animate-cm-spin motion-reduce:animate-none motion-reduce:border-terra motion-reduce:opacity-50"
        role="status"
        aria-label="Loading"
      />
    </div>
  );
}
