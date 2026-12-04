import type { ReactNode, JSX } from 'react';

import type { SecurityKey } from '../../content';
import { MarketingIcon } from '../MarketingIcon/MarketingIcon';

interface SecurityPointProps {
  readonly icon: SecurityKey;
  readonly title: ReactNode;
  readonly body: ReactNode;
}

/** One row of the security card: teal-soft icon chip, title and explanation. */
export function SecurityPoint({ icon, title, body }: SecurityPointProps): JSX.Element {
  return (
    <li
      data-testid="security-point"
      className="m-0 grid list-none grid-cols-[44px_1fr] items-start gap-[18px] p-0 py-[20px]"
    >
      <span className="grid h-[44px] w-[44px] place-items-center rounded-[10px] bg-pc-teal-soft text-pc-teal-ink">
        <MarketingIcon name={icon} size={20} />
      </span>
      <div>
        <h3 className="m-0 text-[19px] font-semibold leading-[1.3] tracking-[-0.005em] text-pc-plum">
          {title}
        </h3>
        <p className="mx-0 mb-0 mt-[5px] text-[15.5px] leading-[1.6]">{body}</p>
      </div>
    </li>
  );
}
