import { useState } from 'react';
import { useAuth } from './AuthContext';
import { MIN_PASSWORD } from './authErrors';
import { CUSTOMER_DASHBOARD } from '../../site/features';
import { pendingClaim } from '../data/claim';

// A password field with «Ցույց տալ» inside it.
function PasswordInput({ value, onChange, autoComplete, minLength, autoFocus }) {
  const [shown, setShown] = useState(false);
  return (
    <span style={{ position: 'relative', display: 'block' }}>
      <input className="input" type={shown ? 'text' : 'password'} value={value} onChange={onChange} required
        autoComplete={autoComplete} minLength={minLength} autoFocus={autoFocus} style={{ width: '100%', paddingRight: 92 }} />
      <button type="button" className="link" onClick={() => setShown(s => !s)} aria-pressed={shown}
        style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', fontSize: 12.5 }}>
        {shown ? 'Թաքցնել' : 'Ցույց տալ'}
      </button>
    </span>
  );
}

function Shell({ children, onSubmit }) {
  return (
    <div className="siloona-dashboard">
      <div className="auth-screen">
        <form className="auth-card" onSubmit={onSubmit}>
          <p className="eyebrow">Siloona</p>
          {children}
        </form>
        <a className="auth-back" href="/">← Վերադառնալ Siloona-ի կայք</a>
      </div>
    </div>
  );
}

export default function AuthScreen() {
  const { signUp, logIn, resetPassword } = useAuth();
  const claim = pendingClaim();
  // An account is made only from a paid order's page (order → payment →
  // its link): without that link, there's only signing in.
  const canSignUp = !!claim && CUSTOMER_DASHBOARD;
  const [mode, setMode] = useState(canSignUp ? 'signup' : 'signin'); // signin | signup | forgot
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const to = (m) => { setErr(''); setSent(false); setMode(m); };

  const submit = async (e) => {
    e.preventDefault();
    setErr(''); setBusy(true);
    const res = mode === 'forgot'
      ? await resetPassword(email.trim())
      : mode === 'signin'
        ? await logIn({ email: email.trim(), password })
        : await signUp({ email: email.trim(), password, name, claim });
    setBusy(false);
    if (res.error) {
      setErr(res.error);
      // an account with this email is already there: sign in instead
      if (mode === 'signup' && res.exists) setMode('signin');
    } else if (mode === 'forgot') setSent(true);
  };

  if (mode === 'forgot') {
    return (
      <Shell onSubmit={submit}>
        <h1>Գաղտնաբառի վերականգնում</h1>
        {sent ? (
          <p className="muted" role="status">Եթե այս հասցեով հաշիվ կա, հղումն ուղարկեցինք։ Բացեք նամակը և ընտրեք նոր գաղտնաբառ։</p>
        ) : (
          <>
            <p className="muted" style={{ margin: '-4px 0 16px' }}>Գրեք Ձեր էլ. փոստը. կուղարկենք հղում՝ նոր գաղտնաբառ ընտրելու համար։</p>
            <div className="form" style={{ marginBottom: 4 }}>
              <label className="full">Էլ. փոստ<input className="input" type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} required autoFocus /></label>
              {err && <div className="err full" role="alert">{err}</div>}
            </div>
            <button className="btn primary full" type="submit" disabled={busy}>{busy ? '…' : 'Ուղարկել հղումը'}</button>
          </>
        )}
        <button type="button" className="link" style={{ marginTop: 14 }} onClick={() => to('signin')}>← Վերադառնալ մուտքին</button>
      </Shell>
    );
  }

  return (
    <Shell onSubmit={submit}>
      <h1>{mode === 'signin' ? 'Մուտք գործել' : 'Ստեղծել հաշիվ'}</h1>
      {claim && <p className="muted" style={{ margin: '-4px 0 16px' }}>Ձեր պատվերը կավելանա վահանակում հենց մուտք գործեք։ Այնտեղ կարող եք ավելացնել հյուրերին և ուղարկել յուրաքանչյուրին իր անձնական հրավերը։</p>}

      <div className="form" style={{ marginBottom: 4 }}>
        {mode === 'signup' && (
          <label className="full">Անուն Ազգանուն<input className="input" autoComplete="name" value={name} onChange={e => setName(e.target.value)} required /></label>
        )}
        <label className="full">Էլ. փոստ<input className="input" type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} required /></label>
        <label className="full">{mode === 'signup' ? `Գաղտնաբառ (առնվազն ${MIN_PASSWORD} նիշ)` : 'Գաղտնաբառ'}
          <PasswordInput value={password} onChange={e => setPassword(e.target.value)}
            autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} minLength={mode === 'signup' ? MIN_PASSWORD : undefined} />
        </label>
        {err && <div className="err full" role="alert">{err}</div>}
      </div>

      <button className="btn primary full" type="submit" disabled={busy}>
        {busy ? '…' : mode === 'signin' ? 'Մուտք' : 'Ստեղծել հաշիվ'}
      </button>
      {mode === 'signin' && (
        <button type="button" className="link" style={{ marginTop: 14 }} onClick={() => to('forgot')}>Մոռացե՞լ եք գաղտնաբառը</button>
      )}
      {canSignUp ? (
        <button type="button" className="link" style={{ marginTop: 14, display: 'block' }} onClick={() => to(mode === 'signin' ? 'signup' : 'signin')}>
          {mode === 'signin' ? 'Հաշիվ չունե՞ք. Ստեղծել' : 'Արդեն հաշիվ ունե՞ք. Մուտք գործել'}
        </button>
      ) : CUSTOMER_DASHBOARD && (
        <p className="muted small" style={{ marginTop: 14 }}>
          Հաշիվ չունե՞ք։ <a className="link" href="/invitations">Ընտրել հրավեր</a>
        </p>
      )}
    </Shell>
  );
}

// From the «forgot password» email (PASSWORD_RECOVERY): a new password
// before the dashboard opens.
export function NewPasswordScreen() {
  const { setNewPassword } = useAuth();
  const [pw1, setPw1] = useState('');
  const [pw2, setPw2] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    if (pw1 !== pw2) { setErr('Գաղտնաբառերը չեն համընկնում։'); return; }
    setErr(''); setBusy(true);
    const res = await setNewPassword(pw1);
    setBusy(false);
    if (res.error) setErr(res.error);
  };
  return (
    <Shell onSubmit={submit}>
      <h1>Նոր գաղտնաբառ</h1>
      <div className="form" style={{ marginBottom: 4 }}>
        <label className="full">{`Նոր գաղտնաբառ (առնվազն ${MIN_PASSWORD} նիշ)`}
          <PasswordInput value={pw1} onChange={e => setPw1(e.target.value)} autoComplete="new-password" minLength={MIN_PASSWORD} autoFocus />
        </label>
        <label className="full">Կրկնել
          <PasswordInput value={pw2} onChange={e => setPw2(e.target.value)} autoComplete="new-password" minLength={MIN_PASSWORD} />
        </label>
        {err && <div className="err full" role="alert">{err}</div>}
      </div>
      <button className="btn primary full" type="submit" disabled={busy}>{busy ? '…' : 'Պահպանել'}</button>
    </Shell>
  );
}
