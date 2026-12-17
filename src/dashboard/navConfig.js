// One kind of account: a list of the account's events (one per paid order)
// and, below it, the pages of the current event (switched in the sidebar).
// «+ Նոր հրավեր» (Sidebar) leads to the site's catalog: a new event comes
// from a new order, not from a form here.
// «Իմ հրավերը» has no menu item: an event opened in «Իմ միջոցառումները»
// opens it (and that item stays lit).
// «Վահանակ» (event) is folded into «Գլխավոր»: #event opens «Գլխավոր» (see
// PAGE_ALIASES). The one guest list is on «Գլխավոր» (the old #guests and
// #rsvp open it); «Սեղաններ» is its own page. The «Մանրամասներ» page has
// no menu item, but is still opened from the invitation editor and the
// milestones.
export const NAV = [
  { items: [['events', 'Իմ միջոցառումները']] },
  {
    label: 'Ընթացիկ միջոցառում', switcher: true, items: [
      ['home', 'Գլխավոր'],
      // ['designs', 'Բոլոր հրավերները'],
      ['seating', 'Սեղաններ'],
    ],
  },
];
// Old page names that now open another page.
export const PAGE_ALIASES = { event: 'home', guests: 'home', rsvp: 'home' };
// The menu item that stays lit on a page reached through another item.
export const NAV_PARENT = { invitation: 'events' };
export const TITLES = {
  home: 'Գլխավոր',
  events: 'Իմ միջոցառումները', archive: 'Արխիվ', event: 'Վահանակ', designs: 'Բոլոր հրավերները', invitation: 'Իմ հրավերը',
  seating: 'Սեղաններ', details: 'Միջոցառման մանրամասներ', calendar: 'Կարևոր ամսաթվեր', account: 'Կարգավորումներ',
  orders: 'Պատվերներ և վճարումներ',
};
// The pages about the current event (they need one to exist).
export const SCOPED = ['home', 'event', 'designs', 'invitation', 'seating', 'details', 'calendar'];
