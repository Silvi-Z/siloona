// What this card is made of, for editors — same shape as
// wd-beige/sections.js (see there for the field meanings).
export const cardSealSections = [
  {
    id: 'cover', title: 'Հրավիրողը և ամսաթիվը', hideable: false, fromEvent: true,
    fields: [
      { path: 'company', label: 'Հրավիրողը (ընկերություն, ընտանիք)', type: 'text' },
      { path: 'script', label: 'Ձեռագիր վերնագիր', type: 'text' },
      { path: 'year', label: 'Տարին', type: 'text' },
      { path: 'eventDate', label: 'Ամսաթիվ և ժամ', type: 'date' },
    ],
  },
  {
    id: 'message', title: 'Հրավերի տեքստը',
    fields: [
      { path: 'message', label: 'Տեքստ', type: 'textarea' },
    ],
  },
  {
    id: 'venue', title: 'Վայրը', fromEvent: true,
    fields: [
      { path: 'venue.name', label: 'Անվանում', type: 'text' },
      { path: 'venue.address', label: 'Հասցե', type: 'text' },
    ],
  },
]
