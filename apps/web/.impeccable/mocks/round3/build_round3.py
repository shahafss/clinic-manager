"""Builds phone-hero-options.html: the approved Plum & Crimson hero (round2/b4-plum-hero.html,
"Slanted") at phone width, with three switchable treatments of the weekly calendar.

Run from anywhere:  python3 build_round3.py
Fonts are copied from the round2 mockup so the file is self-contained.
"""

import pathlib
import re

HERE = pathlib.Path(__file__).resolve().parent
SOURCE = HERE.parent / "round2" / "b4-plum-hero.html"
OUTPUT = HERE / "phone-hero-options.html"

FONT_FACES = "\n".join(re.findall(r"@font-face\s*\{[^}]*\}", SOURCE.read_text()))

DAYS = [
    ("יום א׳", "29", False, [
        ("t1", 9, 45, "שרה מזרחי", "דיקור"),
        ("t2", 10.5, 30, "אבי שושן", ""),
        ("t3", 13, 60, "תמר גולן", "טווינא"),
        ("t3", 16, 60, "הילה סבג", "טווינא"),
    ]),
    ("יום ב׳", "30", False, [
        ("t1", 9.5, 60, "רחל אדלר", "דיקור"),
        ("t4", 11.5, 30, "נועם ברק", ""),
        ("t1", 14, 45, "מיכל אהרוני", "דיקור"),
    ]),
    ("יום ג׳", "1", True, [
        ("t1", 9, 45, "שרה מזרחי", "דיקור"),
        ("t2", 10, 30, "דניאל כץ", ""),
        ("t1", 11, 60, "רחל אדלר", "דיקור"),
        ("t3 now", 12.25, 45, "יעל לוי", "טווינא"),
        ("t4", 14, 30, "נועם ברק", ""),
        ("t1", 15, 45, "מיכל אהרוני", "דיקור"),
        ("t3", 17, 45, "תמר גולן", "טווינא"),
    ]),
    ("יום ד׳", "2", False, [
        ("t1", 10, 45, "עידו פרץ", "דיקור"),
        ("t3", 12, 60, "הילה סבג", "טווינא"),
        ("t2", 15.5, 30, "אבי שושן", ""),
        ("t4", 17.25, 30, "ליאת מור", ""),
    ]),
    ("יום ה׳", "3", False, [
        ("t4", 9, 30, "ליאת מור", ""),
        ("t2", 11, 45, "דניאל כץ", "כוסות רוח"),
        ("t1", 13.5, 60, "שרה מזרחי", "דיקור"),
        ("t1", 16.5, 60, "עידו פרץ", "דיקור"),
    ]),
]

ICON_PLUS = '<svg class="ic" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>'
ICON_CHAT = '<svg class="ic" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v11H10l-5 4v-4H4z"/></svg>'
ICON_CHEVRON = '<svg class="ic" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>'
ICON_LOGO = '<svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8.5" r="3.5"/><path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.500s5.900 1.900 6.500 5.500M16 5.200a3.500 3.500 0 010 6.600M18.500 14.800c1.700.800 2.700 2.500 3 5.200"/></svg>'
ICON_MENU = '<svg class="ic" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>'
ICON_SWIPE = '<svg class="ic" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h16M8 8l-4 4 4 4M16 8l4 4-4 4"/></svg>'


def fmt(value: float) -> str:
    return f"{value:g}"


def week(day_indexes: list[int], first_hour: int, rows: int) -> str:
    last_hour = first_hour + rows
    heads = ['<div class="wk-h wk-g"></div>']
    columns = []
    for index in day_indexes:
        label, number, today, events = DAYS[index]
        heads.append(
            f'<div class="wk-h{" today" if today else ""}"><span>{label}</span><b class="num">{number}</b></div>'
        )
        cells = []
        for kind, start, minutes, name, treatment in events:
            if start + minutes / 60 > last_hour:
                continue
            sub = f"<span>{treatment}</span>" if treatment else ""
            cells.append(
                f'<div class="ev {kind}" style="--s:{fmt(start)};--d:{minutes}"><b>{name}</b>{sub}</div>'
            )
        columns.append(f'<div class="wk-d">{"".join(cells)}</div>')
    gutter = "".join(f'<span class="num">{hour:02d}:00</span>' for hour in range(first_hour, last_hour))
    return (
        f'<div class="week" style="--rows:{rows};--cols:{len(day_indexes)}">'
        + "".join(heads)
        + f'<div class="wk-g">{gutter}</div>'
        + "".join(columns)
        + "</div>"
    )


def app(title: str, day_indexes: list[int], rows: int, show_views: bool) -> str:
    views = '<span class="seg"><i>יום</i><i class="on">שבוע</i><i>חודש</i></span>' if show_views else ""
    return (
        '<div class="app ui surface">'
        '<div class="app-bar"><span class="app-logo"><i></i>קליניקה</span><span class="app-user">נל</span></div>'
        f'<div class="app-tools"><b>{title}</b>{views}<span class="app-new">{ICON_PLUS}תור חדש</span></div>'
        + week(day_indexes, 9, rows)
        + "</div>"
    )


CHIP_NEXT = (
    '<div class="chip ui surface"><span class="av t3">יל</span>'
    "<span><b>יעל לוי</b><small>הבאה בתור · טווינא, 12:15</small></span>"
    f"{ICON_CHEVRON}</div>"
)
CHIP_REMINDER = (
    f'<div class="rem ui surface"><span class="wa">{ICON_CHAT}</span>'
    "<span><b>תזכורת בוואטסאפ</b><span>יעל, מזכירים: טווינא מחר ב־12:15.</span></span></div>"
)

FULL_WEEK = app("29 בנוב׳ – 3 בדצמ׳ 2026", [0, 1, 2, 3, 4], 9, True)
THREE_DAYS = app("30 בנוב׳ – 2 בדצמ׳", [1, 2, 3], 8, False)

CSS = """
:root{--font:"Rubik",system-ui,sans-serif;--ink:#3A2540;--body:#3B3640;--accent:#0C7C88;--accent-ink:#0A6470;--accent-soft:#D9F0F2;--cta:#C22450;--ice:#E4F1F5;--mint:#9BDCC6;--lavb:#D8D2F2;--yellow:#F8E496;--pink:#F7BBD1;--hair:#E7E9EC;--quiet:#6A6470}
*{box-sizing:border-box;margin:0;padding:0}
html{background:#ECEDEF}
body{font-family:var(--font);color:var(--body);font-size:16px;line-height:1.5;-webkit-font-smoothing:antialiased;padding:28px 16px 120px}
a{color:inherit;text-decoration:none}
.ic{flex:none;display:block}
.num{font-variant-numeric:tabular-nums;direction:ltr;unicode-bidi:isolate}

/* ---------- presentation chrome (not part of the design) ---------- */
.note{max-width:560px;margin:0 auto 22px;text-align:center;font-size:14px;line-height:1.55;color:#4B5259}
.note h1{font-size:15px;font-weight:600;color:#16181B;margin-bottom:6px}
.note p{display:none}
html:has(#o1:checked) .n1,html:has(#o2:checked) .n2,html:has(#o3:checked) .n3{display:block}
.phone{width:390px;margin:0 auto;background:#fff;border-radius:30px;overflow:hidden;box-shadow:0 0 0 1px rgba(17,24,39,.08),0 30px 60px -30px rgba(17,24,39,.4)}
.pal{position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:50;display:flex;align-items:center;gap:4px;padding:7px 8px 7px 18px;border-radius:999px;background:#16181B;color:#fff;font:500 13.5px/1 var(--font);box-shadow:0 2px 6px rgba(0,0,0,.2),0 18px 40px -14px rgba(0,0,0,.55);white-space:nowrap}
.pal>span{color:#B8BDC2;margin-right:8px}
.pal input{position:absolute;opacity:0;pointer-events:none}
.pal label{display:flex;align-items:center;height:36px;padding:0 14px;border-radius:999px;cursor:pointer;transition:background-color .15s,color .15s}
.pal label:hover{background:rgba(255,255,255,.14)}
.pal input:checked+label{background:#fff;color:#16181B}
.pal input:focus-visible+label{outline:2px solid #fff;outline-offset:2px}
@media (max-width:430px){
  html{background:#fff}
  body{padding:0 0 96px}
  .note{padding:14px 16px 0;margin-bottom:14px}
  .phone{width:100%;border-radius:0;box-shadow:none}
  .pal>span{display:none}
  .pal{padding-left:8px}
}

/* ---------- page: nav ---------- */
.nav{height:60px;display:flex;align-items:center;gap:10px;padding:0 16px;box-shadow:0 1px 0 var(--hair);position:relative;z-index:2}
.logo{display:flex;align-items:center;gap:8px;font-size:23px;font-weight:500;color:var(--accent);letter-spacing:-.01em}
.logo i{width:26px;height:26px;border-radius:50%;background:var(--accent);display:grid;place-items:center;color:#fff}
.btn{display:inline-flex;align-items:center;height:46px;padding:0 22px;border-radius:6px;font-size:15.5px;font-weight:500;background:var(--cta);color:#fff}
.btn.line{background:#fff;color:var(--cta);box-shadow:inset 0 0 0 1.5px var(--cta)}
.nav .btn{margin-inline-start:auto;height:38px;padding:0 14px;font-size:14.5px}
.menu{width:40px;height:40px;display:grid;place-items:center;color:var(--accent-ink);margin-inline-end:-8px}

/* ---------- page: hero ---------- */
h1,h2{color:var(--ink);font-weight:700;letter-spacing:-.012em;text-wrap:balance}
.hero{position:relative;display:flow-root;background:var(--ice);padding:36px 16px 0}
.hero h1{font-size:34px;line-height:1.14}
.hero p{margin-top:14px;font-size:16px;line-height:1.62}
.hero p b{color:var(--ink);font-weight:600}
.hero .btn{margin-top:22px}
.copy{position:relative;z-index:1}
.shapes{position:absolute;inset:0;overflow:hidden;pointer-events:none}
.shapes>*{position:absolute;left:0;width:100%;display:block}
.shapes .edge{bottom:calc(var(--shape-h) - 130px);height:130px}
.shapes .fill{bottom:0;height:calc(var(--shape-h) - 130px);background:var(--lavb)}
.shapes .corner{bottom:0;height:170px}
.f-l{fill:var(--lavb)}.f-m{fill:var(--mint)}.f-y{fill:var(--yellow)}
.art{position:relative;z-index:1;margin-top:34px;margin-bottom:-40px;display:none}
html:has(#o1:checked) .o1,html:has(#o2:checked) .o2,html:has(#o3:checked) .o3{display:block}
html:has(#o1:checked) .hero{--shape-h:522px}
html:has(#o2:checked) .hero{--shape-h:325px}
html:has(#o3:checked) .hero{--shape-h:590px}

/* A: cropped export, three days at full size */
.o1 .float{position:absolute;inset-inline-end:-6px;bottom:-22px;width:246px}
.o1{margin-bottom:-62px}
html:has(#o1:checked) .mid{padding-top:112px}

/* B: the desktop image, shrunk to fit */
.o2 .scaled{position:relative;width:716px;height:566px;zoom:.5}
.o2 .scaled>*{position:absolute}

/* C: full week at full size inside a frame that scrolls sideways */
.o3 .frame{margin-inline:-16px;padding:4px 16px 18px;overflow-x:auto;scrollbar-width:thin;scrollbar-color:rgba(58,37,64,.35) transparent}
.o3 .frame .app{width:640px}
.o3{margin-bottom:-58px}
.o3 .hint{position:absolute;inset-inline-start:0;bottom:-36px;display:flex;align-items:center;gap:6px;font-size:13px;color:var(--quiet)}
html:has(#o3:checked) .mid{padding-top:142px}

/* ---------- page: next section, to show the overlap ---------- */
.mid{padding:88px 16px 44px;text-align:center}
.mid h2{font-size:28px;line-height:1.2}
.mid p{margin-top:12px;font-size:16px;line-height:1.62}
.mid p b{color:var(--ink);font-weight:600}
.types{margin-top:28px;display:grid;grid-template-columns:1fr 1fr;gap:12px}
.type{border:1.5px solid var(--tf);border-radius:6px;overflow:hidden;background:#fff}
.type b{display:block;padding:10px 0;background:var(--tb);color:var(--tf);font-size:16px;font-weight:600}
.type span{display:block;padding:13px 0 3px;font-size:14.5px}
.type em{display:block;padding:0 0 13px;font-style:normal;font-weight:600;color:var(--cta);font-size:14.5px}
.mid small{display:block;margin-top:16px;font-size:13.5px;font-style:italic;color:var(--quiet)}

/* ---------- product UI kit, copied from the approved mockup ---------- */
.ui{font-size:12px;line-height:1.35;color:#1B1F23;text-align:start}
.surface{background:#fff;border-radius:14px;box-shadow:0 0 0 1px rgba(17,24,39,.05),0 2px 4px rgba(17,24,39,.04),0 18px 40px -18px rgba(17,24,39,.22)}
.t1{--tb:#D9F2E9;--tf:#0C5A4B}.t2{--tb:#DDEAFB;--tf:#1B4B86}.t3{--tb:#E8E1FB;--tf:#4A2F9E}.t4{--tb:#FBEBD2;--tf:#7F4708}
.av{flex:none;width:34px;height:34px;border-radius:9px;display:grid;place-items:center;font-weight:600;font-size:12px;background:var(--tb,#E9ECEF);color:var(--tf,#33383D)}
.app{overflow:hidden;border-radius:14px}
.app-bar{height:44px;display:flex;align-items:center;gap:14px;padding:0 16px;border-bottom:1px solid #ECEEF0}
.app-logo{display:flex;align-items:center;gap:7px;font-weight:700;font-size:13px}
.app-logo i{width:16px;height:16px;border-radius:5px;background:var(--accent)}
.app-user{margin-inline-start:auto;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;background:#1B1F23;color:#fff;font-size:10px;font-weight:600}
.app-tools{height:48px;display:flex;align-items:center;gap:12px;padding:0 16px}
.app-tools b{font-size:13.5px;font-weight:600}
.seg{display:flex;padding:2px;border-radius:8px;background:#F1F2F4;margin-inline-start:auto}
.seg i{font-style:normal;padding:4px 11px;border-radius:6px;font-size:11px;color:#5B6269}
.seg i.on{background:#fff;color:#1B1F23;font-weight:600;box-shadow:0 1px 2px rgba(17,24,39,.12)}
.app-new{display:flex;align-items:center;gap:5px;height:28px;padding:0 11px;border-radius:8px;background:var(--accent);color:#fff;font-weight:600;font-size:11.5px}
.app-tools b+.app-new{margin-inline-start:auto}
.week{display:grid;grid-template-columns:46px repeat(var(--cols,5),1fr);border-top:1px solid #ECEEF0}
.wk-h{height:42px;display:flex;flex-direction:column;justify-content:center;padding:0 10px;border-inline-start:1px solid #ECEEF0;border-bottom:1px solid #ECEEF0;font-size:10.5px;color:#6B7279}
.wk-h b{font-size:13px;color:#1B1F23;font-weight:600}
.wk-h.today{background:var(--accent-soft)}
.wk-h.today b{color:var(--accent-ink)}
.wk-h.today span{color:#3F474D}
.wk-g{border-bottom:0}
.wk-g span{display:block;height:46px;padding:4px 8px 0;font-size:9.5px;color:#666D74;text-align:end}
.wk-d{position:relative;height:calc(var(--rows,8) * 46px);border-inline-start:1px solid #ECEEF0;background:repeating-linear-gradient(#fff 0 45px,#F0F1F3 45px 46px)}
.ev{position:absolute;inset-inline:4px;top:calc((var(--s) - 9) * 46px + 1px);height:calc(var(--d) / 60 * 46px - 3px);padding:4px 7px;border-radius:7px;background:var(--tb);color:var(--tf);overflow:hidden;display:flex;flex-direction:column;justify-content:center}
.ev b{font-size:10.5px;font-weight:600;white-space:nowrap}
.ev span{font-size:9.5px;opacity:.85;white-space:nowrap}
.ev.now{box-shadow:0 0 0 1.5px var(--tf),0 8px 16px -8px rgba(17,24,39,.35)}
.chip{display:flex;align-items:center;gap:10px;padding:10px 12px}
.chip b{display:block;font-size:12.5px;font-weight:600}
.chip small{font-size:10px;color:#6B7279}
.chip .ic{margin-inline-start:auto;color:#666D74}
.rem{display:flex;gap:10px;padding:12px}
.rem .wa{flex:none;width:38px;height:38px;border-radius:10px;display:grid;place-items:center;background:#E3F6E8;color:#1B7A3E}
.rem b{display:block;font-size:12px;font-weight:600}
.rem span{font-size:10.5px;color:#5B6269}
"""

HTML = f"""<!doctype html>
<html lang="he" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Phone hero · calendar options</title>
<style>
{FONT_FACES}
{CSS}
</style>
</head>
<body>

<div class="note" dir="ltr" lang="en">
  <h1>Hero on a phone (390px wide): three ways to show the weekly calendar</h1>
  <p class="n1"><b>A · Cropped phone version.</b> A second export showing three days at full size. Names stay readable. One extra image to produce.</p>
  <p class="n2"><b>B · Shrink the whole image.</b> The desktop image at half size. It reads as a calendar, but the names are too small to read.</p>
  <p class="n3"><b>C · Swipe inside a frame.</b> The full week at full size; the visitor swipes it sideways (here: drag the scrollbar or two-finger swipe). Part of the week is always hidden.</p>
</div>

<div class="phone">
  <div class="nav">
    <a class="logo" href="#"><i>{ICON_LOGO}</i>קליניקה</a>
    <a class="btn" href="#">פתחו חשבון</a>
    <span class="menu" aria-label="תפריט">{ICON_MENU}</span>
  </div>

  <section class="hero">
    <div class="shapes" aria-hidden="true">
      <svg class="edge" viewBox="0 0 390 130" preserveAspectRatio="none">
        <polygon class="f-l" points="0,0 390,66 390,130 0,130"/>
        <polygon class="f-y" points="0,20 112,39 92,112 0,98"/>
      </svg>
      <div class="fill"></div>
      <svg class="corner" viewBox="0 0 390 170" preserveAspectRatio="none">
        <polygon class="f-m" points="0,56 236,0 204,170 0,170"/>
      </svg>
    </div>
    <div class="copy">
      <h1>אתם מטפלים.<br>אנחנו על כל השאר.</h1>
      <p><b>מערכת ניהול למטפלי רפואה סינית עצמאיים.</b> יומן תורים, תיקי מטופלים, סיכומי טיפול, תזכורות בוואטסאפ וקבלות, מסודרים במקום אחד ובעברית.</p>
      <a class="btn line" href="#">לכל היכולות</a>
    </div>

    <div class="art o1">
      {THREE_DAYS}
      <div class="float">{CHIP_REMINDER}</div>
    </div>

    <div class="art o2">
      <div class="scaled">
        <div style="left:38px;top:0;width:640px">{FULL_WEEK}</div>
        <div style="left:480px;top:300px;width:236px">{CHIP_NEXT}</div>
        <div style="left:0;top:354px;width:250px">{CHIP_REMINDER}</div>
      </div>
    </div>

    <div class="art o3">
      <div class="frame">{FULL_WEEK}</div>
      <span class="hint">{ICON_SWIPE}החליקו כדי לראות את כל השבוע</span>
    </div>
  </section>

  <section class="mid">
    <h2>סוגי הטיפול שלכם, בצבעים שלכם</h2>
    <p><b>מגדירים פעם אחת שם, משך וצבע לכל טיפול.</b> מאותו רגע היומן כולו נקרא במבט אחד, וקביעת תור חדש לוקחת שתי לחיצות.</p>
    <div class="types">
      <div class="type t1"><b>דיקור</b><span>טיפול המשך</span><em>45 דקות</em></div>
      <div class="type t2"><b>כוסות רוח</b><span>טיפול קצר</span><em>30 דקות</em></div>
      <div class="type t3"><b>טווינא</b><span>טיפול מלא</span><em>60 דקות</em></div>
      <div class="type t4"><b>צמחי מרפא</b><span>התאמת פורמולה</span><em>30 דקות</em></div>
    </div>
    <small>אלה דוגמאות. את השמות, המשכים והצבעים קובעים אתם.</small>
  </section>
</div>

<form class="pal" dir="ltr" lang="en">
  <span>Calendar on phone</span>
  <input type="radio" name="o" id="o1" checked><label for="o1">A · Cropped</label>
  <input type="radio" name="o" id="o2"><label for="o2">B · Shrunk</label>
  <input type="radio" name="o" id="o3"><label for="o3">C · Swipe</label>
</form>

</body>
</html>
"""

OUTPUT.write_text(HTML)
print(f"wrote {OUTPUT} ({len(HTML):,} bytes)")
