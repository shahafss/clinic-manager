// Exports the product-screen PNGs used by the 014 homepage from the approved mockups.
// Design tooling (untracked), not product code.
//
// Run, all inside this `export/` directory:
//   pnpm install --ignore-workspace
//   pnpm exec playwright install chromium
//   node export_screens.mjs
//
// Output: apps/web/src/features/marketing/assets/{hero-calendar-week,patient-record,
// whatsapp-conversation,hero-calendar-phone}.png (2x, transparent) and geometry.json
// (clip rectangle, plus its offset inside the `.art` box and the section, per image).

import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { chromium } from 'playwright';

const here = dirname(fileURLToPath(import.meta.url));
const mocks = resolve(here, '..');
const assets = resolve(here, '../../../src/features/marketing/assets');

// Transparent padding around images that keep their baked-in shadow.
const SHADOW_PAD = 24;
// Strips the card shadows (`.surface`) so the page can draw its own with CSS; such targets
// are clipped tight to the art (no padding), leaving only transparent rounded corners.
const NO_SHADOW_CSS = '.surface { box-shadow: none !important; }';

const APPROVED = pathToFileURL(resolve(mocks, 'round3/homepage-approved.html')).href;
const PHONE = pathToFileURL(resolve(mocks, 'round3/phone-hero-options.html')).href;

// `section` = the band the art lives in; `art` = the element whose children are unioned.
const TARGETS = [
  {
    file: 'hero-calendar-week.png',
    url: APPROVED,
    width: 1440,
    section: '.hero',
    art: '.hero .art',
    noShadow: true,
  },
  {
    file: 'patient-record.png',
    url: APPROVED,
    width: 1440,
    section: '.band:not(.flip)',
    art: '.band:not(.flip) .art',
  },
  {
    file: 'whatsapp-conversation.png',
    url: APPROVED,
    width: 1440,
    section: '.band.flip',
    art: '.band.flip .art',
  },
  {
    file: 'hero-calendar-phone.png',
    url: PHONE,
    // The 390px phone frame sits centred in a wider page, so the shadow padding stays
    // inside the page (a clip with negative x would be cut off).
    width: 460,
    section: '.hero',
    art: '.hero .art.o1',
    noShadow: true,
  },
];

// Hides the mockup tooling and decoration, and makes every ground transparent. The
// approved file's order-3 rules set band grounds with !important behind an id
// (`html:has(#s3:checked) .band`), so the transparent rule repeats that prefix.
// The approved file scales the page with `zoom: tan(atan2(100vw, 1440px))`, which this
// Chromium evaluates wrongly; every capture is at the design width, so zoom is 1.
const CLEAN_CSS = `
  html { zoom: 1 !important; }
  *, *::before, *::after { transition: none !important; animation: none !important; }
  .pal, .shapes, .shape, form, .note { display: none !important; }
  .__hide { visibility: hidden !important; }
  html, body, .phone { background: transparent !important; box-shadow: none !important; }
  .phone { overflow: visible !important; }
  html, body, .phone, .hero, .band, .band.flip, .sec { background: transparent !important; }
  html:has(#s3:checked) :is(.band, .band.flip, .hero, .sec, .mid, .demo) { background: transparent !important; }
`;

const round = (n) => Math.round(n * 100) / 100;

const browser = await chromium.launch();
const geometry = {};

mkdirSync(assets, { recursive: true });

for (const target of TARGETS) {
  const context = await browser.newContext({
    viewport: { width: target.width, height: 1600 },
    deviceScaleFactor: 2,
  });
  const page = await context.newPage();
  await page.goto(target.url);
  await page.addStyleTag({ content: CLEAN_CSS });
  if (target.noShadow) await page.addStyleTag({ content: NO_SHADOW_CSS });
  await page.evaluate(() => document.fonts.ready);

  // Hide everything that is not on the path to the art, level by level.
  const measured = await page.evaluate(
    ({ art, section, pad }) => {
      const artEl = document.querySelector(art);
      const sectionEl = document.querySelector(section);
      if (!artEl || !sectionEl) throw new Error(`Missing ${art} or ${section}`);

      for (let node = artEl; node && node !== document.body; node = node.parentElement) {
        for (const sibling of node.parentElement.children) {
          if (sibling !== node) sibling.classList.add('__hide');
        }
      }

      const box = (el) => {
        const r = el.getBoundingClientRect();
        return { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height };
      };
      const children = [...artEl.children].map(box);
      const left = Math.min(...children.map((c) => c.x)) - pad;
      const top = Math.min(...children.map((c) => c.y)) - pad;
      const right = Math.max(...children.map((c) => c.x + c.w)) + pad;
      const bottom = Math.max(...children.map((c) => c.y + c.h)) + pad;
      return { art: box(artEl), section: box(sectionEl), left, top, right, bottom };
    },
    { art: target.art, section: target.section, pad: target.noShadow ? 0 : SHADOW_PAD },
  );

  // Snap outward to whole CSS pixels so the 2x PNG is an exact multiple.
  const x = Math.floor(measured.left);
  const y = Math.floor(measured.top);
  const width = Math.ceil(measured.right) - x;
  const height = Math.ceil(measured.bottom) - y;

  await page.screenshot({
    path: resolve(assets, target.file),
    type: 'png',
    fullPage: true,
    omitBackground: true,
    clip: { x, y, width, height },
  });

  geometry[target.file] = {
    source: target.url.split('/').slice(-2).join('/'),
    viewportWidth: target.width,
    clip: { x, y, width, height },
    cssSize: { width, height },
    pixelSize: { width: width * 2, height: height * 2 },
    offsetInArt: { x: round(x - measured.art.x), y: round(y - measured.art.y) },
    offsetInSection: { x: round(x - measured.section.x), y: round(y - measured.section.y) },
    art: { x: round(measured.art.x), y: round(measured.art.y), width: round(measured.art.w), height: round(measured.art.h) },
    section: { x: round(measured.section.x), y: round(measured.section.y), width: round(measured.section.w), height: round(measured.section.h) },
  };

  await context.close();
  console.log(`${target.file}: ${width}x${height} css px (${width * 2}x${height * 2} png)`);
}

await browser.close();
writeFileSync(resolve(assets, 'geometry.json'), `${JSON.stringify(geometry, null, 2)}\n`);
console.log('geometry.json written');
