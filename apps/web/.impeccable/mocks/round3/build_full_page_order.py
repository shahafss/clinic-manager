"""Builds full-page-order.html from full-page-sections.html: layout "A · Cards" only (approved),
with a switcher for the order of the page sections.

Run from anywhere:  python3 build_full_page_order.py   (after build_full_page.py)
"""

import pathlib
import re

HERE = pathlib.Path(__file__).resolve().parent
SOURCE = HERE / "full-page-sections.html"
OUTPUT = HERE / "full-page-order.html"

CSS = """
/* ===== section order options ===== */
body{display:flex;flex-direction:column}
body>*{order:10}
.nav{order:0}.hero{order:1}.foot{order:20}

/* 1 · as in the approved mockup: types, record, reminders */
.mid{order:2}.band{order:3}.band.flip{order:4}.demo{order:5}.caps{order:6}.safe{order:7}.faq{order:8}

/* 2 · reminders, record, types */
html:has(#s2:checked) .band.flip{order:2}
html:has(#s2:checked) .band{order:3}
html:has(#s2:checked) .band.flip{order:2}
html:has(#s2:checked) .demo{order:4}
html:has(#s2:checked) .mid{order:5;padding-top:36px}

/* 3 · record, reminders, types. The two bands swap ground and side so the page still alternates. */
html:has(#s3:checked) .band{order:2;background:#fff !important}
html:has(#s3:checked) .band.flip{order:3;background:var(--ice) !important}
html:has(#s3:checked) .demo{order:4}
html:has(#s3:checked) .mid{order:5;padding-top:36px}
html:has(#s3:checked) .band .wrap{grid-template-columns:500px 1fr}
html:has(#s3:checked) .band .wrap>.art{order:-1}
html:has(#s3:checked) .band.flip .wrap{grid-template-columns:1fr 500px}
html:has(#s3:checked) .band.flip .wrap>.art{order:2}
html:has(#s3:checked) .band .shape{left:auto !important;right:0 !important;clip-path:polygon(0 0,100% 0,100% 100%,38% 100%) !important}
html:has(#s3:checked) .band.flip .shape{right:auto !important;left:0 !important;clip-path:polygon(0 0,78% 0,100% 100%,0 100%) !important}
html:has(#s3:checked) .band.flip .shape+.shape{clip-path:polygon(0 0,70% 0,0 100%) !important}
"""

SWITCHER = """<form class="pal" dir="ltr" lang="en" aria-label="Section order">
  <span>Section order</span>
  <input type="radio" name="s" id="s1"><label for="s1">1 · Types, record, reminders</label>
  <input type="radio" name="s" id="s2" checked><label for="s2">2 · Reminders, record, types</label>
  <input type="radio" name="s" id="s3"><label for="s3">3 · Record, reminders, types</label>
  <input type="radio" name="v" id="v1" checked hidden>
  <input type="radio" name="arr" id="a1" checked hidden>
</form>"""

html = SOURCE.read_text()

html, removed = re.subn(r'<section class="sec \w+ vb">.*?</section>\n', "", html, flags=re.DOTALL)
if removed != 3:
    raise SystemExit(f"expected to remove 3 layout-B sections, removed {removed}")

start = html.index('<form class="pal"')
end = html.index("</form>", start) + len("</form>")
html = html[:start] + SWITCHER + html[end:]

if html.count("</style>") != 1:
    raise SystemExit("expected exactly one </style>")
html = html.replace("</style>", CSS + "</style>")
html = html.replace(
    "<title>קליניקה · עמוד מלא עם המקטעים החדשים</title>", "<title>קליניקה · סדר המקטעים</title>"
)

OUTPUT.write_text(html)
print(f"wrote {OUTPUT} ({len(html):,} bytes)")

# The owner approved layout A with order 3 (record, reminders, types) on 2026-12-02.
# homepage-approved.html is that single state with no switcher: the reference for the spec.
APPROVED = HERE / "homepage-approved.html"
FIXED = """<form hidden>
  <input type="radio" name="s" id="s3" checked>
  <input type="radio" name="v" id="v1" checked>
  <input type="radio" name="arr" id="a1" checked>
</form>"""
approved = html.replace(SWITCHER, FIXED)
approved = approved.replace("<title>קליניקה · סדר המקטעים</title>", "<title>קליניקה · עמוד הבית (מאושר)</title>")
approved = approved.replace("</style>", "body{padding-bottom:0}\n</style>")
APPROVED.write_text(approved)
print(f"wrote {APPROVED} ({len(approved):,} bytes)")
