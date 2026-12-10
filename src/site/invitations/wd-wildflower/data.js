// All guest-facing text and dates for the "wd-wildflower" wedding
// invitation: a white page framed by hand-painted wild flowers (blush
// blooms, violet buds, sage sprigs), tracked capitals and the couple's
// names as a light, slanted line — the "save the date" card the design
// grew from, carried through every section.
// Same shape as the other designs' data.js; components read it through
// the shared editing context.
//
// eventDate drives every displayed date: the cover's numbers, the big
// date, the countdown and the calendar link.
export const wdWildflowerDefaultData = {
  couple: { first: 'Էրիկ', second: 'Մարի' },
  eventDate: '2027-06-12T16:00:00',
  cover: {
    kicker: 'Հիշեք այս օրը',
    line: 'Սուրբ Սարգիս եկեղեցի | Երևան',
  },
  // The welcome heading. `personal` replaces it on a guest's personal link
  // ({name} → the guest's first name).
  greeting: {
    general: 'Սիրելի հարազատներ և ընկերներ',
    personal: 'Սիրելի {name}',
  },
  message: 'Մեր սերը ծաղկել է, և մենք ուզում ենք, որ մեր կյանքի ամենագեղեցիկ օրը դուք մեր կողքին լինեք։',
  invite: 'Սիրով հրավիրում ենք ձեզ մեր հարսանիքին',
  countdownTitle: 'Մինչև մեր օրը',
  calendarButton: 'Ավելացնել օրացույցում',
  scheduleTitle: 'Օրվա ծրագիր',
  schedule: [
    { time: '16:00', label: 'Պսակադրություն' },
    { time: '18:00', label: 'Հյուրերի դիմավորում' },
    { time: '19:00', label: 'Տոնական ընթրիք' },
    { time: '22:00', label: 'Հարսանյաց տորթ' },
  ],
  venueTitle: 'Վայրը',
  // [0] the ceremony, [1] the celebration. The address is also the map
  // link's search query.
  places: [
    { label: 'Պսակադրություն', time: '16:00', name: 'Սուրբ Սարգիս եկեղեցի', address: 'Իսրայելյան 21, Երևան' },
    { label: 'Տոնական ընթրիք', time: '18:00', name: '«Այգի» ռեստորան', address: 'Երևան' },
  ],
  mapButton: 'Ինչպես հասնել',
  dressCode: {
    title: 'Հագուստի ոճ',
    intro: 'Ուրախ կլինենք, եթե ընտրեք դաշտային ծաղիկների մեղմ երանգներ։',
    colors: ['#F4ECE6', '#DDB9A8', '#B8C08E', '#6F5F96'],
    // Hover label of each swatch, by index.
    colorNames: ['Կաթնագույն', 'Փոշեվարդ', 'Բաց սաղարթ', 'Մանուշակ'],
  },
  rsvp: {
    title: 'Ներկայության հաստատում',
    intro: 'Խնդրում ենք հաստատել ձեր ներկայությունը մինչև մայիսի 20-ը։',
    nameLabel: 'Անուն, ազգանուն',
    yes: 'Սիրով կգամ',
    no: 'Ցավոք, չեմ կարող',
    // Number of people, including the guest who answers.
    guestLabel: 'Քանի՞ հոգով կգաք',
    guestOptions: ['1', '2', '3', '4'],
    wishLabel: 'Մաղթանք կամ հարց (ըստ ցանկության)',
    button: 'Ուղարկել',
    // {name} → the guest's first name.
    thanksYes: 'Շնորհակալություն, {name}։ Անհամբեր սպասում ենք ձեզ։',
    thanksNo: 'Շնորհակալություն, {name}։ Կկարոտենք ձեզ այդ օրը։',
    nameError: 'Խնդրում ենք նշել ձեր անունը։',
  },
  closing: { line: 'Շնորհակալություն, որ կլինեք մեզ հետ', sign: 'Սիրով՝' },
  // Sections hidden by the couple (ids from sections.js); content is kept.
  hidden: {},
}
