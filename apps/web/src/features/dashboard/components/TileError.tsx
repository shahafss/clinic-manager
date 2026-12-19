import type { JSX } from 'react';

import { Button } from '@/components/ui/Button/Button';
import { Icon } from '@/components/ui/Icon/Icon';

interface TileErrorProps {
  readonly message: string;
  readonly retryLabel: string;
  readonly onRetry: () => void;
  /** `data-testid` of the error line. */
  readonly errorTestId?: string;
  /** `data-testid` of the retry button. */
  readonly retryTestId?: string;
}

/** The error state of a tile: a quiet line with an alert icon and a retry button. */
export function TileError({
  message,
  retryLabel,
  onRetry,
  errorTestId,
  retryTestId,
}: TileErrorProps): JSX.Element {
  return (
    <div
      role="alert"
      data-testid={errorTestId}
      className="flex flex-wrap items-center gap-[10px] text-[14px] text-pc-quiet"
    >
      <div className="flex min-w-0 flex-[1_1_160px] items-center gap-[10px]">
        <Icon name="alert" size={18} aria-hidden="true" className="shrink-0" />
        <span className="min-w-0 flex-1">{message}</span>
      </div>
      <Button variant="secondary" size="sm" onClick={onRetry} data-testid={retryTestId}>
        {retryLabel}
      </Button>
    </div>
  );
}
