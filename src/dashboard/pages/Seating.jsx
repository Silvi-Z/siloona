import { useRef, useState } from 'react';
import Icon from '../utils/icons';
import EmptyState from '../components/EmptyState';
import { Seg } from '../components/Controls';
import { useDashboard } from '../state/DashboardContext';
import { fullName, ppl } from '../data/selectors';
import { RSVP } from '../data/constants';
import {
  SHAPES, MAX_SEATS, MIN_SEATS, tablesOf, tableById, guestsAt, seatedAt, unseated, seatingStats,
  addTable, updateTable, removeTable, undoRemoveTable, seatGuest, seatingCsv,
} from '../data/seating';
import { hasFeature, linkedOrder } from '../data/orderLinks';
import '../seating.css';

// «Սեղաններ» — the seating plan: tables on a floor plan that can be dragged
// around, the seats drawn around each table (filled as guests are seated),
// and the guests without a table beside it. A guest is seated by dragging
// them onto a table, or (on a phone too) by choosing the table from a list.
// Phones get the same floor plan, scrolled sideways.
// Everything is saved with the event (see data/seating.js).

// The drawn size of a table, in px.
function tableSize(t) {
  if (t.shape === 'rect') {
    const perSide = Math.ceil(t.seats / 2);
    return { w: Math.min(320, Math.max(84, 28 + perSide * 26)), h: 58 };
  }
  const d = Math.min(170, Math.max(78, 58 + t.seats * 5));
  return { w: d, h: d };
}

// Where each seat sits around the table, relative to the table's centre.
function seatSpots(t, { w, h }) {
  const n = t.seats, gap = 13, out = [];
  if (t.shape === 'rect') {
    const top = Math.ceil(n / 2), bottom = n - top;
    const row = (count, y) => { for (let i = 0; i < count; i++) out.push([-w / 2 + (w / count) * (i + 0.5), y]); };
    row(top, -h / 2 - gap);
    row(bottom, h / 2 + gap);
    return out;
  }
  const r = w / 2 + gap;
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 - Math.PI / 2; out.push([Math.cos(a) * r, Math.sin(a) * r]); }
  return out;
}

function TableShape({ ev, t, selected, onSelect, onMove, onDropGuest, hallRef }) {
  const size = tableSize(t);
  const seated = seatedAt(ev, t.id);
  const over = seated - t.seats;
  const [drag, setDrag] = useState(null); // { x, y } while dragging
  const [hot, setHot] = useState(false); // a guest is dragged over it
  const start = useRef(null);
  const x = drag ? drag.x : t.x, y = drag ? drag.y : t.y;

  const down = (e) => {
    if (e.button !== 0) return;
    start.current = { cx: e.clientX, cy: e.clientY, x: t.x, y: t.y, moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e) => {
    const s = start.current;
    if (!s) return;
    const dx = e.clientX - s.cx, dy = e.clientY - s.cy;
    if (!s.moved && Math.hypot(dx, dy) < 4) return;
    s.moved = true;
    const box = hallRef.current.getBoundingClientRect();
    // keep the whole table, seats included, inside the hall
    const mx = ((size.w / 2 + 22) / box.width) * 100, my = ((size.h / 2 + 22) / box.height) * 100;
    const fit = (v, m) => Math.min(100 - m, Math.max(m, v));
    setDrag({ x: fit(s.x + (dx / box.width) * 100, mx), y: fit(s.y + (dy / box.height) * 100, my) });
  };
  const up = () => {
    const s = start.current;
    start.current = null;
    if (!s) return;
    if (s.moved && drag) onMove(t.id, drag.x, drag.y);
    else onSelect(t.id);
    setDrag(null);
  };
  // arrow keys nudge the table (Shift: further)
  const key = (e) => {
    const step = e.shiftKey ? 5 : 1;
    const d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
    if (!d) return;
    e.preventDefault();
    onMove(t.id, t.x + d[0], t.y + d[1]);
  };

  return (
    <button
      type="button"
      className={`st-table ${t.shape} ${selected ? 'sel' : ''} ${over > 0 ? 'over' : ''} ${hot ? 'hot' : ''} ${drag ? 'drag' : ''}`}
      style={{ left: `${x}%`, top: `${y}%`, width: size.w, height: size.h }}
      onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={() => { start.current = null; setDrag(null); }}
      onKeyDown={key}
      onClick={(e) => { if (e.detail === 0) onSelect(t.id); }}
      onDragOver={(e) => { e.preventDefault(); setHot(true); }}
      onDragLeave={() => setHot(false)}
      onDrop={(e) => { e.preventDefault(); setHot(false); const id = e.dataTransfer.getData('text/guest'); if (id) onDropGuest(id, t.id); }}
      aria-label={`${t.name}՝ ${seated} / ${t.seats} տեղ`}
      aria-pressed={selected}
    >
      {seatSpots(t, size).map(([sx, sy], i) => (
        <i key={i} className={`st-seat ${i < seated ? 'on' : ''}`} style={{ transform: `translate(calc(${sx}px - 50%), calc(${sy}px - 50%))` }} />
      ))}
      <span className="st-name">{t.name}</span>
      <span className="st-count">{seated}/{t.seats}{over > 0 && <b> +{over}</b>}</span>
    </button>
  );
}

function GuestLine({ g, ev, onSeat, draggable = true, children }) {
  return (
    <li
      className={`st-guest ${g.rsvp}`}
      draggable={draggable}
      onDragStart={(e) => { e.dataTransfer.setData('text/guest', g.id); e.dataTransfer.effectAllowed = 'move'; }}
    >
      <span className="st-g-name">
        <span>{fullName(g)}</span>
        <small>{ppl(g)} տեղ{g.rsvp !== 'confirmed' ? ` · ${RSVP[g.rsvp].l}` : ''}</small>
      </span>
      {onSeat && (
        <select className="input st-pick" value="" aria-label={`Սեղան՝ ${fullName(g)}`} onChange={(e) => onSeat(g.id, e.target.value)}>
          <option value="" disabled>Սեղան…</option>
          {tablesOf(ev).map((t) => <option key={t.id} value={t.id}>{t.name} · {seatedAt(ev, t.id)}/{t.seats}</option>)}
        </select>
      )}
      {children}
    </li>
  );
}

function TablePanel({ ev, t, dash, onClose }) {
  const seated = seatedAt(ev, t.id);
  const here = guestsAt(ev, t.id);
  const free = unseated(ev);
  const change = (patch) => { updateTable(ev, t.id, patch); dash.bump(); };
  const remove = () => {
    const removed = removeTable(ev, t.id);
    onClose();
    dash.bump();
    dash.toast(`${t.name}ը ջնջվեց`, () => { undoRemoveTable(ev, removed); dash.bump(); });
  };
  return (
    <div className="st-panel-in">
      <div className="st-panel-h">
        <input className="input st-title" value={t.name} onChange={(e) => change({ name: e.target.value })} aria-label="Սեղանի անունը" />
        <button type="button" className="icon-btn sm" onClick={onClose} aria-label="Փակել"><Icon name="close" /></button>
      </div>
      <div className="st-row">
        <Seg value={t.shape} onChange={(v) => change({ shape: v })} items={Object.entries(SHAPES)} />
      </div>
      <div className="st-row st-seats">
        <span>Տեղերի քանակ</span>
        <div className="st-step">
          <button type="button" className="icon-btn sm" disabled={t.seats <= MIN_SEATS} onClick={() => change({ seats: t.seats - 1 })} aria-label="Պակասեցնել">−</button>
          <input className="input" type="number" min={MIN_SEATS} max={MAX_SEATS} value={t.seats} onChange={(e) => change({ seats: e.target.value })} aria-label="Տեղերի քանակ" />
          <button type="button" className="icon-btn sm" disabled={t.seats >= MAX_SEATS} onClick={() => change({ seats: t.seats + 1 })} aria-label="Ավելացնել">+</button>
        </div>
      </div>
      <p className={`st-fill ${seated > t.seats ? 'over' : ''}`}>
        {seated > t.seats ? `${seated - t.seats} մարդ ավել է, քան տեղերը` : `Զբաղված է ${seated} / ${t.seats} տեղ`}
      </p>
      <ul className="st-list">
        {here.map((g) => (
          <GuestLine key={g.id} g={g} ev={ev}>
            <button type="button" className="icon-btn sm bare" onClick={() => { seatGuest(ev, g.id, null); dash.bump(); }} aria-label={`Հանել ${fullName(g)}-ին սեղանից`}><Icon name="close" /></button>
          </GuestLine>
        ))}
        {!here.length && <li className="st-none">Այս սեղանի շուրջ դեռ հյուրեր չկան</li>}
      </ul>
      {free.length > 0 && (
        <select className="input st-add" value="" onChange={(e) => { seatGuest(ev, e.target.value, t.id); dash.bump(); }} aria-label="Ավելացնել հյուր">
          <option value="" disabled>+ Ավելացնել հյուր…</option>
          {free.map((g) => <option key={g.id} value={g.id}>{fullName(g)} · {ppl(g)} տեղ</option>)}
        </select>
      )}
      <button type="button" className="btn sm st-del" onClick={remove}><Icon name="trash" /> Ջնջել սեղանը</button>
    </div>
  );
}

export default function Seating() {
  const dash = useDashboard();
  const ev = dash.ctx();
  const hallRef = useRef(null);
  const [selId, setSelId] = useState(null);
  const [onlyYes, setOnlyYes] = useState(false);
  const [q, setQ] = useState('');
  const [hotList, setHotList] = useState(false);

  const tables = tablesOf(ev);
  const sel = tableById(ev, selId);
  const st = seatingStats(ev);
  const needle = q.trim().toLowerCase();
  const waiting = unseated(ev)
    .filter((g) => (!onlyYes || g.rsvp === 'confirmed') && (!needle || `${fullName(g)} ${g.family}`.toLowerCase().includes(needle)))
    .sort((a, b) => (a.family || '').localeCompare(b.family || '', 'hy') || fullName(a).localeCompare(fullName(b), 'hy'));

  const add = (shape) => { const t = addTable(ev, shape); setSelId(t.id); dash.bump(); };
  const move = (id, x, y) => { updateTable(ev, id, { x, y }); dash.bump(); };
  const seat = (gid, tid) => { seatGuest(ev, gid, tid); dash.bump(); };
  const copyCsv = () => navigator.clipboard?.writeText(seatingCsv(ev)).then(() => dash.toast('Ցուցակը պատճենվեց'));
  // «Ձեր սեղանը» (the seating add-on): this plan becomes the list guests
  // search on the invitation — the same list the order page fills in
  const toInvitation = hasFeature(ev, 'seating');
  const [sending, setSending] = useState(false);
  const sendToInvitation = async () => {
    const l = linkedOrder(ev);
    const rows = ev.guests.filter((g) => g.table && tableById(ev, g.table) && fullName(g))
      .map((g) => ({ name: fullName(g), table: tableById(ev, g.table).name }));
    if (!rows.length) { dash.toast('Դեռ ոչ մեկին սեղան նշանակված չէ'); return; }
    const post = async (body) => {
      const r = await fetch('/api/orders/status', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: l.orderId, t: l.token, ...body }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d?.error?.message || d?.message || 'Չհաջողվեց');
      return d;
    };
    setSending(true);
    try {
      // the time guests start seeing their table: as set before, else the event's day
      const now = await post({ action: 'seating_get' });
      const p = (n) => String(n).padStart(2, '0');
      const day = ev.date instanceof Date && !ev.dateUnset ? `${ev.date.getFullYear()}-${p(ev.date.getMonth() + 1)}-${p(ev.date.getDate())}` : null;
      const revealAt = now.revealAt || day || new Date().toISOString();
      await post({ action: 'seating_save', rows, revealAt });
      dash.toast(`Հրավերում թարմացվեց՝ ${rows.length} հյուր`);
    } catch (e) { dash.toast(e.message); }
    setSending(false);
  };

  return (
    <>
      <div className="toolbar">
        <button className="btn" onClick={() => add('round')}><Icon name="plus" /> Կլոր սեղան</button>
        <button className="btn" onClick={() => add('rect')}><Icon name="plus" /> Ուղղանկյուն սեղան</button>
        <div className="spacer" />
        {st.tables > 0 && <button className="btn" onClick={copyCsv}><Icon name="copy" /> Պատճենել ցուցակը</button>}
        {toInvitation && st.tables > 0 && <button className="btn primary" disabled={sending} onClick={sendToInvitation}><Icon name="send" /> {sending ? 'Թարմացվում է…' : 'Թարմացնել հրավերում'}</button>}
      </div>
      <p className="small muted st-sum">
        {st.tables} սեղան · {st.seated} / {st.seats} տեղ զբաղված · {st.waiting} մարդ առանց սեղանի
        {st.over > 0 && <span className="st-warn"> · {st.over} սեղանում տեղերը չեն բավարարում</span>}
      </p>
      {/* without the add-on the plan is the couple's own: guests don't see it */}
      {!toInvitation && st.tables > 0 && <p className="small muted" style={{ margin: '-6px 0 14px' }}>Այս դասավորությունը տեսնում եք միայն Դուք։ Որ հյուրերը հրավերում գտնեն իրենց սեղանը, անհրաժեշտ է «Ձեր սեղանը» հավելումը։</p>}

      <div className="st-layout">
        <div className="st-hall-wrap">
          <div className={`st-hall${tables.length ? ' has-tables' : ''}`} ref={hallRef} onPointerDown={(e) => { if (e.target === e.currentTarget) setSelId(null); }}>
            {tables.map((t) => (
              <TableShape key={t.id} ev={ev} t={t} selected={t.id === selId} hallRef={hallRef}
                onSelect={(id) => setSelId(id === selId ? null : id)} onMove={move} onDropGuest={seat} />
            ))}
            {!tables.length && (
              <div className="st-empty">
                <EmptyState title="Սեղաններ դեռ չկան" sub="Ավելացրեք սեղաններ, դասավորեք դրանք դահլիճում և նստեցրեք հյուրերին">
                  <button className="btn sm primary" onClick={() => add('round')}><Icon name="plus" /> Ավելացնել սեղան</button>
                </EmptyState>
              </div>
            )}
          </div>
          {tables.length > 0 && <p className="small muted st-hint">Քաշեք սեղանները՝ տեղաշարժելու համար, և հյուրերին՝ սեղանի վրա։ Սեղմեք սեղանի վրա՝ այն խմբագրելու համար։</p>}
          {/* phones: the same floor plan, scrolled sideways; guests are seated from the panel below */}
          {tables.length > 0 && <p className="small muted st-hint-m">Սահեցրեք դահլիճը կողքի վրա և քաշեք սեղանները։ Սեղմեք սեղանին՝ ներքևում հյուրեր ավելացնելու համար։</p>}
        </div>

        <aside className="st-panel panel">
          {sel ? (
            <TablePanel ev={ev} t={sel} dash={dash} onClose={() => setSelId(null)} />
          ) : (
            <div className="st-panel-in">
              <div className="st-panel-h"><h3>Առանց սեղանի · {st.waiting}</h3></div>
              <input className="input" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Որոնել հյուր…" aria-label="Որոնել հյուր" />
              <label className="st-only"><input type="checkbox" className="cbx" checked={onlyYes} onChange={(e) => setOnlyYes(e.target.checked)} /> Միայն «Կգան»</label>
              <ul
                className={`st-list ${hotList ? 'hot' : ''}`}
                onDragOver={(e) => { e.preventDefault(); setHotList(true); }}
                onDragLeave={() => setHotList(false)}
                onDrop={(e) => { e.preventDefault(); setHotList(false); const id = e.dataTransfer.getData('text/guest'); if (id) seat(id, null); }}
              >
                {waiting.map((g) => <GuestLine key={g.id} g={g} ev={ev} onSeat={tables.length ? seat : null} />)}
                {!waiting.length && <li className="st-none">{ev.guests.length ? 'Բոլոր հյուրերն ունեն սեղան' : 'Հյուրերի ցուցակը դատարկ է'}</li>}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </>
  );
}
