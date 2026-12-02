"""Builds scroll-entrance.html from round3/homepage-approved.html: the approved page, unchanged,
plus a switcher for scroll-triggered entrance treatments.

Run from anywhere:  python3 build_round4.py

Nothing in round2/ or round3/ is modified. The page markup is the approved markup; the script only
adds a block of CSS, replaces the hidden "approved state" form with a visible switcher that keeps the
same three checked radios, and appends one inline script.

How the motion is wired (the part worth carrying into production):
- Content is visible by default. The hidden "before" state exists only under `html.sr`, a class the
  inline script adds, and only inside `@media (prefers-reduced-motion: no-preference)`.
- The "before" state has no transition; the transition lives on `.in`. So resetting is instant and
  entering is animated.
- Everything is opacity + transform, so nothing changes layout.
- Mockup only: sections reset once they are well outside the window, so an entrance can be re-watched.
"""

import pathlib

HERE = pathlib.Path(__file__).resolve().parent
SOURCE = HERE.parent / "round3" / "homepage-approved.html"
OUTPUT = HERE / "scroll-entrance.html"

CSS = """
/* ===== round 4: scroll entrance options ===== */
body{padding-bottom:84px}
/* a band sliding in from the side must never widen the page */
html,body{overflow-x:clip}
.end{order:30;height:1px;margin-top:-1px}
.pal>span{white-space:nowrap}
.pal b.sep{flex:none;width:1px;height:22px;margin:0 12px 0 8px;background:rgba(255,255,255,.24)}
.pal button{font:inherit;color:#fff;background:transparent;border:0;height:36px;padding:0 16px;border-radius:999px;cursor:pointer;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.42);transition:background-color .15s}
.pal button:hover{background:rgba(255,255,255,.14)}
.pal button:focus-visible{outline:2px solid #fff;outline-offset:2px}
.pal .rm{display:none;color:#F8E496;margin:0 6px 0 14px}
@media (prefers-reduced-motion:reduce){.pal .rm{display:inline}}

/* speed: Calm (default) and Quick */
html{--ease:cubic-bezier(.22,.61,.36,1);--dur:650ms;--rise:16px;--slide:28px;--shift:40px;--band:56px;--step:0ms}
html[data-sp="q"]{--dur:400ms;--rise:10px;--slide:18px;--shift:26px;--band:36px}
html:is([data-fx="2"],[data-fx="3"],[data-fx="4"],[data-fx="5"]){--step:80ms}
html[data-sp="q"]:is([data-fx="2"],[data-fx="3"],[data-fx="4"],[data-fx="5"]){--step:55ms}
[data-r]{--lag:0ms}
html:is([data-fx="2"],[data-fx="3"],[data-fx="4"]) [data-r="screen"]{--lag:90ms}
html[data-fx="5"] :is([data-r="card"],[data-r="row"]){--lag:220ms}

@media (prefers-reduced-motion:no-preference){
  /* before: 1 · every block is faded out and sits slightly low */
  html.sr:not([data-fx="0"]) [data-r]:not(.in){opacity:0;transform:translate3d(0,var(--rise),0)}
  /* colour shapes stay still, except in 4 */
  html.sr:not([data-fx="0"]) [data-r="shape"]:not(.in){opacity:1;transform:none}
  /* 1 · the rows inside the security card are not separate pieces */
  html.sr[data-fx="1"] [data-r="row"]:not(.in){opacity:1;transform:none}
  /* 3 and 4 · product screens come from their own side, the text beside them only fades */
  html.sr:is([data-fx="3"],[data-fx="4"]) [data-r="screen"]:not(.in){transform:translate3d(calc(var(--sx,1)*var(--slide)),0,0)}
  html.sr:is([data-fx="3"],[data-fx="4"]) [data-r="bandtext"]:not(.in){transform:none}
  /* 4 · the colour shapes slide in from their own edge */
  html.sr[data-fx="4"] [data-r="shape"]:not(.in){opacity:0;transform:translate3d(calc(var(--sx,1)*var(--shift)),0,0)}
  /* whole bands only move in 5 */
  html.sr:not([data-fx="5"]) [data-r="band"]:not(.in){opacity:1;transform:none}
  /* 5 · the whole band, background included, slides in from its own side; inside it only the cards move */
  html.sr[data-fx="5"] [data-r="band"]:not(.in){transform:translate3d(calc(var(--sx,1)*var(--band)),0,0)}
  html.sr[data-fx="5"] [data-r]:not([data-r="band"]):not([data-r="card"]):not([data-r="row"]):not(.in){opacity:1;transform:none}
  /* hero stays still unless "Hero on load: Enters" */
  html.sr[data-hero="0"] [data-hero]:not(.in){opacity:1;transform:none}

  /* after: the transition lives here, so leaving is instant and entering is animated */
  html.sr [data-r].in{transition:opacity var(--dur) var(--ease) calc(var(--n,0)*var(--step) + var(--lag)),transform var(--dur) var(--ease) calc(var(--n,0)*var(--step) + var(--lag))}
  html.sr:is([data-fx="3"],[data-fx="4"]) [data-r="screen"].in{transition-duration:calc(var(--dur)*1.2)}
  html.sr[data-fx="4"] [data-r="shape"].in{transition-duration:calc(var(--dur)*1.5)}
  html.sr[data-fx="5"] [data-r="band"].in{transition-duration:calc(var(--dur)*1.25)}
  html.sr[data-hero="0"] [data-hero].in{transition:none}
}
"""

SWITCHER = """<div class="end" aria-hidden="true"></div>

<form class="pal" dir="ltr" lang="en" autocomplete="off" aria-label="Scroll entrance options">
  <span>Entrance</span>
  <input type="radio" name="fx" id="fx0" value="0"><label for="fx0">Off</label>
  <input type="radio" name="fx" id="fx1" value="1"><label for="fx1">1 · Fade up</label>
  <input type="radio" name="fx" id="fx2" value="2"><label for="fx2">2 · Cards in turn</label>
  <input type="radio" name="fx" id="fx3" value="3"><label for="fx3">3 · Screens slide</label>
  <input type="radio" name="fx" id="fx4" value="4"><label for="fx4">4 · Shapes too</label>
  <input type="radio" name="fx" id="fx5" value="5" checked><label for="fx5">5 · Bands slide</label>
  <b class="sep"></b><span>Speed</span>
  <input type="radio" name="sp" id="spc" value="c" checked><label for="spc">Calm</label>
  <input type="radio" name="sp" id="spq" value="q"><label for="spq">Quick</label>
  <b class="sep"></b><span>Hero on load</span>
  <input type="radio" name="hero" id="h0" value="0" checked><label for="h0">Still</label>
  <input type="radio" name="hero" id="h1" value="1"><label for="h1">Enters</label>
  <b class="sep"></b><button type="button" id="replay">Replay</button>
  <span class="rm">Reduce Motion is on in your system, so nothing moves.</span>
  <input type="radio" name="s" id="s3" checked hidden>
  <input type="radio" name="v" id="v1" checked hidden>
  <input type="radio" name="arr" id="a1" checked hidden>
</form>"""

JS = """<script>
/* Scroll entrance (mockup). Content is visible without this script: the hidden "before" state
   only exists once the script has added html.sr, and never when the visitor asks for reduced motion. */
(function () {
  var root = document.documentElement;
  var form = document.querySelector('form.pal');
  function readState() {
    root.setAttribute('data-fx', form.elements.fx.value);
    root.setAttribute('data-sp', form.elements.sp.value);
    root.setAttribute('data-hero', form.elements.hero.value);
  }
  readState();
  if (!('IntersectionObserver' in window)) return;

  function all(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function one(sel, ctx) { return (ctx || document).querySelector(sel); }

  var groups = [];
  var byEnter = new Map();
  var byItem = new Map();

  /* -1 when the piece sits in the left half of its section, 1 when in the right half */
  function side(el) {
    var box = el.closest('section').getBoundingClientRect();
    var r = el.getBoundingClientRect();
    return r.left + r.width / 2 < box.left + box.width / 2 ? -1 : 1;
  }

  /* A group enters together when `enter` comes into view. pieces: [element, kind, order].
     Groups that share a `set` (cards of one grid) arrive one after another when they enter together. */
  function add(enter, pieces, set) {
    var g = { i: groups.length, enter: enter, set: set || '', shown: false, near: false, items: [] };
    pieces.forEach(function (p) {
      var el = p[0];
      el.setAttribute('data-r', p[1]);
      if (p[1] === 'screen' || p[1] === 'shape') el.style.setProperty('--sx', side(el));
      g.items.push({ el: el, n: p[2] || 0, out: true });
      byItem.set(el, g);
    });
    groups.push(g);
    byEnter.set(enter, g);
    return g;
  }
  function solo(el, kind, set) { return add(el, [[el, kind, 0]], set); }

  /* hero: the product screens only; headline, text and button never move */
  var hero = one('.hero');
  var heroArt = all('.hero .art>div');
  var heroGroup = add(hero, [
    [heroArt[0], 'screen', 0], [heroArt[1], 'up', 2], [heroArt[2], 'up', 3],
    [one('.hero .shapes svg'), 'shape', 0]
  ]);
  heroGroup.items.forEach(function (it) { it.el.setAttribute('data-hero', ''); });

  /* treatment types */
  solo(one('.mid h2'), 'up'); solo(one('.mid p'), 'up');
  all('.mid .type').forEach(function (el) { solo(el, 'card', 'types'); });
  solo(one('.mid small'), 'up');

  /* the two product bands: text and screen enter together, when the screen comes into view */
  all('.band').forEach(function (band) {
    all('.shape', band).forEach(function (el) { solo(el, 'shape'); });
    var text = one('.wrap>div:not(.art)', band);
    var art = one('.art', band);
    add(art.firstElementChild, [[text, 'bandtext', 0], [art, 'screen', 0]]);
  });
  solo(one('.demo'), 'up');

  /* capabilities, security, FAQ */
  all('.sec .shape').forEach(function (el) { solo(el, 'shape'); });
  solo(one('.caps h2'), 'up'); solo(one('.caps .lead'), 'up');
  all('.cap').forEach(function (el) { solo(el, 'card', 'caps'); });
  solo(one('.safe .split>div'), 'up');
  var card = one('.safe .rows');
  add(card, [[card, 'up', 0]].concat(all('.row', card).map(function (el, i) { return [el, 'row', i + 1]; })));
  solo(one('.faq h2'), 'up');
  all('.fold details').forEach(function (el) { solo(el, 'card', 'faq'); });

  /* 5 · whole bands, in page order, alternating: first from the right (where Hebrew reading starts), then from the left */
  ['.band:not(.flip)', '.band.flip', '.mid', '.caps', '.safe', '.faq'].forEach(function (sel, i) {
    var el = one(sel);
    solo(el, 'band');
    el.style.setProperty('--sx', i % 2 ? -1 : 1);
  });

  function show(list) {
    var counts = {};
    list.sort(function (a, b) { return a.i - b.i; }).forEach(function (g) {
      if (g.shown) return;
      var k = 0;
      if (g.set) { k = counts[g.set] || 0; counts[g.set] = k + 1; }
      g.items.forEach(function (it) { it.el.style.setProperty('--n', it.n + k); it.el.classList.add('in'); });
      g.shown = true;
    });
  }
  function hide(g) {
    g.items.forEach(function (it) { it.el.classList.remove('in'); });
    g.shown = false;
  }

  /* enter: when the trigger is inside the window, ignoring the bottom 12% */
  var enterIO = new IntersectionObserver(function (entries) {
    var list = [];
    entries.forEach(function (e) {
      var g = byEnter.get(e.target);
      g.near = e.isIntersecting;
      if (e.isIntersecting && !g.shown) list.push(g);
    });
    show(list);
  }, { rootMargin: '0px 0px -12% 0px' });

  /* mockup only: reset a group once every piece of it is well outside the window, so it can be watched again */
  var exitIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      var g = byItem.get(e.target);
      g.items.forEach(function (it) { if (it.el === e.target) it.out = !e.isIntersecting; });
      if (g.shown && g.items.every(function (it) { return it.out; })) hide(g);
    });
  }, { rootMargin: '15% 0px 15% 0px' });

  /* safety net: at the very end of the page nothing may stay hidden */
  var atEnd = false;
  function visibleNow() {
    return groups.filter(function (g) {
      return g.near || (atEnd && g.items.some(function (it) { return !it.out; }));
    });
  }
  var endIO = new IntersectionObserver(function (entries) {
    atEnd = entries[entries.length - 1].isIntersecting;
    if (atEnd) show(visibleNow());
  });

  function replay() {
    groups.forEach(hide);
    void root.offsetWidth;
    requestAnimationFrame(function () { requestAnimationFrame(function () { show(visibleNow()); }); });
  }

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  function arm() { root.classList.toggle('sr', !reduce.matches); }
  reduce.addEventListener('change', arm);

  try {
    groups.forEach(function (g) {
      enterIO.observe(g.enter);
      g.items.forEach(function (it) { exitIO.observe(it.el); });
    });
    endIO.observe(one('.end'));
    arm();
  } catch (err) {
    root.classList.remove('sr');
    throw err;
  }

  form.addEventListener('change', function () { readState(); replay(); });
  one('#replay').addEventListener('click', replay);
})();
</script>
"""

FIXED = """<form hidden>
  <input type="radio" name="s" id="s3" checked>
  <input type="radio" name="v" id="v1" checked>
  <input type="radio" name="arr" id="a1" checked>
</form>"""

TITLE_OLD = "<title>קליניקה · עמוד הבית (מאושר)</title>"
TITLE_NEW = "<title>קליניקה · כניסת מקטעים בגלילה</title>"

html = SOURCE.read_text(encoding="utf-8")

for needle, label in ((FIXED, "approved-state form"), (TITLE_OLD, "title"), ("</style>", "</style>"), ("</body>", "</body>")):
    if html.count(needle) != 1:
        raise SystemExit(f"expected exactly one {label} in {SOURCE.name}, found {html.count(needle)}")

# Every selector the script relies on must still be in the approved markup.
for marker, count in (
    ('<section class="hero">', 1), ('<div class="shapes"', 1), ('<section class="mid">', 1), ('<div class="type ', 4),
    ('<section class="band', 2), ('<p class="demo">', 1), ('<div class="cap ', 6), ('<div class="rows card">', 1),
    ('<div class="row">', 4), ("<details", 6),
):
    if html.count(marker) != count:
        raise SystemExit(f"expected {count} x {marker!r}, found {html.count(marker)}")

html = html.replace(FIXED, SWITCHER)
html = html.replace(TITLE_OLD, TITLE_NEW)
html = html.replace("</style>", CSS + "</style>")
html = html.replace("</body>", JS + "</body>")

OUTPUT.write_text(html, encoding="utf-8")
print(f"wrote {OUTPUT} ({len(html):,} bytes)")
