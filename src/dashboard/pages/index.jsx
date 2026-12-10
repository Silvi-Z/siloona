import Home from './Home';
import Invitation from './Invitation';
import Designs from './Designs';
import GuestsRsvp from './GuestsRsvp';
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
  // one page, three tabs: the guest list (#guests), the answers (#rsvp)
  // and the seating plan (#seating)
  guests: { component: GuestsRsvp },
  rsvp: { component: GuestsRsvp },
  seating: { component: GuestsRsvp },
  details: { component: Details },
  calendar: { component: Calendar },
  events: { component: Events },
  archive: { component: Archive },
  account: { component: Account },
  orders: { component: Orders, admin: true },
};
