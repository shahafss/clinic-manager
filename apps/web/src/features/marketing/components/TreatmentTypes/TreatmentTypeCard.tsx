import type { TintIndex } from '../../content';

import type { JSX } from 'react';

const TINT_CLASSES: Readonly<
  Record<TintIndex, { readonly card: string; readonly header: string }>
> = {
  1: { card: 'border-pc-tint-1-fg', header: 'bg-pc-tint-1-bg text-pc-tint-1-fg' },
  2: { card: 'border-pc-tint-2-fg', header: 'bg-pc-tint-2-bg text-pc-tint-2-fg' },
  3: { card: 'border-pc-tint-3-fg', header: 'bg-pc-tint-3-bg text-pc-tint-3-fg' },
  4: { card: 'border-pc-tint-4-fg', header: 'bg-pc-tint-4-bg text-pc-tint-4-fg' },
};

interface TreatmentTypeCardProps {
  readonly tint: TintIndex;
  readonly name: string;
  readonly kind: string;
  readonly duration: string;
}

/** One example treatment type: tinted name header, kind and duration. */
export function TreatmentTypeCard({
  tint,
  name,
  kind,
  duration,
}: TreatmentTypeCardProps): JSX.Element {
  const classes = TINT_CLASSES[tint];

  return (
    <div
      data-testid="type-card"
      className={`overflow-hidden rounded-[6px] border-[1.5px] border-solid bg-white ${classes.card}`}
    >
      <h3 className={`m-0 py-[11px] text-[17px] font-semibold ${classes.header}`}>{name}</h3>
      <p className="mx-0 mb-0 mt-0 px-[8px] pb-[4px] pt-[16px] text-[15px]">{kind}</p>
      <p className="m-0 px-[8px] pb-[16px] text-[15px] font-semibold text-pc-crimson">{duration}</p>
    </div>
  );
}
