import handsPhoto from './assets/hands.webp'

// All guest-facing text and dates for the "wd-linen" wedding invitation:
// an ivory linen page laid over one photo — the couple's joined hands —
// that shows through windows cut into the paper (an arch on the cover, a
// strip, a circle, the arch again at the end). Tall narrow headings,
// numbered sections set to the left, like a magazine page.
// Same shape as the other designs' data.js; components read it through
// the shared editing context.
//
// eventDate drives every displayed date: the cover, the big date, the
// countdown and the calendar link.
export const wdLinenDefaultData = {
  couple: { first: 'Լևոն', second: 'Մարիամ' },
  eventDate: '2027-06-26T17:00:00',
  // The photo under the paper (a tall photo works best).
  photo: handsPhoto,
  cover: {
    kicker: 'Հարսանյաց հրավեր',
    line: 'Երևան',
  },
  // The welcome heading. `personal` replaces it on a guest's personal link
  // ({name} → the guest's first name).
  greeting: {
    general: 'Սիրելի հարազատներ և ընկերներ',
    personal: 'Սիրելի {name}',
  },
  message: 'Մենք որոշել ենք ձեռք ձեռքի տված քայլել ողջ կյանքում։ Այդ ճանապարհի առաջին օրը կուզենայինք կիսել ձեզ հետ՝ մեզ ամենահարազատ մարդկանց։',
  dateTitle: 'Օրը',
  countdownTitle: 'Մնաց',
  calendarButton: 'Ավելացնել օրացույցում',
  scheduleTitle: 'Օրվա ծրագիր',
  // `art` (optional) — the drawing the couple picked; else one matched
  // from the label.
  schedule: [
    { time: '15:00', label: 'Պսակադրություն' },
    { time: '17:00', label: 'Հյուրերի դիմավորում' },
    { time: '18:00', label: 'Տոնական ընթրիք' },
    { time: '21:00', label: 'Առաջին պար' },
    { time: '22:30', label: 'Հարսանյաց տորթ' },
  ],
  venueTitle: 'Վայրերը',
  // [0] the ceremony, [1] the celebration. The address is also the map
  // link's search query.
  places: [
    { label: 'Պսակադրություն', time: '15:00', name: 'Սուրբ Աստվածածին եկեղեցի', address: 'Գառնի, Կոտայքի մարզ' },
    { label: 'Տոնական ընթրիք', time: '17:00', name: '«Լինեն» այգի-ռեստորան', address: 'Երևան' },
  ],
  mapButton: 'Քարտեզ',
  dressCode: {
    title: 'Հագուստի ոճ',
    intro: 'Կուրախանանք, եթե ընտրեք բնական, մեղմ երանգներ՝ սպիտակեղենի, ավազի և խոտի գույները։',
    colors: ['#F3EEE4', '#DCCFBC', '#B9AE98', '#8D9472', '#5E6449'],
    colorNames: ['Սպիտակեղեն', 'Ավազ', 'Կաթով սուրճ', 'Խոտ', 'Ձիթապտուղ'],
  },
  rsvp: {
    title: 'Կգա՞ք',
    intro: 'Խնդրում ենք պատասխանել մինչև հունիսի 1-ը։',
    nameLabel: 'Անուն, ազգանուն',
    yes: 'Սիրով կգամ',
    no: 'Ցավոք, չեմ կարող',
    // Number of people, including the guest who answers.
    guestLabel: 'Քանի՞ հոգով կգաք',
    guestOptions: ['1', '2', '3', '4'],
    wishLabel: 'Մաղթանք կամ հարց (ըստ ցանկության)',
    button: 'Ուղարկել',
    // {name} → the guest's first name.
    thanksYes: 'Շնորհակալություն, {name}։ Սիրով սպասում ենք ձեզ։',
    thanksNo: 'Շնորհակալություն, {name}։ Կկարոտենք ձեզ այդ օրը։',
    nameError: 'Խնդրում ենք նշել ձեր անունը։',
  },
  closing: { line: 'Ձեռք ձեռքի՝ դեպի մեր օրը', sign: 'Սիրով՝' },
  // Sections hidden by the couple (ids from sections.js); content is kept.
  hidden: {},
}
