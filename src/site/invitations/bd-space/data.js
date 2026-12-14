// All guest-facing text and dates for the "bd-space" birthday invitation:
// a little astronaut's birthday mission — a launch countdown opens it,
// then watercolour planets, a rocket and a UFO drift around the name;
// the RSVP prints a boarding pass.
//
// eventDate drives every displayed date: the cover's day and month, the
// countdown, the calendar link and the boarding pass.
export const bdSpaceDefaultData = {
  child: { name: 'Լևոն', age: '4' },
  eventDate: '2027-04-17T14:00:00',
  // The launch screen before the invitation opens.
  intro: {
    title: 'Տիեզերական առաքելություն',
    hint: 'Հպեք՝ մեկնարկելու համար',
  },
  hero: {
    name: 'Լևոն',
    age: '4',
    ageWord: 'տարեկան',
    endTime: '',
  },
  // The cover's line above the name. `personal` replaces it on a guest's
  // personal link ({name} → the guest's first name).
  greeting: {
    general: 'Տոնենք միասին',
    personal: 'Սիրելի {name}, տոնենք միասին',
  },
  // The line under the age.
  message: 'Միացեք մեր փոքրիկ տիեզերագնացի ծննդյան առաքելությանը',
  venue: {
    kicker: 'Վայրէջքի վայրը',
    title: 'Որտեղ ենք հանդիպում',
    name: '«Աստղային ճամբար» մանկական կենտրոն',
    // Also the map link's search query.
    address: 'Երևան, Հայաստան',
    button: 'Բացել քարտեզը',
  },
  scheduleKicker: 'Առաքելության ծրագիրը',
  scheduleTitle: 'Ինչ է մեզ սպասում',
  // Each stop gets a picture in turn: rocket, astronaut, UFO, Earth.
  schedule: [
    { time: '14:00', label: 'Մեկնարկ', note: 'Հավաք և տիեզերագնացի կրծքանշաններ' },
    { time: '14:30', label: 'Տիեզերական խաղեր', note: 'Մոլորակների որս և անկշռության պարեր' },
    { time: '15:30', label: 'Աստղային տորթ', note: '4 մոմ և մեկ մեծ մաղթանք' },
    { time: '16:30', label: 'Վայրէջք Երկրի վրա', note: 'Նվերներ և ժպիտներ տուն տանելու համար' },
  ],
  countdownKicker: 'Հետհաշվարկ',
  countdownTitle: 'Մինչև մեկնարկը',
  rsvp: {
    kicker: 'Անձնակազմի գրանցում',
    title: 'Կմիանա՞ք առաքելությանը',
    intro: 'Խնդրում ենք պատասխանել մինչև ապրիլի 10-ը',
    nameLabel: 'Տիեզերագնացի անունը',
    yes: 'Այո, պատրաստ եմ',
    no: 'Ցավոք, ոչ',
    // Number of people, including the guest who answers.
    guestLabel: 'Քանի՞ տիեզերագնաց (մեծեր և փոքրեր)',
    guestOptions: ['1', '2', '3', '4+'],
    button: 'Ստանալ նստեցման տոմսը',
    // The boarding pass shown after a "yes".
    passTitle: 'Նստեցման տոմս',
    // {name} → the guest's first name.
    thanksNo: 'Շնորհակալություն, {name}։ Կկարոտենք ձեզ, և Լևոնը ձեզ համար մի աստղ կպահի։',
    nameError: 'Խնդրում ենք գրել անունը։',
  },
  closing: { line: 'Սպասում ենք ձեզ', signature: 'Լևոնը և ծնողները' },
  // Sections hidden by the family (ids from sections.js); content is kept.
  hidden: {},
}
