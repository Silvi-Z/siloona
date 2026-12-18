import { useState } from 'react';
import Icon from '../utils/icons';
import { invUrl } from '../data/selectors';
import { linkedOrder } from '../data/orderLinks';
import { LINK_RULE, isLinkSlug } from '../../site/nameSlug';

// The invitation's link with the names (siloona.am/i/anna-aram-7k2p),
// changed by the customer — the same check as on their order page
// (/api/orders/status set_link, api/_lib/orders.js). The code link keeps working.

// Only for an event with a paid order behind it.
export const canChangeLink = (ev) => {
  const l = linkedOrder(ev);
  return !!(l?.live && l.orderId && l.token);
};

function ChangeLinkBody({ dash, ev }) {
  const l = linkedOrder(ev);
  const current = invUrl(ev).replace(/^.*\/i\//, '');
  const [value, setValue] = useState(/^[0-9a-f]{12}$/.test(current) ? '' : current);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');
  const slug = value.trim().toLowerCase();
  const ok = isLinkSlug(slug);

  const save = async (e) => {
    e.preventDefault();
    if (!ok || saving) return;
    setSaving(true); setErr('');
    try {
      const r = await fetch('/api/orders/status', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'set_link', id: l.orderId, t: l.token, slug }),
      });
      const out = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(out.message || 'Հղումը չփոխվեց։ Փորձեք կրկին։');
      l.link = out.slug;
      dash.closeModal();
      dash.bump();
      dash.toast('Հղումը փոխվեց');
    } catch (x) {
      setErr(x.message || 'Հղումը չփոխվեց։ Փորձեք կրկին։');
      setSaving(false);
    }
  };

  return (
    <form onSubmit={save}>
      <div className="m-h">
        <div style={{ flex: 1 }}><h3>Փոխել հրավերի հղումը</h3></div>
        <button type="button" className="icon-btn sm bare" onClick={dash.closeModal} aria-label="Փակել"><Icon name="close" /></button>
      </div>
      <div className="m-b">
        <label className="small muted" htmlFor="cl-slug">Հղում</label>
        <div className="url pub-url" style={{ marginTop: 6, marginBottom: 8 }}>
          <span className="mono muted" style={{ flex: 'none' }}>www.siloona.am/i/</span>
          <input id="cl-slug" className="mono" value={value} autoFocus placeholder="anna-aram" maxLength={60}
            autoCapitalize="none" autoCorrect="off" spellCheck={false}
            onChange={(e) => { setValue(e.target.value); setErr(''); }}
            style={{ flex: 1, minWidth: 0, border: 0, background: 'none', outline: 'none', font: 'inherit', padding: '6px 0' }} />
        </div>
        <p className="small" role={err ? 'alert' : undefined} style={{ margin: 0, color: err || (slug && !ok) ? 'var(--terracotta, #9b4a2e)' : 'var(--ink-2)' }}>
          {err || (slug && !ok ? LINK_RULE : 'Եթե հին հղումն արդեն ուղարկել եք հյուրերին, այն կդադարի աշխատել։ Անհատական հղումներն էլ կփոխվեն։')}
        </p>
      </div>
      <div className="m-f">
        <button type="button" className="btn ghost" onClick={dash.closeModal}>Չեղարկել</button>
        <button type="submit" className="btn primary" disabled={!ok || saving}>{saving ? 'Պահպանվում է…' : 'Պահպանել'}</button>
      </div>
    </form>
  );
}

export const openChangeLink = (dash, ev) => dash.openModal(<ChangeLinkBody dash={dash} ev={ev} />, 'narrow');
