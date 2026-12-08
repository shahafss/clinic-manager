import type { HTMLAttributes, JSX, ReactNode } from 'react';

import clsx from 'clsx';

interface CenteredMessageProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  readonly eyebrow?: ReactNode;
  readonly icon?: ReactNode;
  readonly title: string;
  readonly actions?: ReactNode;
  readonly footnote?: ReactNode;
}

export function CenteredMessage({
  eyebrow,
  icon,
  title,
  actions,
  footnote,
  className,
  children,
  ...rest
}: CenteredMessageProps): JSX.Element {
  return (
    <div
      {...rest}
      className={clsx(
        'flex w-full max-w-[520px] flex-col items-center gap-[14px] text-center font-pc',
        className,
      )}
    >
      {icon ? <span className="text-pc-teal">{icon}</span> : null}
      {eyebrow ? (
        <span className="text-[15px] font-semibold text-pc-teal-ink">{eyebrow}</span>
      ) : null}
      <h1 className="m-0 text-[26px] font-bold leading-[1.2] text-pc-plum sm:text-[32px]">
        {title}
      </h1>
      <p className="m-0 text-[15.5px] leading-[1.65] text-pc-body sm:text-[16.5px]">{children}</p>
      {actions ? (
        <div className="flex flex-wrap items-center justify-center gap-[10px]">{actions}</div>
      ) : null}
      {footnote ? <div className="text-[13px] text-pc-quiet">{footnote}</div> : null}
    </div>
  );
}
