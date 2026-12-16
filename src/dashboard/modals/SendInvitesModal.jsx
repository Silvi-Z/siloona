import { useState } from 'react';
import Icon from '../utils/icons';
import { ModalHeader } from '../components/Overlays';
import { CHANNELS, INVITE_ST } from '../data/constants';
import { fullName } from '../data/selectors';
import { buildDelivery } from '../utils/deliveryLinks';
import * as actions from '../data/actions';
import { openGuestForm } from './GuestModal';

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

function SendBody({ dash, ev, guestIds, remind }) {
  const [queued, setQueued] = useState(false);
  const guests = guestIds.map(id => ev.guests.find(g => g.id === id)).filter(Boolean);
  const byChannel = {};
  guests.forEach(g => { byChannel[g.channel] = (byChannel[g.channel] || 0) + 1; });
  const missing = guests.filter(g => !g[CHANNELS[g.channel].contact]);
  const ready = guests.length - missing.length;

  const start = () => {
    // a reminder leaves the invitations' status as it is
    if (remind) { setQueued(true); return; }
    const res = actions.queueInvites(ev, guests.map(g => g.id));
    dash.bump();
    setQueued(true);
    dash.toast(`${res.manual} հրավեր պատրաստ է, ${res.failed} բաց կոնտակտի պատճառով`);
  };

  return (
    <>
      <ModalHeader title={remind ? 'Հիշեցնել' : 'Ուղարկել հրավերներ'} sub={`${guests.length} հյուր ընտրված`} />
      <div className="m-b">
        {!queued ? (
          <>
            <div className="send-note">
              Յուրաքանչյուր հյուրի համար կբացվի պատրաստի հաղորդագրություն, Ձեզ մնում է սեղմել «Ուղարկել»։ Viber-ի համար տեքստը կպատճենվի։
            </div>
            <div className="send-summary">
              {Object.entries(byChannel).map(([k, n]) => (
                <div key={k} className="ss-row"><Icon name={CHANNELS[k].icon} size={15} /><span>{CHANNELS[k].l}</span><b>{n}</b></div>
              ))}
            </div>
            <div className="send-counts">
              <span><b>{ready}</b> պատրաստ է ձեռքով ուղարկման</span>
              {missing.length > 0 && <span className="danger"><b>{missing.length}</b> բաց է կոնտակտի դաշտը</span>}
            </div>
          </>
        ) : (
          <div className="send-list">
            {guests.map(g => <SendRow key={g.id} dash={dash} ev={ev} g={g} remind={remind} />)}
          </div>
        )}
      </div>
      <div className="m-f">
        <button className="btn ghost" onClick={dash.closeModal}>{queued ? 'Փակել' : 'Չեղարկել'}</button>
        {!queued && <button className="btn primary" onClick={start}>Պատրաստել ուղարկման համար</button>}
      </div>
    </>
  );
}

// { remind: true }: the RSVP reminder to guests who haven't answered.
export function openSendInvites(dash, ev, guestIds, { remind = false } = {}) {
  dash.openModal(<SendBody dash={dash} ev={ev} guestIds={guestIds} remind={remind} />, 'wide');
}
