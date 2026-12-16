import { useRef, useState } from 'react';
import Icon from '../utils/icons';
import { ModalHeader } from '../components/Overlays';
import { CHANNELS, INVITE_ST } from '../data/constants';
import { fullName } from '../data/selectors';
import { buildDelivery } from '../utils/deliveryLinks';
import * as actions from '../data/actions';
import { openGuestForm } from './GuestModal';
import { hasSampleData } from '../data/designPrefill';

// Delivery management, kept separate from guest management (GuestModal) and
// invitation personalization (InvitationEditor) — this component only
// knows how to take an already-selected list of guests and walk the
// organizer through sending each one's personalized invitation on their own
// channel. No channel here is auto-sendable (see CHANNELS in constants.js);
// every row ends in a real manual action the organizer takes themselves.
// Opening WhatsApp or copying the text isn't sending it: the row then asks
// «Ուղարկե՞լ եք», and only «Այո, ուղարկել եմ» marks the invitation sent
// (or, as a reminder, the guest reminded).
// `remind`: the RSVP reminder — also to guests already invited; their
// invitation's status stays as it is.
function SendRow({ dash, ev, g, remind }) {
  const delivery = buildDelivery(ev, g, { remind });
  const ch = CHANNELS[g.channel];
  const [asked, setAsked] = useState(false);
  const [done, setDone] = useState(false);

  const openLink = () => {
    window.open(delivery.link, '_blank', 'noopener');
    setAsked(true);
  };
  const copyMessage = () => {
    navigator.clipboard?.writeText(delivery.text).then(() => dash.toast('Հաղորդագրությունը պատճենվեց'));
    setAsked(true);
  };
  const confirmSent = () => {
    if (remind) actions.remindGuest(g); else actions.markInviteSent(ev, g);
    setAsked(false); setDone(true);
    dash.bump();
  };
  const retry = () => { actions.queueInvites(ev, [g.id]); dash.bump(); };
  const fixContact = () => { dash.closeModal(); openGuestForm(dash, ev, g.id); };

  return (
    <div className="send-row">
      <div className="cell-2" style={{ flex: 1 }}>
        <span className="strong">{fullName(g)}</span>
        <small><Icon name={ch.icon} size={12} /> {ch.l}{g[ch.contact] ? ` · ${g[ch.contact]}` : ''}</small>
      </div>
      <span className={`badge ${INVITE_ST[g.inviteStatus].c}`}><i /> {INVITE_ST[g.inviteStatus].l}</span>
      <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
        {asked ? (
          <>
            <span className="small muted">Ուղարկե՞լ եք</span>
            <button type="button" className="btn sm primary" onClick={confirmSent}>Այո, ուղարկել եմ</button>
          </>
        ) : remind && !delivery.contactOk ? (
          <button type="button" className="btn sm" onClick={fixContact}>Լրացնել կոնտակտը</button>
        ) : remind ? (
          delivery.copyOnly
            ? <button type="button" className={`btn sm ${done ? 'ghost' : 'primary'}`} onClick={copyMessage}>Պատճենել հաղորդագրությունը</button>
            : <button type="button" className={`btn sm ${done ? 'ghost' : 'primary'}`} onClick={openLink}><Icon name="ext" /> Բացել {ch.l}-ում</button>
        ) : g.inviteStatus === 'failed' ? (
          <button type="button" className="btn sm" onClick={fixContact}>Լրացնել կոնտակտը</button>
        ) : g.inviteStatus === 'sent' ? (
          <button type="button" className="btn sm ghost" onClick={retry}>Կրկին ուղարկել</button>
        ) : delivery.copyOnly ? (
          <button type="button" className="btn sm primary" onClick={copyMessage}>Պատճենել հաղորդագրությունը</button>
        ) : (
          <button type="button" className="btn sm primary" onClick={openLink}><Icon name="ext" /> Բացել {ch.l}-ում</button>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// One guest at a time. The run (who, which mode, who is already sent) is
// kept on this device after every guest, so coming back from WhatsApp — or
// opening the page again — goes on from the first one not sent yet; «Գլխավոր»
// offers «Շարունակել ուղարկումը» while one is unfinished.
// ---------------------------------------------------------------------------
const runKey = (ev) => `siloona:send:${ev.id}`;
function loadRun(ev) {
  try {
    const r = JSON.parse(localStorage.getItem(runKey(ev)) || 'null');
    return r && Array.isArray(r.ids) && Array.isArray(r.done) ? r : null;
  } catch { return null; }
}
function saveRun(ev, run) {
  try {
    if (run) localStorage.setItem(runKey(ev), JSON.stringify(run));
    else localStorage.removeItem(runKey(ev));
  } catch { /* private mode: the run lasts while the window is open */ }
}
const hasContact = (g) => !!g[CHANNELS[g.channel]?.contact];

// An unfinished run for «Գլխավոր»: { remind, left } or null.
export function pendingSend(ev) {
  const run = loadRun(ev);
  if (!run) return null;
  const done = new Set(run.done);
  const left = run.ids.filter(id => !done.has(id) && ev.guests.some(g => g.id === id && hasContact(g))).length;
  return left ? { remind: !!run.remind, left } : null;
}
export function resumeSend(dash, ev) {
  const run = loadRun(ev);
  if (run) dash.openModal(<SendBody dash={dash} ev={ev} guestIds={run.ids} remind={!!run.remind} resume />, 'wide');
}

const PRIMARY = {
  whatsapp: 'Բացել WhatsApp-ում',
  viber: 'Պատճենել և բացել Viber-ը',
  telegram: 'Բացել Telegram-ում և ընտրել հյուրին',
};
const tall = { minHeight: 48, width: '100%', justifyContent: 'center' };

function SendBody({ dash, ev, guestIds, remind, resume = false }) {
  // the run: a new one for these guests, or the one kept on this device
  // Nothing is kept or marked just by opening this window: the run is
  // saved, and the guests' statuses change, at the first «Բացել …-ում».
  const [run, setRun] = useState(() => (resume && loadRun(ev)) || { ids: guestIds, remind: !!remind, done: [], at: Date.now() });
  const started = useRef(!!resume);
  const [skipped, setSkipped] = useState(() => new Set());
  const [opened, setOpened] = useState(false);
  const [showList, setShowList] = useState(false);
  // the invitation still shows the design's samples: fill it in first («Ուղարկել այսպես» goes on anyway)
  const [sampleOk, setSampleOk] = useState(() => !hasSampleData(ev));
  const start = () => {
    if (started.current) return;
    started.current = true;
    if (!run.remind) { actions.queueInvites(ev, run.ids); dash.bump(); }
    saveRun(ev, run);
  };

  const guests = run.ids.map(id => ev.guests.find(g => g.id === id)).filter(Boolean);
  const queue = guests.filter(hasContact);
  const noContact = guests.filter(g => !hasContact(g));
  const done = new Set(run.done);
  const g = queue.find(x => !done.has(x.id) && !skipped.has(x.id)) || null;
  const pos = queue.filter(x => done.has(x.id) || skipped.has(x.id)).length + 1;
  const word = run.remind ? 'հիշեցում' : 'հրավեր';

  const delivery = g ? buildDelivery(ev, g, { remind: run.remind }) : null;
  const ch = g ? CHANNELS[g.channel] : null;

  const openIt = () => {
    if (!g) return;
    start();
    if (delivery.copyOnly) {
      // Viber has no link to a number: the text is copied, Viber opens to pick the guest
      navigator.clipboard?.writeText(delivery.text).then(() => dash.toast('Հաղորդագրությունը պատճենվեց'));
      try { window.location.href = `viber://forward?text=${encodeURIComponent(delivery.text)}`; } catch { /* no Viber here */ }
    } else window.open(delivery.link, '_blank', 'noopener');
    setOpened(true);
  };
  const confirmSent = () => {
    if (run.remind) actions.remindGuest(g); else actions.markInviteSent(ev, g);
    const next = { ...run, done: [...run.done, g.id] };
    const finished = queue.every(x => next.done.includes(x.id));
    setRun(next); saveRun(ev, finished ? null : next);
    setOpened(false);
    dash.bump();
  };
  const skip = () => { setSkipped(sk => new Set(sk).add(g.id)); setOpened(false); };
  const setChannel = (v) => { g.channel = v; setOpened(false); dash.bump(); };
  const fixContact = (id) => { dash.closeModal(); openGuestForm(dash, ev, id); };

  const title = run.remind ? 'Հիշեցնել' : 'Ուղարկել հրավերներ';
  if (!sampleOk) {
    return (
      <>
        <ModalHeader title={title} sub={ev.title} />
        <div className="m-b">
          <div className="banner" style={{ margin: 0 }}><div><b style={{ fontWeight: 500 }}>Հրավերում դեռ օրինակ տվյալներ են</b></div></div>
        </div>
        <div className="m-f" style={{ display: 'grid', gap: 8 }}>
          <button type="button" className="btn primary" style={tall} onClick={() => { dash.closeModal(); dash.go('invitation'); }}>Լրացնել հրավերը</button>
          <button type="button" className="link" style={{ justifySelf: 'center', padding: '8px 0' }} onClick={() => setSampleOk(true)}>Ուղարկել այսպես</button>
        </div>
      </>
    );
  }
  if (showList) {
    return (
      <>
        <ModalHeader title={title} sub={`${guests.length} հյուր`} />
        <div className="m-b"><div className="send-list">{guests.map(x => <SendRow key={x.id} dash={dash} ev={ev} g={x} remind={run.remind} />)}</div></div>
        <div className="m-f"><button className="btn ghost" style={tall} onClick={() => setShowList(false)}>← Մեկ-մեկ ուղարկում</button></div>
      </>
    );
  }

  return (
    <>
      <ModalHeader title={title} sub={g ? `${Math.min(pos, queue.length)} / ${queue.length}` : ev.title} />
      {queue.length > 0 && (
        <div style={{ height: 3, background: 'var(--line)', margin: '0 0 2px' }} aria-hidden="true">
          <div style={{ height: '100%', width: `${Math.round(((g ? pos - 1 : queue.length) / queue.length) * 100)}%`, background: 'var(--wine)', transition: 'width .3s' }} />
        </div>
      )}
      <div className="m-b">
        {g ? (
          <>
            <div className="cell-2" style={{ marginBottom: 12 }}>
              <span className="strong" style={{ fontSize: 22, lineHeight: 1.3 }}>{fullName(g)}</span>
              <small style={{ fontSize: 14 }}>{g[ch.contact]}</small>
            </div>
            <label className="small muted" style={{ display: 'grid', gap: 6, marginBottom: 12 }}>Ալիք
              <select className="input" value={g.channel} onChange={e => setChannel(e.target.value)}>
                {Object.entries(CHANNELS).map(([k, v]) => <option key={k} value={k}>{v.l}</option>)}
              </select>
            </label>
            <div className="send-note" style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{delivery.text}</div>
            {!opened && <button type="button" className="link" style={{ marginTop: 12 }} onClick={skip}>Բաց թողնել</button>}
          </>
        ) : (
          <div style={{ textAlign: 'center', padding: '12px 0' }}>
            <p className="strong" style={{ fontSize: 20, margin: '0 0 6px' }}>Պատրաստ է. {run.done.length} {word} ուղարկված է</p>
            {skipped.size > 0 && <p className="small muted" style={{ margin: 0 }}>{skipped.size} հյուր բաց է թողնված և մնում է չուղարկված։</p>}
          </div>
        )}
        {noContact.length > 0 && (
          <p className="small muted" style={{ marginTop: 14 }}>
            {noContact.length} հյուր համար չունի · <button type="button" className="link" onClick={() => setShowList(true)}>Տեսնել ամբողջ ցուցակը</button>
          </p>
        )}
        {!noContact.length && <p className="small" style={{ marginTop: 14 }}><button type="button" className="link" onClick={() => setShowList(true)}>Տեսնել ամբողջ ցուցակը</button></p>}
      </div>
      <div className="m-f" style={{ display: 'grid', gap: 8 }}>
        {g && !hasContact(g) ? (
          <button type="button" className="btn primary" style={tall} onClick={() => fixContact(g.id)}>Լրացնել կոնտակտը</button>
        ) : g && opened ? (
          <>
            <button type="button" className="btn primary" style={tall} onClick={confirmSent}>Այո, ուղարկեցի → հաջորդը</button>
            <button type="button" className="btn ghost" style={tall} onClick={() => setOpened(false)}>Դեռ չեմ ուղարկել</button>
          </>
        ) : g ? (
          <button type="button" className="btn primary" style={tall} onClick={openIt}><Icon name={ch.icon} size={16} /> {PRIMARY[g.channel] || `Բացել ${ch.l}-ում`}</button>
        ) : (
          <>
            {skipped.size > 0 && <button type="button" className="btn primary" style={tall} onClick={() => setSkipped(new Set())}>Անցնել բաց թողնվածներով</button>}
            <button type="button" className="btn ghost" style={tall} onClick={dash.closeModal}>Փակել</button>
          </>
        )}
      </div>
    </>
  );
}

// { remind: true }: the RSVP reminder to guests who haven't answered.
export function openSendInvites(dash, ev, guestIds, { remind = false } = {}) {
  dash.openModal(<SendBody dash={dash} ev={ev} guestIds={guestIds} remind={remind} />, 'wide');
}
