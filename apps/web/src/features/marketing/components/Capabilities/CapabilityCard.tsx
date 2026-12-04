import type { ReactNode, JSX } from 'react';

import type { CapabilityKey, TintIndex } from '../../content';
import { MarketingIcon } from '../MarketingIcon/MarketingIcon';

const CHIP_TINT_CLASSES: Readonly<Record<TintIndex, string>> = {
  1: 'bg-pc-tint-1-bg text-pc-tint-1-fg',
  2: 'bg-pc-tint-2-bg text-pc-tint-2-fg',
  3: 'bg-pc-tint-3-bg text-pc-tint-3-fg',
  4: 'bg-pc-tint-4-bg text-pc-tint-4-fg',
};

interface CapabilityCardProps {
  readonly icon: CapabilityKey;
  readonly tint: TintIndex;
  readonly title: ReactNode;
  readonly body: ReactNode;
}

/** One capability: tinted icon chip, title and short description. */
export function CapabilityCard({ icon, tint, title, body }: CapabilityCardProps): JSX.Element {
  return (
    <div
      data-testid="capability-card"
      className="rounded-[6px] bg-white px-[26px] pb-[28px] pt-[26px] shadow-pc-card"
    >
      <span
        className={`grid h-[44px] w-[44px] place-items-center rounded-[10px] ${CHIP_TINT_CLASSES[tint]}`}
      >
        <MarketingIcon name={icon} size={22} />
      </span>
      <h3 className="mx-0 mb-0 mt-[18px] text-[19px] font-semibold leading-[1.3] tracking-[-0.005em] text-pc-plum">
        {title}
      </h3>
      <p className="mx-0 mb-0 mt-[8px] text-[15.5px] leading-[1.6]">{body}</p>
    </div>
  );
}
