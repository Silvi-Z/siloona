// One kind of account: a list of the account's events (one per paid order)
// and, below it, the pages of the current event (switched in the sidebar).
// «+ Նոր հրավեր» (Sidebar) leads to the site's catalog: a new event comes
// from a new order, not from a form here.
export const NAV = [
  { items: [['events', 'Իմ միջոցառումները']] },
  { label: 'Ընթացիկ միջոցառում', switcher: true, items: [['home', 'Գլխավոր'], ['event', 'Վահանակ'], ['designs', 'Բոլոր հրավերները'], ['invitation', 'Իմ հրավերը'], ['guests', 'Հյուրեր'], ['rsvp', 'RSVP'], ['details', 'Մանրամասներ']] },
];
export const TITLES = {
  home: 'Գլխավոր',
  events: 'Իմ միջոցառումները', archive: 'Արխիվ', event: 'Վահանակ', designs: 'Բոլոր հրավերները', invitation: 'Իմ հրավերը',
  guests: 'Հյուրեր', rsvp: 'RSVP պատասխաններ', details: 'Միջոցառման մանրամասներ', calendar: 'Կարևոր ամսաթվեր', account: 'Կարգավորումներ',
  orders: 'Պատվերներ և վճարումներ',
};
// The pages about the current event (they need one to exist).
export const SCOPED = ['home', 'event', 'designs', 'invitation', 'guests', 'rsvp', 'details', 'calendar'];
