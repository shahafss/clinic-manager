'use client';

import { useEffect, type ReactNode, type JSX } from 'react';

interface ModalShellProps {
  onClose: () => void;
  children: ReactNode;
}

export function ModalShell({ onClose, children }: ModalShellProps): JSX.Element {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-modal flex items-center justify-center p-5 bg-[rgba(47,42,35,.46)] backdrop-blur-sm animate-cm-fade"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="cm-scroll w-full max-w-[540px] max-h-[calc(100vh-40px)] overflow-y-auto bg-surface rounded-xl shadow-lg border border-line animate-tt-pop">
        {children}
      </div>
    </div>
  );
}
