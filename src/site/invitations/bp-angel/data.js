// All guest-facing text and dates for the "bp-angel" christening
// invitation: one tall arch with a soft blue-grey frame on warm ivory,
// a little watercolour angel at its top and pale blue leaves climbing up
// the margins — the whole invitation is read inside the arch, as on a
// printed card. The angel and the leaves are the painted pictures
// themselves (assets/), not redrawn vectors.
//
// eventDate drives the date, the countdown and the calendar link. Each
// place keeps its own time text: the service and the celebration start at
// different hours.
export const bpAngelDefaultData = {
  hero: {
    kicker: 'Մկրտության հրավեր',
    // Under the name.
    title: 'մկրտությունը',
  },
  // The child's name in the genitive, as the title needs it («Մարիամի»).
  childName: 'Մարիամի',
  // The line over the text. `personal` replaces it on a guest's personal
  // link ({name} → the guest's first name).
  greeting: {
    general: 'Սիրելի հարազատներ և ընկերներ',
    personal: 'Սիրելի {name}',
  },
  message: 'Մեր փոքրիկ հրեշտակը շուտով կստանա իր առաջին օրհնությունը։ Սիրով հրավիրում ենք Ձեզ կիսելու մեզ հետ այս լուսավոր օրը։',
  verse: 'Թող Աստծո սերը միշտ պահապան լինի նրան',
  parents: { label: 'Ծնողներ', first: 'Արամ Պետրոսյան', second: 'Լիլիթ Պետրոսյան' },
  godparents: { label: 'Կնքահայր և կնքամայր', first: 'Դավիթ Հակոբյան', second: 'Անի Հակոբյան' },
  eventDate: '2027-05-16T12:00:00',
  dateTitle: 'Երբ',
  calendarButton: 'Ավելացնել օրացույցում',
  countdownTitle: 'Մինչև այդ օրը',
  countdownDone: 'Այսօր է այդ օրը',
  // [0] the church service, [1] the celebration. The map link searches
  // "name, address".
  places: [
    { time: 'Ժամը 12:00', title: 'Մկրտության արարողություն', name: 'Սուրբ Գայանե եկեղեցի', address: 'Էջմիածին' },
    { time: 'Ժամը 15:00', title: 'Տոնական ճաշ', name: '«Արարատ» ռեստորան', address: 'Երևան, Ազատության պող․ 8' },
  ],
  mapButton: 'Քարտեզում',
  dressCode: {
    title: 'Դրես-կոդ',
    text: 'Լուսավոր, պաստելային գույներ',
  },
  rsvp: {
    title: 'Կմիանա՞ք մեզ',
    intro: 'Խնդրում ենք պատասխանել մինչև մայիսի 5-ը։',
    nameLabel: 'Անուն, ազգանուն',
    yes: 'Սիրով կգամ',
    no: 'Ցավոք, չեմ կարող',
    // Alone or with companions; «Ուղեկցորդով» then asks how many
    // (countOptions — companions, not counting the guest who answers).
    plusLabel: 'Ինչպե՞ս կգաք',
    plusOptions: ['Միայնակ', 'Ուղեկցորդով'],
    countLabel: 'Քանի՞ ուղեկցորդ',
    countOptions: ['1', '2', '3', '4'],
    button: 'Ուղարկել',
    thanksYesTitle: 'Սպասում ենք Ձեզ',
    // {name} → the guest's first name.
    thanksYes: 'Շնորհակալություն, {name}։ Ուրախ ենք, որ մեզ հետ կլինեք։',
    thanksNoTitle: 'Կկարոտենք',
    thanksNo: 'Շնորհակալություն, {name}, որ տեղեկացրիք։',
    change: 'Փոխել պատասխանը',
    nameError: 'Խնդրում ենք նշել Ձեր անունը։',
  },
  closing: {
    line: 'Սպասում ենք Ձեզ',
    signature: 'Սիրով՝ Մարիամի ընտանիք',
  },
  // Sections hidden by the family (ids from sections.js); content is kept.
  hidden: {},
}
