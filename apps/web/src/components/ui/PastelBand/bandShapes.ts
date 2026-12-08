export type BandShapeName = 'auth' | 'soon' | 'notFound';

export type BandFill = 'fill-pc-lavender' | 'fill-pc-mint' | 'fill-pc-yellow' | 'fill-pc-pink';

interface BandPolygon {
  readonly points: string;
  readonly fill: BandFill;
}

interface BandShapeSet {
  readonly viewBox: string;
  readonly polygons: readonly BandPolygon[];
}

interface BandShapes {
  readonly desktop: BandShapeSet;
  readonly phone: BandShapeSet;
}

/** Angled shapes copied from the `svg.shapes` elements of apps/web/.impeccable/mocks/round5. */
export const BAND_SHAPES: Record<BandShapeName, BandShapes> = {
  auth: {
    desktop: {
      viewBox: '0 0 1440 720',
      polygons: [
        { points: '0,0 250,0 120,720 0,720', fill: 'fill-pc-lavender' },
        { points: '0,600 190,555 150,720 0,720', fill: 'fill-pc-mint' },
        { points: '1250,0 1440,0 1440,170 1320,125', fill: 'fill-pc-yellow' },
        { points: '1340,720 1440,590 1440,720', fill: 'fill-pc-pink' },
      ],
    },
    phone: {
      viewBox: '0 0 390 722',
      polygons: [
        { points: '0,560 0,722 150,722', fill: 'fill-pc-lavender' },
        { points: '300,0 390,0 390,70', fill: 'fill-pc-yellow' },
        { points: '250,722 390,640 390,722', fill: 'fill-pc-mint' },
      ],
    },
  },
  soon: {
    desktop: {
      viewBox: '0 0 1440 720',
      polygons: [
        { points: '0,0 260,0 130,720 0,720', fill: 'fill-pc-lavender' },
        { points: '1230,0 1440,0 1440,180 1300,130', fill: 'fill-pc-yellow' },
        { points: '1290,720 1440,540 1440,720', fill: 'fill-pc-mint' },
      ],
    },
    phone: {
      viewBox: '0 0 390 722',
      polygons: [
        { points: '0,580 0,722 130,722', fill: 'fill-pc-lavender' },
        { points: '310,0 390,0 390,60', fill: 'fill-pc-yellow' },
      ],
    },
  },
  notFound: {
    desktop: {
      viewBox: '0 0 1440 520',
      polygons: [
        { points: '0,0 230,0 110,520 0,520', fill: 'fill-pc-pink' },
        { points: '1250,0 1440,0 1440,520 1340,520', fill: 'fill-pc-lavender' },
      ],
    },
    phone: {
      viewBox: '0 0 390 722',
      polygons: [
        { points: '0,600 0,722 120,722', fill: 'fill-pc-pink' },
        { points: '320,0 390,0 390,90', fill: 'fill-pc-lavender' },
      ],
    },
  },
};
