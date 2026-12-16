import Home from './Home';
import Invitation from './Invitation';
import Designs from './Designs';
import Seating from './Seating';
import Details from './Details';
import Calendar from './Calendar';
import Events from './Events';
import Archive from './Archive';
import Account from './Account';
import Orders from './Orders';

export const PAGES = {
  home: { component: Home },
  designs: { component: Designs },
  invitation: { component: Invitation },
  // the guest list and the answers are on «Գլխավոր» (#guests, #rsvp open it: PAGE_ALIASES)
  seating: { component: Seating },
  details: { component: Details },
  calendar: { component: Calendar },
  events: { component: Events },
  archive: { component: Archive },
  account: { component: Account },
  orders: { component: Orders, admin: true },
};
