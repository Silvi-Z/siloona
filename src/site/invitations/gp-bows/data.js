import ultrasoundImg from './assets/ultrasound.webp'

// All guest-facing text and dates for the "gp-bows" gender reveal
// invitation: a sealed envelope opens to an ultrasound photo; blue and
// pink bows sway over the cover, guests join Team Boy or Team Girl, tap
// the balloons for a teaser and answer the RSVP. The core keys match
// gp-balloons (parents, eventDate, venue, closing.signature) so the
// dashboard prefill is the same.
//
// eventDate drives every displayed date: the cover's date line, the
// details cards, the countdown, the balloon teaser and the calendar link.
export const gpBowsDefaultData = {
  parents: { first: 'Աննա', second: 'Դավիթ' },
  eventDate: '2027-05-15T12:00:00',
  // The envelope before the invitation opens.
  intro: {
    title: 'Ձեզ համար նամակ կա',
    hint: 'Հպեք կնքին',
  },
  title: { first: 'Տղա՞', or: 'թե՞', second: 'Աղջիկ' },
  // The cover's invitation line. `personal` replaces it on a guest's
  // personal link ({name} → the guest's first name).
  greeting: {
    general: 'Սիրով հրավիրում ենք ձեզ մեր փոքրիկի սեռի բացահայտման տոնին',
    personal: 'Սիրելի {name}, սիրով հրավիրում ենք ձեզ մեր փոքրիկի սեռի բացահայտման տոնին',
  },
  hero: { endTime: '' },
  ultrasound: {
    kicker: 'Մեր փոքրիկը',
    title: 'Առաջին լուսանկարը',
    // Also the picture that rises from the envelope.
    photo: ultrasoundImg,
    caption: 'Շուտով կհանդիպենք',
  },
  message: 'Մի փոքրիկ սիրտ արդեն բաբախում է, և մենք անհամբեր սպասում ենք իմանալու՝ ո՞վ է նա։ Եկեք միասին բացահայտենք այդ գաղտնիքը։',
  details: {
    kicker: 'Մանրամասներ',
    title: 'Երբ և որտեղ',
    dayLabel: 'ՕՐ',
    timeLabel: 'ԺԱՄ',
    placeLabel: 'ՎԱՅՐ',
    mapButton: 'Բացել քարտեզը',
    calendarButton: 'Ավելացնել օրացույցում',
  },
  venue: {
    name: '«Վարդագույն այգի» սրճարան',
    // Also the map link's search query.
    address: 'Երևան',
  },
  teams: {
    kicker: 'Ձեր կարծիքը',
    title: 'Ո՞ր թիմում եք դուք',
    or: 'կամ',
    choose: 'Ընտրել',
    boy: {
      title: 'Թիմ Տղա',
      text: 'Եթե կարծում եք՝ տղա է, խնդրում ենք բերել մեկ տուփ տակդիր',
      picked: 'Դուք Թիմ Տղա եք։ Չմոռանաք տակդիրների տուփը։',
    },
    girl: {
      title: 'Թիմ Աղջիկ',
      text: 'Եթե կարծում եք՝ աղջիկ է, խնդրում ենք բերել մեկ տուփ խոնավ անձեռոցիկ',
      picked: 'Դուք Թիմ Աղջիկ եք։ Չմոռանաք խոնավ անձեռոցիկները։',
    },
  },
  countdownKicker: 'Հետհաշվարկ',
  countdownTitle: 'Մինչև գաղտնիքը մնաց',
  // The balloons under the countdown: each tap shows the next teaser.
  // {date} → the event's day and month («15 մայիսին»).
  pop: {
    hint: 'Հպեք փուչիկներին',
    again: 'Հպեք կրկին',
    messages: ['Ո՜չ, դեռ գաղտնիք է', 'Մի քիչ էլ համբերեք', 'Պատասխանը՝ {date}', 'Կբացահայտենք միասին'],
  },
  rsvp: {
    kicker: 'RSVP',
    title: 'Կմիանա՞ք մեզ',
    intro: 'Խնդրում ենք պատասխանել մինչև 5 մայիսի',
    nameLabel: 'Ձեր անունը',
    attendLabel: 'Կգա՞ք',
    yes: 'Սիրով կգամ',
    no: 'Ցավոք, ոչ',
    // Number of people, including the guest who answers.
    guestLabel: 'Քանի՞ հոգի',
    guestOptions: ['1', '2', '3', '4+'],
    button: 'Ուղարկել պատասխանը',
    doneYes: 'Սպասում ենք ձեզ',
    doneNo: 'Կկարոտենք ձեզ',
    // {name} → the guest's first name, {count} → the chosen number.
    thanksYes: 'Շնորհակալություն, {name}։ Ձեզ համար կպահենք {count} տեղ։',
    thanksNo: 'Շնորհակալություն, {name}, որ տեղեկացրիք։',
    change: 'Փոխել պատասխանը',
    nameError: 'Խնդրում ենք գրել ձեր անունը',
  },
  closing: { signature: 'Աննա և Դավիթ' },
  // Sections hidden by the family (ids from sections.js); content is kept.
  hidden: {},
}
