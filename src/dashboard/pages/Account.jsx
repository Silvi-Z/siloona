import { useState } from 'react';
import { useDashboard } from '../state/DashboardContext';
import { SETTINGS } from '../data/mockMeta';
import * as actions from '../data/actions';
import { MIN_PASSWORD } from '../auth/authErrors';
import TelegramNotify from '../components/TelegramNotify';

// «Կարգավորումներ»: one page — the name and phone, the email (shown only:
// it is the sign-in), a new password, Telegram notifications (when the
// bot is set up) and how to have the account deleted.
// Nothing here that doesn't actually do something.

function Row({ l, s, children }) {
  return <div className="set-row"><div className="rl">{l}{s && <small>{s}</small>}</div><div>{children}</div></div>;
}

function SaveBar({ onSave, onCancel, busy }) {
  return <div className="save-bar"><button className="btn ghost" onClick={onCancel} disabled={busy}>Չեղարկել</button><button className="btn primary" onClick={onSave} disabled={busy}>{busy ? '…' : 'Պահպանել'}</button></div>;
}

export default function Account() {
  const dash = useDashboard();
  return (
    <div className="set one">
      <div className="set-body">
        <Profile dash={dash} />
        <Password dash={dash} />
        <TelegramNotify />
        <p className="muted small" style={{ marginTop: 28 }}>Հաշիվը ջնջելու համար գրեք մեզ՝ <a className="link" href="mailto:siloona.am@gmail.com">siloona.am@gmail.com</a></p>
      </div>
    </div>
  );
}

function Profile({ dash }) {
  const P = SETTINGS.profile;
  const [form, setForm] = useState({ name: P.name || '', phone: P.phone || '' });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const save = () => { actions.saveProfile(form); dash.bump(); dash.toast('Պահպանվեց'); };
  return (
    <>
      <div className="set-sec">
        <h3>Պրոֆիլ</h3>
        <Row l="Անուն Ազգանուն"><input className="input" autoComplete="name" value={form.name} onChange={e => set('name', e.target.value)} /></Row>
        <Row l="Հեռախոս"><input className="input" type="tel" autoComplete="tel" value={form.phone} onChange={e => set('phone', e.target.value)} /></Row>
        <Row l="Էլ. փոստ" s="Մուտքի հասցեն"><span>{P.email || '—'}</span></Row>
      </div>
      <SaveBar onSave={save} onCancel={() => setForm({ name: P.name || '', phone: P.phone || '' })} />
    </>
  );
}

function Password({ dash }) {
  const [cur, setCur] = useState(''); const [pw1, setPw1] = useState(''); const [pw2, setPw2] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const clear = () => { setCur(''); setPw1(''); setPw2(''); setErr(''); };
  const save = async () => {
    setBusy(true);
    const res = await actions.changePassword({ cur, pw1, pw2 });
    setBusy(false);
    if (res.error) { setErr(res.error); return; }
    clear(); dash.toast('Գաղտնաբառը փոխվեց');
  };
  return (
    <>
      <div className="set-sec" style={{ marginTop: 28 }}>
        <h3>Գաղտնաբառ</h3>
        <Row l="Ընթացիկ գաղտնաբառ"><input className="input" type="password" autoComplete="current-password" value={cur} onChange={e => setCur(e.target.value)} /></Row>
        <Row l="Նոր գաղտնաբառ" s={`Առնվազն ${MIN_PASSWORD} նիշ`}><input className="input" type="password" autoComplete="new-password" minLength={MIN_PASSWORD} value={pw1} onChange={e => setPw1(e.target.value)} /></Row>
        <Row l="Կրկնել"><input className="input" type="password" autoComplete="new-password" value={pw2} onChange={e => setPw2(e.target.value)} /></Row>
        {err && <div className="err" role="alert">{err}</div>}
      </div>
      <SaveBar onSave={save} onCancel={clear} busy={busy} />
    </>
  );
}
