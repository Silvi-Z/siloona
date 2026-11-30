import EmptyState from '../components/EmptyState';
import EventRow from '../components/EventRow';
import { SearchField } from '../components/Controls';
import { useDashboard } from '../state/DashboardContext';
import { myEvents, evStatus } from '../data/selectors';

// «Իմ միջոցառումները»: the account's events, one per paid order, the next
// one first. Opening one makes it the current event. A new one comes from
// a new order (the site's catalog), not from a form here.
export default function Events() {
  const dash = useDashboard();
  const f = dash.ui.ev;
  const q = f.q.trim().toLowerCase();
  const all = myEvents();
  const rows = all.filter(e => evStatus(e) !== 'done' && (!q || `${e.title} ${e.locations.map(l => l.name).join(' ')}`.toLowerCase().includes(q))).sort((a, b) => a.date - b.date);
  const archived = all.filter(e => evStatus(e) === 'done').length;

  return (
    <>
      <div className="toolbar">
        {all.length > 3 && <SearchField value={f.q} onChange={v => dash.setPath('ev.q', v)} placeholder="Որոնել միջոցառում…" />}
        <div className="spacer" />
        <a className="btn primary" href="/invitations">+ Նոր հրավեր</a>
      </div>
      {archived > 0 && (
        <div className="filters">
          <span className="count-l">{rows.length} միջոցառում · <button className="link" onClick={() => dash.go('archive')}>Անցածները ({archived})</button></span>
        </div>
      )}
      <div className="evl">
        {rows.length ? rows.map(e => <EventRow key={e.id} ev={e} />) : (
          <EmptyState
            title={all.length ? 'Առաջիկա միջոցառումներ չկան' : 'Դեռ հրավեր չունեք'}
            sub={<p className="muted" style={{ margin: '6px 0 0' }}>Ընտրեք դիզայն կայքում և պատվիրեք այն։ Վճարելուց հետո պատվերի էջում սեղմեք «Բացել վահանակը», և հրավերը կհայտնվի այստեղ։</p>}
          >
            <a className="btn primary" href="/invitations">+ Նոր հրավեր</a>
          </EmptyState>
        )}
      </div>
    </>
  );
}
