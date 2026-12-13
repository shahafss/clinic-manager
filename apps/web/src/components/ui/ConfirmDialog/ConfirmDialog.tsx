'use client';

import { useEffect, useId, useRef, useState, type JSX, type ReactNode } from 'react';

import { Button } from '@/components/ui/Button/Button';
import { Dialog } from '@/components/ui/Dialog/Dialog';
import { InlineMessage } from '@/components/ui/InlineMessage/InlineMessage';

interface ConfirmDialogProps {
  readonly title: string;
  readonly body: ReactNode;
  readonly confirmLabel: string;
  readonly cancelLabel: string;
  /** The caller shows a failure through `error`; a rejection is swallowed here. */
  readonly onConfirm: () => Promise<void>;
  readonly onClose: () => void;
  readonly error?: string;
  /** Test hooks (`data-cy`) for the Confirm button. */
  readonly confirmAttrs?: Record<`data-${string}`, string>;
}

export function ConfirmDialog({
  title,
  body,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onClose,
  error,
  confirmAttrs,
}: ConfirmDialogProps): JSX.Element {
  const titleId = useId();
  const cancelRef = useRef<HTMLButtonElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);
  const [pending, setPending] = useState(false);
  const wasPendingRef = useRef(false);

  // The pending Confirm button is disabled and drops focus; after a failure give it back.
  useEffect(() => {
    if (wasPendingRef.current && !pending && error) confirmRef.current?.focus();
    wasPendingRef.current = pending;
  }, [pending, error]);

  const handleConfirm = async (): Promise<void> => {
    setPending(true);
    try {
      await onConfirm();
    } catch {
      // The caller reports the failure through `error`; the dialog stays open.
    } finally {
      setPending(false);
    }
  };

  const handleClose = (): void => {
    if (!pending) onClose();
  };

  return (
    <Dialog
      variant="center"
      width="sm"
      labelledBy={titleId}
      onClose={handleClose}
      initialFocusRef={cancelRef}
    >
      <h2
        id={titleId}
        className="m-0 px-[22px] pb-0 pt-[18px] font-pc text-[18px] font-semibold text-pc-plum"
      >
        {title}
      </h2>
      <div className="flex flex-col gap-[12px] px-[22px] pb-[20px] pt-[16px] font-pc text-[14.5px] leading-[1.5] text-pc-body">
        <div>{body}</div>
        {error ? <InlineMessage kind="error">{error}</InlineMessage> : null}
      </div>
      <div className="flex justify-end gap-[10px] border-0 border-t border-solid border-pc-hair px-[22px] py-[14px]">
        <Button ref={cancelRef} variant="secondary" disabled={pending} onClick={handleClose}>
          {cancelLabel}
        </Button>
        <Button
          {...confirmAttrs}
          ref={confirmRef}
          variant="crimson"
          loading={pending}
          onClick={() => void handleConfirm()}
        >
          {confirmLabel}
        </Button>
      </div>
    </Dialog>
  );
}
