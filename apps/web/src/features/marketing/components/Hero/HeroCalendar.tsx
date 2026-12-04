import { getImageProps } from 'next/image';

import phoneCalendar from '../../assets/hero-calendar-phone.png';
import weekCalendar from '../../assets/hero-calendar-week.png';

import type { JSX } from 'react';

interface HeroCalendarProps {
  readonly alt: string;
}

/*
 * Both images are 2x exports of the visible calendar only (no baked shadow, no padding):
 * the CSS display width is half the intrinsic width (week 774px, phone 364px). Below
 * 640px the phone crop replaces the week. The phone image is 6px wider than the 358px
 * calendar because the reminder card sticks out 6px on one side, hence its 6px negative
 * margin and `100% + 6px` width (the calendar then lines up with the hero's text).
 */
const WEEK_DISPLAY_WIDTH = weekCalendar.width / 2;
/** Shown between 1280px and 1379px (scale 0.925) so the calendar keeps clear of the headline. */
const WEEK_NARROW_WIDTH = 716;
const WEEK_DISPLAY_HEIGHT = weekCalendar.height / 2;
const PHONE_DISPLAY_WIDTH = phoneCalendar.width / 2;
const PHONE_DISPLAY_HEIGHT = phoneCalendar.height / 2;

/** Hero product screen: art-directed `<picture>` (week on tablet and desktop, 3-day crop on phones). */
export function HeroCalendar({ alt }: HeroCalendarProps): JSX.Element {
  const { props: week } = getImageProps({
    src: weekCalendar,
    alt,
    width: WEEK_DISPLAY_WIDTH,
    height: WEEK_DISPLAY_HEIGHT,
    priority: true,
    fetchPriority: 'high',
    sizes: `(min-width: 1380px) ${WEEK_DISPLAY_WIDTH}px, (min-width: 1280px) ${WEEK_NARROW_WIDTH}px, (min-width: 822px) ${WEEK_DISPLAY_WIDTH}px, calc(100vw - 48px)`,
  });
  const { props: phone } = getImageProps({
    src: phoneCalendar,
    alt,
    width: PHONE_DISPLAY_WIDTH,
    height: PHONE_DISPLAY_HEIGHT,
    sizes: `${PHONE_DISPLAY_WIDTH}px`,
  });

  return (
    <picture
      data-testid="hero-calendar"
      className="block -ml-[6px] w-[calc(100%+6px)] max-w-[364px] shrink-0 sm:ml-0 sm:w-auto sm:min-w-0 sm:max-w-none sm:shrink xl:shrink-0"
    >
      <source media="(max-width: 639px)" srcSet={phone.srcSet} sizes={phone.sizes} />
      <img
        {...week}
        alt={alt}
        className="block h-auto w-full max-w-none [filter:var(--pc-shadow-calendar)] sm:w-[774px] sm:max-w-full xl:w-[716px] xl:max-w-none min-[1380px]:w-[774px]"
      />
    </picture>
  );
}
