import { useEffect, useState } from 'react';
import { useAuth } from '../auth/AuthContext';
import { useDashboard } from '../state/DashboardContext';

// «Ծանուցումներ Telegram-ով»: a message in the couple's own Telegram each
// time a guest answers (api/_lib/coupleBot.js). The link to the bot comes
// from the server (it carries a signature of this account). Nothing shows
// while the bot isn't set up on the server.
//   compact  «Գլխավոր»: a one-line offer, gone once linked
//   (else)   «Կարգավորումներ»: on / off
let cached = null; // { enabled, linked, url } — once per visit

async function ask(session, action = 'tg_link') {
  const r = await fetch('/api/orders/status', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
    body: JSON.stringify({ action }),
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d?.message || 'Չհաջողվեց');
  return d;
}

export default function TelegramNotify({ compact = false }) {
  const { session } = useAuth();
  const dash = useDashboard();
  const [st, setSt] = useState(cached);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!session || cached) return;
    ask(session).then((d) => { cached = d; setSt(d); }).catch(() => {});
  }, [session]);

  if (!st?.enabled) return null;
  // after «Start» in Telegram: ask again whether the chat is linked now
  const recheck = () => setTimeout(() => ask(session).then((d) => { cached = d; setSt(d); }).catch(() => {}), 8000);
  const open = () => { window.open(st.url, '_blank', 'noopener'); recheck(); };
  const off = async () => {
    setBusy(true);
    try { const d = await ask(session, 'tg_unlink'); cached = d; setSt(d); dash.toast('Ծանուցումներն անջատվեցին'); } catch (e) { dash.toast(e.message); }
    setBusy(false);
  };

  if (compact) {
    if (st.linked) return null;
    return (
      <div className="gh-nudge gh-tg">
        <span>Ստացեք հաղորդագրություն Telegram-ում, երբ հյուրը պատասխանի։</span>
        <button className="link" onClick={open}>Միացնել Telegram-ը →</button>
      </div>
    );
  }
  return (
    <div className="set-sec" style={{ marginTop: 28 }}>
      <h3>Ծանուցումներ</h3>
      <div className="set-row">
        <div className="rl">Telegram<small>Հաղորդագրություն ամեն նոր պատասխանի մասին</small></div>
        <div>
          {st.linked
            ? <><span style={{ marginRight: 12 }}>✓ Միացված է</span><button className="btn sm" disabled={busy} onClick={off}>Անջատել</button></>
            : <button className="btn sm primary" onClick={open}>Միացնել Telegram-ը</button>}
        </div>
      </div>
    </div>
  );
}
