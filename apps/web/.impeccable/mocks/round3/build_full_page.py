"""Builds full-page-sections.html: the approved round2/b4-plum-hero.html ("Slanted") extended with
the sections the approved mockup does not cover: capabilities overview, security & privacy, FAQ
and a footer. Two layouts of the new sections are switchable in place (A · Cards, B · Lists).

Run from anywhere:  python3 build_full_page.py
"""

import pathlib

HERE = pathlib.Path(__file__).resolve().parent
SOURCE = HERE.parent / "round2" / "b4-plum-hero.html"
OUTPUT = HERE / "full-page-sections.html"


def icon(path: str, size: int = 22, stroke: float = 1.7) -> str:
    return (
        f'<svg class="ic" width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" '
        f'stroke-width="{stroke}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{path}</svg>'
    )


I_CALENDAR = '<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>'
I_PEOPLE = '<circle cx="9" cy="8.5" r="3.5"/><path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.500s5.900 1.900 6.500 5.500M16 5.200a3.500 3.500 0 010 6.600M18.500 14.800c1.700.800 2.700 2.500 3 5.200"/>'
I_NOTE = '<path d="M6 3h9l4 4v14H6zM14.500 3v4.500H19M9 12h7M9 16h5"/>'
I_BELL = '<path d="M6 16.500V11a6 6 0 0112 0v5.500l1.500 2h-15zM10 21h4"/>'
I_RECEIPT = '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"/>'
I_SPARK = '<path d="M12 3l1.800 5.200L19 10l-5.200 1.800L12 17l-1.800-5.200L5 10l5.200-1.800zM19 16l.700 2.300L22 19l-2.300.700L19 22l-.700-2.300L16 19l2.300-.700z"/>'
I_WALL = '<rect x="3.5" y="4" width="7" height="16" rx="2"/><rect x="13.500" y="4" width="7" height="16" rx="2"/>'
I_LOCK = '<rect x="5" y="10.500" width="14" height="10" rx="2.500"/><path d="M8 10.500V8a4 4 0 018 0v2.500"/>'
I_LINK = '<path d="M10 14a4 4 0 005.700 0l3-3a4 4 0 00-5.700-5.700l-1 1M14 10a4 4 0 00-5.700 0l-3 3a4 4 0 005.700 5.700l1-1"/>'
I_SHIELD = '<path d="M12 3l7.500 3v5.500c0 4.500-3 8-7.500 9.500-4.500-1.500-7.500-5-7.500-9.500V6zM9 12l2.200 2.200L15.500 10"/>'
I_PLUS = '<path d="M12 5v14M5 12h14"/>'

CAPS = [
    ("t1", I_CALENDAR, "יומן תורים", "גוררים תור כדי להזיז אותו, קובעים סדרת טיפולים חוזרת, והמערכת לא נותנת לקבוע שני תורים על אותה שעה."),
    ("t2", I_PEOPLE, "תיקי מטופלים", "פרטי קשר, סיבת הפנייה, היסטוריית הטיפולים ומסמכים מצורפים. חיפוש מטופל לפי שם מכל מקום במערכת."),
    ("t3", I_NOTE, "סיכומי טיפול", "סיכום מסודר לכל טיפול, במבנה SOAP. הסיכום הקודם פתוח מולכם כשהמטופל חוזר."),
    ("t1", I_BELL, "תזכורות בוואטסאפ", "תזכורת יוצאת למטופל לפני התור. הוא מאשר בהודעה, והאישור מסומן ביומן."),
    ("t4", I_RECEIPT, "קבלות", "מפיקים קבלה בסוף הטיפול ושולחים אותה למטופל."),
    ("t3", I_SPARK, "עוזר AI", "שואלים בעברית, למשל ״מה עשינו בטיפול האחרון של יעל?״, ומקבלים תשובה מתוך הסיכומים שכתבתם. העוזר קורא בלבד."),
]

SAFE = [
    (I_WALL, "הקליניקה שלכם מופרדת", "המידע שלכם מופרד מזה של כל קליניקה אחרת במערכת."),
    (I_LOCK, "כניסה מוגנת", "הסיסמה נשמרת מוצפנת, והחשבון ננעל אחרי כמה ניסיונות כניסה שגויים. אפשר גם להיכנס עם חשבון Google."),
    (I_LINK, "מסמכים בקישור זמני", "מסמך מצורף נפתח בקישור שפג תוך זמן קצר, וכל צפייה או הורדה נרשמת."),
    (I_SHIELD, "חיבור מוצפן", "כל מה שעובר בין הדפדפן שלכם למערכת מוצפן בדרך."),
]

FAQ = [
    ("למי המערכת מתאימה?", "למטפלים עצמאיים ברפואה סינית: דיקור, כוסות רוח, טווינא וצמחי מרפא. היא בנויה לקליניקה של מטפל אחד, בלי מזכירות."),
    ("צריך להתקין משהו?", "לא. המערכת עובדת בדפדפן, בלי התקנה ובלי עדכונים."),
    ("המערכת בעברית?", "כן. עברית היא שפת ברירת המחדל, כולל כתיבה מימין לשמאל. יש גם ממשק באנגלית."),
    ("איך המטופלים מקבלים תזכורות?", "בהודעת וואטסאפ לפני התור. המטופל מאשר הגעה בהודעה חוזרת, והאישור מסומן ביומן."),
    ("מה עוזר ה־AI יודע לעשות?", "הוא עונה על שאלות מתוך סיכומי הטיפול ותיקי המטופלים שלכם, למשל מה היה בטיפול האחרון של מטופל. הוא קורא בלבד ולא משנה דבר בתיקים."),
    ("מי רואה את המידע של המטופלים שלי?", "רק אתם. המידע של כל קליניקה מופרד, וכל צפייה או הורדה של מסמך מצורף נרשמת."),
]

CAPS_HEAD = "כל היכולות, בקצרה"
CAPS_LEAD = "<b>מה שקליניקה של מטפל אחד צריכה, ולא יותר.</b> נכנסים, קובעים תורים ועובדים."
SAFE_HEAD = "שומרים על המידע של המטופלים שלכם"
SAFE_LEAD = "<b>תיק מטופל הוא מידע רפואי רגיש.</b> ככה המערכת שומרת עליו, בלי שתצטרכו להגדיר דבר."
SAFE_LINK = '<a class="more" href="#">למדיניות הפרטיות המלאה</a>'
FAQ_HEAD = "שאלות נפוצות"

caps_cards = "".join(
    f'<div class="cap {tone}"><i>{icon(path)}</i><h3>{title}</h3><p>{text}</p></div>' for tone, path, title, text in CAPS
)
caps_rows = "".join(
    f'<div class="row {tone}"><i>{icon(path)}</i><div><h3>{title}</h3><p>{text}</p></div></div>'
    for tone, path, title, text in CAPS
)
safe_rows = "".join(
    f'<div class="row"><i>{icon(path, 20)}</i><div><h3>{title}</h3><p>{text}</p></div></div>' for path, title, text in SAFE
)
safe_cols = "".join(f'<div class="col"><i>{icon(path)}</i><h3>{title}</h3><p>{text}</p></div>' for path, title, text in SAFE)
faq_fold = "".join(
    f'<details{" open" if index == 0 else ""}><summary>{question}<span>{icon(I_PLUS, 18, 2)}</span></summary><p>{answer}</p></details>'
    for index, (question, answer) in enumerate(FAQ)
)
faq_open = "".join(f"<div><h3>{question}</h3><p>{answer}</p></div>" for question, answer in FAQ)

LOGO_GLYPH = icon(I_PEOPLE, 17, 2)

SECTIONS = f"""
<!-- ===== new sections: capabilities ===== -->
<section class="sec caps va" id="features">
  <span class="shape" style="left:0;top:0;width:430px;height:300px;background:var(--lavb);clip-path:polygon(0 0,100% 0,0 100%)"></span>
  <span class="shape" style="right:0;bottom:0;width:520px;height:250px;background:var(--yellow);clip-path:polygon(100% 0,100% 100%,0 100%)"></span>
  <div class="wrap">
    <h2>{CAPS_HEAD}</h2>
    <p class="lead">{CAPS_LEAD}</p>
    <div class="cap-grid">{caps_cards}</div>
  </div>
</section>
<section class="sec caps vb">
  <span class="shape" style="left:0;top:0;width:520px;height:100%;background:var(--lavb);clip-path:polygon(0 0,74% 0,100% 100%,0 100%)"></span>
  <span class="shape" style="left:0;bottom:0;width:300px;height:210px;background:var(--yellow);clip-path:polygon(0 0,100% 100%,0 100%)"></span>
  <div class="wrap split">
    <div>
      <h2>{CAPS_HEAD}</h2>
      <p class="lead">{CAPS_LEAD}</p>
      <a class="btn" href="#">פתחו חשבון</a>
    </div>
    <div class="rows card">{caps_rows}</div>
  </div>
</section>

<!-- ===== new sections: security & privacy ===== -->
<section class="sec safe va" id="security">
  <span class="shape" style="left:0;top:0;width:600px;height:100%;background:var(--mint);clip-path:polygon(0 0,78% 0,100% 100%,0 100%)"></span>
  <span class="shape" style="left:0;top:0;width:250px;height:170px;background:var(--pink);clip-path:polygon(0 0,100% 0,0 100%)"></span>
  <div class="wrap split">
    <div>
      <h2>{SAFE_HEAD}</h2>
      <p class="lead">{SAFE_LEAD}</p>
      {SAFE_LINK}
    </div>
    <div class="rows card">{safe_rows}</div>
  </div>
</section>
<section class="sec safe vb">
  <span class="shape" style="right:0;top:0;width:300px;height:180px;background:var(--pink);clip-path:polygon(30% 0,100% 0,100% 100%)"></span>
  <div class="wrap center">
    <h2>{SAFE_HEAD}</h2>
    <p class="lead">{SAFE_LEAD}</p>
    <div class="cols">{safe_cols}</div>
    {SAFE_LINK}
  </div>
</section>

<!-- ===== new sections: FAQ ===== -->
<section class="sec faq va" id="faq">
  <span class="shape" style="right:0;top:0;width:380px;height:260px;background:var(--lavb);clip-path:polygon(0 0,100% 0,100% 100%)"></span>
  <span class="shape" style="left:0;bottom:0;width:460px;height:230px;background:var(--mint);clip-path:polygon(0 0,100% 100%,0 100%)"></span>
  <div class="wrap center">
    <h2>{FAQ_HEAD}</h2>
    <div class="fold">{faq_fold}</div>
  </div>
</section>
<section class="sec faq vb">
  <span class="shape" style="left:0;top:0;width:340px;height:200px;background:var(--lavb);clip-path:polygon(0 0,100% 0,0 100%)"></span>
  <div class="wrap">
    <h2>{FAQ_HEAD}</h2>
    <div class="qa">{faq_open}</div>
  </div>
</section>

<!-- ===== footer ===== -->
<footer class="foot">
  <div class="wrap">
    <div class="foot-top">
      <a class="logo" href="#"><i>{LOGO_GLYPH}</i>קליניקה</a>
      <nav aria-label="ניווט תחתון"><a href="#features">יכולות</a><a href="#security">אבטחה ופרטיות</a><a href="#faq">שאלות נפוצות</a><a href="#">כניסה</a><a href="#">פתחו חשבון</a></nav>
      <span class="lang"><b>עברית</b><a href="#" lang="en">English</a></span>
    </div>
    <div class="foot-bot">
      <span>© <span class="num">2026</span> קליניקה. כל הזכויות שמורות.</span>
      <span class="legal"><a href="#">מדיניות פרטיות</a><a href="#">תנאי שימוש</a></span>
    </div>
  </div>
</footer>

<form class="pal" dir="ltr" lang="en" aria-label="New sections layout">
  <span>New sections</span>
  <input type="radio" name="v" id="v1" checked><label for="v1">A · Cards</label>
  <input type="radio" name="v" id="v2"><label for="v2">B · Lists</label>
  <input type="radio" name="arr" id="a1" checked hidden>
</form>
"""

CSS = """
/* ===== round 3: sections the approved mockup does not cover ===== */
html{scroll-behavior:smooth}
.va,.vb{display:none}
html:has(#v1:checked) .va,html:has(#v2:checked) .vb{display:block}
.sec{position:relative;overflow:hidden;padding:92px 0 100px}
.sec .wrap{position:relative}
.sec h2{font-size:38px;line-height:1.2}
.sec h3{color:var(--ink);font-weight:600;font-size:19px;line-height:1.3;letter-spacing:-.005em}
.sec .lead{margin-top:16px;font-size:17px;line-height:1.65}
.sec .lead b{color:var(--ink);font-weight:600}
.sec .center{text-align:center}
.sec .center .lead{width:720px;margin-inline:auto}
.sec .split{display:grid;grid-template-columns:1fr 560px;gap:90px;align-items:center}
.sec .split h2{font-size:34px;line-height:1.22}
.sec .split .btn{margin-top:28px}
.sec a.more{display:inline-block;margin-top:20px;color:var(--accent-ink);text-decoration:underline;text-underline-offset:4px;font-size:16px}
.sec i{flex:none;font-style:normal;width:44px;height:44px;border-radius:10px;display:grid;place-items:center;background:var(--tb,var(--accent-soft));color:var(--tf,var(--accent-ink))}
.card{background:#fff;border-radius:10px;box-shadow:0 0 0 1px rgba(17,24,39,.05),0 2px 4px rgba(17,24,39,.04),0 18px 40px -18px rgba(17,24,39,.22)}

.caps{background:var(--ice)}
.caps.va{text-align:center}
.caps.va .lead{width:720px;margin-inline:auto}
.cap-grid{margin-top:46px;display:grid;grid-template-columns:repeat(3,1fr);gap:22px;text-align:start}
.cap{background:#fff;border-radius:6px;padding:26px 26px 28px;box-shadow:0 0 0 1px rgba(17,24,39,.05),0 2px 4px rgba(17,24,39,.04)}
.cap h3{margin-top:18px}
.cap p{margin-top:8px;font-size:15.5px;line-height:1.6}

.rows{padding:8px 30px}
.rows .row{display:grid;grid-template-columns:44px 1fr;gap:18px;padding:20px 0;align-items:start}
.rows .row+.row{border-top:1px solid var(--hair)}
.rows .row p{margin-top:5px;font-size:15.5px;line-height:1.6}

.safe{background:#fff}
.safe .cols{margin-top:50px;display:grid;grid-template-columns:repeat(4,1fr);gap:36px;text-align:start}
.safe .col h3{margin-top:18px}
.safe .col p{margin-top:8px;font-size:15.5px;line-height:1.6}
.safe.vb a.more{margin-top:40px}

.faq{background:var(--ice)}
.fold{width:820px;margin:44px auto 0;display:grid;gap:12px;text-align:start}
.fold details{background:#fff;border-radius:6px;box-shadow:0 0 0 1px rgba(17,24,39,.05),0 2px 4px rgba(17,24,39,.04)}
.fold summary{list-style:none;display:flex;align-items:center;gap:16px;padding:20px 24px;font-size:18px;font-weight:600;color:var(--ink);cursor:pointer}
.fold summary::-webkit-details-marker{display:none}
.fold summary span{margin-inline-start:auto;color:var(--accent-ink);transition:transform .2s cubic-bezier(.2,.8,.2,1)}
.fold details[open] summary span{transform:rotate(45deg)}
.fold summary:focus-visible{outline:2px solid var(--accent);outline-offset:3px;border-radius:6px}
.fold details p{padding:0 24px 22px;font-size:16px;line-height:1.65;max-width:680px}
.qa{margin-top:44px;display:grid;grid-template-columns:1fr 1fr;gap:0 80px}
.qa>div{padding:26px 0;border-top:1px solid rgba(58,37,64,.16)}
.qa p{margin-top:8px;font-size:16px;line-height:1.65}

.demo{padding:22px 0 56px}
.foot{padding:44px 0 34px;font-size:15.5px}
.foot-top{display:flex;align-items:center;gap:40px}
.foot nav{display:flex;gap:30px;margin-inline-start:auto}
.foot .lang{display:flex;gap:14px;align-items:center}
.foot .lang b{font-weight:600}
.foot-bot{margin-top:30px;padding-top:22px;display:flex;justify-content:space-between;font-size:14px}
.foot .legal{display:flex;gap:26px}
.foot a:hover{text-decoration:underline;text-underline-offset:4px}
/* A: plum footer */
html:has(#v1:checked) .foot{background:var(--ink);color:#E9E2EC}
html:has(#v1:checked) .foot .logo{color:#fff}
html:has(#v1:checked) .foot .logo i{background:#fff;color:var(--ink)}
html:has(#v1:checked) .foot .lang b{color:#fff}
html:has(#v1:checked) .foot-bot{border-top:1px solid rgba(255,255,255,.16);color:#CFC4D4}
/* B: white footer */
html:has(#v2:checked) .foot{background:#fff;color:var(--accent-ink);box-shadow:0 -1px 0 var(--hair)}
html:has(#v2:checked) .foot .lang b{color:var(--ink)}
html:has(#v2:checked) .foot-bot{border-top:1px solid var(--hair);color:var(--quiet)}
html:has(#v2:checked) .foot .legal{color:var(--accent-ink)}
"""


def replace_once(text: str, old: str, new: str) -> str:
    if text.count(old) != 1:
        raise SystemExit(f"expected exactly one match for: {old[:70]!r} (found {text.count(old)})")
    return text.replace(old, new)


html = SOURCE.read_text()
html = replace_once(html, "<title>B · סגול וארגמן, פתיח</title>", "<title>קליניקה · עמוד מלא עם המקטעים החדשים</title>")
html = replace_once(html, "</style>", CSS + "</style>")

# Navigation and hero links now have real destinations on the page.
html = replace_once(
    html,
    '<a class="on" href="#">בית</a><a href="#">יכולות</a><a href="#">אבטחה ופרטיות</a><a href="#">שאלות נפוצות</a>',
    '<a class="on" href="#">בית</a><a href="#features">יכולות</a><a href="#security">אבטחה ופרטיות</a><a href="#faq">שאלות נפוצות</a>',
)
html = replace_once(html, '<a class="btn line" href="#">לכל היכולות</a>', '<a class="btn line" href="#features">לכל היכולות</a>')

# The two "learn more" links have no destination, so they are left out.
html = replace_once(html, '      <a class="more" href="#">איך נראה תיק מטופל</a>\n', "")
html = replace_once(html, '      <a class="more" href="#">איך עובדות התזכורות</a>\n', "")

# Replace the hero-arrangement switcher with the new sections, footer and their switcher.
start = html.index('<form class="pal"')
end = html.index("</form>", start) + len("</form>")
html = html[:start] + SECTIONS.strip() + html[end:]

OUTPUT.write_text(html)
print(f"wrote {OUTPUT} ({len(html):,} bytes)")
