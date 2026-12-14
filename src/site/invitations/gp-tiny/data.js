import parentsPhoto from './assets/photo.webp'

// All guest-facing text, dates and colours for the "gp-tiny" gender party
// invitation: one black-and-white photo of the parents-to-be (a hand
// holding tiny knitted booties to the bump), white paper, thin ink-black
// type and nothing else, except the two question marks of the title, one
// blue and one pink. The guest's boy/girl guess in the RSVP tints the
// page's hairlines; the end shows the booties up close from the same photo;
// a music box plays Brahms' Lullaby. The core keys match gp-stork
// (kicker, title, parents, eventDate, venue, schedule, closing.signature …)
// so the dashboard prefill is the same.
//
// eventDate drives every displayed date: the cover, the date block, the
// countdown and the calendar link.
export const gpTinyDefaultData = {
  // A tall black-and-white photo with light background works best: the
  // title sits on the white fading up from its bottom.
  photo: parentsPhoto,
  kicker: 'Գենդեր երեկույթ',
  // The ՞ of each word is drawn in colour: blue in the first, pink in the
  // second.
  title: { first: 'Տղա՞', or: 'թե՞', second: 'աղջի՞կ' },
  parents: { first: 'Մարի', second: 'Արթուր', and: 'և' },
  // The line over the text. `personal` replaces it on a guest's personal
  // link ({name} → the guest's first name).
  greeting: {
    general: 'Սիրելի հարազատներ և ընկերներ',
    personal: 'Սիրելի {name}',
  },
  message: 'Շուտով մեր ընտանիքը կմեծանա։ Մենք դեռ չգիտենք՝ ում ենք սպասում, և ուզում ենք իմանալ դա ձեզ հետ միասին՝ ամենամոտ մարդկանց շրջապատում։',
  eventDate: '2027-03-13T16:00:00',
  dateTitle: 'Երբ',
  countdownTitle: 'Մինչև գաղտնիքի բացահայտումը',
  countdownDone: 'Այսօր է այդ օրը',
  calendarButton: 'Ավելացնել օրացույցում',
  scheduleTitle: 'Ծրագիր',
  schedule: [
    { time: '16:00', label: 'Հյուրերի դիմավորում' },
    { time: '16:30', label: 'Ֆուրշետ և խաղեր' },
    { time: '17:30', label: 'Գուշակությունների պահը' },
    { time: '18:00', label: 'Բացահայտում' },
  ],
  venueTitle: 'Որտեղ',
  venue: {
    name: '«Սպիտակ տուն» սրճարան',
    // Also the map link's search query.
    address: 'Երևան, Սարյան 12',
  },
  mapButton: 'Ինչպես հասնել',
  dressCode: {
    title: 'Գույները',
    text: 'Եկեք ձեր գուշակության գույնով՝ երկնագույն, եթե կարծում եք՝ տղա է, վարդագույն, եթե՝ աղջիկ։',
    colors: ['#A9C0D6', '#E4BAC2'],
  },
  rsvp: {
    title: 'Կգա՞ք',
    intro: 'Խնդրում ենք պատասխանել մինչև մարտի 5-ը և թողնել ձեր գուշակությունը։',
    nameLabel: 'Անուն, ազգանուն',
    yes: 'Սիրով կգամ',
    no: 'Ցավոք, չեմ կարող',
    guessLabel: 'Ձեր գուշակությունը',
    boy: 'Տղա',
    girl: 'Աղջիկ',
    wishLabel: 'Մաղթանք (ըստ ցանկության)',
    button: 'Ուղարկել',
    // {name} → the guest's first name.
    thanksYes: 'Շնորհակալություն, {name}։ Սպասում ենք ձեզ։',
    thanksNo: 'Շնորհակալություն, {name}։ Անպայման կկիսվենք նորությամբ ձեզ հետ։',
    change: 'Փոխել պատասխանը',
    nameError: 'Խնդրում ենք նշել ձեր անունը։',
  },
  closing: {
    title: 'Շուտով ամեն ինչ կիմանանք',
    signature: 'Մարի և Արթուր',
  },
  // Sections hidden by the family (ids from sections.js); content is kept.
  hidden: {},
}
