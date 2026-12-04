import type { JSX } from 'react';
export type ShapePlacement =
  'hero' | 'record' | 'reminders' | 'types' | 'capabilities' | 'security' | 'faq';

/*
 * Geometry is the COMPUTED result in round3/homepage-approved.html with section
 * order option 3 active: `#s3:checked` overrides the inline side and clip-path of
 * the record and reminders band shapes with !important rules, so the values below
 * are those final ones. Coordinates are physical (the reference is RTL, so
 * `right-0` is the physical right edge); English mirrors the whole layer.
 *
 * record      mint   560x440, right 0, top 0,    polygon(0 0,100% 0,100% 100%,38% 100%)
 * reminders   yellow 620x380, left 0,  top 60,   polygon(0 0,78% 0,100% 100%,0 100%)
 *             pink   300x180, left 0,  top 0,    polygon(0 0,70% 0,0 100%)
 * capabilities lavender 430x300, left 0, top 0,    polygon(0 0,100% 0,0 100%)
 *             yellow 520x250, right 0, bottom 0, polygon(100% 0,100% 100%,0 100%)
 * security    mint   600xFULL, left 0, top 0,    polygon(0 0,78% 0,100% 100%,0 100%)
 *             pink   250x170, left 0,  top 0,    polygon(0 0,100% 0,0 100%)
 * faq         lavender 380x260, right 0, top 0,    polygon(0 0,100% 0,100% 100%)
 *             mint   460x230, left 0,  bottom 0, polygon(0 0,100% 100%,0 100%)
 * types       none (the reference draws no shapes there)
 *
 * Class strings are written out in full so Tailwind can see them.
 */
const BAND_SHAPES: Readonly<Record<Exclude<ShapePlacement, 'hero'>, readonly string[]>> = {
  record: [
    'absolute right-0 top-0 h-[440px] w-[560px] bg-pc-mint [clip-path:polygon(0_0,100%_0,100%_100%,38%_100%)]',
  ],
  reminders: [
    'absolute left-0 top-[60px] h-[380px] w-[620px] bg-pc-yellow [clip-path:polygon(0_0,78%_0,100%_100%,0_100%)]',
    'absolute left-0 top-0 h-[180px] w-[300px] bg-pc-pink [clip-path:polygon(0_0,70%_0,0_100%)]',
  ],
  types: [],
  capabilities: [
    'absolute left-0 top-0 h-[300px] w-[430px] bg-pc-lavender [clip-path:polygon(0_0,100%_0,0_100%)]',
    'absolute bottom-0 right-0 h-[250px] w-[520px] bg-pc-yellow [clip-path:polygon(100%_0,100%_100%,0_100%)]',
  ],
  security: [
    'absolute left-0 top-0 h-full w-[600px] bg-pc-mint [clip-path:polygon(0_0,78%_0,100%_100%,0_100%)]',
    'absolute left-0 top-0 h-[170px] w-[250px] bg-pc-pink [clip-path:polygon(0_0,100%_0,0_100%)]',
  ],
  faq: [
    'absolute right-0 top-0 h-[260px] w-[380px] bg-pc-lavender [clip-path:polygon(0_0,100%_0,100%_100%)]',
    'absolute bottom-0 left-0 h-[230px] w-[460px] bg-pc-mint [clip-path:polygon(0_0,100%_100%,0_100%)]',
  ],
};

interface AngledShapesProps {
  readonly placement: ShapePlacement;
}

/**
 * Decorative straight-edged shapes for one section. The parent section must be
 * `relative`. Hidden from assistive technology.
 */
export function AngledShapes({ placement }: AngledShapesProps): JSX.Element | null {
  if (placement !== 'hero' && BAND_SHAPES[placement].length === 0) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden ltr:-scale-x-100"
    >
      {placement === 'hero' ? (
        <>
          {/* "Slanted" arrangement (group a1 of the reference), viewBox 1440x560. From xl. */}
          <svg
            viewBox="0 0 1440 560"
            width="1440"
            height="560"
            focusable="false"
            className="absolute left-0 top-0 hidden max-w-none xl:block"
          >
            <polygon className="fill-pc-lavender" points="0,0 620,0 830,560 0,560" />
            <polygon className="fill-pc-mint" points="0,424 500,332 430,560 0,560" />
            <polygon className="fill-pc-yellow" points="560,0 810,0 735,150 590,117" />
            <polygon className="fill-pc-mint" points="0,0 170,0 0,120" />
          </svg>
          {/*
           * Stacked arrangement (option A of round3/phone-hero-options.html), below xl and
           * anchored to the hero's bottom: a lavender slope with a yellow piece, a lavender
           * fill behind the calendar and a mint corner. Its height is the visible calendar
           * above the hero's bottom (calendar height - 44px overhang) + 81px of slope above
           * the calendar. Calendar height = display width x aspect ratio of the 364x526
           * phone image (below 640px) or the 774x549 week image; display width is capped at
           * 364px / 774px and otherwise follows the viewport minus the hero's side padding.
           */}
          <div className="absolute inset-x-0 bottom-0 h-[var(--shape-h)] [--shape-h:calc(min(364px,100vw-26px)*1.445+37px)] sm:[--shape-h:calc(min(774px,100vw-48px)*0.7093+37px)] xl:hidden">
            <svg
              viewBox="0 0 390 130"
              preserveAspectRatio="none"
              focusable="false"
              className="absolute inset-x-0 top-0 block h-[130px] w-full"
            >
              <polygon className="fill-pc-lavender" points="0,0 390,66 390,130 0,130" />
              <polygon className="fill-pc-yellow" points="0,20 112,39 92,112 0,98" />
            </svg>
            <div className="absolute inset-x-0 bottom-0 top-[129px] bg-pc-lavender" />
            <svg
              viewBox="0 0 390 170"
              preserveAspectRatio="none"
              focusable="false"
              className="absolute inset-x-0 bottom-0 block h-[170px] w-full"
            >
              <polygon className="fill-pc-mint" points="0,56 236,0 204,170 0,170" />
            </svg>
          </div>
        </>
      ) : (
        BAND_SHAPES[placement].map((shapeClass) => <span key={shapeClass} className={shapeClass} />)
      )}
    </div>
  );
}
