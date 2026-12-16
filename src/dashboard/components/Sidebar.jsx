import Icon from '../utils/icons';
import { Badge } from './Badge';
import { MenuItem } from './Overlays';
import { useDashboard } from '../state/DashboardContext';
import { useAuth } from '../auth/AuthContext';
import { stats, evStatus, myEvents } from '../data/selectors';
import { SETTINGS } from '../data/mockMeta';
import { EV_ST } from '../data/constants';
import { fmtD } from '../utils/format';
import { NAV, NAV_PARENT, SCOPED } from '../navConfig';

export default function Sidebar() {
  const { page, go, eventId, setEventId, ctx, sidebarOpen, openMenu, closeMenu } = useDashboard();
  const { logOut } = useAuth();
  const ev = ctx();
  const s = ev ? stats(ev) : null;
  const count = myEvents().length;

  const navLink = (key, label) => {
    // guests who haven't answered yet, on «Գլխավոր» (the guest list is there)
    const n = key === 'home' && s ? s.pR : 0;
    const showCount = ev && n && ev.inv.status === 'published' && evStatus(ev) !== 'done';
    const active = page === key || NAV_PARENT[page] === key;
    return (
      <a key={key} href={`#${key}`} className={active ? 'active' : ''}
        onClick={e => { e.preventDefault(); go(key); }}>
        <span className="nav-ic"><Icon name={key} /></span><span>{label}</span>
        {showCount ? <span className="count">{n}</span> : null}
      </a>
    );
  };

  const openEvSwitch = (anchorEl) => {
    const evs = myEvents().sort((a, b) => a.date - b.date);
    const upcoming = evs.filter(e => evStatus(e) !== 'done');
    const archived = evs.filter(e => evStatus(e) === 'done').reverse();
    const pick = (id) => { setEventId(id); go(SCOPED.includes(page) ? page : 'home'); closeMenu(); };
    const section = (title, list) => list.length > 0 && (
      <div key={title}>
        <div className="mh">{title}</div>
        {list.map(e => (
          <MenuItem key={e.id} active={e.id === eventId} onClick={() => pick(e.id)}
            label={<><span className={`gdot ${'ty-' + e.type}`} style={{ background: 'var(--tc)', margin: 0 }} /><span className="cell-2"><span>{(e.title || '').trim() || 'Անվանումը նշված չէ'}</span><small>{e.dateUnset ? 'Ամսաթիվը նշված չէ' : fmtD(e.date)}</small></span></>} />
        ))}
      </div>
    );
    openMenu(anchorEl, (
      <>
        {section('Առաջիկա', upcoming)}
        {section('Արխիվ', archived)}
        <hr />
        <MenuItem label="Նոր հրավեր" icon="plus" onClick={() => { closeMenu(); window.location.assign('/invitations'); }} />
      </>
    ));
  };

  return (
    <aside className={`sidebar ${sidebarOpen ? 'on' : ''}`} id="sidebar" aria-label="Նավիգացիա">
      <a className="brand" href="#home" onClick={e => { e.preventDefault(); go('home'); }}><span className="word">Siloona</span></a>
      <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
        <nav className="nav">
          {NAV.map((g, i) => {
            // the current event's pages: only once there is an event
            if (g.switcher && !ev) return null;
            return (
              <div className="nav-group" key={i}>
                {g.label && <div className="nav-label">{g.label}</div>}
                {g.switcher && (
                  <button className="ev-switch" onClick={e => openEvSwitch(e.currentTarget)}>
                    <div className="cell-2"><span>{(ev.title || '').trim() || 'Անվանումը նշված չէ'}</span><small>{ev.dateUnset ? 'Ամսաթիվը նշված չէ' : fmtD(ev.date)} · {EV_ST[evStatus(ev)].l}</small></div>
                    <Icon name="upDown" />
                  </button>
                )}
                {g.items.map(([k, l]) => navLink(k, l))}
                {/* a new invitation is a new order: the site's catalog */}
                {i === 0 && <a href="/invitations"><span className="nav-ic"><Icon name="plus" /></span><span>Նոր հրավեր</span></a>}
              </div>
            );
          })}
          <div className="nav-group">{navLink('account', 'Կարգավորումներ')}</div>
        </nav>
        {/* back to the public site (siloona.am) — the dashboard is its own app at /dashboard */}
        <a className="sb-site" href="/"><Icon name="ext" /><span>Siloona-ի կայքը</span></a>
        <div className="sb-foot">
          <b>{SETTINGS.profile.name}</b><br />
          {count} միջոցառում · siloona.am<br />
          <button type="button" className="link" style={{ marginTop: 6, padding: 0 }} onClick={logOut}>Դուրս գալ</button>
        </div>
      </div>
    </aside>
  );
}
