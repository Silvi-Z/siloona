// One kind of account: a list of the account's events (one per paid order)
// and, below it, the pages of the current event (switched in the sidebar).
// «+ Նոր հրավեր» (Sidebar) leads to the site's catalog: a new event comes
// from a new order, not from a form here.
// «Վահանակ» (event) is folded into «Գլխավոր»: #event opens «Գլխավոր» (see
// PAGE_ALIASES). «Հյուրեր», «RSVP» and «Սեղաններ» are one item with three tabs. The
// «Մանրամասներ» page has no menu item, but is still opened from the
// invitation editor and the milestones.
export const NAV = [
  { items: [['events', 'Իմ միջոցառումները']] },
  {
    label: 'Ընթացիկ միջոցառում', switcher: true, items: [
      ['home', 'Գլխավոր'],
      // ['designs', 'Բոլոր հրավերները'],
      ['invitation', 'Իմ հրավերը'],
      ['guests', 'Հյուրեր և RSVP'],
    ],
  },
];
// Old page names that now open another page.
export const PAGE_ALIASES = { event: 'home' };
// The menu item that stays lit on a page reached through another item.
export const NAV_PARENT = { rsvp: 'guests', seating: 'guests' };
export const TITLES = {
  home: 'Գլխավոր',
  events: 'Իմ միջոցառումները', archive: 'Արխիվ', event: 'Վահանակ', designs: 'Բոլոր հրավերները', invitation: 'Իմ հրավերը',
  guests: 'Հյուրեր և RSVP', rsvp: 'Հյուրեր և RSVP', seating: 'Հյուրեր և RSVP', details: 'Միջոցառման մանրամասներ', calendar: 'Կարևոր ամսաթվեր', account: 'Կարգավորումներ',
  orders: 'Պատվերներ և վճարումներ',
};
// The pages about the current event (they need one to exist).
export const SCOPED = ['home', 'event', 'designs', 'invitation', 'guests', 'rsvp', 'seating', 'details', 'calendar'];
