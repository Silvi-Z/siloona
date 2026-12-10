import { Tabs } from '../components/Controls';
import { useDashboard } from '../state/DashboardContext';
import { stats } from '../data/selectors';
import Guests from './Guests';
import Rsvp from './Rsvp';
import Seating from './Seating';
import { tablesOf } from '../data/seating';

// «Հյուրեր և RSVP» — the guest list, the guests' answers and the seating
// plan on one page, as three tabs. Each tab keeps its own address
// (#guests, #rsvp, #seating), so links to any of them land on that tab.
export default function GuestsRsvp() {
  const dash = useDashboard();
  const ev = dash.ctx();
  const s = stats(ev);
  const tab = ['rsvp', 'seating'].includes(dash.page) ? dash.page : 'guests';
  return (
    <>
      <Tabs
        value={tab}
        onChange={(v) => { if (v !== tab) dash.go(v); }}
        // short names: all three fit on a phone
        items={[['guests', 'Ցուցակ', s.records], ['rsvp', 'RSVP', s.responded], ['seating', 'Սեղաններ', tablesOf(ev).length]]}
      />
      {tab === 'rsvp' ? <Rsvp /> : tab === 'seating' ? <Seating /> : <Guests />}
    </>
  );
}
