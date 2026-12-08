"""Builds app-mockups.html: the mockup round for feature 015 (specs/015-app-redesign/spec.md,
FR-001 to FR-004). One self-contained HTML file with every key app screen in the Plum & Crimson
look, switchable in place (CSS :has() + radio inputs, no JavaScript).

Sources: src/app.css and src/screens_*.html. Tokens in the screen files:
  {{I:name}} / {{I:name:size}}   an icon
  {{HDR:<current>}}              the signed-in header with that item current
                                 (also: guest, loading, search, menu)
  {{CAL:week}} {{CAL:day}} {{CAL:phone}} {{MONTH}}   generated calendar grids
  {{PH}} {{PHG}} {{AGENDA}} {{MONTHM}}             phone header (signed-in, guest), agenda list, phone month

Run from anywhere:  python3 build_round5.py
"""

import base64
import pathlib
import re

HERE = pathlib.Path(__file__).resolve().parent
SRC = HERE / "src"
FONTS = HERE.parent / "round2" / "fonts"
OUTPUT = HERE / "app-mockups.html"

ICONS = {
    "people": '<circle cx="9" cy="8.5" r="3.5"/><path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5M16 5.2a3.5 3.5 0 010 6.600M18.5 14.800c1.700.800 2.700 2.500 3 5.200"/>',
    "search": '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.200-4.200"/>',
    "bell": '<path d="M6 16.500V11a6 6 0 0112 0v5.500l1.500 2h-15zM10 21h4"/>',
    "plus": '<path d="M12 5v14M5 12h14"/>',
    "left": '<path d="M14.500 5.500L8 12l6.500 6.500"/>',
    "right": '<path d="M9.500 5.500L16 12l-6.500 6.500"/>',
    "down": '<path d="M5.500 9.500L12 16l6.500-6.500"/>',
    "x": '<path d="M6 6l12 12M18 6L6 18"/>',
    "cal": '<rect x="3.500" y="5" width="17" height="15" rx="3"/><path d="M3.500 10h17M8 3v4M16 3v4"/>',
    "note": '<path d="M6 3h9l4 4v14H6zM14.500 3v4.500H19M9 12h7M9 16h5"/>',
    "pencil": '<path d="M4 20l1-4.500L16.500 4l3.500 3.500L8.500 19zM14 6.500l3.500 3.500"/>',
    "trash": '<path d="M4.500 7h15M9.500 7V4.500h5V7M6.500 7l1 13h9l1-13M10 11v5.500M14 11v5.500"/>',
    "upload": '<path d="M12 16V4.500M7.500 9L12 4.500 16.500 9M4.500 15.500V19h15v-3.500"/>',
    "clip": '<path d="M19 11.500l-7.300 7.300a4.200 4.200 0 01-6-6L13.500 5a2.800 2.800 0 014 4l-7.700 7.700a1.400 1.400 0 01-2-2l7-7"/>',
    "check": '<path d="M5 12.500l4.500 4.500L19 7.500"/>',
    "alert": '<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500v5.500M12 16.300v.2"/>',
    "info": '<circle cx="12" cy="12" r="8.500"/><path d="M12 11v5.500M12 7.700v.2"/>',
    "clock": '<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/>',
    "send": '<path d="M20 4L3.500 10.500l6.500 3 3 6.500zM10 13.500L20 4"/>',
    "history": '<path d="M4 12a8 8 0 108-8 8 8 0 00-6.200 3M4 4v3.500h3.500M12 8v4.500l3 1.800"/>',
    "spark": '<path d="M12 3l1.800 5.200L19 10l-5.200 1.800L12 17l-1.800-5.200L5 10l5.200-1.800zM19 16l.7 2.300L22 19l-2.300.7L19 22l-.7-2.300L16 19l2.300-.7z"/>',
    "menu": '<path d="M4 7h16M4 12h16M4 17h16"/>',
    "more": '<circle cx="5.500" cy="12" r="1.300"/><circle cx="12" cy="12" r="1.300"/><circle cx="18.500" cy="12" r="1.300"/>',
    "receipt": '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"/>',
    "chat": '<path d="M4.500 5.500h15v10.500h-8L7 19.500V16H4.500z"/>',
    "eye": '<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="2.800"/>',
    "download": '<path d="M12 4.500V16M7.500 11.500L12 16l4.500-4.500M4.500 19.500h15"/>',
    "cake": '<path d="M4.500 20v-7.500h15V20zM4.500 16c2.500 1.800 5 1.800 7.500 0s5-1.800 7.500 0M12 12.500V9M12 6.500v-2"/>',
    "refresh": '<path d="M19.500 12a7.500 7.500 0 11-2.200-5.300M19.500 4.500v4h-4"/>',
    "leaf": '<path d="M5 19c0-8 5-13 14-14 0 9-5 14-14 14zM5 19l7-7"/>',
    "pulse": '<path d="M3 12h4l2.500-6 4 12 2.500-6h5"/>',
    "home": '<path d="M4 11l8-6.500 8 6.500V20h-5.500v-5.500h-5V20H4z"/>',
    "out": '<path d="M14 4.500h5.500V10M19.500 4.500L11 13M17.500 13.500V19.500H4.500V6.500H10.500"/>',
    "signout": '<path d="M10 4.500H5.500v15H10M14.500 8l4 4-4 4M18.500 12h-9"/>',
    "user": '<circle cx="12" cy="8.500" r="3.800"/><path d="M4.500 20c.8-4 3.700-6 7.500-6s6.700 2 7.500 6"/>',
    "gear": '<circle cx="12" cy="12" r="3"/><path d="M12 3.500v2.300M12 18.200v2.300M3.500 12h2.300M18.200 12h2.300M6 6l1.600 1.600M16.400 16.400L18 18M18 6l-1.600 1.600M7.600 16.400L6 18"/>',
    "file": '<path d="M6.500 3.500h8l4 4v13h-12zM14 3.500V8h4.500"/>',
    "image": '<rect x="3.500" y="5" width="17" height="14" rx="2.500"/><circle cx="9" cy="10" r="1.600"/><path d="M4.500 17.500l4.500-4 3.500 3 3-2.500 4 3.500"/>',
}


def icon(name: str, size: int = 18, stroke: float = 1.8) -> str:
    return (
        f'<svg class="ic" width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" '
        f'stroke-width="{stroke}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{ICONS[name]}</svg>'
    )


LOGO = f'<a class="logo" href="#"><i>{icon("people", 17, 2)}</i>קליניקה</a>'
NAV = [
    ("dashboard", "לוח בקרה"),
    ("calendar", "לוח שנה"),
    ("patients", "מטופלים"),
    ("types", "סוגי טיפול"),
    ("reminders", "תזכורות"),
    ("receipts", "קבלות"),
]


# In-mock navigation: header items are labels for the screen radios, so the mockup can be clicked through.
TARGET = {"dashboard": "s-dash", "calendar": "s-cal", "patients": "s-pts", "types": "s-types", "reminders": "s-soon", "receipts": "s-soon"}


def header(current: str) -> str:
    if current == "guest":
        return (
            f'<div class="hdr">{LOGO}<nav class="glinks" aria-label="ניווט ראשי"><a class="on" href="#">בית</a>'
            '<a href="#">יכולות</a><a href="#">אבטחה ופרטיות</a><a href="#">שאלות נפוצות</a>'
            '<span class="lang"><span class="on">עברית</span><span>English</span></span><label for="s-auth">כניסה</label></nav>'
            '<a class="cta" href="#">פתחו חשבון</a></div>'
        )
    state = current
    if current in ("loading", "search", "menu"):
        current = "patients" if current != "loading" else "calendar"
    links = "".join(
        f'<label for="{TARGET[key]}"{" class=on" if key == current else ""}>{label}</label>' for key, label in NAV
    )
    lang = '<span class="lang"><span class="on">עברית</span><span>English</span></span>'
    if state == "loading":
        end = f'<div class="end">{lang}</div>'
    else:
        search = f'<div class="search">{icon("search", 17)}חיפוש מטופל…</div>'
        menu = ""
        if state == "search":
            search = (
                f'<div class="search open">{icon("search", 17)}לוי<div class="pop" style="min-width:300px">'
                '<a class="res mi hov" href="#" style="height:auto"><span class="av sm t3">יל</span><span>יעל לוי<small class="num">054-555-014</small></span></a>'
                '<a class="res" href="#"><span class="av sm t1">אל</span><span>אורי לוין<small class="num">052-555-017</small></span></a>'
                '</div></div>'
            )
        if state == "menu":
            menu = (
                '<div class="pop"><div class="who num" style="text-align:end">noa@clinic.example</div><hr>'
                f'<a class="mi" href="#">{icon("user", 17)}פרופיל</a><a class="mi hov" href="#">{icon("gear", 17)}הגדרות</a><hr>'
                f'<a class="mi danger" href="#">{icon("signout", 17)}יציאה</a></div>'
            )
        end = (
            f'<div class="end">{search}<button class="ibtn" aria-label="התראות">{icon("bell", 20)}<span class="dot"></span></button>'
            f'{lang}<span style="position:relative"><button class="me" aria-label="תפריט משתמש">נל</button>{menu}</span></div>'
        )
    return f'<div class="hdr">{LOGO}<nav class="anav" aria-label="ניווט ראשי">{links}</nav>{end}</div>'


# ---------- calendar data: week of 29 Nov - 5 Dec 2026, today = Tuesday 1 Dec ----------
TYPES = {"a": ("t1", "דיקור", 45), "c": ("t2", "כוסות רוח", 30), "t": ("t3", "טווינא", 60), "h": ("t4", "צמחי מרפא", 20)}
DAYS = [("יום א׳", 29), ("יום ב׳", 30), ("יום ג׳", 1), ("יום ד׳", 2), ("יום ה׳", 3), ("יום ו׳", 4), ("שבת", 5)]
TODAY = 2
EVENTS = [
    (0, 9.0, "a", "שרה מזרחי", "done"), (0, 10.5, "c", "אבי שושן", "done"), (0, 13.0, "t", "תמר גולן", "done"), (0, 16.0, "t", "הילה סבג", "noshow"),
    (1, 9.5, "a", "רחל אדלר", "done"), (1, 11.5, "h", "נועם ברק", "done"), (1, 14.0, "a", "מיכל אהרוני", "done"),
    (2, 9.0, "a", "שרה מזרחי", "done"), (2, 10.0, "c", "דניאל כץ", "done"), (2, 11.0, "a", "רחל אדלר", "conf"), (2, 12.25, "t", "יעל לוי", "conf"),
    (2, 14.0, "h", "נועם ברק", "sched"), (2, 15.0, "a", "מיכל אהרוני", "conf"), (2, 16.5, "t", "תמר גולן", "sched"),
    (3, 10.0, "a", "עידו פרץ", "conf"), (3, 12.0, "t", "הילה סבג", "sched"), (3, 15.5, "c", "אבי שושן", "sched"), (3, 17.0, "h", "ליאת מור", "sched"),
    (4, 9.0, "h", "ליאת מור", "sched"), (4, 11.0, "c", "דניאל כץ", "conf"), (4, 13.5, "a", "שרה מזרחי", "sched"), (4, 16.25, "a", "עידו פרץ", "sched"),
    (5, 9.0, "t", "תמר גולן", "sched"), (5, 10.5, "a", "רחל אדלר", "sched"),
]


def hhmm(value: float) -> str:
    return f"{int(value)}:{int(round((value % 1) * 60)):02d}"


def event(start: float, kind: str, name: str, status: str, selected: bool) -> str:
    tint, label, minutes = TYPES[kind]
    span = f'<span class="num">{hhmm(start)}–{hhmm(start + minutes / 60)}</span>'
    dot = f'<i class="st {status}"></i>'
    sel = " sel" if selected else ""
    style = f'style="--s:{start};--d:{minutes}"'
    if minutes < 30:  # owner's rule: under 30 minutes, no time range and no status dot
        return f'<div class="ev tiny one {tint}{sel}" {style}><b>{name}</b><span class="m">{label}</span></div>'
    if minutes < 45:
        return f'<div class="ev one {tint}{sel}" {style}><b>{name}</b><span class="m">{span}{dot}</span></div>'
    return f'<div class="ev {tint}{sel}" {style}><b>{name}</b><span class="m"><span class="lab">{label} ·</span>{span}{dot}</span></div>'


def cal_grid(day_indexes: list[int]) -> str:
    out = [f'<div class="grid" style="--n:{len(day_indexes)}"><div class="gh" style="border-inline-start:0"></div>']
    for index in day_indexes:
        name, number = DAYS[index]
        out.append(f'<div class="gh{" today" if index == TODAY else ""}"><small>{name}</small><b class="num">{number}</b></div>')
    out.append('<div class="gt">' + "".join(f'<span class="num" style="--h:{h}">{h:02d}:00</span>' for h in range(8, 18)) + "</div>")
    for index in day_indexes:
        cls = "gc" + (" today" if index == TODAY else "") + (" off" if index == 6 else "")
        blocks = "".join(event(s, k, n, st, index == TODAY and n == "יעל לוי") for d, s, k, n, st in EVENTS if d == index)
        now = '<div class="nowl" style="--s:11.9"></div>' if index == TODAY else ""
        lines = "".join(f'<i class="hl" style="--h:{h}"></i>' for h in range(1, 10))
        out.append(f'<div class="{cls}">{lines}{blocks}{now}</div>')
    out.append("</div>")
    return "".join(out)


def month_grid() -> str:
    names = ["א׳", "ב׳", "ג׳", "ד׳", "ה׳", "ו׳", "ש׳"]
    out = ['<div class="month">'] + [f'<div class="mh">{n}</div>' for n in names]
    samples = [("t1", "שרה מזרחי", "9:00"), ("t2", "דניאל כץ", "10:00"), ("t3", "יעל לוי", "12:15"), ("t4", "נועם ברק", "14:00"), ("t1", "רחל אדלר", "11:00"), ("t3", "תמר גולן", "16:30")]
    counts = [4, 3, 7, 4, 4, 2, 0]
    # December 2026 starts on a Tuesday: the first row begins on Sunday 29 Nov.
    numbers = [29, 30] + list(range(1, 32)) + [1, 2]
    for cell in range(35):
        outside = cell < 2 or cell >= 33
        number = numbers[cell]
        count = max(0, counts[cell % 7] - (cell // 7) % 2)
        chips = "".join(
            f'<div class="chip {t}"><b>{n}</b><span class="num">{tm}</span></div>' for t, n, tm in (samples[(cell + i) % 6] for i in range(min(count, 3)))
        )
        more = f'<div class="more">ועוד {count - 3}</div>' if count > 3 else ""
        cls = "mc" + (" out" if outside else "") + (" today" if cell == 2 else "")
        out.append(f'<div class="{cls}"><b class="num">{number}</b>{chips}{more}</div>')
    out.append("</div>")
    return "".join(out)


def phone_header(kind: str) -> str:
    logo = f'<a class="logo" href="#"><i>{icon("people", 15, 2)}</i>קליניקה</a>'
    menu = f'<button class="mbtn" aria-label="פתיחת תפריט">{icon("menu", 22)}</button>'
    if kind == "guest":
        return f'<div class="hdr">{logo}<a class="cta" href="#">פתחו חשבון</a>{menu}</div>'
    return f'<div class="hdr">{logo}<span class="me">נל</span>{menu}</div>'


def agenda() -> str:
    titles = {1: "יום ב׳, 30 בנובמבר", 2: "היום · יום ג׳, 1 בדצמבר", 3: "יום ד׳, 2 בדצמבר"}
    out = []
    for index in (2, 3):
        out.append(f'<div class="aday{" today" if index == TODAY else ""}">{titles[index]}</div>')
        for day, start, kind, name, status in EVENTS:
            if day != index:
                continue
            tint, label, minutes = TYPES[kind]
            out.append(
                f'<div class="arow2 {tint}"><span class="tm num">{hhmm(start)}<br>{hhmm(start + minutes / 60)}</span>'
                f'<span><b>{name}</b><span class="k">{label} · {minutes} דקות</span></span><i class="st {status}"></i></div>'
            )
    return "".join(out)


def month_phone() -> str:
    names = ["א׳", "ב׳", "ג׳", "ד׳", "ה׳", "ו׳", "ש׳"]
    numbers = [29, 30] + list(range(1, 32)) + [1, 2]
    tints = ["t1", "t3", "t2", "t4"]
    counts = [3, 2, 4, 3, 3, 1, 0]
    out = ['<div class="mm">'] + [f'<div class="mh">{n}</div>' for n in names]
    for cell in range(35):
        cls = "md" + (" out" if cell < 2 or cell >= 33 else "") + (" today sel" if cell == 2 else "")
        count = max(0, counts[cell % 7] - (cell // 7) % 2)
        dots = "".join(f'<i class="{tints[(cell + i) % 4]}"></i>' for i in range(min(count, 3)))
        out.append(f'<div class="{cls}"><b class="num">{numbers[cell]}</b><span>{dots}</span></div>')
    out.append("</div>")
    return "".join(out)


def font_face(file_name: str, unicode_range: str) -> str:
    data = base64.b64encode((FONTS / file_name).read_bytes()).decode()
    return (
        "@font-face{font-family:'Rubik';font-style:normal;font-weight:400 800;font-display:swap;"
        f"src:url(data:font/woff2;base64,{data}) format('woff2');unicode-range:{unicode_range}}}"
    )


def expand(html: str) -> str:
    html = re.sub(r"\{\{I:([a-z]+)(?::(\d+))?\}\}", lambda m: icon(m.group(1), int(m.group(2) or 18)), html)
    html = re.sub(r"\{\{HDR:([a-z]+)\}\}", lambda m: header(m.group(1)), html)
    html = html.replace("{{CAL:week}}", cal_grid(list(range(7))))
    html = html.replace("{{CAL:day}}", cal_grid([TODAY]))
    html = html.replace("{{CAL:phone}}", cal_grid([1, 2, 3]))
    html = html.replace("{{MONTH}}", month_grid())
    html = html.replace("{{PH}}", phone_header("app")).replace("{{PHG}}", phone_header("guest"))
    html = html.replace("{{AGENDA}}", agenda()).replace("{{MONTHM}}", month_phone())
    return html


def build() -> None:
    fonts = font_face("rubik-hebrew.woff2", "U+0307-0308,U+0590-05FF,U+200C-2010,U+20AA,U+25CC,U+FB1D-FB4F") + font_face(
        "rubik-latin.woff2",
        "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD",
    )
    css = (SRC / "app.css").read_text(encoding="utf-8")
    body = "".join(expand(path.read_text(encoding="utf-8")) for path in sorted(SRC.glob("screens_*.html")))
    leftover = re.findall(r"\{\{[^}]*\}\}", body)
    if leftover:
        raise SystemExit(f"unexpanded tokens: {sorted(set(leftover))}")
    OUTPUT.write_text(
        '<!doctype html>\n<html lang="he" dir="rtl">\n<head>\n<meta charset="utf-8">\n'
        '<meta name="viewport" content="width=device-width,initial-scale=1">\n'
        "<title>קליניקה · מסכי האפליקציה (סבב 5)</title>\n"
        f"<style>\n{fonts}\n{css}</style>\n</head>\n<body>\n{body}\n</body>\n</html>\n",
        encoding="utf-8",
    )
    print(f"wrote {OUTPUT} ({OUTPUT.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    build()
