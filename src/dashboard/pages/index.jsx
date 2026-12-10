import Home from './Home';
import EventDashboard from './EventDashboard';
import Invitation from './Invitation';
import Designs from './Designs';
import Guests from './Guests';
import Rsvp from './Rsvp';
import Details from './Details';
import Calendar from './Calendar';
import Events from './Events';
import Archive from './Archive';
import Account from './Account';
import Orders from './Orders';
import { useDashboard } from '../state/DashboardContext';

function EventPage() {
  const { ctx } = useDashboard();
  return <EventDashboard ev={ctx()} />;
}

export const PAGES = {
  home: { component: Home },
  event: { component: EventPage },
  designs: { component: Designs },
  invitation: { component: Invitation },
  guests: { component: Guests },
  rsvp: { component: Rsvp },
  details: { component: Details },
  calendar: { component: Calendar },
  events: { component: Events },
  archive: { component: Archive },
  account: { component: Account },
  orders: { component: Orders, admin: true },
};
