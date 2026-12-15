// All guest-facing text and dates for the "ce-bauble" invitation: a
// Christmas evening. A watercolour of glass baubles, ribbons and fir
// branches fills the first screen; the baubles swing, shine and ring when
// tapped, and a paper gift tag with the title and a gold-foil date drops in
// on a ribbon. Below, on cream paper, the details, the evening's programme
// and a countdown sit beside hanging baubles; snow falls, and Silent Night
// plays on bells.
//
// eventDate drives every displayed date: the tag, the details, the
// countdown, the footer and the calendar link.
export const ceBaubleDefaultData = {
  eventDate: '2027-01-06T19:00:00',
  hero: {
    title: 'Սուրբ Ծննդյան երեկո',
    // The pill at the top of the painting: the baubles ring when tapped.
    tapHint: 'Հպեք խաղալիքներին',
    // The button at the bottom of the painting.
    detailsButton: 'Մանրամասներ',
  },
  // The tag's first line. `personal` replaces it on a guest's personal
  // link ({name} → the guest's first name).
  greeting: {
    general: 'Սիրով հրավիրում ենք',
    personal: 'Սիրելի {name}, սիրով հրավիրում ենք',
  },
  details: {
    title: 'Մանրամասներ',
    dayLabel: 'Օր',
    timeLabel: 'Ժամ',
    placeLabel: 'Վայր',
    dressLabel: 'Դրես-կոդ',
  },
  message: 'Մոմերի լույս, տոնածառի բույր և ամենամոտ մարդիկ՝ մեկ սեղանի շուրջ։ Միասին դիմավորենք Սուրբ Ծնունդը։',
  venue: {
    name: '«Ձմեռային այգի» ռեստորան',
    // The city or street; also on the tag after the time, and the map
    // link's search query together with the name.
    address: 'Երևան',
  },
  dressCode: 'Բորդո, վարդագույն, ոսկեգույն',
  mapButton: 'Բացել քարտեզը',
  calendarButton: 'Ավելացնել օրացույցում',
  scheduleTitle: 'Երեկոյի ծրագիրը',
  // `note` — a short line under the moment (may be empty).
  schedule: [
    { time: '19:00', label: 'Դիմավորում', note: 'Տաք գինի և քաղցրավենիք' },
    { time: '19:30', label: 'Տոնական ընթրիք', note: 'Ավանդական ճաշատեսակներ' },
    { time: '21:00', label: 'Երգեր և նվերներ', note: 'Ձմեռ պապի անակնկալը' },
    { time: '22:30', label: 'Մոմեր և մաղթանքներ', note: 'Լույս ամեն տան համար' },
  ],
  countdownTitle: 'Մինչև երեկոն մնաց',
  rsvp: {
    title: 'Կմիանա՞ք մեզ',
    intro: 'Խնդրում ենք պատասխանել մինչև 30 դեկտեմբերի',
    nameLabel: 'Ձեր անունը',
    attendLabel: 'Կգա՞ք',
    yes: 'Սիրով',
    no: 'Ցավոք, ոչ',
    // [0] alone, [1] with someone — the index is the RSVP's `plus`.
    plusLabel: 'Ինչպե՞ս կգաք',
    plusOptions: ['Միայնակ', 'Ուղեկցորդով'],
    button: 'Ուղարկել պատասխանը',
    thanksYesTitle: 'Սպասում ենք ձեզ',
    // {name} → the guest's first name, {n} → how many are coming.
    thanksYes: 'Շնորհակալություն, {name}։ Կպատրաստենք {n} տեղ տոնական սեղանի շուրջ։',
    thanksNoTitle: 'Կկարոտենք',
    thanksNo: 'Շնորհակալություն, {name}, որ տեղեկացրիք։ Շնորհավոր Սուրբ Ծնունդ։',
    change: 'Փոխել պատասխանը',
    nameError: 'Խնդրում ենք գրել ձեր անունը',
  },
  footer: {
    title: 'Շնորհավոր Սուրբ Ծնունդ',
  },
  // Sections hidden by the hosts (ids from sections.js); content is kept.
  hidden: {},
}
