import { Tabs } from '../components/Controls';
import { useDashboard } from '../state/DashboardContext';
import { stats } from '../data/selectors';
import Guests from './Guests';
import Rsvp from './Rsvp';

// «Հյուրեր և RSVP» — the guest list and the guests' answers on one page,
// as two tabs. Each tab keeps its own address (#guests, #rsvp), so links
// that open either one still land on the right tab.
export default function GuestsRsvp() {
  const dash = useDashboard();
  const ev = dash.ctx();
  const s = stats(ev);
  const tab = dash.page === 'rsvp' ? 'rsvp' : 'guests';
  return (
    <>
      <Tabs
        value={tab}
        onChange={(v) => { if (v !== tab) dash.go(v); }}
        items={[['guests', 'Հյուրերի ցուցակ', s.records], ['rsvp', 'RSVP պատասխաններ', s.responded]]}
      />
      {tab === 'rsvp' ? <Rsvp /> : <Guests />}
    </>
  );
}
