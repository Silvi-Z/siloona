import { useRef, useState } from 'react';
import { ModalHeader } from '../components/Overlays';
import * as actions from '../data/actions';
import Icon from '../utils/icons';
import { GUEST_SIDE } from '../data/constants';
import { isKnownPhone, parseVcf, pickContacts, pickerSupported, reviewRows } from '../utils/contacts';
import { openSendInvites } from './SendInvitesModal';

function GroupsBody({ dash, ev }) {
  const [, setTick] = useState(0);
  const refresh = () => setTick(t => t + 1);
  const [newName, setNewName] = useState('');

  const add = () => {
    const name = newName.trim(); if (!name) return;
    const res = actions.addGroup(ev, name);
    if (res.error === 'exists') { dash.toast('Այդպիսի խումբ արդեն կա'); return; }
    setNewName(''); refresh();
  };
  const del = (g) => {
    const n = ev.guests.filter(x => x.group === g.id).length;
    const doIt = () => {
      const res = actions.deleteGroup(ev, g.id);
      if (res.error) { dash.toast(res.error); return; }
      if (dash.ui.g.group === g.id) dash.ui.g.group = 'all';
      dash.bump(); refresh();
      dash.toast(`«${res.name}» խումբը հեռացվեց`);
    };
    n ? dash.confirm('Հեռացնե՞լ խումբը', `«${g.name}» խմբի ${n} հյուրը կտեղափոխվի մյուս խմբին։`, 'Հեռացնել', doIt) : doIt();
  };
  const done = () => { actions.finalizeGroups(ev); dash.closeModal(); dash.bump(); };

  return (
    <>
      <ModalHeader title="Հյուրերի խմբեր" sub="Վերանվանեք, ավելացրեք կամ հեռացրեք խմբերը։ Փոփոխությունները կիրառվում են միայն այս միջոցառման համար։" />
      <div className="m-b">
        <div>
          {ev.groups.map(g => (
            <div className="gr-row" key={g.id}>
              <span className="gdot" style={{ background: g.color, margin: 0 }} />
              <input className="input" value={g.name} onChange={e => { actions.renameGroup(ev, g.id, e.target.value); refresh(); }} />
              <span className="muted small">{ev.guests.filter(x => x.group === g.id).length} հյուր</span>
              <button className="icon-btn sm bare" onClick={() => del(g)} aria-label="Ջնջել"><Icon name="trash" /></button>
            </div>
          ))}
        </div>
        <div className="who" style={{ marginTop: 16 }}>
          <input className="input" value={newName} onChange={e => setNewName(e.target.value)} onKeyDown={e => e.key === 'Enter' && add()} placeholder="Նոր խմբի անվանում" style={{ flex: 1 }} />
          <button className="btn" onClick={add}><Icon name="plus" /> Ավելացնել</button>
        </div>
      </div>
      <div className="m-f"><button className="btn primary" onClick={done}>Պատրաստ է</button></div>
    </>
  );
}

export function openGroupsModal(dash, ev) { dash.openModal(<GroupsBody dash={dash} ev={ev} />); }

// «Ներմուծել ցուցակ»: from the phone's contacts (the Contact Picker, or a
// .vcf file — read here, sent nowhere), or a pasted list as before. Contacts
// always go through a review first: names as they're saved in a phone
// («Մամա», «Արամ գործ») are how the invitation will greet the guest.
function ImportBody({ dash, ev }) {
  const [text, setText] = useState('');
  const [groupId, setGroupId] = useState(ev.groups[0]?.id || '');
  const [family, setFamily] = useState('');
  const [err, setErr] = useState('');
  const [rows, setRows] = useState(null); // the review of contacts
  const [side, setSide] = useState('');
  const [added, setAdded] = useState(null); // after adding: «send now?»
  const fileRef = useRef(null);
  const count = text.split('\n').filter(l => l.trim()).length;
  const wed = ev.type === 'wedding';

  const submit = () => {
    const res = actions.importGuests(ev, text, groupId, family);
    if (res.error) { setErr(res.error); return; }
    dash.closeModal(); dash.bump();
    dash.toast(`${res.added.length} հյուր ներմուծվեց`);
  };
  const review = (contacts) => {
    if (!contacts.length) return;
    setErr(''); setRows(reviewRows(contacts, ev.guests));
  };
  const fromPhone = async () => {
    try { review(await pickContacts()); } catch { setErr('Կոնտակտները չբացվեցին։ Փորձեք .vcf ֆայլով։'); }
  };
  const fromFile = async (e) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    try {
      const contacts = parseVcf(await f.text());
      if (!contacts.length) { setErr('Ֆայլում կոնտակտներ չգտնվեցին։'); return; }
      review(contacts);
    } catch { setErr('Ֆայլը չկարդացվեց։'); }
  };
  const patch = (key, p) => setRows(rs => rs.map(r => (r.key === key ? { ...r, ...p } : r)));
  const chosen = rows ? rows.filter(r => r.checked) : [];
  const addAll = () => {
    const res = actions.addContactGuests(ev, chosen, groupId, wed ? side : null);
    if (res.error) { setErr(res.error); return; }
    dash.bump();
    setAdded(res.added);
  };

  if (added) {
    const ids = added.map(g => g.id);
    return (
      <>
        <ModalHeader title={`${added.length} հյուր ավելացվեց`} sub={ev.title} />
        <div className="m-b"><p style={{ margin: 0 }}>Ուղարկե՞լ հրավերները հիմա։</p></div>
        <div className="m-f">
          <button className="btn ghost" onClick={dash.closeModal}>Հետո</button>
          <button className="btn primary" onClick={() => openSendInvites(dash, ev, ids)}>Ուղարկել հիմա</button>
        </div>
      </>
    );
  }

  if (rows) {
    return (
      <>
        <ModalHeader title="Ստուգեք անունները" sub="Ստուգեք անունները. հրավերում հյուրին կդիմենք այսպես" />
        <div className="m-b">
          <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 10 }}>
            {rows.map(r => {
              const known = isKnownPhone(r.phone, ev.guests);
              return (
                <li key={r.key} style={{ display: 'grid', gridTemplateColumns: 'auto minmax(0,1fr)', gap: '6px 10px', alignItems: 'center' }}>
                  <input type="checkbox" className="cbx" checked={r.checked} onChange={e => patch(r.key, { checked: e.target.checked })} aria-label={`Ավելացնել ${r.name || r.phone}`} />
                  <input className="input" value={r.name} onChange={e => patch(r.key, { name: e.target.value })} placeholder="Անուն" aria-label="Անուն" />
                  <span />
                  <span className="small muted" style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                    {r.phones.length > 1 ? (
                      <select className="input" style={{ height: 32 }} value={r.phone} onChange={e => patch(r.key, { phone: e.target.value })} aria-label="Հեռախոս">
                        {r.phones.map(p => <option key={p.value} value={p.value}>{p.value}</option>)}
                      </select>
                    ) : <span>{r.phone || 'համար չկա'}</span>}
                    {known && <span className="badge b-amber"><i /> արդեն կա</span>}
                  </span>
                </li>
              );
            })}
          </ul>
          <div className="form" style={{ marginTop: 16 }}>
            <label>Խումբ
              <select className="input" value={groupId} onChange={e => setGroupId(e.target.value)}>
                {ev.groups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
              </select>
            </label>
            {wed && (
              <label>Կողմ
                <select className="input" value={side} onChange={e => setSide(e.target.value)}>
                  <option value="">Նշված չէ</option>
                  {Object.entries(GUEST_SIDE).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </label>
            )}
            <div className="err full">{err}</div>
          </div>
        </div>
        <div className="m-f">
          <button className="btn ghost" onClick={() => { setRows(null); setErr(''); }}>← Հետ</button>
          <button className="btn primary" disabled={!chosen.length} onClick={addAll}>Ավելացնել {chosen.length} հյուր</button>
        </div>
      </>
    );
  }

  return (
    <>
      <ModalHeader title="Ներմուծել հյուրեր" sub="Ընտրեք կոնտակտներից կամ տեղադրեք ցուցակը՝ ամեն տողում մեկ հյուր" />
      <div className="m-b">
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
          {pickerSupported() && <button type="button" className="btn primary" onClick={fromPhone}><Icon name="user" /> Ընտրել հեռախոսի կոնտակտներից</button>}
          <button type="button" className="btn" onClick={() => fileRef.current?.click()}><Icon name="import" /> Կոնտակտների ֆայլ (.vcf)</button>
          <input ref={fileRef} type="file" accept=".vcf,text/vcard,text/x-vcard" hidden onChange={fromFile} />
        </div>
        <div className="form">
          <label className="full">Ցուցակ (Անուն Ազգանուն, հեռախոս, ուղեկցողներ)
            <textarea className="input" style={{ minHeight: 160, fontSize: 12.5 }} value={text} onChange={e => setText(e.target.value)}
              placeholder={'Արամ Պողոսյան, +374 91 11 22 33, 1\nԼիանա Պողոսյան, , 0\nԳևորգ Ադամյան'} />
          </label>
          <label>Խումբ
            <select className="input" value={groupId} onChange={e => setGroupId(e.target.value)}>
              {ev.groups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
            </select>
          </label>
          <label>Ընտանիք (ըստ ցանկության)<input className="input" value={family} onChange={e => setFamily(e.target.value)} placeholder="Օրինակ՝ Պողոսյանների ընտանիք" /></label>
          <div className="err full">{err}</div>
        </div>
      </div>
      <div className="m-f">
        <span className="small muted" style={{ marginRight: 'auto' }}>{count} հյուր</span>
        <button className="btn ghost" onClick={dash.closeModal}>Չեղարկել</button>
        <button className="btn primary" onClick={submit}>Ներմուծել</button>
      </div>
    </>
  );
}
export function openImportModal(dash, ev) { dash.openModal(<ImportBody dash={dash} ev={ev} />); }
