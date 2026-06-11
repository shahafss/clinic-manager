/* ============================================================
   ClinicManager — Calendar UI components (shared, responsive)
   Exposes: window.CalUI = { Calendar }
   Requires: React, window.CAL, window.ClinicManagerDesignSystem_e0e9f9
   ============================================================ */

const { useState, useRef, useEffect, useLayoutEffect } = React;
const DS = window.ClinicManagerDesignSystem_e0e9f9;
const C = window.CAL;

/* ── tiny line icon (self-contained so frames stay independent) ── */
const CAL_ICONS = {
  chevL: "M15 5l-7 7 7 7",
  chevR: "M9 5l7 7-7 7",
  plus: "M12 5v14M5 12h14",
  clock: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20M12 7v5l3.5 2",
  pin: "M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11ZM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5",
  search: "M21 21l-4.3-4.3M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16",
  filter: "M3 5h18M6 12h12M10 19h4",
  cal: "M3 5h18v16H3zM3 9h18M8 2v4M16 2v4",
};
function Gi({ d, size = 18, stroke = 1.8, color }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke={color || "currentColor"} strokeWidth={stroke}
      strokeLinecap="round" strokeLinejoin="round" style={{ display: "block", flexShrink: 0 }}>
      <path d={CAL_ICONS[d]} />
    </svg>
  );
}

/* ── color helpers ── */
const tint = (c, pct) => `color-mix(in srgb, ${c} ${pct}%, var(--surface))`;
const ink = (c, pct) => `color-mix(in srgb, ${c} ${pct}%, #3a2f25)`;

/* ════════════════════════════════════════════════════════════
   TOOLBAR
════════════════════════════════════════════════════════════ */
function Toolbar({ view, setView, offset, setOffset, dayIdx, setDayIdx, days, size, onToday }) {
  const compact = size === "sm";
  const med = size === "md";
  const isWeek = view === "week";
  const wl = C.weekLabel(offset);
  const dayObj = days[dayIdx];

  const title = isWeek ? wl[0] : `${dayObj.label} ${dayObj.date}`;
  const sub = isWeek ? wl[1] : (offset === 0 && dayIdx === C.TODAY ? "Today" : wl[1]);

  const navBtn = (dir) => (
    <button className="cm-lift" onClick={() => isWeek ? setOffset(offset + dir) : setDayIdx(dayIdx + dir)}
      aria-label={dir < 0 ? "Previous" : "Next"}
      style={{
        width: compact ? 34 : 38, height: compact ? 34 : 38, borderRadius: "var(--r-pill)",
        display: "flex", alignItems: "center", justifyContent: "center",
        background: "var(--surface)", border: "1px solid var(--line)", color: "var(--ink-2)",
      }}>
      <Gi d={dir < 0 ? "chevL" : "chevR"} size={compact ? 16 : 18} stroke={2} />
    </button>
  );

  return (
    <div style={{
      display: "flex", alignItems: "center", gap: compact ? 10 : 16,
      padding: compact ? "12px 14px" : "16px 22px",
      borderBottom: "1px solid var(--line)", background: "var(--surface)", flexWrap: "nowrap",
    }}>
      {/* Title block */}
      <div style={{ minWidth: 0, flex: compact ? "1 1 auto" : "0 0 auto", marginRight: compact ? 0 : 6 }}>
        <div className="display" style={{
          fontSize: compact ? 17 : (med ? 20 : 24), fontWeight: 700, color: "var(--ink)",
          letterSpacing: "-0.02em", lineHeight: 1.1, whiteSpace: "nowrap",
          overflow: "hidden", textOverflow: "ellipsis",
        }}>{title}</div>
        <div style={{ fontSize: compact ? 11 : 12.5, color: "var(--ink-3)", fontWeight: 600, marginTop: 1 }}>{sub}</div>
      </div>

      {/* nav cluster */}
      <div style={{ display: "flex", alignItems: "center", gap: compact ? 6 : 8, marginLeft: compact ? 0 : "auto" }}>
        {navBtn(-1)}
        {navBtn(1)}
        <button className="cm-lift" onClick={onToday}
          style={{
            height: compact ? 34 : 38, padding: compact ? "0 12px" : "0 16px",
            borderRadius: "var(--r-pill)", border: "1px solid var(--line)",
            background: (offset === 0 && (isWeek || dayIdx === C.TODAY)) ? "var(--terra-soft)" : "var(--surface)",
            color: (offset === 0 && (isWeek || dayIdx === C.TODAY)) ? "var(--terra-700)" : "var(--ink-2)",
            fontWeight: 600, fontSize: compact ? 12.5 : 13.5, display: "flex", alignItems: "center", gap: 6,
            fontFamily: "var(--font-ui)",
          }}>
          {!compact && <Gi d="pin" size={15} stroke={1.9} />}
          Today
        </button>
      </div>

      {/* view toggle */}
      <div style={{
        display: "flex", padding: 3, gap: 2, borderRadius: "var(--r-pill)",
        background: "var(--surface-3)", border: "1px solid var(--line)",
      }}>
        {["day", "week"].map((v) => {
          const on = view === v;
          return (
            <button key={v} onClick={() => setView(v)}
              style={{
                height: compact ? 28 : 32, padding: compact ? "0 12px" : "0 18px",
                borderRadius: "var(--r-pill)", border: "none",
                background: on ? "var(--surface)" : "transparent",
                color: on ? "var(--ink)" : "var(--ink-3)",
                fontWeight: on ? 700 : 600, fontSize: compact ? 12.5 : 13.5,
                fontFamily: "var(--font-ui)", textTransform: "capitalize",
                boxShadow: on ? "var(--shadow-sm)" : "none", transition: "all .18s",
              }}>
              {v}
            </button>
          );
        })}
      </div>

      {/* add button */}
      <button className="cm-lift" aria-label="New appointment"
        style={{
          width: compact ? 38 : 42, height: compact ? 38 : 42, borderRadius: "var(--r-pill)",
          background: "var(--terra)", color: "#fff", border: "none", display: "flex",
          alignItems: "center", justifyContent: "center", flexShrink: 0,
          boxShadow: "0 6px 16px color-mix(in srgb,var(--terra) 36%,transparent)",
        }}>
        <Gi d="plus" size={compact ? 19 : 21} stroke={2.2} color="#fff" />
      </button>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
   EVENT BLOCK
════════════════════════════════════════════════════════════ */
function EventBlock({ ev, hourH, density = "regular", style = {} }) {
  const meta = C.TYPES[ev.type];
  const color = meta.color;
  const h = (ev.end - ev.start) * hourH;
  const top = (ev.start - C.START_H) * hourH;
  const cancelled = ev.status === "Cancelled";
  const tiny = h < 42;
  const small = h < 60;
  const statusC = C.STATUS_COLORS[ev.status];

  const [hov, setHov] = useState(false);

  return (
    <div
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{
        position: "absolute", top, height: Math.max(h - 3, 20), left: 3, right: 3,
        borderRadius: 12, overflow: "hidden", cursor: "pointer",
        background: cancelled ? "var(--surface-2)" : tint(color, 15),
        border: `1px solid ${cancelled ? "var(--line-2)" : tint(color, 38)}`,
        boxShadow: hov ? "var(--shadow-md)" : "none",
        transform: hov ? "translateY(-1px)" : "none",
        transition: "box-shadow .18s, transform .18s",
        opacity: cancelled ? 0.62 : 1,
        display: "flex", ...style,
      }}>
      {/* accent stripe */}
      <div style={{ width: 3, background: color, borderRadius: 99, margin: "5px 0 5px 4px", flexShrink: 0, opacity: cancelled ? 0.5 : 1 }} />
      <div style={{ padding: tiny ? "3px 8px" : "6px 9px", minWidth: 0, flex: 1, display: "flex", flexDirection: "column", gap: tiny ? 0 : 2 }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 6, minWidth: 0 }}>
          <span style={{
            fontSize: 13, fontWeight: 700, color: cancelled ? "var(--ink-3)" : "var(--ink)",
            whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
            textDecoration: cancelled ? "line-through" : "none",
          }}>{ev.patient}</span>
        </div>
        {!tiny && (
          <div style={{
            fontSize: 11.5, fontWeight: 600, color: cancelled ? "var(--ink-3)" : ink(color, 62),
            whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
          }}>{ev.type}{!small && ` · ${ev.room}`}</div>
        )}
        {!small && (
          <div className="cm-num" style={{
            fontSize: 11, color: "var(--ink-3)", fontWeight: 600, marginTop: "auto",
            display: "flex", alignItems: "center", gap: 5,
          }}>
            {C.fmtTime(ev.start)}–{C.fmtTime(ev.end)}
            <span style={{ width: 5, height: 5, borderRadius: 99, background: statusC, marginLeft: 2 }} />
          </div>
        )}
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
   NOW INDICATOR
════════════════════════════════════════════════════════════ */
function NowLine({ hourH, label = true }) {
  const top = (C.NOW - C.START_H) * hourH;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top, zIndex: 6, pointerEvents: "none" }}>
      <div style={{ position: "relative", height: 0 }}>
        <div style={{
          position: "absolute", left: -6, top: -5, width: 11, height: 11, borderRadius: 99,
          background: "var(--terra)", boxShadow: "0 0 0 3px color-mix(in srgb,var(--terra) 22%,transparent)",
        }} />
        <div style={{ position: "absolute", left: 5, right: 0, top: 0, height: 2, background: "var(--terra)", borderRadius: 99 }} />
        {label && (
          <div className="cm-num" style={{
            position: "absolute", left: 10, top: -19, fontSize: 10.5, fontWeight: 700,
            color: "#fff", background: "var(--terra)", padding: "1px 6px", borderRadius: 99, letterSpacing: "-0.02em",
          }}>{C.fmtTime(C.NOW)}</div>
        )}
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
   TIME GUTTER
════════════════════════════════════════════════════════════ */
function Gutter({ hourH, width = 56, showNow = true }) {
  const hours = [];
  for (let h = C.START_H; h <= C.END_H; h++) hours.push(h);
  return (
    <div style={{ width, flexShrink: 0, position: "relative" }}>
      {hours.map((h, i) => (
        <div key={h} style={{ position: "absolute", top: (h - C.START_H) * hourH, right: 8, transform: "translateY(-50%)" }}>
          {i > 0 && !(showNow && Math.abs(h - C.NOW) < 0.4) && (
            <span className="cm-num" style={{ fontSize: 11, color: "var(--ink-3)", fontWeight: 600 }}>{C.fmtAxis(h)}</span>
          )}
        </div>
      ))}
      {showNow && (
        <div className="cm-num" style={{
          position: "absolute", right: 8, top: (C.NOW - C.START_H) * hourH, transform: "translateY(-50%)",
          fontSize: 10.5, fontWeight: 700, color: "var(--terra)",
          background: "var(--surface)", padding: "0 2px",
        }}>{C.fmtTime(C.NOW)}</div>
      )}
    </div>
  );
}

/* ── hour grid lines ── */
function HourLines({ hourH, cols = 1 }) {
  const rows = [];
  for (let h = C.START_H; h <= C.END_H; h++) {
    rows.push(
      <div key={h} style={{
        position: "absolute", left: 0, right: 0, top: (h - C.START_H) * hourH,
        height: 1, background: "var(--line)",
      }} />
    );
    if (h < C.END_H) {
      rows.push(
        <div key={h + "h"} style={{
          position: "absolute", left: 0, right: 0, top: (h - C.START_H + 0.5) * hourH,
          height: 1, background: "var(--surface-2)",
        }} />
      );
    }
  }
  return <>{rows}</>;
}

window.CalUI = { Toolbar, EventBlock, NowLine, Gutter, HourLines, Gi, tint, ink };
