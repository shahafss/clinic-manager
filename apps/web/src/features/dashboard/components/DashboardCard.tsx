import type { JSX, ReactNode, Ref } from 'react';

import { Panel } from '@/components/ui/Panel/Panel';

interface DashboardCardProps {
  /** The card's visible title and its accessible name. */
  readonly title: string;
  /** Right after the title, 10px away (a subtitle, a count, a badge). */
  readonly titleExtra?: ReactNode;
  /** At the far end of the title row (an action such as a link). */
  readonly aside?: ReactNode;
  readonly className?: string;
  /** Replaces the body's default padding (`p-[14px_18px_18px]`). */
  readonly bodyClassName?: string;
  readonly titleRef?: Ref<HTMLHeadingElement>;
  /** `-1` lets the title take focus from code (the focus fallback of the attention tile). */
  readonly titleTabIndex?: number;
  readonly 'data-testid'?: string;
  readonly children: ReactNode;
}

const DEFAULT_BODY_CLASSES = 'p-[14px_18px_18px]';

/** The frame of every dashboard tile: white panel, title row, body. */
export function DashboardCard({
  title,
  titleExtra,
  aside,
  className,
  bodyClassName,
  titleRef,
  titleTabIndex,
  'data-testid': testId,
  children,
}: DashboardCardProps): JSX.Element {
  return (
    <Panel as="section" aria-label={title} data-testid={testId} className={className}>
      <div className="flex items-center gap-[10px] px-[18px] pt-[14px]">
        <h2
          ref={titleRef}
          tabIndex={titleTabIndex}
          className="m-0 text-[16px] font-semibold text-pc-plum"
        >
          {title}
        </h2>
        {titleExtra}
        {aside ? <div className="ms-auto">{aside}</div> : null}
      </div>
      <div className={bodyClassName ?? DEFAULT_BODY_CLASSES}>{children}</div>
    </Panel>
  );
}
