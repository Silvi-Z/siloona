import { Fragment, useState } from 'react';
import { ModalHeader } from '../components/Overlays';
import { RSVP, ATT, CHANNELS, INVITE_ST, GUEST_SIDE } from '../data/constants';
import { tablesOf, seatedAt, seatGuest } from '../data/seating';
import { grp, fullName, ppl, guestInviteUrl } from '../data/selectors';
import { relTime, initials, dayDiff } from '../utils/format';
import { TODAY } from '../utils/format';
import * as actions from '../data/actions';
import Icon from '../utils/icons';
import { openPublicPreview } from './PublicPreviewModal';
import { openSendInvites } from './SendInvitesModal';
import { answerRows } from '../data/orderLinks';

// The guest form. First what's asked for every guest — the name, the
// phone, the side (weddings) and how many people come; the rest under
// «Ավելի մանրամասն» (open when editing a guest who has something there).
// «Քանի՞ հոգի» counts the guest too: stored as companions = people − 1.
// Attendance is marked in the guest's own panel, not here.
function GuestFormBody({ dash, ev, guestId, presetGroup, presetSide, presetAddMore = false, onSaved }) {
  const existing = guestId ? ev.guests.find(g => g.id === guestId) : null;
  const [first, setFirst] = useState(existing?.first || '');
  const [last, setLast] = useState(existing?.last || '');
  const [side, setSide] = useState(existing?.side || presetSide || '');
  // a new guest goes to «Այլ հյուրեր» unless another group is asked for
  const [group, setGroup] = useState(existing?.group || presetGroup || (ev.groups.find(x => /^Այլ/.test(x.name)) || ev.groups[0])?.id || '');
  const [newGroup, setNewGroup] = useState('');
  const [family, setFamily] = useState(existing?.family || '');
  const [phone, setPhone] = useState(existing?.phone || '');
  const [email, setEmail] = useState(existing?.email || '');
  const [channel, setChannel] = useState(existing?.channel || 'whatsapp');
  const [people, setPeople] = useState((+existing?.companions || 0) + 1);
  const [rsvp, setRsvp] = useState(existing?.rsvp || 'pending');
  const [notes, setNotes] = useState(existing?.notes || '');
  const [err, setErr] = useState('');
  const [addMore, setAddMore] = useState(presetAddMore);
  const fams = [...new Set(ev.guests.map(x => x.family).filter(Boolean))].sort();
  const hasMore = !!existing && !!(existing.family || existing.notes || existing.email || existing.rsvp !== 'pending'
    || (existing.channel && existing.channel !== 'whatsapp') || (existing.group && existing.group !== ev.groups[0]?.id));

  const nameErr = !!err && /^Անուն/.test(err);
  const save = () => {
    // (gender is no longer asked; an old value is kept as it was; attendance stays as it is)
    const n = Math.max(1, Math.floor(+people) || 1);
    const form = { first, last, gender: existing?.gender || 'n', group, newGroup, family, phone, email, channel, companions: n - 1, rsvp, notes, side };
    const res = actions.saveGuest(ev, guestId, form);
    if (res.error) { setErr(res.error); return; }
    dash.bump();
    if (guestId) {
      dash.toast('Հյուրի տվյալները պահպանվեցին');
      dash.closeModal();
      openGuestDrawer(dash, ev, guestId);
    } else {
      dash.toast(`${fullName(res.guest)} ավելացվեց ցուցակում`);
      // the next one keeps the side and the group
      if (addMore) { openGuestForm(dash, ev, null, group === '__new' ? res.guest.group : group, side, true); } else dash.closeModal();
    }
    onSaved?.(res.guest);
  };

  return (
    <>
      <ModalHeader title={guestId ? 'Խմբագրել հյուրին' : 'Նոր հյուր'} sub={ev.title} />
      <div className="m-b">
        <div className="form">
          <label>Անուն *<input className="input" autoFocus value={first} onChange={e => { setFirst(e.target.value); if (err) setErr(''); }} placeholder="Օրինակ՝ Մարիամ" aria-invalid={nameErr || undefined} />
            {nameErr && <span className="err" role="alert">{err}</span>}
          </label>
          <label>Ազգանուն<input className="input" value={last} onChange={e => setLast(e.target.value)} placeholder="Օրինակ՝ Գրիգորյան" /></label>
          <label>Հեռախոս<input className="input" type="tel" value={phone} onChange={e => setPhone(e.target.value)} placeholder="+374 99 12 34 56" /></label>
          {ev.type === 'wedding' && (
            <label>Կողմ
              <select className="input" value={side} onChange={e => setSide(e.target.value)}>
                <option value="">Նշված չէ</option>
                {Object.entries(GUEST_SIDE).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </label>
          )}
          <label>Քանի՞ հոգի<input className="input" type="number" min="1" max="11" value={people} onChange={e => setPeople(e.target.value)} /></label>
          <details className="full" open={hasMore}>
            <summary className="link" style={{ cursor: 'pointer', margin: '4px 0 10px' }}>Ավելի մանրամասն</summary>
            <div className="form">
              <label>Խումբ
                <select className="input" value={group} onChange={e => setGroup(e.target.value)}>
                  {ev.groups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
                  <option value="__new">+ Նոր խումբ…</option>
                </select>
              </label>
              <label>Ընտանիք
                <input className="input" list="famList" value={family} onChange={e => setFamily(e.target.value)} placeholder="Օրինակ՝ Գրիգորյանների ընտանիք" />
                <datalist id="famList">{fams.map(f => <option key={f} value={f} />)}</datalist>
              </label>
              {group === '__new' && <label className="full">Նոր խմբի անվանում<input className="input" value={newGroup} onChange={e => setNewGroup(e.target.value)} placeholder="Օրինակ՝ Համալսարանական ընկերներ" /></label>}
              <label>Ուղարկման ալիք
                <select className="input" value={channel} onChange={e => setChannel(e.target.value)}>
                  {Object.entries(CHANNELS).map(([k, v]) => <option key={k} value={k}>{v.l}</option>)}
                </select>
              </label>
              {channel === 'email' && <label>Էլ. փոստ<input className="input" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="guest@example.com" /></label>}
              <label>Պատասխան
                <select className="input" value={rsvp} onChange={e => setRsvp(e.target.value)}>
                  {Object.entries(RSVP).map(([k, v]) => <option key={k} value={k}>{v.l}</option>)}
                </select>
              </label>
              <label className="full">Նշումներ<textarea className="input" value={notes} onChange={e => setNotes(e.target.value)} placeholder="Օրինակ՝ բուսակեր, կժամանի ուշ" /></label>
            </div>
          </details>
          {!nameErr && <div className="err full">{err}</div>}
        </div>
      </div>
      <div className="m-f">
        {!guestId && <label className="check" style={{ marginRight: 'auto', fontSize: 12.5 }}><input type="checkbox" checked={addMore} onChange={e => setAddMore(e.target.checked)} /> Ավելացնել ևս մեկը</label>}
        <button className="btn ghost" onClick={dash.closeModal}>Չեղարկել</button>
        <button className="btn primary" onClick={save}>{guestId ? 'Պահպանել' : 'Ավելացնել'}</button>
      </div>
    </>
  );
}

// `presetGroup` / `presetSide`: «Ավելացնել ևս մեկը» keeps them for the next guest.
export function openGuestForm(dash, ev, guestId, presetGroup, presetSide, presetAddMore = false) {
  dash.openModal(<GuestFormBody key={Date.now()} dash={dash} ev={ev} guestId={guestId} presetGroup={presetGroup} presetSide={presetSide} presetAddMore={presetAddMore} />);
}

function GuestDrawerBody({ dash, ev, guestId }) {
  const g = ev.guests.find(x => x.id === guestId);
  if (!g) return null;
  const d = dayDiff(ev.date, TODAY);
  const gr = grp(ev, g.group);
  const fam = g.family ? ev.guests.filter(x => x.family === g.family && x.id !== g.id) : [];
  const respLine = g.at ? `${g.rsvp === 'confirmed' ? 'Հաստատել է' : 'Մերժել է'} ${relTime(g.at)}` : ev.inv.status === 'published' ? `Պատասխան դեռ չկա${g.reminded ? ` · հիշեցում ուղարկվել է ${relTime(g.reminded)}` : ''}` : 'Հրավերը դեռ ուղարկված չէ';

  const setRsvp = st => { actions.setRsvp(ev, g, st); dash.bump(); dash.toast(`${fullName(g)} · ${RSVP[st].l}`); };
  const setAtt = st => { g.att = st; dash.bump(); dash.toast(`${fullName(g)} · ${ATT[st].l}`); };
  const del = () => dash.confirm('Ջնջե՞լ հյուրին', `${fullName(g)} կհեռացվի հյուրերի ցուցակից և RSVP վիճակագրությունից։`, 'Ջնջել', () => {
    const removed = actions.deleteGuests(ev, [g.id]);
    dash.ui.g.sel.delete(g.id);
    dash.closeDrawer(); dash.bump();
    dash.toast('Հյուրը ջնջվեց', () => { actions.undoDeleteGuests(ev, removed); dash.bump(); dash.toast('Վերականգնվեց'); });
  });
  // the send window with the reminder; marked only once they say it's sent
  const remind = () => openSendInvites(dash, ev, [g.id], { remind: true });

  return (
    <>
      <div className="dr-h">
        <span className="avatar lg soft">{initials(fullName(g))}</span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="eyebrow"><span className="gdot" style={{ background: gr.color }} />{gr.name}</div>
          <h2 className="dr-title" style={{ margin: '2px 0' }}>{fullName(g)}</h2>
          <div className="muted small">{g.family && ev.type !== 'corporate' ? g.family + ' · ' : ''}{ev.title}</div>
        </div>
        <button className="icon-btn sm" onClick={dash.closeDrawer} aria-label="Փակել"><Icon name="close" /></button>
      </div>
      <div className="dr-b">
        <div className="dr-sec">
          <h4>RSVP</h4>
          <div className="seg3">{['confirmed', 'declined', 'pending'].map(k => <button type="button" key={k} className={g.rsvp === k ? 'on' : ''} onClick={() => setRsvp(k)}>{RSVP[k].l}</button>)}</div>
          <div className="small muted" style={{ marginTop: 8 }}>{respLine}</div>
        </div>
        {/* attendance: from the event's day */}
        {d <= 0 && (
          <div className="dr-sec">
            <h4>Ներկայություն</h4>
            {g.rsvp === 'confirmed'
              ? <div className="seg3">{['arrived', 'absent', 'unknown'].map(k => <button type="button" key={k} className={g.att === k ? 'on' : ''} onClick={() => setAtt(k)}>{ATT[k].l}</button>)}</div>
              : <p className="muted small" style={{ margin: 0 }}>Հյուրը չի հաստատել մասնակցությունը։</p>}
          </div>
        )}
        <div className="dr-sec">
          <h4>Տվյալներ</h4>
          <dl className="kv">
            {/* only what is filled in */}
            <dt>Անուն</dt><dd>{g.first}</dd>
            {g.last && <><dt>Ազգանուն</dt><dd>{g.last}</dd></>}
            {ev.type === 'wedding' && g.side && <><dt>Կողմ</dt><dd>{GUEST_SIDE[g.side]}</dd></>}
            <dt>Խումբ</dt><dd><span className="gdot" style={{ background: gr.color }} />{gr.name}</dd>
            <dt>Սեղան</dt><dd>{tablesOf(ev).length
              ? <select className="input" style={{ height: 32 }} value={tablesOf(ev).some(t => t.id === g.table) ? g.table : ''} onChange={e => { seatGuest(ev, g.id, e.target.value || null); dash.bump(); }} aria-label="Սեղան">
                  <option value="">Առանց սեղանի</option>
                  {tablesOf(ev).map(t => <option key={t.id} value={t.id}>{t.name} · {seatedAt(ev, t.id)}/{t.seats}</option>)}
                </select>
              : <button className="link plain" onClick={() => { dash.closeDrawer(); dash.go('seating'); }}>Ստեղծել սեղաններ</button>}</dd>
            {ev.type !== 'corporate' && g.family && <><dt>Ընտանիք</dt><dd>{g.family}</dd></>}
            {g.phone && <><dt>Հեռախոս</dt><dd><div className="url"><span>{g.phone}</span><button className="icon-btn sm bare" onClick={() => navigator.clipboard?.writeText(g.phone).then(() => dash.toast('Պատճենվեց'))} aria-label="Պատճենել"><Icon name="copy" /></button></div></dd></>}
            {+g.companions > 0 && <><dt>Ուղեկցողներ</dt><dd>{`+${g.companions} · ընդամենը ${ppl(g)} մարդ`}</dd></>}
            {g.notes && <><dt>Նշումներ</dt><dd>{g.notes}</dd></>}
            {/* the couple's own RSVP questions and this guest's answers */}
            {answerRows(ev, g).map(([q, a], i) => <Fragment key={i}><dt>{q}</dt><dd>{a}</dd></Fragment>)}
          </dl>
        </div>
        <div className="dr-sec">
          <h4>Հրավերի ուղարկում</h4>
          <dl className="kv">
            <dt>Ալիք</dt><dd><Icon name={CHANNELS[g.channel].icon} size={13} /> {CHANNELS[g.channel].l}</dd>
            <dt>Կարգավիճակ</dt><dd><span className={`badge ${INVITE_ST[g.inviteStatus].c}`}><i /> {INVITE_ST[g.inviteStatus].l}</span></dd>
            <dt>Հղում</dt><dd><div className="url"><span className="mono" style={{ fontSize: 11.5 }}>{guestInviteUrl(ev, g)}</span><button className="icon-btn sm bare" onClick={() => navigator.clipboard?.writeText(`https://${guestInviteUrl(ev, g)}`).then(() => dash.toast('Հղումը պատճենվեց'))} aria-label="Պատճենել"><Icon name="copy" /></button></div></dd>
            {g.inviteOpenedAt && <><dt>Դիտվել է</dt><dd>{relTime(g.inviteOpenedAt)}</dd></>}
          </dl>
          <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
            <button className="btn sm" onClick={() => openPublicPreview(dash, ev, g)}><Icon name="eye" /> Դիտել այս հյուրի հրավերը</button>
            <button className="btn sm" onClick={() => openSendInvites(dash, ev, [g.id])}><Icon name="send" /> Ուղարկել</button>
          </div>
        </div>
        {fam.length > 0 && (
          <div className="dr-sec">
            <h4>Ընտանիքի անդամներ · {fam.length + 1}</h4>
            {fam.map(x => (
              <div className="list-row" style={{ padding: '10px 0' }} key={x.id} onClick={() => openGuestDrawer(dash, ev, x.id)}>
                <div className="cell-2" style={{ flex: 1 }}><span>{fullName(x)}</span><small>{ppl(x)} մարդ</small></div>
                <span className={`badge ${RSVP[x.rsvp].c}`}><i /> {RSVP[x.rsvp].l}</span>
              </div>
            ))}
            <button className="btn sm" style={{ marginTop: 10 }} onClick={() => {
              const n = actions.famRsvp(ev, g.family, g.rsvp); dash.bump(); dash.closeDrawer();
              dash.toast(n ? `${n} անդամի կարգավիճակը թարմացվեց` : 'Բոլոր անդամներն արդեն ունեն այս կարգավիճակը');
            }}>Կիրառել «{RSVP[g.rsvp].l}» ամբողջ ընտանիքին</button>
          </div>
        )}
      </div>
      <div className="dr-f">
        <button className="btn danger" onClick={del}><Icon name="trash" /> Ջնջել</button>
        <div className="spacer" />
        {/* a reminder only after the invitation went out */}
        {g.rsvp === 'pending' && g.inviteStatus === 'sent' && ev.inv.status === 'published' && d >= 0 && <button className="btn" onClick={remind}><Icon name="send" /> Հիշեցնել</button>}
        <button className="btn primary" onClick={() => openGuestForm(dash, ev, g.id)}><Icon name="edit" /> Խմբագրել</button>
      </div>
    </>
  );
}

export function openGuestDrawer(dash, ev, guestId) {
  dash.openDrawer(<GuestDrawerBody dash={dash} ev={ev} guestId={guestId} />);
}
