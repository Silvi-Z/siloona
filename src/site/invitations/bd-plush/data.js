// All guest-facing text and dates for the "bd-plush" birthday invitation:
// a closed envelope of deep wine-red plush on soft white. A tap opens it
// slowly: the flap folds back, a cream card rises out of it, and the view
// glides in until the card's words become the page itself. The page is the
// cream card: thin taupe serif, wine-red details, a band of the same plush
// for the place and the dress code, and the envelope again, closed, at the
// end. A soft piano plays Happy Birthday as a slow waltz.
//
// eventDate drives every displayed date: the cover, the date block, the
// countdown and the calendar link.
export const bdPlushDefaultData = {
  // the plush's colours (lib/palettes.js): wine | emerald | navy | chocolate | rose
  palette: 'wine',
  person: { name: 'Լիլիթ', age: '30' },
  eventDate: '2027-02-20T19:00:00',
  intro: { hint: 'Հպեք՝ բացելու համար' },
  hero: {
    // Over the name, on the card and on the cover.
    kicker: 'Սիրով հրավիրում եմ',
    // Under the big age.
    caption: 'Ծննդյան երեկո',
  },
  // The line over the text. `personal` replaces it on a guest's personal
  // link ({name} → the guest's first name).
  greeting: {
    general: 'Սիրելի ընկերներ',
    personal: 'Սիրելի {name}',
  },
  message: 'Այս տարի ուզում եմ իմ օրը նշել ամենամոտ մարդկանց հետ՝ լավ երաժշտությամբ, համեղ ընթրիքով և երկար զրույցներով։ Կլինի գեղեցիկ, ջերմ երեկո։',
  dateTitle: 'Երբ',
  calendarButton: 'Ավելացնել օրացույցում',
  countdownTitle: 'Մինչև երեկոն',
  countdownDone: 'Այսօր է այդ երեկոն',
  scheduleTitle: 'Երեկոյի ընթացքը',
  // `note` — a short line under the moment (may be empty).
  schedule: [
    { time: '19:00', label: 'Հյուրերի դիմավորում', note: 'Շամպայն և երաժշտություն' },
    { time: '20:00', label: 'Ընթրիք', note: '' },
    { time: '22:00', label: 'Տորթ և պարեր', note: 'Մինչև ուշ գիշեր' },
  ],
  venueTitle: 'Որտեղ',
  venue: {
    name: '«Սիզնս» Ռեստորան',
    address: 'Մաշտոցի պող․ 15/15',
  },
  mapButton: 'Ինչպես հասնել',
  dressCode: {
    title: 'Դրես-կոդ',
    text: 'Սև, կրեմագույն կամ բորդո։',
  },
  rsvp: {
    title: 'Կգա՞ք',
    intro: 'Խնդրում եմ պատասխանել մինչև փետրվարի 10-ը։',
    nameLabel: 'Անուն, ազգանուն',
    yes: 'Սիրով կգամ',
    no: 'Ցավոք, չեմ կարող',
    // Alone or with companions; «Ուղեկցորդով» then asks how many
    // (countOptions — companions, not counting the guest who answers).
    plusLabel: 'Ինչպե՞ս կգաք',
    plusOptions: ['Միայնակ', 'Ուղեկցորդով'],
    countLabel: 'Քանի՞ ուղեկցորդ',
    countOptions: ['1', '2', '3'],
    button: 'Ուղարկել',
    thanksYesTitle: 'Սպասում եմ ձեզ',
    // {name} → the guest's first name.
    thanksYes: 'Շնորհակալություն, {name}։ Կհանդիպենք երեկոյան։',
    thanksNoTitle: 'Կկարոտեմ',
    thanksNo: 'Շնորհակալություն, {name}, որ տեղեկացրիք։',
    change: 'Փոխել պատասխանը',
    nameError: 'Խնդրում եմ նշել ձեր անունը։',
  },
  closing: {
    title: 'Կսպասեմ ձեզ',
    signature: 'Սիրով՝ Լիլիթ',
  },
  // Sections hidden by the host (ids from sections.js); content is kept.
  hidden: {},
}
