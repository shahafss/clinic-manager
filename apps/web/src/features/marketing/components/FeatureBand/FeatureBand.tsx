import clsx from 'clsx';
import Image, { type StaticImageData } from 'next/image';
import type { ReactNode, JSX } from 'react';

import { AngledShapes, type ShapePlacement } from '../AngledShapes/AngledShapes';

interface FeatureBandProps {
  readonly testId: string;
  readonly ground: 'white' | 'ice';
  /** Reading-start side is right in Hebrew, left in English. */
  readonly screenSide: 'start' | 'end';
  readonly entrance: 'start' | 'end';
  readonly title: string;
  readonly lead: ReactNode;
  /** 2x export: displayed at half its intrinsic width. */
  readonly image: StaticImageData;
  readonly imageAlt: string;
  readonly shapes: ShapePlacement;
  /** Extra top room when the hero calendar hangs onto this band (stacked layouts). */
  readonly clearsHeroOverhang?: boolean;
}

/** Heading, lead and one product-screen image on a coloured band with angled shapes. */
export function FeatureBand({
  testId,
  ground,
  screenSide,
  entrance,
  title,
  lead,
  image,
  imageAlt,
  shapes,
  clearsHeroOverhang = false,
}: FeatureBandProps): JSX.Element {
  const imageAtStart = screenSide === 'start';

  return (
    <section
      data-testid={testId}
      data-entrance={entrance}
      className={clsx(
        'relative overflow-clip',
        clearsHeroOverhang
          ? 'pb-[56px] pt-[100px] xl:min-h-[440px] xl:pb-0 xl:pt-0'
          : 'pb-[56px] pt-[56px] lg:min-h-[440px] lg:pb-0 lg:pt-0',
        ground === 'ice' ? 'bg-pc-ice' : 'bg-white',
      )}
    >
      <AngledShapes placement={shapes} />
      <div
        className={clsx(
          'relative mx-auto grid max-w-[1288px] grid-cols-[minmax(0,1fr)] items-center gap-[40px] px-[16px] sm:px-[24px] lg:min-h-[440px] lg:gap-[90px]',
          imageAtStart ? 'lg:grid-cols-[500px_1fr]' : 'lg:grid-cols-[1fr_500px]',
        )}
      >
        <div className={clsx(imageAtStart && 'lg:order-2')}>
          <h2 className="m-0 text-[28px] font-bold leading-[1.22] tracking-[-0.012em] text-pc-plum [text-wrap:balance] sm:text-[34px]">
            {title}
          </h2>
          <p className="mx-0 mb-0 mt-[16px] text-[16.5px] leading-[1.65]">{lead}</p>
        </div>
        <div className={clsx('flex items-center justify-center', imageAtStart && 'lg:order-1')}>
          <Image
            src={image}
            alt={imageAlt}
            width={image.width / 2}
            height={image.height / 2}
            sizes={`(min-width: 1024px) ${image.width / 2}px, calc(100vw - 32px)`}
            className="block h-auto max-w-full shrink-0 lg:max-w-none"
          />
        </div>
      </div>
    </section>
  );
}
