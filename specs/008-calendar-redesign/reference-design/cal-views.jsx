/* ============================================================
   ClinicManager — Calendar VIEWS (week, day, mobile explorations)
   Requires: cal-data.js, cal-core.jsx
   Exposes: window.CalUI.Calendar  (+ sub-views)
   ============================================================ */

(function () {
const { useState, useRef, useEffect } = React;
const C = window.CAL;
const U = window.CalUI;
const { Toolbar, EventBlock, NowLine, Gutter, HourLines, Gi, tint, ink } = U;

/* layout overlapping events into lanes per day */
function layout(events) {
  return events.map((e) => ({ ...e, _lanes: e.lanes || 1, _lane: e.lane || 0 }));
}

/* ════════════════════════════════════════════════════════════
   WEEK VIEW (desktop / tablet)
════════════════════════════════════════════════════════════ */
function WeekView({ days, events, offset, hourH = 64, gutterW = 56, dense = false, shadeWeekend = true }) {
  const gridH = (C.END_H - C.START_H) * hourH;
  return (
    <div className="cm-scroll" style={{ overflow: "auto", flex: 1, background: "var(--surface)" }}>
      <div style={{ minWidth: dense ? 620 : 760 }}>
        {/* sticky day header */}
        <div style={{
          display: "flex", position: "sticky", top: 0, zIndex: 8,
          background: "var(--surface)", borderBottom: "1px solid var(--line)",
        }}>
          <div style={{ width: gutterW, flexShrink: 0 }} />
          {days.map((d, i) => {
            const today = offset === 0 && i === C.TODAY;
            const weekend = i >= 5;
            return (
              <div key={d.key} style={{
                flex: 1, textAlign: "center", padding: "10px 4px 11px",
                borderLeft: "1px solid var(--line)",
                background: today ? "var(--terra-soft)" : "transparent",
              }}>
                <div style={{
                  fontSize: 11, fontWeight: 700, letterSpacing: ".05em", textTransform: "uppercase",
                  color: today ? "var(--terra-700)" : (weekend ? "var(--ink-3)" : "var(--ink-2)"),
                }}>{d.short}</div>
                <div className="cm-num" style={{
                  display: "inline-flex", alignItems: "center", justifyContent: "center",
                  marginTop: 4, minWidth: 28, height: 28, padding: "0 6px", borderRadius: "var(--r-pill)",
                  fontSize: 16, fontWeight: 700,
                  background: today ? "var(--terra)" : "transparent",
                  color: today ? "#fff" : "var(--ink)",
                }}>{d.num}</div>
              </div>
            );
          })}
        </div>

        {/* body */}
        <div style={{ display: "flex", position: "relative" }}>
          <Gutter hourH={hourH} width={gutterW} />
          <div style={{ display: "flex", flex: 1, position: "relative" }}>
            {/* full-width faint now line */}
            <div style={{
              position: "absolute", left: 0, right: 0, top: (C.NOW - C.START_H) * hourH,
              height: 1, background: "color-mix(in srgb,var(--terra) 30%,transparent)", zIndex: 5,
            }} />
            {days.map((d, i) => {
              const today = offset === 0 && i === C.TODAY;
              const weekend = i >= 5;
              const dayEvents = layout(events.filter((e) => e.day === i));
              return (
                <div key={d.key} style={{
                  flex: 1, position: "relative", height: gridH,
                  borderLeft: "1px solid var(--line)",
                  background: (weekend && shadeWeekend) ? "color-mix(in srgb,var(--surface-2) 60%,var(--surface))" : "var(--surface)",
                }}>
                  <HourLines hourH={hourH} />
                  {today && <div style={{ position: "absolute", inset: 0, background: "color-mix(in srgb,var(--terra) 4%,transparent)" }} />}
                  {dayEvents.map((e) => {
                    const w = 100 / e._lanes;
                    return (
                      <div key={e.id} style={{ position: "absolute", left: `${e._lane * w}%`, width: `${w}%`, top: 0, bottom: 0 }}>
                        <EventBlock ev={e} hourH={hourH} density={dense ? "compact" : "regular"} />
                      </div>
                    );
                  })}
                  {today && <NowLine hourH={hourH} label={false} />}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
   DAY VIEW (desktop / tablet) — wide blocks + summary rail
════════════════════════════════════════════════════════════ */
function DayView({ days, events, offset, dayIdx, hourH = 70, gutterW = 64, rail = true }) {
  const gridH = (C.END_H - C.START_H) * hourH;
  const today = offset === 0 && dayIdx === C.TODAY;
  const dayEvents = events.filter((e) => e.day === dayIdx).sort((a, b) => a.start - b.start);
  const total = dayEvents.filter((e) => e.status !== "Cancelled").length;

  return (
    <div style={{ display: "flex", flex: 1, minHeight: 0, background: "var(--surface)" }}>
      {/* grid */}
      <div className="cm-scroll" style={{ overflow: "auto", flex: 1 }}>
        <div style={{ display: "flex", position: "relative" }}>
          <Gutter hourH={hourH} width={gutterW} showNow={today} />
          <div style={{ flex: 1, position: "relative", height: gridH, borderLeft: "1px solid var(--line)" }}>
            <HourLines hourH={hourH} />
            {dayEvents.length === 0 && (
              <div style={{
                position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center",
                color: "var(--ink-3)", fontSize: 14, fontWeight: 600,
              }}>No appointments — a well-deserved rest.</div>
            )}
            {layout(dayEvents).map((e) => {
              const w = 100 / e._lanes;
              return (
                <div key={e.id} style={{ position: "absolute", left: `calc(${e._lane * w}% + 4px)`, width: `calc(${w}% - 8px)`, top: 0, bottom: 0 }}>
                  <EventBlock ev={e} hourH={hourH} />
                </div>
              );
            })}
            {today && <NowLine hourH={hourH} />}
          </div>
        </div>
      </div>

      {/* summary rail */}
      {rail && (
        <div className="cm-scroll" style={{
          width: 280, flexShrink: 0, borderLeft: "1px solid var(--line)",
          background: "var(--surface-2)", padding: "20px 18px", overflow: "auto",
        }}>
          <div className="cm-kicker">Day at a glance</div>
          <div className="display" style={{ fontSize: 30, fontWeight: 700, color: "var(--ink)", margin: "4px 0 2px", letterSpacing: "-0.02em" }}>
            <span className="cm-num">{total}</span> visits
          </div>
          <div style={{ fontSize: 12.5, color: "var(--ink-3)", fontWeight: 600, marginBottom: 18 }}>
            {days[dayIdx].label} · {days[dayIdx].date}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {dayEvents.map((e) => {
              const meta = C.TYPES[e.type];
              return (
                <div key={e.id} className="cm-lift" style={{
                  display: "flex", gap: 11, alignItems: "center", padding: "9px 11px",
                  background: "var(--surface)", border: "1px solid var(--line)", borderRadius: "var(--r-md)",
                }}>
                  <div className="cm-num" style={{ width: 42, textAlign: "right", flexShrink: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: "var(--ink)" }}>{C.fmtTime(e.start)}</div>
                    <div style={{ fontSize: 10, color: "var(--ink-3)" }}>{C.durMin(e)}m</div>
                  </div>
                  <div style={{ width: 3, alignSelf: "stretch", borderRadius: 99, background: meta.color, flexShrink: 0 }} />
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ fontSize: 13.5, fontWeight: 700, color: "var(--ink)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{e.patient}</div>
                    <div style={{ fontSize: 11.5, color: "var(--ink-2)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{e.type}</div>
                  </div>
                  <span style={{ width: 7, height: 7, borderRadius: 99, background: C.STATUS_COLORS[e.status], flexShrink: 0 }} />
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
   MOBILE WEEK — Exploration A: adaptive micro-grid (all 7 days)
   Every day shown as an ultra-thin column; events are color
   capsules. Tap-target density preserved via min 18px capsules.
════════════════════════════════════════════════════════════ */
function MobileWeekMicro({ days, events, offset, hourH = 38, shadeWeekend = true }) {
  const gridH = (C.END_H - C.START_H) * hourH;
  const gutterW = 30;
  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", background: "var(--surface)" }}>
      {/* header row */}
      <div style={{ display: "flex", borderBottom: "1px solid var(--line)", background: "var(--surface)" }}>
        <div style={{ width: gutterW, flexShrink: 0 }} />
        {days.map((d, i) => {
          const today = offset === 0 && i === C.TODAY;
          return (
            <div key={d.key} style={{ flex: 1, textAlign: "center", padding: "7px 0 8px" }}>
              <div style={{ fontSize: 9.5, fontWeight: 700, color: today ? "var(--terra-700)" : "var(--ink-3)", letterSpacing: ".02em" }}>{d.letter}</div>
              <div className="cm-num" style={{
                display: "inline-flex", alignItems: "center", justifyContent: "center", marginTop: 3,
                width: 20, height: 20, borderRadius: 99, fontSize: 11, fontWeight: 700,
                background: today ? "var(--terra)" : "transparent", color: today ? "#fff" : "var(--ink)",
              }}>{d.num}</div>
            </div>
          );
        })}
      </div>
      {/* grid */}
      <div className="cm-scroll" style={{ overflow: "auto", flex: 1 }}>
        <div style={{ display: "flex", position: "relative" }}>
          <div style={{ width: gutterW, flexShrink: 0, position: "relative" }}>
            {Array.from({ length: C.END_H - C.START_H + 1 }, (_, k) => C.START_H + k).map((h, i) => (
              <div key={h} className="cm-num" style={{ position: "absolute", top: (h - C.START_H) * hourH, right: 4, transform: "translateY(-50%)", fontSize: 8.5, color: "var(--ink-3)", fontWeight: 600 }}>
                {i > 0 ? h : ""}
              </div>
            ))}
          </div>
          <div style={{ display: "flex", flex: 1, position: "relative" }}>
            <div style={{ position: "absolute", left: 0, right: 0, top: (C.NOW - C.START_H) * hourH, height: 1.5, background: "var(--terra)", zIndex: 5 }}>
              <div style={{ position: "absolute", left: -3, top: -2.5, width: 6, height: 6, borderRadius: 99, background: "var(--terra)" }} />
            </div>
            {days.map((d, i) => {
              const today = offset === 0 && i === C.TODAY;
              const de = events.filter((e) => e.day === i);
              return (
                <div key={d.key} style={{ flex: 1, position: "relative", height: gridH, borderLeft: "1px solid var(--line)", background: today ? "color-mix(in srgb,var(--terra) 5%,var(--surface))" : (i >= 5 && shadeWeekend ? "var(--surface-2)" : "var(--surface)") }}>
                  {Array.from({ length: C.END_H - C.START_H }, (_, k) => k).map((k) => (
                    <div key={k} style={{ position: "absolute", left: 0, right: 0, top: (k + 1) * hourH, height: 1, background: "var(--line)" }} />
                  ))}
                  {de.map((e) => {
                    const meta = C.TYPES[e.type];
                    const top = (e.start - C.START_H) * hourH;
                    const h = Math.max((e.end - e.start) * hourH - 2, 16);
                    const cancelled = e.status === "Cancelled";
                    return (
                      <div key={e.id} title={`${e.patient} · ${e.type}`} style={{
                        position: "absolute", top, height: h, left: 1.5, right: 1.5, borderRadius: 5,
                        background: cancelled ? "var(--surface-3)" : tint(meta.color, 22),
                        borderLeft: `2.5px solid ${meta.color}`, overflow: "hidden", opacity: cancelled ? 0.6 : 1,
                        display: "flex", alignItems: "flex-start", padding: "2px 2px 0 3px",
                      }}>
                        <span style={{ fontSize: 8, fontWeight: 700, color: ink(meta.color, 65), lineHeight: 1.05, letterSpacing: "-0.02em" }}>
                          {e.initials}
                        </span>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
   MOBILE WEEK — Exploration B: swipeable peek columns
   Shows ~3 days at readable width; horizontal snap-scroll with a
   peek of the next column to signal swipe affordance.
════════════════════════════════════════════════════════════ */
function MobileWeekSwipe({ days, events, offset, hourH = 52, shadeWeekend = true }) {
  const gridH = (C.END_H - C.START_H) * hourH;
  const gutterW = 38;
  const colW = 132;
  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", background: "var(--surface)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 14px", borderBottom: "1px solid var(--line)" }}>
        <span style={{ fontSize: 11, color: "var(--ink-3)", fontWeight: 600 }}>Swipe to see the full week</span>
        <div style={{ marginLeft: "auto", display: "flex", gap: 4 }}>
          {days.map((d, i) => (
            <span key={i} style={{ width: 5, height: 5, borderRadius: 99, background: (offset === 0 && i === C.TODAY) ? "var(--terra)" : "var(--line-2)" }} />
          ))}
        </div>
      </div>
      <div style={{ display: "flex", flex: 1, minHeight: 0 }}>
        {/* fixed gutter */}
        <div style={{ width: gutterW, flexShrink: 0, borderRight: "1px solid var(--line)", position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", top: 41, left: 0, right: 0, bottom: 0 }}>
            {Array.from({ length: C.END_H - C.START_H + 1 }, (_, k) => C.START_H + k).map((h, i) => (
              <div key={h} className="cm-num" style={{ position: "absolute", top: (h - C.START_H) * hourH, right: 6, transform: "translateY(-50%)", fontSize: 9.5, color: "var(--ink-3)", fontWeight: 600 }}>
                {i > 0 ? C.fmtAxis(h).slice(0, 2) : ""}
              </div>
            ))}
            <div className="cm-num" style={{ position: "absolute", top: (C.NOW - C.START_H) * hourH, right: 4, transform: "translateY(-50%)", fontSize: 9, fontWeight: 700, color: "var(--terra)", background: "var(--surface)" }}>{C.fmtTime(C.NOW)}</div>
          </div>
        </div>
        {/* scrollable day columns */}
        <div className="cm-scroll" style={{ flex: 1, overflowX: "auto", overflowY: "auto", scrollSnapType: "x mandatory" }}>
          <div style={{ display: "flex", minWidth: "min-content" }}>
            {days.map((d, i) => {
              const today = offset === 0 && i === C.TODAY;
              const de = events.filter((e) => e.day === i);
              return (
                <div key={d.key} style={{ width: colW, flexShrink: 0, scrollSnapAlign: "start", borderRight: "1px solid var(--line)" }}>
                  <div style={{ height: 41, boxSizing: "border-box", textAlign: "center", padding: "6px 0", borderBottom: "1px solid var(--line)", background: today ? "var(--terra-soft)" : "var(--surface)", position: "sticky", top: 0, zIndex: 3 }}>
                    <div style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: ".04em", color: today ? "var(--terra-700)" : "var(--ink-3)" }}>{d.short}</div>
                    <div className="cm-num" style={{ fontSize: 14, fontWeight: 700, color: today ? "var(--terra-700)" : "var(--ink)", marginTop: 1 }}>{d.num}</div>
                  </div>
                  <div style={{ position: "relative", height: gridH, background: today ? "color-mix(in srgb,var(--terra) 4%,var(--surface))" : (i >= 5 && shadeWeekend ? "var(--surface-2)" : "var(--surface)") }}>
                    {Array.from({ length: C.END_H - C.START_H }, (_, k) => k).map((k) => (
                      <div key={k} style={{ position: "absolute", left: 0, right: 0, top: (k + 1) * hourH, height: 1, background: "var(--line)" }} />
                    ))}
                    {today && <div style={{ position: "absolute", left: 0, right: 0, top: (C.NOW - C.START_H) * hourH, height: 2, background: "var(--terra)", zIndex: 4 }}><div style={{ position: "absolute", left: -3, top: -2, width: 7, height: 7, borderRadius: 99, background: "var(--terra)" }} /></div>}
                    {de.map((e) => (
                      <div key={e.id} style={{ position: "absolute", inset: 0 }}>
                        <EventBlock ev={e} hourH={hourH} density="compact" />
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
   MOBILE WEEK — Exploration C: week-strip + load bars + agenda
   The week is a tappable day strip with mini load bars; the
   selected day expands into a clean vertical agenda below.
════════════════════════════════════════════════════════════ */
function MobileWeekStrip({ days, events, offset }) {
  const [sel, setSel] = useState(offset === 0 ? C.TODAY : 0);
  const maxLoad = Math.max(...days.map((_, i) => events.filter((e) => e.day === i).length), 1);
  const de = events.filter((e) => e.day === sel).sort((a, b) => a.start - b.start);

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", background: "var(--canvas)" }}>
      {/* day strip */}
      <div style={{ display: "flex", gap: 5, padding: "10px 12px 14px", background: "var(--surface)", borderBottom: "1px solid var(--line)" }}>
        {days.map((d, i) => {
          const today = offset === 0 && i === C.TODAY;
          const on = i === sel;
          const load = events.filter((e) => e.day === i).length;
          return (
            <button key={d.key} onClick={() => setSel(i)} style={{
              flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 5,
              padding: "8px 0 7px", borderRadius: 14, border: "none", cursor: "pointer",
              background: on ? "var(--ink)" : "transparent", transition: "background .18s",
            }}>
              <span style={{ fontSize: 10, fontWeight: 700, color: on ? "rgba(255,255,255,.7)" : "var(--ink-3)" }}>{d.letter}</span>
              <span className="cm-num" style={{
                display: "flex", alignItems: "center", justifyContent: "center", width: 26, height: 26, borderRadius: 99,
                fontSize: 13.5, fontWeight: 700,
                background: today && !on ? "var(--terra)" : "transparent",
                color: on ? "#fff" : (today ? "#fff" : "var(--ink)"),
              }}>{d.num}</span>
              {/* load bar */}
              <span style={{ display: "flex", gap: 1.5, height: 4, alignItems: "flex-end" }}>
                {load === 0
                  ? <span style={{ width: 16, height: 2, borderRadius: 99, background: on ? "rgba(255,255,255,.25)" : "var(--line-2)" }} />
                  : Array.from({ length: Math.min(load, 4) }, (_, k) => (
                    <span key={k} style={{ width: 3, height: 4, borderRadius: 99, background: on ? "rgba(255,255,255,.85)" : "var(--terra)", opacity: 1 - k * 0.12 }} />
                  ))}
              </span>
            </button>
          );
        })}
      </div>

      {/* selected-day agenda */}
      <div className="cm-scroll" style={{ flex: 1, overflow: "auto", padding: "14px 14px 20px" }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginBottom: 12 }}>
          <span className="display" style={{ fontSize: 19, fontWeight: 700, color: "var(--ink)" }}>{days[sel].label}</span>
          <span style={{ fontSize: 12.5, color: "var(--ink-3)", fontWeight: 600, whiteSpace: "nowrap" }}>{de.filter((e) => e.status !== "Cancelled").length} visits</span>
        </div>
        {de.length === 0 && (
          <div style={{ padding: "40px 0", textAlign: "center", color: "var(--ink-3)", fontSize: 13.5, fontWeight: 600 }}>
            No appointments — a well-deserved rest.
          </div>
        )}
        <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
          {de.map((e) => {
            const meta = C.TYPES[e.type];
            const cancelled = e.status === "Cancelled";
            return (
              <div key={e.id} className="cm-lift" style={{
                display: "flex", gap: 0, background: "var(--surface)", border: "1px solid var(--line)",
                borderRadius: "var(--r-md)", overflow: "hidden", opacity: cancelled ? 0.62 : 1,
              }}>
                <div style={{ width: 4, background: meta.color, flexShrink: 0 }} />
                <div style={{ padding: "12px 14px", flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "nowrap" }}>
                    <span className="cm-num" style={{ fontSize: 13, fontWeight: 700, color: ink(meta.color, 60), whiteSpace: "nowrap" }}>{C.fmtTime(e.start)}–{C.fmtTime(e.end)}</span>
                    <span style={{ fontSize: 10.5, fontWeight: 600, color: "var(--ink-3)", whiteSpace: "nowrap" }}>{C.durMin(e)} min</span>
                    <span style={{ marginLeft: "auto", display: "inline-flex", alignItems: "center", gap: 5, fontSize: 10.5, fontWeight: 600, color: ink(C.STATUS_COLORS[e.status], 70), whiteSpace: "nowrap", flexShrink: 0 }}>
                      <span style={{ width: 6, height: 6, borderRadius: 99, background: C.STATUS_COLORS[e.status], flexShrink: 0 }} />{e.status}
                    </span>
                  </div>
                  <div style={{ fontSize: 15, fontWeight: 700, color: "var(--ink)", marginTop: 5, textDecoration: cancelled ? "line-through" : "none" }}>{e.patient}</div>
                  <div style={{ fontSize: 12.5, color: "var(--ink-2)", marginTop: 1 }}>{e.type} · {e.room}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
   MOBILE WEEK — Combo: Agenda ↔ Columns toggle
   • Agenda mode  → full-week chronological list, grouped by day
   • Columns mode → 3-up scrollable time grid (all 7 days, natural
                    swipe reveals more; toolbar arrows navigate weeks)
   Works for both size="sm" and size="md"
════════════════════════════════════════════════════════════ */
function MobileWeekCombo({ days, events, offset, hourH = 52, shadeWeekend = true, initialMode = "agenda" }) {
  const [mode, setMode] = useState(initialMode);
  const colsRef = useRef(null);
  const gridH = (C.END_H - C.START_H) * hourH;
  const gutterW = 36;

  /* scroll columns to show today on mount / week change */
  useEffect(() => {
    if (mode === "columns" && colsRef.current) {
      const cw = colsRef.current.offsetWidth;
      const colW = cw / 3;
      colsRef.current.scrollLeft = Math.max(0, (C.TODAY - 1)) * colW;
    }
  }, [mode, offset]);

  /* ── Sub-toggle ── */
  const subToggle = (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: "8px 14px 9px", background: "var(--surface)", borderBottom: "1px solid var(--line)" }}>
      <div style={{ display: "flex", padding: 3, gap: 2, borderRadius: "var(--r-pill)", background: "var(--surface-3)", border: "1px solid var(--line)" }}>
        {["agenda", "columns"].map((m) => {
          const on = mode === m;
          return (
            <button key={m} onClick={() => setMode(m)} style={{
              height: 30, padding: "0 18px", borderRadius: "var(--r-pill)", border: "none",
              background: on ? "var(--surface)" : "transparent",
              color: on ? "var(--ink)" : "var(--ink-3)",
              fontWeight: on ? 700 : 600, fontSize: 13, fontFamily: "var(--font-ui)",
              boxShadow: on ? "var(--shadow-sm)" : "none", transition: "all .18s",
            }}>{m === "agenda" ? "Agenda" : "Columns"}</button>
          );
        })}
      </div>
    </div>
  );

  /* ── Agenda mode: full-week chronological list grouped by day ── */
  const agendaBody = (
    <div className="cm-scroll" style={{ flex: 1, overflow: "auto", padding: "6px 14px 24px" }}>
      {days.map((d, i) => {
        const today = offset === 0 && i === C.TODAY;
        const de = events.filter((e) => e.day === i).sort((a, b) => a.start - b.start);
        const count = de.filter((e) => e.status !== "Cancelled").length;
        return (
          <div key={d.key} style={{ marginBottom: 20 }}>
            {/* day header */}
            <div style={{
              display: "flex", alignItems: "center", gap: 10, padding: "10px 2px 8px",
              borderBottom: `2px solid ${today ? "var(--terra)" : "var(--line)"}`,
              marginBottom: 9,
            }}>
              <div style={{
                display: "flex", alignItems: "center", justifyContent: "center",
                width: 30, height: 30, borderRadius: "var(--r-pill)", flexShrink: 0,
                background: today ? "var(--terra)" : "var(--surface-3)",
                color: today ? "#fff" : "var(--ink-3)",
              }}>
                <span className="cm-num" style={{ fontSize: 13, fontWeight: 700 }}>{d.num}</span>
              </div>
              <div>
                <span className="display" style={{ fontSize: 15, fontWeight: 700, color: today ? "var(--terra-700)" : "var(--ink)", letterSpacing: "-0.02em" }}>{d.label}</span>
                <span style={{ fontSize: 11.5, color: "var(--ink-3)", marginLeft: 8, fontWeight: 600 }}>{d.date}</span>
              </div>
              {count > 0 && (
                <span className="cm-num" style={{ marginLeft: "auto", fontSize: 12, fontWeight: 700, color: today ? "var(--terra)" : "var(--ink-3)" }}>{count} visit{count !== 1 ? "s" : ""}</span>
              )}
            </div>
            {/* events */}
            {de.length === 0 ? (
              <div style={{ padding: "6px 2px 2px", fontSize: 12.5, color: "var(--ink-3)", fontStyle: "italic" }}>No appointments</div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {de.map((e) => {
                  const meta = C.TYPES[e.type];
                  const cancelled = e.status === "Cancelled";
                  return (
                    <div key={e.id} className="cm-lift" style={{
                      display: "flex", background: "var(--surface)", border: "1px solid var(--line)",
                      borderRadius: "var(--r-md)", overflow: "hidden", opacity: cancelled ? 0.62 : 1,
                    }}>
                      <div style={{ width: 4, background: meta.color, flexShrink: 0 }} />
                      <div style={{ padding: "10px 13px", flex: 1, minWidth: 0 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "nowrap" }}>
                          <span className="cm-num" style={{ fontSize: 12.5, fontWeight: 700, color: ink(meta.color, 60), whiteSpace: "nowrap" }}>
                            {C.fmtTime(e.start)}–{C.fmtTime(e.end)}
                          </span>
                          <span style={{ fontSize: 10, fontWeight: 600, color: "var(--ink-3)", whiteSpace: "nowrap" }}>{C.durMin(e)} min</span>
                          <span style={{ marginLeft: "auto", display: "inline-flex", alignItems: "center", gap: 4, fontSize: 10, fontWeight: 600, color: ink(C.STATUS_COLORS[e.status], 70), whiteSpace: "nowrap", flexShrink: 0 }}>
                            <span style={{ width: 5, height: 5, borderRadius: 99, background: C.STATUS_COLORS[e.status], flexShrink: 0 }} />{e.status}
                          </span>
                        </div>
                        <div style={{ fontSize: 14, fontWeight: 700, color: "var(--ink)", marginTop: 3, textDecoration: cancelled ? "line-through" : "none", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{e.patient}</div>
                        <div style={{ fontSize: 12, color: "var(--ink-2)", marginTop: 1 }}>{e.type} · {e.room}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );

  /* ── Columns mode: all 7 days, 3-up scroll, no internal nav ── */
  const columnsBody = (
    <div style={{ display: "flex", flex: 1, minHeight: 0 }}>
      {/* gutter */}
      <div style={{ width: gutterW, flexShrink: 0, borderRight: "1px solid var(--line)", position: "relative", overflow: "hidden", background: "var(--surface)" }}>
        <div style={{ position: "absolute", top: 42, left: 0, right: 0, bottom: 0 }}>
          {Array.from({ length: C.END_H - C.START_H + 1 }, (_, k) => C.START_H + k).map((h, i) => (
            <div key={h} className="cm-num" style={{ position: "absolute", top: (h - C.START_H) * hourH, right: 5, transform: "translateY(-50%)", fontSize: 9.5, color: "var(--ink-3)", fontWeight: 600 }}>
              {i > 0 && !(Math.abs(h - C.NOW) < 0.4) ? C.fmtAxis(h).slice(0, 2) : ""}
            </div>
          ))}
          <div className="cm-num" style={{ position: "absolute", top: (C.NOW - C.START_H) * hourH, right: 4, transform: "translateY(-50%)", fontSize: 9, fontWeight: 700, color: "var(--terra)", background: "var(--surface)" }}>{C.fmtTime(C.NOW)}</div>
        </div>
      </div>
      {/* 7-col scroll, 3 visible at a time */}
      <div ref={colsRef} className="cm-scroll"
        style={{ flex: 1, overflowX: "auto", overflowY: "auto", scrollSnapType: "x mandatory" }}>
        <div style={{ display: "flex" }}>
          {days.map((d, i) => {
            const today = offset === 0 && i === C.TODAY;
            const weekend = i >= 5;
            const de = events.filter((e) => e.day === i);
            return (
              <div key={d.key} style={{ flex: "0 0 calc(33.333% - 0.1px)", minWidth: 80, scrollSnapAlign: "start", borderLeft: "1px solid var(--line)", display: "flex", flexDirection: "column" }}>
                <div style={{
                  height: 42, textAlign: "center", padding: "5px 0", borderBottom: "1px solid var(--line)",
                  background: today ? "var(--terra-soft)" : "var(--surface)",
                  position: "sticky", top: 0, zIndex: 3, flexShrink: 0,
                }}>
                  <div style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: ".04em", color: today ? "var(--terra-700)" : "var(--ink-3)" }}>{d.short}</div>
                  <div className="cm-num" style={{ fontSize: 15, fontWeight: 700, color: today ? "var(--terra-700)" : "var(--ink)", marginTop: 2 }}>{d.num}</div>
                </div>
                <div style={{ position: "relative", height: gridH, flexShrink: 0, background: today ? "color-mix(in srgb,var(--terra) 4%,var(--surface))" : ((weekend && shadeWeekend) ? "var(--surface-2)" : "var(--surface)") }}>
                  {Array.from({ length: C.END_H - C.START_H }, (_, k) => k).map((k) => (
                    <div key={k} style={{ position: "absolute", left: 0, right: 0, top: (k + 1) * hourH, height: 1, background: "var(--line)" }} />
                  ))}
                  {today && (
                    <div style={{ position: "absolute", left: 0, right: 0, top: (C.NOW - C.START_H) * hourH, height: 2, background: "var(--terra)", zIndex: 4 }}>
                      <div style={{ position: "absolute", left: -3, top: -2.5, width: 7, height: 7, borderRadius: 99, background: "var(--terra)" }} />
                    </div>
                  )}
                  {layout(de).map((e) => {
                    const w = 100 / e._lanes;
                    return (
                      <div key={e.id} style={{ position: "absolute", left: `${e._lane * w}%`, width: `${w}%`, top: 0, bottom: 0 }}>
                        <EventBlock ev={e} hourH={hourH} density="compact" />
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", background: "var(--canvas)" }}>
      {subToggle}
      <div style={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column" }}>
        {mode === "agenda" ? agendaBody : columnsBody}
      </div>
    </div>
  );
}


/* ════════════════════════════════════════════════════════════
   ORCHESTRATOR — full Calendar with toolbar + state
════════════════════════════════════════════════════════════ */
function Calendar({ size = "lg", initialView = "week", mobileWeek = "strip", showToolbar = true, density = 1, shadeWeekend = true, initialWeekMode = "agenda" }) {
  const [view, setView] = useState(initialView);
  const [offset, setOffset] = useState(0);
  const [dayIdx, setDayIdx] = useState(C.TODAY);

  const days = C.daysForWeek(offset);
  const events = C.eventsForWeek(offset);

  const onToday = () => { setOffset(0); setDayIdx(C.TODAY); };

  const tbSize = size === "lg" ? "lg" : size === "md" ? "md" : "sm";
  const hourH = Math.round((size === "lg" ? 64 : size === "md" ? 56 : 48) * density);

  let body;
  if (view === "day") {
    body = <DayView days={days} events={events} offset={offset} dayIdx={((dayIdx % 7) + 7) % 7} hourH={Math.round((size === "lg" ? 70 : 60) * density)} rail={size === "lg"} />;
  } else if (size === "sm" || (size === "md" && mobileWeek === "combo")) {
    const comboH = Math.round((size === "md" ? 62 : 52) * density);
    if (mobileWeek === "combo") body = <MobileWeekCombo days={days} events={events} offset={offset} hourH={comboH} shadeWeekend={shadeWeekend} initialMode={initialWeekMode} />;
    else if (mobileWeek === "micro") body = <MobileWeekMicro days={days} events={events} offset={offset} hourH={Math.round(38 * density)} shadeWeekend={shadeWeekend} />;
    else if (mobileWeek === "swipe") body = <MobileWeekSwipe days={days} events={events} offset={offset} hourH={Math.round(52 * density)} shadeWeekend={shadeWeekend} />;
    else body = <MobileWeekStrip days={days} events={events} offset={offset} />;
  } else {
    body = <WeekView days={days} events={events} offset={offset} hourH={hourH} dense={size === "md"} shadeWeekend={shadeWeekend} />;
  }

  return (
    <div className="cm-root" style={{ display: "flex", flexDirection: "column", height: "100%", background: "var(--surface)", overflow: "hidden" }}>
      {showToolbar && (
        <Toolbar view={view} setView={setView} offset={offset} setOffset={setOffset}
          dayIdx={((dayIdx % 7) + 7) % 7} setDayIdx={setDayIdx} days={days} size={tbSize} onToday={onToday} />
      )}
      {body}
    </div>
  );
}

Object.assign(window.CalUI, { Calendar, WeekView, DayView, MobileWeekMicro, MobileWeekSwipe, MobileWeekStrip });
})();
