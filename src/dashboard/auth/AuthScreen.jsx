import { useState } from 'react';
import { useAuth } from './AuthContext';
import { CUSTOMER_DASHBOARD } from '../../site/features';
import { pendingClaim } from '../data/claim';

export default function AuthScreen() {
  const { signUp, logIn } = useAuth();
  const claim = pendingClaim();
  // An account is made only from a paid order's page (order → payment →
  // its link): without that link, there's only signing in.
  const canSignUp = !!claim && CUSTOMER_DASHBOARD;
  const [mode, setMode] = useState(canSignUp ? 'signup' : 'signin'); // signin | signup
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setErr(''); setBusy(true);
    const res = mode === 'signin'
      ? await logIn({ email, password })
      : await signUp({ email, password, name, claim });
    setBusy(false);
    if (res.error) {
      setErr(res.error);
      // an account with this email is already there: sign in instead
      if (mode === 'signup' && res.exists) setMode('signin');
    }
  };

  return (
    <div className="siloona-dashboard">
      <div className="auth-screen">
        <form className="auth-card" onSubmit={submit}>
          <p className="eyebrow">Siloona</p>
          <h1>{mode === 'signin' ? 'Մուտք գործել' : 'Ստեղծել հաշիվ'}</h1>
          {claim && <p className="muted" style={{ margin: '-4px 0 16px' }}>Ձեր պատվերը կավելանա վահանակում հենց մուտք գործեք։ Այնտեղ կարող եք ավելացնել հյուրերին և ուղարկել յուրաքանչյուրին իր անձնական հրավերը։</p>}

          <div className="form" style={{ marginBottom: 4 }}>
            {mode === 'signup' && (
              <label className="full">Անուն Ազգանուն<input className="input" value={name} onChange={e => setName(e.target.value)} required /></label>
            )}
            <label className="full">Email<input className="input" type="email" value={email} onChange={e => setEmail(e.target.value)} required /></label>
            <label className="full">Գաղտնաբառ<input className="input" type="password" value={password} onChange={e => setPassword(e.target.value)} required minLength={mode === 'signup' ? 8 : 6} autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} /></label>
            {err && <div className="err full">{err}</div>}
          </div>

          <button className="btn primary full" type="submit" disabled={busy}>
            {busy ? '…' : mode === 'signin' ? 'Մուտք' : 'Ստեղծել հաշիվ'}
          </button>
          {canSignUp ? (
            <button type="button" className="link" style={{ marginTop: 14 }} onClick={() => { setErr(''); setMode(mode === 'signin' ? 'signup' : 'signin'); }}>
              {mode === 'signin' ? 'Հաշիվ չունե՞ք. Ստեղծել' : 'Արդեն հաշիվ ունե՞ք. Մուտք գործել'}
            </button>
          ) : CUSTOMER_DASHBOARD && (
            <p className="muted small" style={{ marginTop: 14 }}>
              Հաշիվ չունե՞ք։ Այն ստեղծվում է պատվերից հետո՝ վճարելուց հետո պատվերի էջի «Բացել վահանակը» հղումով։ <a className="link" href="/invitations">Ընտրել հրավեր</a>
            </p>
          )}
        </form>
        <a className="auth-back" href="/">← Վերադառնալ Siloona-ի կայք</a>
      </div>
    </div>
  );
}
