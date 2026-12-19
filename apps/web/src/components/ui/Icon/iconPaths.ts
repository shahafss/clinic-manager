export interface PathShape {
  readonly type: 'path';
  readonly d: string;
}

export interface CircleShape {
  readonly type: 'circle';
  readonly cx: number;
  readonly cy: number;
  readonly r: number;
}

export interface RectShape {
  readonly type: 'rect';
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly rx: number;
}

export type IconShape = PathShape | CircleShape | RectShape;

const path = (d: string): PathShape => ({ type: 'path', d });
const circle = (cx: number, cy: number, r: number): CircleShape => ({ type: 'circle', cx, cy, r });
const rect = (x: number, y: number, width: number, height: number, rx: number): RectShape => ({
  type: 'rect',
  x,
  y,
  width,
  height,
  rx,
});

/**
 * Stroke icons on a 24x24 grid, the mockup's own names and shapes
 * (`ICONS` in apps/web/.impeccable/mocks/round5/build_round5.py).
 * `menu` is the glyph the guest header shows.
 */
export const ICON_PATHS = {
  home: [path('M4 11l8-6.5 8 6.5V20h-5.5v-5.5h-5V20H4z')],
  cal: [rect(3.5, 5, 17, 15, 3), path('M3.5 10h17M8 3v4M16 3v4')],
  people: [
    circle(9, 8.5, 3.5),
    path(
      'M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5M16 5.2a3.5 3.5 0 010 6.6M18.5 14.8c1.7.8 2.7 2.5 3 5.2',
    ),
  ],
  leaf: [path('M5 19c0-8 5-13 14-14 0 9-5 14-14 14zM5 19l7-7')],
  chat: [path('M4.5 5.5h15v10.5h-8L7 19.5V16H4.5z')],
  receipt: [path('M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6')],
  search: [circle(11, 11, 6.5), path('M20 20l-4.2-4.2')],
  bell: [path('M6 16.5V11a6 6 0 0112 0v5.5l1.5 2h-15zM10 21h4')],
  x: [path('M6 6l12 12M18 6L6 18')],
  check: [path('M5 12.5l4.5 4.5L19 7.5')],
  alert: [circle(12, 12, 8.5), path('M12 7.5v5.5M12 16.3v.2')],
  info: [circle(12, 12, 8.5), path('M12 11v5.5M12 7.7v.2')],
  user: [circle(12, 8.5, 3.8), path('M4.5 20c.8-4 3.7-6 7.5-6s6.7 2 7.5 6')],
  gear: [
    circle(12, 12, 3),
    path(
      'M12 3.5v2.3M12 18.2v2.3M3.5 12h2.3M18.2 12h2.3M6 6l1.6 1.6M16.4 16.4L18 18M18 6l-1.6 1.6M7.6 16.4L6 18',
    ),
  ],
  signout: [path('M10 4.5H5.5v15H10M14.5 8l4 4-4 4M18.5 12h-9')],
  menu: [path('M4 7h16M4 12h16M4 17h16')],
  plus: [path('M12 5v14M5 12h14')],
  left: [path('M14.5 5.5L8 12l6.5 6.5')],
  right: [path('M9.5 5.5L16 12l-6.5 6.5')],
  down: [path('M5.5 9.5L12 16l6.5-6.5')],
  clock: [circle(12, 12, 8.5), path('M12 7.5V12l3 2')],
  pencil: [path('M4 20l1-4.5L16.5 4l3.5 3.5L8.5 19zM14 6.5l3.5 3.5')],
  out: [path('M14 4.5h5.5V10M19.5 4.5L11 13M17.5 13.5V19.5H4.5V6.5H10.5')],
  note: [path('M6 3h9l4 4v14H6zM14.5 3v4.5H19M9 12h7M9 16h5')],
  more: [circle(5.5, 12, 1.3), circle(12, 12, 1.3), circle(18.5, 12, 1.3)],
  trash: [path('M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13M10 11v5.5M14 11v5.5')],
  upload: [path('M12 16V4.5M7.5 9L12 4.5 16.5 9M4.5 15.5V19h15v-3.5')],
  eye: [
    path('M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z'),
    circle(12, 12, 2.8),
  ],
  download: [path('M12 4.5V16M7.5 11.5L12 16l4.5-4.5M4.5 19.5h15')],
  file: [path('M6.5 3.5h8l4 4v13h-12zM14 3.5V8h4.5')],
  image: [rect(3.5, 5, 17, 14, 2.5), circle(9, 10, 1.6), path('M4.5 17.5l4.5-4 3.5 3 3-2.5 4 3.5')],
  pulse: [path('M3 12h4l2.5-6 4 12 2.5-6h5')],
  cake: [path('M4.5 20v-7.5h15V20zM4.5 16c2.5 1.8 5 1.8 7.5 0s5-1.8 7.5 0M12 12.5V9M12 6.5v-2')],
  refresh: [path('M19.5 12a7.5 7.5 0 11-2.2-5.3M19.5 4.5v4h-4')],
} as const satisfies Record<string, readonly IconShape[]>;

export type IconName = keyof typeof ICON_PATHS;
