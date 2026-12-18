import { useEffect, useState } from 'react';
import Icon from '../utils/icons';
import { Badge } from '../components/Badge';
import { MenuItem } from '../components/Overlays';
import EventTitle from '../components/EventTitle';
import { useDashboard } from '../state/DashboardContext';
import { stats, grp, fullName, ppl, evDateTime, invUrl } from '../data/selectors';
import { RSVP, CHANNELS, INVITE_ST, ATT, GUEST_SIDE, TYPES } from '../data/constants';
import { tableById } from '../data/seating';
import { TODAY, dayDiff, fmtDay, num, relTime, nowX } from '../utils/format';
import * as actions from '../data/actions';
import { openGuestForm, openGuestDrawer } from '../modals/GuestModal';
import { openGroupsModal, openImportModal } from '../modals/GroupsModal';
import { openSendInvites } from '../modals/SendInvitesModal';
import { answerCells, answerColumns, wishesBookHref } from '../data/orderLinks';
import { dateSectionOf, invitationTime } from '../data/designPrefill';
import TelegramNotify from '../components/TelegramNotify';
import { canChangeLink, openChangeLink } from '../modals/ChangeLinkModal';
import { xlsxBlob } from '../utils/xlsx';
import '../home.css';

// «Գլխավոր» — the customer's first screen: how many days are left, who is
// coming, and the whole guest list with everything known about each guest
// (row → the existing guest drawer). Built on the same event data and
// actions as the other pages; the full «Հյուրեր և RSVP» page stays as it
// was. It also took the place of the old «Վահանակ» (#event opens it).

const PER = 30;

function Countdown({ target }) {
  const calc = () => {
    let ms = Math.max(0, target.getTime() - nowX().getTime());
    const d = Math.floor(ms / 864e5); ms -= d * 864e5;
    const h = Math.floor(ms / 36e5); ms -= h * 36e5;
    const m = Math.floor(ms / 6e4);
    const s = Math.floor((ms - m * 6e4) / 1000);
    return [[d, 'օր'], [h, 'ժամ'], [m, 'րոպե'], [s, 'վայրկյան']];
  };
  const [vals, setVals] = useState(calc);
  useEffect(() => {
    const id = setInterval(() => setVals(calc()), 1000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target]);
  return (
    <div className="gh-cd" aria-label="Մինչև տոնը">
      {vals.map(([v, l], i) => (
        <div key={l} className="gh-cd-unit"><b>{i === 0 ? v : String(v).padStart(2, '0')}</b><small>{l}</small></div>
      ))}
    </div>
  );
}

// The guest list as rows: the same columns for the Excel file and the copied text.
function guestTable(ev, list) {
  const wed = ev.type === 'wedding';
  const head = ['Անուն', 'Ազգանուն', ...(wed ? ['Կողմ'] : []), 'Խումբ', 'Ընտանիք', 'Հեռախոս', 'Email', 'Պատասխան', 'Մարդ', 'Ուղեկցողներ', 'Հրավերի ալիք', 'Հրավերի կարգավիճակ', 'Ներկայություն', 'Սեղան', 'Նշումներ', ...answerColumns(ev)];
  const rows = list.map(g => [g.first, g.last, ...(wed ? [g.side ? GUEST_SIDE[g.side] : ''] : []), grp(ev, g.group).name, g.family, g.phone, g.email, RSVP[g.rsvp].l, ppl(g), +g.companions || 0, CHANNELS[g.channel]?.l, INVITE_ST[g.inviteStatus]?.l, ATT[g.att]?.l, tableById(ev, g.table)?.name || '', g.notes, ...answerCells(ev, g)]);
  return { head, rows, answerAt: head.indexOf('Պատասխան') };
}
const csvOf = rows => rows.map(r => r.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\r\n');
const guestCsv = (ev, list) => { const t = guestTable(ev, list); return csvOf([t.head, ...t.rows]); };

// «Ներբեռնել Excel ֆայլ»: a formatted .xlsx (utils/xlsx.js) — the event and
// date on top, a wine header row, the answers coloured, columns sized.
const WIDTH = { 'Անուն': 16, 'Ազգանուն': 18, 'Կողմ': 14, 'Խումբ': 16, 'Ընտանիք': 16, 'Հեռախոս': 17, 'Email': 24, 'Պատասխան': 18, 'Մարդ': 8, 'Ուղեկցողներ': 13, 'Հրավերի ալիք': 14, 'Հրավերի կարգավիճակ': 18, 'Ներկայություն': 15, 'Սեղան': 12, 'Նշումներ': 30 };
function downloadGuests(ev, list) {
  const t = guestTable(ev, list);
  const answerTone = { [RSVP.confirmed.l]: 'yes', [RSVP.declined.l]: 'no', [RSVP.pending.l]: 'wait' };
  const blob = xlsxBlob({
    sheet: 'Հյուրեր',
    title: `${(ev.title || '').trim() || 'Հյուրերի ցուցակ'} · հյուրերի ցուցակ`,
    subtitle: [ev.dateUnset ? '' : fmtDay(ev.date), `${list.length} հյուր`, `ներբեռնված՝ ${fmtDay(new Date())}`].filter(Boolean).join(' · '),
    columns: t.head.map(h => ({ h, w: WIDTH[h] || 22 })),
    rows: t.rows,
    tone: (row, i) => (i === t.answerAt ? answerTone[row[i]] : null),
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = `hyurer-${ev.inv.slug || 'siloona'}.xlsx`; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function Home() {
  const dash = useDashboard();
  const ev = dash.ctx();
  const [q, setQ] = useState('');
  const [rsvp, setRsvp] = useState('all');
  const [side, setSide] = useState('all');
  const [shown, setShown] = useState(PER);

  const s = stats(ev);
  const d = dayDiff(ev.date, TODAY);
  const pub = ev.inv.status === 'published';
  const wed = ev.type === 'wedding';

  const query = q.trim().toLowerCase(), digits = query.replace(/[\s+]/g, '');
  const matchQ = g => !query || `${fullName(g)} ${g.family} ${g.notes}`.toLowerCase().includes(query)
    || (digits.length > 2 && /^\d+$/.test(digits) && g.phone.replace(/[\s+]/g, '').includes(digits));
  const sideOn = wed && ev.guests.some(g => g.side);
  const bySide = g => !sideOn || side === 'all' || g.side === side;
  const base = ev.guests.filter(g => matchQ(g) && bySide(g));
  const rows = base.filter(g => rsvp === 'all' || g.rsvp === rsvp)
    .sort((a, b) => (b.at || 0) - (a.at || 0) || fullName(a).localeCompare(fullName(b), 'hy'));
  const view = rows.slice(0, shown);
  const tabCount = st => base.filter(g => st === 'all' || g.rsvp === st).length;
  const sideCount = sd => ev.guests.filter(g => matchQ(g) && (sd === 'all' || g.side === sd)).length;

  const copyLink = () => navigator.clipboard?.writeText(`https://${invUrl(ev)}`).then(() => dash.toast('Հղումը պատճենվեց'));
  const publish = () => { const r = actions.publishInvitation(ev); if (r?.error) { dash.toast(r.error); return; } dash.bump(); dash.toast('Հրավիրատոմսը հրապարակվեց · հղումն ակտիվ է'); };
  // «Հիշեցնել»: the send window with the reminder, to those who haven't answered
  const remindAll = () => openSendInvites(dash, ev, ev.guests.filter(g => g.rsvp === 'pending').map(g => g.id), { remind: true });
  // guests who have already answered need no invitation
  const sendInvites = () => {
    const open = ev.guests.filter(g => g.rsvp === 'pending');
    const unsent = open.filter(g => g.inviteStatus !== 'sent').map(g => g.id);
    openSendInvites(dash, ev, unsent.length ? unsent : open.map(g => g.id));
  };
  // «Ավելին»: the groups, importing a list and exporting this one
  const moreMenu = (anchorEl) => dash.openMenu(anchorEl, (
    <>
      <MenuItem label="Խմբեր" icon="layers" onClick={() => { dash.closeMenu(); openGroupsModal(dash, ev); }} />
      <MenuItem label="Ներմուծել ցուցակ" icon="import" onClick={() => { dash.closeMenu(); openImportModal(dash, ev); }} />
      <hr />
      <div className="mh">Արտահանել {rows.length} հյուր</div>
      <MenuItem label="Ներբեռնել Excel ֆայլ" icon="import" onClick={() => { dash.closeMenu(); downloadGuests(ev, rows); dash.toast('Ֆայլը ներբեռնվեց'); }} />
      <MenuItem label="Պատճենել CSV" icon="copy" onClick={() => { dash.closeMenu(); navigator.clipboard?.writeText(guestCsv(ev, rows)).then(() => dash.toast(`${rows.length} հյուր պատճենվեց`)); }} />
    </>
  ));
  const resetShown = fn => v => { fn(v); setShown(PER); };

  // «Նշել ամսաթիվը»: to the invitation's editor (its date section)
  const toDate = () => { dash.ui.ed.open = dateSectionOf(ev); dash.go('invitation'); };

  const strip = ev.dateUnset
    ? <div><p className="gh-label">Ամսաթիվը նշված չէ</p><button className="btn sm primary" onClick={toDate}>Նշել ամսաթիվը</button></div>
    : d > 0
    ? <div><p className="gh-label">Մինչև տոնը</p><Countdown target={evDateTime({ ...ev, time: ev.time || invitationTime(ev) })} /></div>
    : d === 0
      ? <div><p className="gh-label">Այսօր է տոնը · {ev.time}</p><div className="gh-today"><b>{num(s.arrived)}</b><span>/ {num(s.confirmed)} հյուր ժամանել է</span></div></div>
      : <div><p className="gh-label">Տոնն անցել է</p><div className="gh-today"><b>{-d}</b><span>օր առաջ</span></div></div>;

  return (
    <div className="gh">
      {!pub && (
        <div className="banner">
          <div><b style={{ fontWeight: 500 }}>Հրավիրատոմսը դեռ հրապարակված չէ։</b> Հյուրերը չեն կարող տեսնել այն և պատասխանել։</div>
          <div className="spacer" /><button className="btn sm primary" onClick={publish}>Հրապարակել</button>
        </div>
      )}

      <header className="gh-top">
        <div>
          <p className="gh-eyebrow">{TYPES[ev.type]?.l} · {ev.dateUnset ? 'Ամսաթիվը նշված չէ' : <>{fmtDay(ev.date)}{ev.time ? ` · ${ev.time}` : ''}</>}</p>
          <h1 className="gh-title"><EventTitle ev={ev} /></h1>
        </div>
        <div className="gh-actions">
          <button className="btn" onClick={() => openGuestForm(dash, ev, null)}><Icon name="plus" /> Ավելացնել հյուր</button>
          <button className="btn primary" onClick={sendInvites}><Icon name="send" /> Ուղարկել հրավերը</button>
        </div>
      </header>

      <section className="gh-strip">
        {strip}
        <div className="gh-stats">
          <button className="yes" onClick={() => resetShown(setRsvp)('confirmed')}><b>{num(s.confirmed)}</b><span>կգա</span></button>
          <button className="no" onClick={() => resetShown(setRsvp)('declined')}><b>{num(s.declined)}</b><span>չի գա</span></button>
          <button className="wait" onClick={() => resetShown(setRsvp)('pending')}><b>{num(s.pending)}</b><span>դեռ չի պատասխանել</span></button>
          <button onClick={() => resetShown(setRsvp)('all')}><b>{num(s.people)}</b><span>հրավիրված</span></button>
        </div>
        <div className="gh-link">
          <input value={invUrl(ev)} readOnly aria-label="Հրավերի հղումը" onFocus={e => e.target.select()} />
          <button onClick={copyLink}>Պատճենել</button>
          {canChangeLink(ev) && <button onClick={() => openChangeLink(dash, ev)}>Փոխել</button>}
        </div>
      </section>

      {/* «Մաղթանքների գիրք»: the couple's page with the wishes (only with the add-on) */}
      {wishesBookHref(ev) && (
        <p style={{ margin: '14px 0 0' }}><a className="link" href={wishesBookHref(ev)} target="_blank" rel="noopener noreferrer">Մաղթանքների գիրք →</a></p>
      )}

      {pub && s.pR > 0 && d >= 0 && (
        <div className="gh-nudge">
          <span><b>{s.pR} հյուր</b> դեռ չի պատասխանել։ Հիշեցրեք նրանց WhatsApp-ով, Viber-ով կամ Telegram-ով։</span>
          <button className="link" onClick={remindAll}>Ուղարկել հիշեցում →</button>
        </div>
      )}

      {/* a message in Telegram for each new answer (until linked) */}
      <TelegramNotify compact />

      <section className="gh-list">
        <div className="gh-list-h">
          <h2>Հյուրերի ցուցակը</h2>
          <input className="gh-search" type="search" value={q} onChange={e => resetShown(setQ)(e.target.value)} placeholder="Որոնել անունով կամ հեռախոսով" aria-label="Որոնել հյուրին" />
          <button className="btn gh-acc" onClick={e => moreMenu(e.currentTarget)} aria-haspopup="menu"><Icon name="more" /> Ավելին</button>
        </div>
        <div className="gh-filters">
          <div className="gh-tabs" role="tablist" aria-label="Պատասխան">
            {[['all', 'Բոլորը'], ['confirmed', 'Կգան'], ['declined', 'Չեն գա'], ['pending', 'Չեն պատասխանել']].map(([k, l]) => (
              <button key={k} role="tab" aria-selected={rsvp === k} className={rsvp === k ? 'on' : ''} onClick={() => resetShown(setRsvp)(k)}>{l}<span>{tabCount(k)}</span></button>
            ))}
          </div>
          {/* guests don't choose a side in the invitation: the couple marks it
              on the guest (GuestModal) — the filter shows once someone has one */}
          {sideOn && (
            <div className="gh-side" role="group" aria-label="Կողմ">
              <button className={side === 'all' ? 'on' : ''} onClick={() => resetShown(setSide)('all')}>Երկու կողմը</button>
              <button className={side === 'bride' ? 'on' : ''} onClick={() => resetShown(setSide)('bride')}><i className="dot bride" />{GUEST_SIDE.bride}<span>{sideCount('bride')}</span></button>
              <button className={side === 'groom' ? 'on' : ''} onClick={() => resetShown(setSide)('groom')}><i className="dot groom" />{GUEST_SIDE.groom}<span>{sideCount('groom')}</span></button>
            </div>
          )}
        </div>

        {!ev.guests.length ? (
          <div className="gh-empty">
            <p>Հյուրերի ցուցակը դեռ դատարկ է։</p>
            <div><button className="btn" onClick={() => openImportModal(dash, ev)}><Icon name="import" /> Ներմուծել ցուցակ</button>{' '}
              <button className="btn primary" onClick={() => openGuestForm(dash, ev, null)}><Icon name="plus" /> Ավելացնել հյուր</button></div>
          </div>
        ) : (
          <div className="gh-table-wrap">
            <table className="gh-table">
              <thead>
                <tr><th>Հյուր</th><th>Պատասխան</th><th className="c-sm">Խումբ</th><th className="c-sm">Հեռախոս</th><th className="c-sm">Հրավերը</th></tr>
              </thead>
              <tbody>
                {view.map(g => {
                  const gr = grp(ev, g.group);
                  const ch = CHANNELS[g.channel];
                  // the group has its own column on a computer: under the name only on a phone
                  const own = [wed && g.side ? GUEST_SIDE[g.side] : null, g.family || null].filter(Boolean).join(' · ');
                  const sub = own || <span className="gh-sub-grp">{gr.name}</span>;
                  return (
                    <tr key={g.id} tabIndex={0} onClick={() => openGuestDrawer(dash, ev, g.id)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openGuestDrawer(dash, ev, g.id); } }}>
                      <td>
                        <div className="gh-name">
                          <span className={`gh-av ${wed && g.side ? g.side : ''}`}>{(g.first || g.last || '?').charAt(0)}</span>
                          <span className="gh-nt"><b>{fullName(g) || '—'}</b><small>{sub}</small></span>
                        </div>
                      </td>
                      <td>
                        <span className={`gh-pill ${g.rsvp}`}>{RSVP[g.rsvp].l}{g.rsvp === 'confirmed' ? ` · ${ppl(g)} հոգի` : ''}</span>
                        {/* on the day and after: mark who came */}
                        {d <= 0 && g.rsvp === 'confirmed' && (
                          <button type="button" className={`btn sm ${g.att === 'arrived' ? 'primary' : ''}`} style={{ marginLeft: 8 }} aria-pressed={g.att === 'arrived'}
                            onClick={e => { e.stopPropagation(); if (g.att === 'arrived') actions.undoCheckin(g); else actions.checkin(ev, g.id); dash.bump(); }}>
                            {g.att === 'arrived' ? '✓ Եկավ' : 'Եկավ'}
                          </button>
                        )}
                        {g.at && <small className="gh-sub">{relTime(g.at)}</small>}
                      </td>
                      <td className="c-sm"><span className="gdot" style={{ background: gr.color }} />{gr.name}</td>
                      <td className="c-sm nowrap">{g.phone || <span className="muted">—</span>}</td>
                      <td className="c-sm gh-inv">
                        {g.inviteStatus === 'sent'
                          ? <span>ուղարկված{ch ? ` · ${ch.l}` : ''}</span>
                          : <Badge map={INVITE_ST} value={g.inviteStatus} />}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {!rows.length && <p className="gh-none">Հյուրեր չեն գտնվել։ Փոխեք որոնումը կամ ֆիլտրը։</p>}
          </div>
        )}
        {rows.length > shown && (
          <div className="gh-more"><button className="btn" onClick={() => setShown(n => n + PER)}>Ցույց տալ ևս {Math.min(PER, rows.length - shown)}</button><span className="muted small">{shown} / {rows.length}</span></div>
        )}
      </section>
      <p className="gh-hint">Սեղմեք հյուրի վրա՝ բոլոր մանրամասները տեսնելու համար։</p>
    </div>
  );
}
