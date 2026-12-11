import forestPhoto from './assets/forest.webp'

// All guest-facing text and dates for the "wd-grove" wedding invitation:
// one photo — the couple walking down a forest path — is the background of
// the whole page. The names stand in the misty canopy; scrolling on, the
// forest softens and darkens behind the words; at the end it clears again
// and the couple walks on.
// Same shape as the other designs' data.js; components read it through
// the shared editing context.
//
// eventDate drives every displayed date: the cover line, the big date,
// the countdown and the calendar link.
export const wdGroveDefaultData = {
  couple: { first: 'Դավիթ', second: 'Անի' },
  eventDate: '2027-09-18T16:00:00',
  // The background of the whole invitation (a tall photo works best).
  photo: forestPhoto,
  cover: {
    kicker: 'Միասին՝ նոր ճանապարհի սկզբում',
    line: 'Սիրով հրավիրում ենք ձեզ մեր հարսանիքին',
  },
  // The welcome heading. `personal` replaces it on a guest's personal link
  // ({name} → the guest's first name).
  greeting: {
    general: 'Սիրելի հարազատներ և ընկերներ',
    personal: 'Սիրելի {name}',
  },
  message: 'Մեր ճանապարհները հանդիպեցին, և այժմ մենք ուզում ենք միասին քայլել ամբողջ կյանքում։ Մեզ համար մեծ ուրախություն կլինի, եթե այդ ճանապարհի առաջին օրը դուք մեր կողքին լինեք։',
  countdownTitle: 'Մինչև մեր օրը',
  calendarButton: 'Ավելացնել օրացույցում',
  scheduleTitle: 'Օրվա ծրագիր',
  // `art` (optional) — the drawing the couple picked; else one matched
  // from the label.
  schedule: [
    { time: '13:00', label: 'Փեսայի տնից դուրս գալը' },
    { time: '16:00', label: 'Պսակադրություն' },
    { time: '18:00', label: 'Հյուրերի դիմավորում' },
    { time: '19:00', label: 'Տոնական ընթրիք' },
    { time: '22:30', label: 'Հարսանյաց տորթ' },
  ],
  venueTitle: 'Որտե՞ղ',
  // [0] the ceremony, [1] the celebration. The address is also the map
  // link's search query.
  places: [
    { label: 'Պսակադրություն', time: '16:00', name: 'Սուրբ Հովհաննես եկեղեցի', address: 'Բյուրական, Արագածոտնի մարզ' },
    { label: 'Տոնական ընթրիք', time: '18:00', name: '«Անտառ» ռեստորանային համալիր', address: 'Ծաղկաձոր' },
  ],
  mapButton: 'Ինչպես հասնել',
  dressCode: {
    title: 'Հագուստի ոճ',
    intro: 'Կուրախանանք, եթե ընտրեք անտառի մեղմ երանգները՝ կաթնագույն, ավազագույն, ձիթապտղագույն և շագանակագույն։',
    colors: ['#EFE8DA', '#CDB894', '#7D8461', '#4A3A2C'],
    colorNames: ['Կաթնագույն', 'Ավազագույն', 'Ձիթապտղագույն', 'Շագանակագույն'],
  },
  rsvp: {
    title: 'Կգա՞ք',
    intro: 'Խնդրում ենք հաստատել ձեր ներկայությունը մինչև օգոստոսի 25-ը։',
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
  closing: { line: 'Կսպասենք ձեզ', sign: 'Սիրով՝' },
  // Sections hidden by the couple (ids from sections.js); content is kept.
  hidden: {},
}
