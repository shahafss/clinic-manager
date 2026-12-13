import type { HTMLAttributes, JSX, ReactNode } from 'react';

import clsx from 'clsx';

import { Panel } from '@/components/ui/Panel/Panel';

interface PatientSectionProps extends Omit<HTMLAttributes<HTMLElement>, 'title' | 'id'> {
  /** The DOM id; the title is `<id>-title`. */
  readonly id: string;
  readonly title: string;
  readonly badge?: ReactNode;
  /** Shown at the end of the title row. */
  readonly actions?: ReactNode;
  readonly children: ReactNode;
}

export function PatientSection({
  id,
  title,
  badge,
  actions,
  className,
  children,
  ...rest
}: PatientSectionProps): JSX.Element {
  const titleId = `${id}-title`;
  return (
    <Panel
      {...rest}
      as="section"
      id={id}
      aria-labelledby={titleId}
      className={clsx(
        'scroll-mt-[calc(var(--pc-header-h)+16px)] max-[640px]:scroll-mt-[calc(var(--pc-header-h)+64px)]',
        className,
      )}
    >
      <div className="flex flex-wrap items-center gap-[10px] px-[18px] pt-[14px] max-[640px]:px-[14px]">
        <h2
          id={titleId}
          tabIndex={-1}
          className="m-0 text-[16px] font-semibold leading-[1.3] text-pc-plum focus:outline-none"
        >
          {title}
        </h2>
        {badge}
        {actions ? <div className="ms-auto flex items-center gap-[8px]">{actions}</div> : null}
      </div>
      <div className="px-[18px] pb-[18px] pt-[14px] max-[640px]:px-[14px] max-[640px]:pb-[14px] max-[640px]:pt-[12px]">
        {children}
      </div>
    </Panel>
  );
}
