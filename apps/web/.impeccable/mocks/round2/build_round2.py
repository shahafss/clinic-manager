import base64, os, re, urllib.request

SCR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "fonts")
OUT = os.path.dirname(os.path.abspath(__file__))
os.makedirs(OUT, exist_ok=True)


def font_css(name):
    css = open(f"{SCR}/{name}.css").read()
    out = []
    for sub, blk in re.findall(r"/\* ([\w-]+) \*/\s*(@font-face \{.*?\})", css, flags=re.S):
        if sub not in ("hebrew", "latin"):
            continue
        url = re.search(r"url\((https[^)]+)\)", blk).group(1)
        fn = f"{SCR}/{name}-{sub}.woff2"
        if not os.path.exists(fn):
            urllib.request.urlretrieve(url, fn)
        b64 = base64.b64encode(open(fn, "rb").read()).decode()
        out.append(blk.replace(url, f"data:font/woff2;base64,{b64}"))
    return "\n".join(out)


ICON = {
    "cal": '<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    "users": '<circle cx="9" cy="8.5" r="3.5"/><path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.900 1.900 6.500 5.500M16 5.200a3.500 3.500 0 010 6.600M18.500 14.800c1.700.800 2.700 2.500 3 5.200"/>',
    "bell": '<path d="M6 16.500V11a6 6 0 0112 0v5.500l1.500 2h-15zM10 21h4"/>',
    "receipt": '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"/>',
    "spark": '<path d="M12 3l1.800 5.200L19 10l-5.200 1.800L12 17l-1.800-5.200L5 10l5.200-1.800zM19 16l.700 2.300L22 19l-2.300.700L19 22l-.700-2.300L16 19l2.300-.700z"/>',
    "note": '<path d="M6 3h9l4 4v14H6zM14.500 3v4.500H19M9 12h7M9 16h5"/>',
    "chat": '<path d="M4 5h16v11H10l-5 4v-4H4z"/>',
    "leaf": '<path d="M5 19c0-9 5-14 15-14 0 10-5 15-14 14zM5 19c3-4 6-7 10-9"/>',
    "tag": '<path d="M3.500 12V4.500H11l9.500 9.500-7.500 7.500zM8 8.500h.010"/>',
    "search": '<circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/>',
    "plus": '<path d="M12 5v14M5 12h14"/>',
    "chev": '<path d="M6 9l6 6 6-6"/>',
    "check": '<path d="M5 12.500l4.500 4.500L19 7"/>',
    "arrow": '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    "dots": '<circle cx="6" cy="12" r="1.200"/><circle cx="12" cy="12" r="1.200"/><circle cx="18" cy="12" r="1.200"/>',
    "lock": '<rect x="5" y="10.500" width="14" height="10" rx="2.500"/><path d="M8 10.500V8a4 4 0 018 0v2.500"/>',
}


def ic(name, size=16, sw=1.7):
    return (f'<svg class="ic" width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" '
            f'stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{ICON[name]}</svg>')


KIT = r"""
*{box-sizing:border-box;margin:0;padding:0}
html{zoom:tan(atan2(100vw,1440px));background:var(--page)}
body{width:1440px;font-family:var(--font);color:var(--ink);background:var(--page);overflow-x:hidden;-webkit-font-smoothing:antialiased;font-size:16px;line-height:1.5}
::selection{background:var(--accent);color:#fff}
a{color:inherit;text-decoration:none}
a:focus-visible{outline:2px solid var(--accent);outline-offset:3px;border-radius:4px}
.ic{flex:none;display:block}
.num{font-variant-numeric:tabular-nums;direction:ltr;unicode-bidi:isolate}
.wrap{width:1240px;margin:0 auto}

/* ---------- product UI kit ---------- */
.ui{font-size:12px;line-height:1.35;color:#1B1F23;text-align:start}
.surface{background:#fff;border-radius:14px;box-shadow:0 0 0 1px rgba(17,24,39,.05),0 2px 4px rgba(17,24,39,.04),0 18px 40px -18px rgba(17,24,39,.22)}
.t1{--tb:#D9F2E9;--tf:#0C5A4B}.t2{--tb:#DDEAFB;--tf:#1B4B86}.t3{--tb:#E8E1FB;--tf:#4A2F9E}.t4{--tb:#FBEBD2;--tf:#7F4708}
.av{flex:none;width:34px;height:34px;border-radius:9px;display:grid;place-items:center;font-weight:600;font-size:12px;background:var(--tb,#E9ECEF);color:var(--tf,#33383D)}
.badge{display:inline-flex;align-items:center;height:18px;padding:0 7px;border-radius:5px;font-size:10px;font-weight:600;background:var(--tb,#E3F4EC);color:var(--tf,#0C5A4B)}
.wk-h.today span{color:#3F474D}

/* app window */
.app{overflow:hidden;border-radius:14px}
.app-bar{height:44px;display:flex;align-items:center;gap:14px;padding:0 16px;border-bottom:1px solid #ECEEF0}
.app-logo{display:flex;align-items:center;gap:7px;font-weight:700;font-size:13px}
.app-logo i{width:16px;height:16px;border-radius:5px;background:var(--accent)}
.app-search{display:flex;align-items:center;gap:7px;height:28px;width:230px;padding:0 10px;border-radius:8px;background:#F4F5F6;color:#5E656C;font-size:11.5px;margin-inline-start:18px}
.app-user{margin-inline-start:auto;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;background:#1B1F23;color:#fff;font-size:10px;font-weight:600}
.app-body{display:flex}
.app-side{flex:none;width:148px;padding:12px 10px;border-inline-end:1px solid #ECEEF0;display:grid;gap:2px;align-content:start}
.app-side span{display:flex;align-items:center;gap:9px;height:32px;padding:0 10px;border-radius:8px;color:#4B5259;font-weight:500}
.app-side span.on{background:var(--accent-soft);color:var(--accent-ink);font-weight:600}
.app-main{flex:1;min-width:0}
.app-tools{height:48px;display:flex;align-items:center;gap:12px;padding:0 16px}
.app-tools b{font-size:13.5px;font-weight:600}
.seg{display:flex;padding:2px;border-radius:8px;background:#F1F2F4;margin-inline-start:auto}
.seg i{font-style:normal;padding:4px 11px;border-radius:6px;font-size:11px;color:#5B6269}
.seg i.on{background:#fff;color:#1B1F23;font-weight:600;box-shadow:0 1px 2px rgba(17,24,39,.12)}
.app-new{display:flex;align-items:center;gap:5px;height:28px;padding:0 11px;border-radius:8px;background:var(--accent);color:#fff;font-weight:600;font-size:11.5px}
.week{display:grid;grid-template-columns:46px repeat(5,1fr);border-top:1px solid #ECEEF0}
.wk-h{height:42px;display:flex;flex-direction:column;justify-content:center;padding:0 10px;border-inline-start:1px solid #ECEEF0;border-bottom:1px solid #ECEEF0;font-size:10.5px;color:#6B7279}
.wk-h b{font-size:13px;color:#1B1F23;font-weight:600}
.wk-h.today b{color:var(--accent-ink)}
.wk-h.today{background:var(--accent-soft)}
.wk-g{border-bottom:0}
.wk-g span{display:block;height:46px;padding:4px 8px 0;font-size:9.5px;color:#666D74;text-align:end}
.wk-d{position:relative;height:calc(var(--rows,8) * 46px);border-inline-start:1px solid #ECEEF0;background:repeating-linear-gradient(#fff 0 45px,#F0F1F3 45px 46px)}
.ev{position:absolute;inset-inline:4px;top:calc((var(--s) - 9) * 46px + 1px);height:calc(var(--d) / 60 * 46px - 3px);padding:4px 7px;border-radius:7px;background:var(--tb);color:var(--tf);overflow:hidden;display:flex;flex-direction:column;justify-content:center}
.ev b{font-size:10.5px;font-weight:600;white-space:nowrap}
.ev span{font-size:9.5px;opacity:.85;white-space:nowrap}
.ev.now{box-shadow:0 0 0 1.5px var(--tf),0 8px 16px -8px rgba(17,24,39,.35)}
.app.compact .app-side,.app.compact .app-search{display:none}

/* day card */
.day{padding:14px 14px 16px}
.day-h{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px}
.day-h b{font-size:15px;font-weight:600}
.day-h span{display:flex;gap:5px}
.day-h i{width:22px;height:22px;border-radius:50%;border:1px solid #DDE0E3;display:grid;place-items:center;color:#6B7279}
.slot{display:grid;grid-template-columns:34px 1fr;gap:8px;margin-top:7px;align-items:start}
.slot time{font-size:9.5px;color:#666D74;padding-top:3px}
.slot div{border-radius:8px;padding:8px 10px;background:var(--tb);color:var(--tf);min-height:44px}
.slot div b{display:block;font-size:11px;font-weight:600}
.slot div span{font-size:10px;opacity:.85}
.slot.solid div{background:var(--accent);color:#fff}
.slot.free div{background:#fff;box-shadow:inset 0 0 0 1px #E3E6E9;min-height:34px;display:flex;justify-content:flex-end;align-items:center;color:#9AA0A6}

/* small cards */
.chip{display:flex;align-items:center;gap:10px;padding:10px 12px}
.chip b{display:block;font-size:12.5px;font-weight:600}
.chip small{font-size:10px;color:#6B7279}
.chip .ic{margin-inline-start:auto;color:#666D74}
.auto{padding:16px 14px 0;text-align:center}
.auto .bell{width:34px;height:34px;margin:0 auto 10px;border-radius:50%;display:grid;place-items:center;background:var(--accent-soft);color:var(--accent-ink)}
.auto p{font-size:12.5px;line-height:1.4}
.auto .more{margin:14px -14px 0;padding:10px 14px;display:flex;justify-content:space-between;align-items:center;background:var(--accent-soft);color:var(--accent-ink);font-weight:600;font-size:11.5px;border-radius:0 0 14px 14px}
.rem{display:flex;gap:10px;padding:12px}
.rem .wa{flex:none;width:38px;height:38px;border-radius:10px;display:grid;place-items:center;background:#E3F6E8;color:#1B7A3E}
.rem b{display:block;font-size:12px;font-weight:600}
.rem span{font-size:10.5px;color:#5B6269}
.rule{display:flex;align-items:center;gap:8px;height:36px;padding:0 10px;font-size:11.5px;font-weight:500}
.rule .ic{margin-inline-start:auto;color:#666D74}
.act{display:inline-flex;align-items:center;gap:10px;height:42px;padding:0 14px 0 16px;font-size:13px;font-weight:500;white-space:nowrap}
.act i{width:28px;height:28px;border-radius:8px;display:grid;place-items:center;background:var(--tb,var(--accent-soft));color:var(--tf,var(--accent-ink))}
.act.on{background:var(--lav,#E8E1FB);box-shadow:0 0 0 1.5px #B9A8F2,0 12px 24px -12px rgba(74,47,158,.45)}

/* patient record */
.rec{overflow:hidden}
.rec-bar{height:34px;display:flex;align-items:center;gap:12px;padding:0 12px;border-bottom:1px solid #ECEEF0;font-size:9.5px;color:#6B7279}
.rec-bar .app-logo{font-size:11px;color:#1B1F23}
.rec-bar .app-logo i{width:12px;height:12px;border-radius:4px}
.rec-bar .on{color:var(--accent-ink);font-weight:600}
.rec-body{display:grid;grid-template-columns:86px 1fr}
.rec-side{padding:10px 8px;border-inline-end:1px solid #ECEEF0;display:grid;gap:1px;align-content:start;font-size:9.5px;color:#5B6269}
.rec-side span{padding:5px 7px;border-radius:5px}
.rec-side span.on{background:var(--accent-soft);color:var(--accent-ink);font-weight:600}
.rec-main{padding:12px 14px 14px}
.rec-name{display:flex;align-items:center;gap:8px}
.rec-name b{font-size:15px;font-weight:600}
.rec-name small{font-size:9.5px;color:#6B7279;display:block}
.rec-name em{font-style:normal;margin-inline-start:auto;display:flex;gap:5px}
.rec-name em i{font-style:normal;height:20px;padding:0 8px;border-radius:5px;border:1px solid #DDE0E3;display:flex;align-items:center;gap:4px;font-size:9px;color:#33383D}
.rec-box{margin-top:10px;border:1px solid #ECEEF0;border-radius:8px;padding:8px 10px}
.rec-box .bh{display:block;font-size:9.5px;font-weight:600;margin-bottom:5px}
.rec-box dl{display:grid;grid-template-columns:74px 1fr;gap:3px 8px;font-size:9.5px}
.rec-box dt{color:#6B7279}
.rec-two{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.pts{display:flex;flex-wrap:wrap;gap:4px}
.pts i{font-style:normal;font-size:9px;padding:2px 6px;border-radius:4px;background:#F1F2F4;direction:ltr}

/* receipt + chat */
.rcpt{padding:14px;width:210px}
.rcpt .bh{display:block;font-size:11px;font-weight:600;text-align:center}
.rcpt small{display:block;text-align:center;font-size:9.5px;color:#6B7279;margin-bottom:10px}
.rcpt dl{display:grid;grid-template-columns:1fr auto;gap:5px;font-size:10.5px;padding:8px 0;border-block:1px dashed #D9DDE1}
.rcpt dd{font-weight:600}
.rcpt p{margin-top:10px;height:28px;border-radius:7px;background:var(--accent);color:#fff;display:grid;place-items:center;font-size:11px;font-weight:600}
.chatc{padding:14px;width:300px}
.chatc header{display:flex;align-items:center;gap:9px;padding-bottom:10px;border-bottom:1px solid #ECEEF0;margin-bottom:12px}
.chatc header b{font-size:12.5px;font-weight:600;display:block}
.chatc header small{font-size:10px;color:#565D63}
.bub{max-width:230px;padding:9px 11px;border-radius:12px;font-size:12px;line-height:1.45;margin-bottom:8px}
.bub.out{background:#DCF5E3;color:#123D22;border-end-start-radius:3px}
.bub.in{background:#F1F2F4;margin-inline-start:auto;border-end-end-radius:3px}
.bub time{display:block;font-size:9px;opacity:.82;margin-top:3px;text-align:end}
.stat{display:flex;align-items:center;gap:7px;margin-top:12px;padding:8px 10px;border-radius:8px;background:var(--accent-soft);color:var(--accent-ink);font-size:11px;font-weight:600}
"""

WEEK = [
    ("א׳", "29", [(9, 45, "שרה מזרחי", "דיקור", 1), (10.5, 30, "אבי שושן", "כוסות רוח", 2), (13, 60, "תמר גולן", "טווינא", 3)]),
    ("ב׳", "30", [(9.5, 60, "רחל אדלר", "דיקור", 1), (11.5, 30, "נועם ברק", "צמחי מרפא", 4), (14, 45, "מיכל אהרוני", "דיקור", 1)]),
    ("ג׳", "1", [(9, 45, "שרה מזרחי", "דיקור", 1), (10, 30, "דניאל כץ", "כוסות רוח", 2), (11, 60, "רחל אדלר", "דיקור", 1),
                 (12.25, 45, "יעל לוי", "טווינא", 3), (14, 30, "נועם ברק", "צמחי מרפא", 4), (15, 45, "מיכל אהרוני", "דיקור", 1)]),
    ("ד׳", "2", [(10, 45, "עידו פרץ", "דיקור", 1), (12, 60, "הילה סבג", "טווינא", 3), (15.5, 30, "אבי שושן", "כוסות רוח", 2)]),
    ("ה׳", "3", [(9, 30, "ליאת מור", "צמחי מרפא", 4), (11, 45, "דניאל כץ", "כוסות רוח", 2), (13.5, 60, "שרה מזרחי", "דיקור", 1)]),
]


EXTRA = {"29": [(16, 60, "הילה סבג", "טווינא", 3)], "1": [(17, 45, "תמר גולן", "טווינא", 3)], "2": [(17.25, 30, "ליאת מור", "צמחי מרפא", 4)], "3": [(16.5, 60, "עידו פרץ", "דיקור", 1)]}


def app(compact=False, rows=8):
    heads = '<div class="wk-h wk-g"></div>'
    cols = '<div class="wk-g">' + "".join(f'<span class="num">{h:02d}:00</span>' for h in range(9, 9 + rows)) + "</div>"
    for name, date, evs in WEEK:
        evs = evs + (EXTRA.get(date, []) if rows > 8 else [])
        today = " today" if date == "1" else ""
        heads += f'<div class="wk-h{today}"><span>יום {name}</span><b class="num">{date}</b></div>'
        cols += '<div class="wk-d">'
        for s, d, who, kind, t in evs:
            now = " now" if (date == "1" and s == 12.25) else ""
            sub = f"<span>{kind}</span>" if d > 30 else ""
            cols += f'<div class="ev t{t}{now}" style="--s:{s};--d:{d}"><b>{who}</b>{sub}</div>'
        cols += "</div>"
    side = "".join(
        f'<span class="{"on" if i == 0 else ""}">{ic(n, 15)}{label}</span>'
        for i, (n, label) in enumerate([("cal", "יומן"), ("users", "מטופלים"), ("tag", "סוגי טיפול"), ("bell", "תזכורות"), ("receipt", "קבלות"), ("spark", "עוזר AI")])
    )
    return f"""<div class="app ui surface{' compact' if compact else ''}">
  <div class="app-bar"><span class="app-logo"><i></i>קליניקה</span><span class="app-search">{ic('search', 13)}חיפוש מטופל…</span><span class="app-user">נל</span></div>
  <div class="app-body">
    <aside class="app-side">{side}</aside>
    <div class="app-main">
      <div class="app-tools"><b>29 בנוב׳ – 3 בדצמ׳ 2026</b><span class="seg"><i>יום</i><i class="on">שבוע</i><i>חודש</i></span><span class="app-new">{ic('plus', 13, 2.2)}תור חדש</span></div>
      <div class="week" style="--rows:{rows}">{heads}{cols}</div>
    </div>
  </div>
</div>"""


DAY = f"""<div class="day ui surface">
  <div class="day-h"><b>יום ג׳, 1 בדצמבר</b><span><i>{ic('chev', 11, 2)}</i></span></div>
  <div class="slot t1"><time class="num">09:00</time><div><b>שרה מזרחי · דיקור</b><span class="num">09:00 – 09:45</span></div></div>
  <div class="slot solid"><time class="num">10:00</time><div><b>דניאל כץ · כוסות רוח</b><span class="num">10:00 – 10:30</span></div></div>
  <div class="slot free"><time class="num">11:00</time><div>{ic('plus', 13, 2)}</div></div>
  <div class="slot t3"><time class="num">12:00</time><div><b>יעל לוי · טווינא</b><span class="num">12:15 – 13:00</span></div></div>
  <div class="slot free"><time class="num">13:00</time><div>{ic('plus', 13, 2)}</div></div>
</div>"""


def chip(initials, name, sub, t):
    return f'<div class="chip ui surface"><span class="av t{t}">{initials}</span><span><b>{name}</b><small>{sub}</small></span>{ic("chev", 14, 2)}</div>'


AUTO = f"""<div class="auto ui surface"><span class="bell">{ic('bell', 17)}</span><p>כשנקבע <b>תור חדש</b>,<br>שלחו תזכורת <b>למטופל</b></p><div class="more"><span>הוספה לתהליך</span>{ic('chev', 13, 2)}</div></div>"""
REM = f"""<div class="rem ui surface"><span class="wa">{ic('chat', 19)}</span><span><b>תזכורת בוואטסאפ</b><span>יעל, מזכירים: טווינא מחר ב־12:15.</span></span></div>"""


def rule(label):
    return f'<div class="rule ui surface"><span class="badge">פעיל</span>{label}{ic("dots", 14)}</div>'


REC = f"""<div class="rec ui surface">
  <div class="rec-bar"><span class="app-logo"><i></i>קליניקה</span><span>יומן</span><span class="on">מטופלים</span><span>תזכורות</span><span>קבלות</span></div>
  <div class="rec-body">
    <div class="rec-side"><span class="on">תקציר</span><span>טיפולים</span><span>סיכומי טיפול</span><span>מרשמי צמחים</span><span>מסמכים</span><span>קבלות</span></div>
    <div class="rec-main">
      <div class="rec-name"><span class="av t3">יל</span><span><b>לוי, יעל</b><small>בת 41 · מטופלת מאז מרץ 2025</small></span><em><i>{ic('note', 10)}סיכום</i><i>{ic('cal', 10)}תור</i></em></div>
      <div class="rec-box"><b class="bh">פרטים</b><dl><dt>טלפון</dt><dd class="num">054-555-014</dd><dt>סיבת פנייה</dt><dd>כאב בכתף ימין</dd><dt>סדרת טיפולים</dt><dd>טווינא, 4 מתוך 6</dd><dt>הטיפול הבא</dt><dd>היום, 12:15</dd></dl></div>
      <div class="rec-two">
        <div class="rec-box"><b class="bh">נקודות בטיפול האחרון</b><div class="pts"><i>LI4</i><i>LI11</i><i>GB21</i><i>SI9</i></div></div>
        <div class="rec-box"><b class="bh">אבחון</b><dl style="grid-template-columns:38px 1fr"><dt>לשון</dt><dd>חיוורת, חיפוי דק</dd><dt>דופק</dt><dd>מתוח</dd></dl></div>
      </div>
    </div>
  </div>
</div>"""

RCPT = """<div class="rcpt ui surface"><b class="bh">קבלה מס׳ <span class="num">0214</span></b><small>הקליניקה של נועה לביא</small><dl><dt>טווינא, 45 דק׳</dt><dd class="num">₪280</dd><dt>שולם</dt><dd>אשראי</dd></dl><p>נשלחה למטופלת</p></div>"""

CHAT = f"""<div class="chatc ui surface">
  <header><span class="av t3">יל</span><span><b>יעל לוי</b><small>וואטסאפ · תזכורת אוטומטית</small></span></header>
  <p class="bub out">היי יעל, מזכירים שנקבע לך טיפול טווינא מחר, יום ג׳, בשעה 12:15. מגיעה?<time class="num">18:02</time></p>
  <p class="bub in">כן, מגיעה. תודה!<time class="num">18:20</time></p>
  <div class="stat">{ic('check', 14, 2.4)}ההגעה אושרה והתור סומן ביומן</div>
</div>"""


def act(icon, label, t="", on=False):
    return f'<span class="act ui surface {t}{" on" if on else ""}"><i>{ic(icon, 15)}</i>{label}</span>'


def page(title, fonts, css, body):
    return f"""<!doctype html>
<html lang="he" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title>
<style>
{fonts}
{css}
{KIT}
</style>
</head>
<body>
{body}
</body>
</html>
"""


# =====================================================================
# A. Product in pieces (the Semble standard)
# =====================================================================
CSS_A = r"""
:root{--font:"Heebo",system-ui,sans-serif;--page:#fff;--ink:#0A0A0A;--muted:#55595E;--ground:#F4F3F0;--accent:#0F6E5F;--accent-ink:#0B5448;--accent-soft:#D6F0E7;--lav:#E8E1FB}
.hero{background:var(--ground);padding-bottom:72px}
.nav{height:84px;display:flex;align-items:center;gap:56px}
.logo{display:flex;align-items:center;gap:10px;font-size:27px;font-weight:600;letter-spacing:-.01em}
.logo i{width:32px;height:32px;border-radius:9px;background:var(--accent);display:grid;place-items:center;color:#fff}
.links{display:flex;gap:36px;font-size:15.5px}
.links a{display:flex;align-items:center;gap:5px}
.links a:hover{color:var(--accent)}
.nav-cta{margin-inline-start:auto;display:flex;gap:12px}
.btn{display:inline-flex;align-items:center;gap:9px;height:44px;padding:0 20px;border-radius:9px;font-size:15px;font-weight:600;background:var(--ink);color:#fff;transition:background .2s cubic-bezier(.2,.8,.2,1)}
.btn:hover{background:var(--accent)}
.btn.ghost{background:transparent;color:var(--ink);box-shadow:inset 0 0 0 1.5px var(--ink)}
.btn.ghost:hover{background:var(--ink);color:#fff}
.btn.lg{height:54px;padding:0 28px;font-size:16.5px;border-radius:10px}
h1{margin-top:44px;text-align:center;font-size:56px;line-height:1.14;font-weight:500;letter-spacing:-.015em;text-wrap:balance}
.stage{position:relative;height:468px;margin-top:22px}
.stage>*{position:absolute}
.stage svg.line{inset:0;width:1240px;height:468px}
.node{width:76px;height:76px;border-radius:50%;background:var(--accent);color:#fff;display:grid;place-items:center;box-shadow:0 0 0 8px rgba(15,110,95,.14),0 0 0 16px rgba(15,110,95,.07)}
.lede{width:760px;margin:26px auto 0;text-align:center;font-size:17.5px;line-height:1.6;color:#1F2225}
.cta{display:flex;justify-content:center;margin-top:30px}

.sec{padding:112px 0 0}
.sec h2{font-size:42px;line-height:1.16;font-weight:500;letter-spacing:-.012em;max-width:760px;text-wrap:balance}
.sec>.wrap>p{margin-top:18px;font-size:17px;line-height:1.6;max-width:640px;color:#1F2225}
.tabs{display:grid;grid-template-columns:repeat(3,1fr);margin-top:52px;box-shadow:inset 0 -3px 0 #ECEBE8}
.tabs span{padding:18px 0;text-align:center;font-size:16px;font-weight:600;color:#676B70}
.tabs span.on{color:var(--ink);box-shadow:inset 0 -3px 0 var(--accent)}
.panel{position:relative;margin-top:44px;border-radius:26px;background:var(--ground);padding:56px 60px 60px;display:grid;grid-template-columns:1fr 640px;gap:60px;align-items:center}
.panel h3{font-size:28px;line-height:1.25;font-weight:600;letter-spacing:-.008em}
.panel p{margin-top:16px;font-size:16.5px;line-height:1.6;color:#1F2225}
.panel a.more{display:inline-flex;margin-top:22px;font-weight:600;font-size:15.5px;text-decoration:underline;text-underline-offset:5px;color:var(--accent-ink)}
.shot{position:relative;align-self:start}
.shot .rcpt{position:absolute;bottom:-28px;inset-inline-end:-30px}
.demo{margin:18px 0 96px;font-size:13px;color:#6B6F74;text-align:center}
"""

LINE_A = """<svg class="line" viewBox="0 0 1240 468" fill="none" aria-hidden="true">
  <path d="M1150 42H56c-8 0-14 6-14 14v52" stroke="#B9BBB7" stroke-width="1.4"/>
  <path d="M866 42v32M606 42v32M282 42v44" stroke="#B9BBB7" stroke-width="1.4"/>
  <rect x="1016" y="37" width="26" height="10" rx="5" fill="#8FD9C4"/>
  <rect x="733" y="35" width="13" height="13" rx="2.500" transform="rotate(45 739.500 41.500)" fill="#0F6E5F"/>
  <rect x="434" y="37" width="26" height="10" rx="5" fill="#B9A8F2"/>
  <circle cx="42" cy="108" r="5" fill="#0F6E5F"/>
</svg>"""

BODY_A = f"""
<div class="hero">
  <div class="wrap">
    <header class="nav">
      <a class="logo" href="#"><i>{ic('cal', 18, 2)}</i>קליניקה</a>
      <nav class="links" aria-label="ניווט ראשי"><a href="#">המערכת {ic('chev', 14, 2)}</a><a href="#">למי זה מתאים {ic('chev', 14, 2)}</a><a href="#">שאלות נפוצות</a></nav>
      <div class="nav-cta"><a class="btn ghost" href="#">כניסה</a><a class="btn" href="#">פתחו חשבון</a></div>
    </header>

    <h1>ניהול קליניקה שלם<br>למטפלי רפואה סינית</h1>

    <div class="stage" aria-label="חלקי המערכת, להמחשה">
      {LINE_A}
      <span class="node" style="left:1112px;top:4px">{ic('cal', 30, 1.8)}</span>
      <div style="left:1012px;top:118px;width:228px">{chip('שמ', 'שרה מזרחי', 'מטופלת חוזרת · דיקור', 1)}</div>
      <div style="left:1012px;top:196px;width:228px">{chip('דכ', 'דניאל כץ', 'מטופל חדש · כוסות רוח', 2)}</div>
      <div style="left:744px;top:74px;width:252px">{DAY}</div>
      <div style="left:488px;top:74px;width:240px">{AUTO}</div>
      <div style="left:488px;top:232px;width:240px">{REM}</div>
      <div style="left:488px;top:318px;width:240px">{rule('תזכורת 24 שעות לפני')}</div>
      <div style="left:488px;top:362px;width:240px">{rule('אישור הגעה בהודעה')}</div>
      <div style="left:488px;top:406px;width:240px">{rule('קבלה אחרי הטיפול')}</div>
      <div style="left:104px;top:86px;width:368px">{REC}</div>
      <div style="left:0;top:132px">{act('note', 'סיכום טיפול', 't3', True)}</div>
      <div style="left:0;top:188px">{act('leaf', 'מרשם צמחים')}</div>
      <div style="left:0;top:244px">{act('receipt', 'הפקת קבלה')}</div>
      <div style="left:0;top:300px">{act('bell', 'תזכורת')}</div>
      <div style="left:0;top:356px">{act('spark', 'שאלו את העוזר')}</div>
    </div>

    <p class="lede">יומן תורים, תיקי מטופלים, סיכומי טיפול, תזכורות בוואטסאפ וקבלות. מערכת אחת שמחברת את כל מה שקורה סביב הטיפול, כדי שתוכלו להתרכז בטיפול עצמו.</p>
    <div class="cta"><a class="btn lg" href="#">ראו איך זה עובד</a></div>
  </div>
</div>

<section class="sec">
  <div class="wrap">
    <h2>הטיפול מורכב. הניהול שלו לא חייב להיות.</h2>
    <p>פחות זמן על יומן נייר, גיליונות והודעות, ויותר זמן עם מטופלים. היומן, התיקים והתזכורות מדברים זה עם זה, כך שכל פרט נרשם פעם אחת בלבד.</p>
    <div class="tabs" role="tablist"><span class="on" role="tab" aria-selected="true">יומן תורים</span><span role="tab">תיקי מטופלים</span><span role="tab">תזכורות וקבלות</span></div>
    <div class="panel">
      <div>
        <h3>יומן שנקרא במבט אחד</h3>
        <p>לכל סוג טיפול יש צבע ומשך משלו. גוררים תור כדי להזיז אותו, קובעים סדרת טיפולים שבועית בלחיצה, והמערכת לא נותנת לקבוע שני מטופלים על אותה שעה.</p>
        <a class="more" href="#">עוד על היומן</a>
      </div>
      <div class="shot">{app(True)}{RCPT}</div>
    </div>
    <p class="demo">המסכים מוצגים עם נתוני הדגמה. השמות אינם של מטופלים אמיתיים.</p>
  </div>
</section>
"""

# =====================================================================
# B. Pastel bands (the Cliniko standard)
# =====================================================================
CSS_B = r"""
:root{--font:"Rubik",system-ui,sans-serif;--page:#fff;--ink:#3A2540;--body:#3B3640;--accent:#0C7C88;--accent-ink:#0A6470;--accent-soft:#D9F0F2;--cta:#C22450;--ice:#E4F1F5;--mint:#9BDCC6;--lavb:#D8D2F2;--yellow:#F8E496;--pink:#F7BBD1}
body{color:var(--body)}
.nav{height:78px;display:flex;align-items:center;gap:30px;box-shadow:0 1px 0 var(--hair)}
.nav .wrap{display:flex;align-items:center;gap:30px}
.logo{display:flex;align-items:center;gap:9px;font-size:28px;font-weight:500;color:var(--accent);letter-spacing:-.01em}
.logo i{width:30px;height:30px;border-radius:50%;background:var(--accent);display:grid;place-items:center;color:#fff}
.links{margin-inline-start:auto;display:flex;align-items:center;gap:30px;font-size:15.5px;color:var(--accent-ink)}
.links a{padding:28px 0 26px;border-bottom:2px solid transparent}
.links a.on,.links a:hover{border-bottom-color:var(--accent)}
.btn{display:inline-flex;align-items:center;height:46px;padding:0 22px;border-radius:6px;font-size:15.5px;font-weight:500;background:var(--cta);color:#fff;transition:background .2s cubic-bezier(.2,.8,.2,1)}
.btn:hover{background:var(--cta-hover)}
.btn.line{background:#fff;color:var(--cta);box-shadow:inset 0 0 0 1.5px var(--cta)}
.btn.line:hover{background:var(--cta);color:#fff}
h1,h2{color:var(--ink);font-weight:700;letter-spacing:-.012em;text-wrap:balance}
.hero{position:relative;height:560px;background:var(--ice);overflow:hidden}
.hero .wrap{position:relative;height:100%;display:grid;grid-template-columns:480px 1fr;gap:70px;align-items:center}
.hero h1{font-size:52px;line-height:1.12}
.hero p{margin-top:22px;font-size:17px;line-height:1.65}
.hero p b{color:var(--ink);font-weight:600}
.hero .btn{margin-top:28px}
.shape{position:absolute;pointer-events:none}
.art{position:relative;height:100%}
.art>*{position:absolute}

.mid{padding:84px 0 92px;text-align:center}
.mid h2{font-size:38px;line-height:1.2}
.mid p{width:720px;margin:16px auto 0;font-size:17px;line-height:1.65}
.mid p b{color:var(--ink);font-weight:600}
.types{margin-top:44px;display:grid;grid-template-columns:repeat(4,1fr);gap:22px}
.type{border:1.5px solid var(--tf);border-radius:6px;overflow:hidden;background:#fff}
.type b{display:block;padding:11px 0;background:var(--tb);color:var(--tf);font-size:17px;font-weight:600}
.type span{display:block;padding:16px 0 4px;font-size:15px}
.type em{display:block;padding:0 0 16px;font-style:normal;font-weight:600;color:var(--cta);font-size:15px}
.mid small{display:block;margin-top:18px;font-size:14px;font-style:italic;color:var(--quiet)}

.band{position:relative;height:440px;overflow:hidden}
.band .wrap{position:relative;height:100%;display:grid;grid-template-columns:1fr 500px;gap:90px;align-items:center}
.band.flip .wrap{grid-template-columns:500px 1fr}
.band h2{font-size:34px;line-height:1.22}
.band p{margin-top:16px;font-size:16.5px;line-height:1.65}
.band p b{color:var(--ink);font-weight:600}
.band a.more{display:inline-block;margin-top:20px;color:var(--accent-ink);text-decoration:underline;text-underline-offset:4px;font-size:16px}
.band .art{display:grid;place-items:center}
.band .art>*{position:relative}
.demo{padding:22px 0 60px;font-size:13px;color:var(--quiet);text-align:center}
/* ---------- palettes ---------- */
:root{--cta-hover:#9E1A3F;--hair:#E7E9EC;--quiet:#6A6470}
html:has(#p2:checked){--ink:#12332D;--body:#33403C;--accent:#0E7A64;--accent-ink:#0A5E4D;--accent-soft:#D5EFE6;--cta:#C8402A;--cta-hover:#A53221;--ice:#EAF4EF;--mint:#F5C6B4;--lavb:#BFE5D6;--yellow:#F7E3A1;--pink:#F2B3A2;--quiet:#5F6B67}
html:has(#p3:checked){--ink:#1E1B4B;--body:#35334F;--accent:#4338CA;--accent-ink:#3730A3;--accent-soft:#E0E3FB;--cta:#C2410C;--cta-hover:#9A3209;--ice:#EEF0FB;--mint:#FAD79B;--lavb:#C9CDF5;--yellow:#FBE9A9;--pink:#F8C1AE;--quiet:#62607A}
html:has(#p4:checked){--ink:#3B2A20;--body:#4A3F37;--accent:#566324;--accent-ink:#45501C;--accent-soft:#E6EBCF;--cta:#B5452B;--cta-hover:#933520;--ice:#F5EFE6;--mint:#C9D4A5;--lavb:#E7D2B5;--yellow:#F2D98C;--pink:#E8B7A0;--quiet:#6B5F56}
html:has(#p5:checked){--ink:#0E1513;--body:#2E3533;--accent:#0F6E5F;--accent-ink:#0B5448;--accent-soft:#D6F0E7;--cta:#111413;--cta-hover:#0F6E5F;--ice:#F4F3F0;--mint:#A8E0CC;--lavb:#D9EDE5;--yellow:#E4E2DB;--pink:#CBE6F2;--quiet:#5C6562}
html:has(#p6:checked){--ink:#2A1A4A;--body:#3D3555;--accent:#6D3FD1;--accent-ink:#5530AD;--accent-soft:#E9E0FB;--cta:#6D3FD1;--cta-hover:#5530AD;--ice:#F3F0FB;--mint:#CDEB9C;--lavb:#D9CCF7;--yellow:#F7EFA6;--pink:#F5C4E3;--quiet:#655E7A}
.hero,.band,.shape,.btn,.logo,.logo i,.links,.type em,h1,h2{transition:background-color .35s cubic-bezier(.2,.8,.2,1),color .35s cubic-bezier(.2,.8,.2,1)}
.pal{position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:50;display:flex;align-items:center;gap:4px;padding:7px 8px 7px 18px;border-radius:999px;background:#16181B;color:#fff;font:500 13.5px/1 var(--font);box-shadow:0 2px 6px rgba(0,0,0,.2),0 18px 40px -14px rgba(0,0,0,.55)}
.pal>span{color:#B8BDC2;margin-right:8px}
.pal input{position:absolute;opacity:0;pointer-events:none}
.pal label{display:flex;align-items:center;gap:8px;height:36px;padding:0 14px 0 9px;border-radius:999px;cursor:pointer;white-space:nowrap;transition:background-color .15s,color .15s}
.pal label:hover{background:rgba(255,255,255,.14)}
.pal input:checked+label{background:#fff;color:#16181B}
.pal input:focus-visible+label{outline:2px solid #fff;outline-offset:2px}
.pal i{width:18px;height:18px;border-radius:50%;background:conic-gradient(var(--a) 0 33.300%,var(--b) 0 66.600%,var(--c) 0);box-shadow:0 0 0 1.5px rgba(255,255,255,.55)}
body{padding-bottom:84px}
"""

BODY_B = f"""
<div class="nav"><div class="wrap">
  <a class="logo" href="#"><i>{ic('users', 17, 2)}</i>קליניקה</a>
  <nav class="links" aria-label="ניווט ראשי"><a class="on" href="#">בית</a><a href="#">יכולות</a><a href="#">אבטחה ופרטיות</a><a href="#">שאלות נפוצות</a><a href="#">כניסה</a></nav>
  <a class="btn" href="#">פתחו חשבון</a>
</div></div>

<section class="hero">
  <span class="shape" style="left:0;top:0;width:820px;height:560px;background:var(--lavb);clip-path:polygon(0 0,74% 0,100% 100%,0 100%)"></span>
  <span class="shape" style="left:0;top:330px;width:520px;height:230px;background:var(--mint);clip-path:polygon(0 38%,100% 0,82% 100%,0 100%)"></span>
  <span class="shape" style="left:560px;top:0;width:250px;height:150px;background:var(--yellow);clip-path:polygon(0 0,100% 0,70% 100%,12% 78%)"></span>
  <div class="wrap">
    <div>
      <h1>אתם מטפלים.<br>אנחנו על כל השאר.</h1>
      <p><b>מערכת ניהול למטפלי רפואה סינית עצמאיים.</b> יומן תורים, תיקי מטופלים, סיכומי טיפול, תזכורות בוואטסאפ וקבלות, מסודרים במקום אחד ובעברית.</p>
      <a class="btn line" href="#">לכל היכולות</a>
    </div>
    <div class="art" aria-label="המערכת, להמחשה">
      <div style="left:-40px;top:64px;width:640px">{app(True)}</div>
      <div style="left:468px;top:300px;width:236px">{chip('יל', 'יעל לוי', 'הבאה בתור · טווינא, 12:15', 3)}</div>
      <div style="left:-70px;top:354px;width:250px">{REM}</div>
    </div>
  </div>
</section>

<section class="mid"><div class="wrap">
  <h2>סוגי הטיפול שלכם, בצבעים שלכם</h2>
  <p><b>מגדירים פעם אחת שם, משך וצבע לכל טיפול.</b> מאותו רגע היומן כולו נקרא במבט אחד, וקביעת תור חדש לוקחת שתי לחיצות.</p>
  <div class="types">
    <div class="type t1"><b>דיקור</b><span>טיפול המשך</span><em>45 דקות</em></div>
    <div class="type t2"><b>כוסות רוח</b><span>טיפול קצר</span><em>30 דקות</em></div>
    <div class="type t3"><b>טווינא</b><span>טיפול מלא</span><em>60 דקות</em></div>
    <div class="type t4"><b>צמחי מרפא</b><span>התאמת פורמולה</span><em>30 דקות</em></div>
  </div>
  <small>אלה דוגמאות. את השמות, המשכים והצבעים קובעים אתם.</small>
</div></section>

<section class="band" style="background:var(--ice)">
  <span class="shape" style="left:0;top:0;width:560px;height:440px;background:var(--mint);clip-path:polygon(0 0,100% 0,62% 100%,0 100%)"></span>
  <div class="wrap">
    <div>
      <h2>כל מטופל, כל טיפול, במקום אחד</h2>
      <p><b>התיק של המטופל מחכה לכם לפני שהוא נכנס לחדר.</b> סיכום הטיפול הקודם, הנקודות שנבחרו, אבחון לשון ודופק, מרשמי צמחים ומסמכים מצורפים.</p>
      <a class="more" href="#">איך נראה תיק מטופל</a>
    </div>
    <div class="art"><div style="width:440px;zoom:1.12">{REC}</div></div>
  </div>
</section>

<section class="band flip" style="background:#fff">
  <span class="shape" style="right:0;top:60px;width:620px;height:380px;background:var(--yellow);clip-path:polygon(22% 0,100% 0,100% 100%,0 100%)"></span>
  <span class="shape" style="right:0;top:0;width:300px;height:180px;background:var(--pink);clip-path:polygon(30% 0,100% 0,100% 100%)"></span>
  <div class="wrap">
    <div class="art">{CHAT}</div>
    <div>
      <h2>תזכורות שיוצאות לבד</h2>
      <p><b>המטופלים מקבלים תזכורת בוואטסאפ ומאשרים בהודעה אחת.</b> ההגעה מסומנת ביומן בלי שתרימו טלפון, ואתם לא רודפים אחרי אף אחד בין טיפול לטיפול.</p>
      <a class="more" href="#">איך עובדות התזכורות</a>
    </div>
  </div>
</section>
<p class="demo">המסכים מוצגים עם נתוני הדגמה. השמות אינם של מטופלים אמיתיים.</p>
<form class="pal" dir="ltr" aria-label="Colour palette"><span>Palette</span><input type="radio" name="pal" id="p1" checked><label for="p1"><i style="--a:#3A2540;--b:#C22450;--c:#D8D2F2"></i>Plum & crimson</label><input type="radio" name="pal" id="p2"><label for="p2"><i style="--a:#12332D;--b:#C8402A;--c:#BFE5D6"></i>Jade & coral</label><input type="radio" name="pal" id="p3"><label for="p3"><i style="--a:#1E1B4B;--b:#C2410C;--c:#C9CDF5"></i>Indigo & amber</label><input type="radio" name="pal" id="p4"><label for="p4"><i style="--a:#3B2A20;--b:#B5452B;--c:#C9D4A5"></i>Clay & olive</label><input type="radio" name="pal" id="p5"><label for="p5"><i style="--a:#0E1513;--b:#0F6E5F;--c:#A8E0CC"></i>Ink & mint</label><input type="radio" name="pal" id="p6"><label for="p6"><i style="--a:#2A1A4A;--b:#6D3FD1;--c:#CDEB9C"></i>Violet & lime</label></form>
"""

# =====================================================================
# C. Dark hero, one big screen
# =====================================================================
CSS_C = r"""
:root{--font:"Heebo",system-ui,sans-serif;--page:#fff;--ink:#0B1F1C;--deep:#0C2B27;--deep-2:#123832;--accent:#0F6E5F;--accent-ink:#0B5448;--accent-soft:#D6F0E7;--mint:#8FE3C8;--muted:#4F5B58}
.hero{background:var(--deep);color:#fff;height:660px}
.nav{height:84px;display:flex;align-items:center;gap:52px}
.logo{display:flex;align-items:center;gap:10px;font-size:26px;font-weight:600}
.logo i{width:30px;height:30px;border-radius:9px;background:var(--mint);display:grid;place-items:center;color:var(--deep)}
.links{display:flex;gap:34px;font-size:15.5px;color:#D5E5E0}
.links a:hover{color:#fff}
.nav-cta{margin-inline-start:auto;display:flex;align-items:center;gap:22px;font-size:15.5px}
.btn{display:inline-flex;align-items:center;gap:9px;height:46px;padding:0 22px;border-radius:10px;font-size:15.5px;font-weight:600;background:var(--mint);color:var(--deep);transition:background .2s cubic-bezier(.2,.8,.2,1),transform .2s cubic-bezier(.2,.8,.2,1)}
.btn:hover{background:#fff;transform:translateY(-1px)}
.btn.lg{height:56px;padding:0 28px;font-size:17px}
.btn.quiet{background:transparent;color:#fff;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.4)}
.btn.quiet:hover{background:rgba(255,255,255,.1);box-shadow:inset 0 0 0 1.5px #fff}
.head{margin-top:54px;display:grid;grid-template-columns:1fr 440px;gap:80px;align-items:end}
h1{font-size:64px;line-height:1.08;font-weight:700;letter-spacing:-.02em;text-wrap:balance}
h1 span{color:var(--mint)}
.head p{font-size:18px;line-height:1.6;color:#D5E5E0}
.head .row{margin-top:24px;display:flex;gap:12px}
.screen{position:relative;margin-top:60px}
.screen .float{position:absolute}
.after{padding-top:300px}
.cols{display:grid;grid-template-columns:repeat(3,1fr);border-top:1px solid #DDE3E1}
.col{padding:34px 36px 40px 0;border-inline-start:1px solid #DDE3E1;padding-inline-start:36px}
.col:first-child{border-inline-start:0;padding-inline-start:0}
.col .ic{color:var(--accent)}
.col h2{margin-top:16px;font-size:23px;font-weight:600;letter-spacing:-.008em;color:var(--ink)}
.col p{margin-top:10px;font-size:16px;line-height:1.6;color:var(--muted)}
.col a{display:inline-flex;align-items:center;gap:7px;margin-top:16px;font-weight:600;font-size:15px;color:var(--accent-ink)}
.col a:hover{text-decoration:underline;text-underline-offset:5px}
.ai{margin:88px auto 0;border-radius:26px;background:var(--accent-soft);padding:64px 64px;display:grid;grid-template-columns:1fr 520px;gap:72px;align-items:center}
.ai h2{font-size:40px;line-height:1.16;font-weight:700;letter-spacing:-.015em;color:var(--ink)}
.ai p{margin-top:16px;font-size:17px;line-height:1.6;color:#23403A}
.ai .ask{padding:20px}
.q{display:flex;gap:10px;align-items:center;padding:12px 14px;border-radius:12px;background:#F1F2F4;font-size:13.5px;font-weight:500}
.a{margin-top:14px;font-size:13.5px;line-height:1.6;color:#1B1F23}
.src{display:flex;gap:6px;margin-top:14px;flex-wrap:wrap}
.src span{display:inline-flex;align-items:center;gap:5px;height:24px;padding:0 9px;border-radius:6px;background:var(--accent-soft);color:var(--accent-ink);font-size:11px;font-weight:600}
.demo{margin:20px 0 80px;font-size:13px;color:#6B7471;text-align:center}
"""

BODY_C = f"""
<div class="hero">
  <div class="wrap">
    <header class="nav">
      <a class="logo" href="#"><i>{ic('cal', 17, 2)}</i>קליניקה</a>
      <nav class="links" aria-label="ניווט ראשי"><a href="#">יומן</a><a href="#">תיקי מטופלים</a><a href="#">תזכורות</a><a href="#">קבלות</a><a href="#">עוזר AI</a></nav>
      <div class="nav-cta"><a href="#">כניסה</a><a class="btn" href="#">פתחו חשבון</a></div>
    </header>

    <div class="head">
      <h1>כל הקליניקה שלכם <span>במסך אחד.</span></h1>
      <div>
        <p>מערכת ניהול למטפלי רפואה סינית עצמאיים: יומן, תיקי מטופלים, תזכורות בוואטסאפ וקבלות. בעברית מהשורה הראשונה.</p>
        <div class="row"><a class="btn lg" href="#">פתחו חשבון {ic('arrow', 18, 2.2)}</a><a class="btn lg quiet" href="#">סיור של 2 דקות</a></div>
      </div>
    </div>

    <div class="screen" aria-label="היומן השבועי, להמחשה">
      {app()}
      <div class="float" style="left:-46px;top:150px;width:250px">{REM}</div>
      <div class="float" style="right:-52px;top:252px">{RCPT}</div>
    </div>
  </div>
</div>

<section class="after">
  <div class="wrap">
    <div class="cols">
      <div class="col">{ic('cal', 26, 1.6)}<h2>יומן שמבין יום של טיפולים</h2><p>גרירה להזזת תור, סדרות טיפולים שבועיות, וצבע ומשך לכל סוג טיפול. בלי תורים כפולים על אותה שעה.</p><a href="#">עוד על היומן {ic('arrow', 15, 2)}</a></div>
      <div class="col">{ic('note', 26, 1.6)}<h2>תיק מטופל שמחכה לכם</h2><p>סיכום הטיפול הקודם, הנקודות שנבחרו, אבחון ומסמכים, פתוחים לפניכם לפני שהמטופל נכנס לחדר.</p><a href="#">עוד על התיקים {ic('arrow', 15, 2)}</a></div>
      <div class="col">{ic('chat', 26, 1.6)}<h2>תזכורות וקבלות בלי לרדוף</h2><p>המטופלים מאשרים הגעה בוואטסאפ, והקבלה נשלחת אליהם בסוף הטיפול. אתם נשארים עם המחטים.</p><a href="#">עוד על התזכורות {ic('arrow', 15, 2)}</a></div>
    </div>

    <div class="ai">
      <div>
        <h2>שאלו את הרשומות שלכם, בעברית פשוטה.</h2>
        <p>העוזר קורא רק את סיכומי הטיפול ותיקי המטופלים שלכם, עונה עם הפניה למקור, ואינו משנה דבר. הוא לא מחליף את שיקול הדעת הקליני שלכם.</p>
      </div>
      <div class="ask ui surface">
        <div class="q">{ic('spark', 16)}מתי יעל לוי הייתה כאן לאחרונה, ומה טופל?</div>
        <p class="a">יעל לוי הייתה בטיפול טווינא ב־22 בנובמבר, הטיפול השלישי בסדרה של שישה. טופלה הכתף הימנית, ובסיכום נרשם שיפור בטווח התנועה. הטיפול הבא שלה נקבע להיום ב־12:15.</p>
        <div class="src"><span>{ic('note', 12)}סיכום טיפול, 22.11</span><span>{ic('cal', 12)}יומן, 1.12</span></div>
      </div>
    </div>
    <p class="demo">המסכים והתשובה מוצגים עם נתוני הדגמה. השמות אינם של מטופלים אמיתיים.</p>
  </div>
</section>
"""


# =====================================================================
# B2. Jade & coral, offset "breaking" shapes
# =====================================================================
CSS_B2 = CSS_B.split("/* ---------- palettes ---------- */")[0] + r"""
:root{--ink:#12332D;--body:#33403C;--accent:#0E7A64;--accent-ink:#0A5E4D;--accent-soft:#D5EFE6;--cta:#C8402A;--cta-hover:#A53221;--hair:#E3E9E6;--quiet:#5F6B67;
  --ice:#EAF4EF;--green:#BFE5D6;--peach:#F5C6B4;--salmon:#F0AD9A;--third:#E9DEC9}
html:has(#t2:checked){--third:#86CBB4}
html:has(#t3:checked){--third:var(--peach)}
body{padding-bottom:96px}
.sh{position:absolute;pointer-events:none;z-index:0;transition:clip-path .5s cubic-bezier(.2,.8,.2,1),background-color .35s cubic-bezier(.2,.8,.2,1)}
.hero,.band{background:none;overflow:visible}
.hero .wrap,.band .wrap{z-index:1}
.hero{height:600px}
.h-ice{left:30%;right:0;top:0;height:520px;background:var(--ice)}
.h-main{left:0;width:58%;top:30px;height:545px;background:var(--green);clip-path:polygon(0 0,100% 0,86% 100%,0 100%)}
.h-wedge{left:0;top:446px;width:360px;height:176px;background:var(--peach);clip-path:polygon(0 34%,100% 0,80% 100%,0 100%)}
.h-top{left:590px;top:0;width:250px;height:124px;background:var(--third);clip-path:polygon(0 0,100% 0,72% 100%,14% 76%)}
.hero .wrap{align-items:start}
.hero .wrap>div:first-child{padding-top:150px}
.mid{padding:128px 0 70px}
.band{height:470px;margin-top:64px}
.band .art{align-self:end;margin-bottom:-40px;height:auto}
.b1-ice{left:34%;right:0;top:28px;height:420px;background:var(--ice)}
.b1-main{left:0;width:44%;top:0;height:420px;background:var(--peach);clip-path:polygon(0 0,100% 0,70% 100%,0 100%)}
.b2-ice{left:0;width:64%;top:52px;height:400px;background:var(--ice)}
.b2-main{right:0;width:42%;top:20px;height:400px;background:var(--third);clip-path:polygon(24% 0,100% 0,100% 100%,0 100%)}
.b2-top{right:0;top:-44px;width:330px;height:170px;background:var(--salmon);clip-path:polygon(34% 0,100% 0,100% 100%)}
/* shape styles */
html:has(#s2:checked) .sh{clip-path:polygon(0 0,100% 0,100% 100%,0 100%)}
html:has(#s2:checked) .h-top{clip-path:polygon(0 0,100% 0,100% 100%,0 100%);height:96px}
html:has(#s3:checked) .h-main{clip-path:polygon(0 0,100% 0,60% 100%,0 100%)}
html:has(#s3:checked) .h-wedge{clip-path:polygon(0 0,100% 100%,100% 100%,0 100%)}
html:has(#s3:checked) .h-top{clip-path:polygon(0 0,100% 0,50% 100%,50% 100%)}
html:has(#s3:checked) .b1-main{clip-path:polygon(0 0,100% 0,36% 100%,0 100%)}
html:has(#s3:checked) .b2-main{clip-path:polygon(54% 0,100% 0,100% 100%,0 100%)}
html:has(#s3:checked) .b2-top{clip-path:polygon(0 0,100% 0,100% 100%,100% 100%)}
.demo{padding:74px 0 40px}
/* switcher */
.pal{position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:50;display:flex;align-items:center;gap:4px;padding:7px 8px 7px 18px;border-radius:999px;background:#16181B;color:#fff;font:500 13.5px/1 var(--font);box-shadow:0 2px 6px rgba(0,0,0,.2),0 18px 40px -14px rgba(0,0,0,.55)}
.pal>span{color:#B8BDC2;margin-right:8px;white-space:nowrap}
.pal>span.sep{width:1px;height:22px;background:#3A3F45;margin:0 12px 0 8px}
.pal input{position:absolute;opacity:0;pointer-events:none}
.pal label{display:flex;align-items:center;gap:8px;height:36px;padding:0 14px;border-radius:999px;cursor:pointer;white-space:nowrap;transition:background-color .15s,color .15s}
.pal label:hover{background:rgba(255,255,255,.14)}
.pal input:checked+label{background:#fff;color:#16181B}
.pal input:focus-visible+label{outline:2px solid #fff;outline-offset:2px}
.pal i{width:16px;height:16px;border-radius:50%;background:var(--a);box-shadow:0 0 0 1.5px rgba(255,255,255,.6)}
"""

SWITCH_B2 = ('<form class="pal" dir="ltr" aria-label="Mockup options"><span>Shapes</span>'
  '<input type="radio" name="shape" id="s1" checked><label for="s1">Slanted</label>'
  '<input type="radio" name="shape" id="s2"><label for="s2">Blocks</label>'
  '<input type="radio" name="shape" id="s3"><label for="s3">Shards</label>'
  '<span class="sep"></span><span>Instead of yellow</span>'
  '<input type="radio" name="third" id="t1" checked><label for="t1"><i style="--a:#E9DEC9"></i>Sand</label>'
  '<input type="radio" name="third" id="t2"><label for="t2"><i style="--a:#86CBB4"></i>Deep jade</label>'
  '<input type="radio" name="third" id="t3"><label for="t3"><i style="--a:#F5C6B4"></i>Peach</label></form>')

BODY_B2 = f"""
<div class="nav"><div class="wrap">
  <a class="logo" href="#"><i>{ic('users', 17, 2)}</i>קליניקה</a>
  <nav class="links" aria-label="ניווט ראשי"><a class="on" href="#">בית</a><a href="#">יכולות</a><a href="#">אבטחה ופרטיות</a><a href="#">שאלות נפוצות</a><a href="#">כניסה</a></nav>
  <a class="btn" href="#">פתחו חשבון</a>
</div></div>

<section class="hero">
  <span class="sh h-ice"></span><span class="sh h-main"></span><span class="sh h-wedge"></span><span class="sh h-top"></span>
  <div class="wrap">
    <div>
      <h1>אתם מטפלים.<br>אנחנו על כל השאר.</h1>
      <p><b>מערכת ניהול למטפלי רפואה סינית עצמאיים.</b> יומן תורים, תיקי מטופלים, סיכומי טיפול, תזכורות בוואטסאפ וקבלות, מסודרים במקום אחד ובעברית.</p>
      <a class="btn line" href="#">לכל היכולות</a>
    </div>
    <div class="art" aria-label="המערכת, להמחשה">
      <div style="left:-40px;top:88px;width:640px">{app(True)}</div>
      <div style="left:478px;top:330px;width:236px">{chip('יל', 'יעל לוי', 'הבאה בתור · טווינא, 12:15', 3)}</div>
      <div style="left:-76px;top:392px;width:250px">{REM}</div>
    </div>
  </div>
</section>

<section class="mid"><div class="wrap">
  <h2>סוגי הטיפול שלכם, בצבעים שלכם</h2>
  <p><b>מגדירים פעם אחת שם, משך וצבע לכל טיפול.</b> מאותו רגע היומן כולו נקרא במבט אחד, וקביעת תור חדש לוקחת שתי לחיצות.</p>
  <div class="types">
    <div class="type t1"><b>דיקור</b><span>טיפול המשך</span><em>45 דקות</em></div>
    <div class="type t2"><b>כוסות רוח</b><span>טיפול קצר</span><em>30 דקות</em></div>
    <div class="type t3"><b>טווינא</b><span>טיפול מלא</span><em>60 דקות</em></div>
    <div class="type t4"><b>צמחי מרפא</b><span>התאמת פורמולה</span><em>30 דקות</em></div>
  </div>
  <small>אלה דוגמאות. את השמות, המשכים והצבעים קובעים אתם.</small>
</div></section>

<section class="band">
  <span class="sh b1-ice"></span><span class="sh b1-main"></span>
  <div class="wrap">
    <div>
      <h2>כל מטופל, כל טיפול, במקום אחד</h2>
      <p><b>התיק של המטופל מחכה לכם לפני שהוא נכנס לחדר.</b> סיכום הטיפול הקודם, הנקודות שנבחרו, אבחון לשון ודופק, מרשמי צמחים ומסמכים מצורפים.</p>
      <a class="more" href="#">איך נראה תיק מטופל</a>
    </div>
    <div class="art"><div style="width:440px;zoom:1.12">{REC}</div></div>
  </div>
</section>

<section class="band flip">
  <span class="sh b2-ice"></span><span class="sh b2-main"></span><span class="sh b2-top"></span>
  <div class="wrap">
    <div class="art">{CHAT}</div>
    <div>
      <h2>תזכורות שיוצאות לבד</h2>
      <p><b>המטופלים מקבלים תזכורת בוואטסאפ ומאשרים בהודעה אחת.</b> ההגעה מסומנת ביומן בלי שתרימו טלפון, ואתם לא רודפים אחרי אף אחד בין טיפול לטיפול.</p>
      <a class="more" href="#">איך עובדות התזכורות</a>
    </div>
  </div>
</section>
<p class="demo">המסכים מוצגים עם נתוני הדגמה. השמות אינם של מטופלים אמיתיים.</p>
""" + SWITCH_B2


# =====================================================================
# B3. Jade & coral, calm shards (one small offset per section)
# =====================================================================
CSS_B3 = CSS_B.split("/* ---------- palettes ---------- */")[0] + r"""
:root{--ink:#12332D;--body:#33403C;--accent:#0E7A64;--accent-ink:#0A5E4D;--accent-soft:#D5EFE6;--cta:#C8402A;--cta-hover:#A53221;--hair:#E3E9E6;--quiet:#5F6B67;
  --ice:#EAF4EF;--green:#BFE5D6;--peach:#F5C6B4;--salmon:#F0AD9A;--third:#F7E3A1}
html:has(#t2:checked){--third:#EFE0AE}
html:has(#t3:checked){--third:#E9DEC9}
body{padding-bottom:96px}
.sh{position:absolute;pointer-events:none;z-index:0;transition:background-color .35s cubic-bezier(.2,.8,.2,1)}
.hero,.band{background:none;overflow:visible}
.hero .wrap,.band .wrap{z-index:1}
/* hero: one band, one block that runs 24px past it, one corner shard */
.hero{height:564px}
.h-ice{left:0;right:0;top:0;height:540px;background:var(--ice)}
.h-main{left:0;width:50%;top:0;height:564px;background:var(--green);clip-path:polygon(0 0,100% 0,74% 100%,0 100%)}
.h-shard{left:0;top:424px;width:220px;height:140px;background:var(--third);clip-path:polygon(0 0,100% 100%,0 100%)}
.hero .wrap{align-items:start}
.hero .wrap>div:first-child{padding-top:138px}
.mid{padding:112px 0 76px}
/* bands: block and band share one edge and miss the other by 24px */
.band{height:424px;margin-top:40px}
.band+.band{margin-top:96px}
.band .wrap{height:400px}
.band .art{align-self:end;margin-bottom:-48px;height:auto}
.b1-ice{left:26%;right:0;top:24px;height:400px;background:var(--ice)}
.b1-main{left:0;width:33%;top:0;height:424px;background:var(--peach);clip-path:polygon(0 0,100% 0,64% 100%,0 100%)}
.band.flip .wrap{margin-top:0}
.b2-ice{left:0;right:26%;top:0;height:400px;background:var(--ice)}
.b2-main{right:0;width:33%;top:24px;height:400px;background:var(--third);clip-path:polygon(36% 0,100% 0,100% 100%,0 100%)}
.b2-top{display:none}
.demo{padding:86px 0 40px}
/* switcher */
.pal{position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:50;display:flex;align-items:center;gap:4px;padding:7px 8px 7px 18px;border-radius:999px;background:#16181B;color:#fff;font:500 13.5px/1 var(--font);box-shadow:0 2px 6px rgba(0,0,0,.2),0 18px 40px -14px rgba(0,0,0,.55)}
.pal>span{color:#B8BDC2;margin-right:8px;white-space:nowrap}
.pal input{position:absolute;opacity:0;pointer-events:none}
.pal label{display:flex;align-items:center;gap:8px;height:36px;padding:0 14px;border-radius:999px;cursor:pointer;white-space:nowrap;transition:background-color .15s,color .15s}
.pal label:hover{background:rgba(255,255,255,.14)}
.pal input:checked+label{background:#fff;color:#16181B}
.pal input:focus-visible+label{outline:2px solid #fff;outline-offset:2px}
.pal i{width:16px;height:16px;border-radius:50%;background:var(--a);box-shadow:0 0 0 1.5px rgba(255,255,255,.6)}
"""

SWITCH_B3 = ('<form class="pal" dir="ltr" aria-label="Mockup options"><span>Third colour</span>'
  '<input type="radio" name="third" id="t1" checked><label for="t1"><i style="--a:#F7E3A1"></i>Yellow</label>'
  '<input type="radio" name="third" id="t2"><label for="t2"><i style="--a:#EFE0AE"></i>Soft yellow</label>'
  '<input type="radio" name="third" id="t3"><label for="t3"><i style="--a:#E9DEC9"></i>Sand</label></form>')

BODY_B3 = (BODY_B2.replace(SWITCH_B2, SWITCH_B3)
  .replace('<span class="sh h-wedge"></span><span class="sh h-top"></span>', '<span class="sh h-shard"></span>')
  .replace('left:-40px;top:88px;width:640px', 'left:-40px;top:72px;width:640px')
  .replace('left:478px;top:330px;width:236px', 'left:478px;top:300px;width:236px')
  .replace('left:-76px;top:392px;width:250px', 'left:-70px;top:360px;width:250px'))
assert 'h-shard' in BODY_B3 and 'Third colour' in BODY_B3


# =====================================================================
# B4. Plum & crimson, taller hero calendar, switchable hero shapes
# =====================================================================
import re as _re
CSS_B4 = CSS_B + r"""
.hero{overflow:visible}
.shapes{position:absolute;inset:0;overflow:hidden}
.shapes svg{display:block;position:absolute;left:0;top:0}
.f-l{fill:var(--lavb)}.f-m{fill:var(--mint)}.f-y{fill:var(--yellow)}
.arr{opacity:0;transition:opacity .35s cubic-bezier(.2,.8,.2,1)}
html:has(#a1:checked) .a1,html:has(#a2:checked) .a2,html:has(#a3:checked) .a3,html:has(#a4:checked) .a4,html:has(#a5:checked) .a5,html:has(#a6:checked) .a6{opacity:1}
.hero .wrap{z-index:1}
.pal label{padding:0 14px}
.mid{padding-top:112px}
"""
HERO_SVG = '<div class="shapes" aria-hidden="true"><svg viewBox="0 0 1440 560" width="1440" height="560"><g class="arr a1"><polygon class="f-l" points="0,0 620,0 830,560 0,560"/><polygon class="f-m" points="0,424 500,332 430,560 0,560"/><polygon class="f-y" points="560,0 810,0 735,150 590,117"/><polygon class="f-m" points="0,0 170,0 0,120"/></g><g class="arr a2"><polygon class="f-l" points="0,0 800,0 730,200 0,200"/><polygon class="f-y" points="0,200 700,200 660,330 0,330"/><polygon class="f-m" points="0,330 830,330 750,560 0,560"/><polygon class="f-l" points="742,222 838,222 808,308 712,308"/></g><g class="arr a3"><polygon class="f-l" points="0,560 0,0 520,0"/><polygon class="f-m" points="0,560 520,0 820,0 820,170"/><polygon class="f-y" points="0,560 820,170 820,400"/><polygon class="f-l" points="0,560 820,400 760,560"/></g><g class="arr a4"><polygon class="f-l" points="0,0 560,0 740,280 560,560 0,560"/><polygon class="f-m" points="622,0 664,0 844,280 664,560 622,560 802,280"/><polygon class="f-y" points="0,0 250,0 0,210"/><polygon class="f-y" points="0,560 0,370 220,560"/></g><g class="arr a5"><polygon class="f-l" points="-57,-2 677,-93 757,562 23,653"/><polygon class="f-m" points="-57,317 378,386 337,643 -98,574"/><polygon class="f-y" points="631,-49 815,-3 769,181 585,135"/><polygon class="f-m" points="706,437 805,404 838,503 739,536"/></g><g class="arr a6"><polygon class="f-l" points="0,0 700,0 700,560 0,560"/><polygon class="f-m" points="0,400 330,400 330,560 0,560"/><polygon class="f-y" points="620,0 800,0 800,130 620,130"/><polygon class="f-m" points="700,300 830,300 830,560 700,560"/></g></svg></div>'
SWITCH_B4 = '<form class="pal" dir="ltr" aria-label="Hero shapes"><span>Hero shapes</span><input type="radio" name="arr" id="a1" checked><label for="a1">Slanted</label><input type="radio" name="arr" id="a2"><label for="a2">Bands</label><input type="radio" name="arr" id="a3"><label for="a3">Fan</label><input type="radio" name="arr" id="a4"><label for="a4">Arrow</label><input type="radio" name="arr" id="a5"><label for="a5">Tilted</label><input type="radio" name="arr" id="a6"><label for="a6">Blocks</label></form>'
BODY_B4 = BODY_B.replace(app(True), app(True, 9))
_a = BODY_B4.index('<span class="shape" style="left:0;top:0;width:820px')
_b = BODY_B4.index('<div class="wrap">', _a)
BODY_B4 = BODY_B4[:_a] + HERO_SVG + "\n  " + BODY_B4[_b:]
BODY_B4 = _re.sub(r'<form class="pal".*?</form>', SWITCH_B4, BODY_B4, flags=_re.S)
BODY_B4 = BODY_B4.replace('left:-40px;top:64px;width:640px', 'left:-40px;top:56px;width:640px')
assert 'Hero shapes' in BODY_B4 and '--rows:9' in BODY_B4

heebo, rubik = font_css("heebo"), font_css("rubik")
for fn, title, fonts, css, body in [
    ("a-product-in-pieces.html", "A · המערכת בחלקים", heebo, CSS_A, BODY_A),
    ("b-pastel-bands.html", "B · רצועות פסטל", rubik, CSS_B, BODY_B),
    ("c-dark-hero.html", "C · פתיח כהה", heebo, CSS_C, BODY_C),
    ("b2-jade-coral.html", "B · ירקן ואלמוג", rubik, CSS_B2, BODY_B2),
    ("b3-jade-coral-calm.html", "B · ירקן ואלמוג, רגוע", rubik, CSS_B3, BODY_B3),
    ("b4-plum-hero.html", "B · סגול וארגמן, פתיח", rubik, CSS_B4, BODY_B4),
]:
    html = page(title, fonts, css, body)
    open(os.path.join(OUT, fn), "w").write(html)
    print(fn, len(html) // 1024, "KB")
