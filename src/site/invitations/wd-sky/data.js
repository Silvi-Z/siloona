import couplePhoto from './assets/photo.webp'

// All guest-facing text and dates for the "wd-sky" wedding invitation:
// one photo of the couple against the sky held still behind the whole
// page, quiet dark type (the names in the sky above them), the content on
// frosted cream panels, a drawn circle with the monogram to open, a
// centred line through the day, a quote in a window of bare photo, and
// Pachelbel's Canon softly on a piano.
// Same shape as the other designs' data.js; components read it through
// the shared editing context.
//
// eventDate drives every displayed date: the cover, the big date, the
// countdown, the footer and the calendar link.
export const wdSkyDefaultData = {
  couple: { bride: 'Աննա', groom: 'Դավիթ' },
  eventDate: '2027-06-12T15:00:00',
  // The photo behind the page: a tall photo with the faces in the middle
  // and light sky (or another light background) above and below them.
  photo: couplePhoto,
  intro: { hint: 'Հպեք՝ բացելու համար' },
  hero: {
    kicker: 'Իրենց ընտանիքների հետ միասին',
    and: 'և',
    line: 'սիրով հրավիրում են ձեզ',
  },
  date: { kicker: 'Պահեք ամսաթիվը' },
  // The line over the text. `personal` replaces it on a guest's personal
  // link ({name} → the guest's first name).
  greeting: {
    general: 'Սիրելի հարազատներ և ընկերներ',
    personal: 'Սիրելի {name}',
  },
  message: 'Երկու մարդ, մեկ լուռ խոստում և բոլոր նրանք, ում սիրում ենք, մեկ վայրում։ Մեծ պատիվ կլինի ձեզ տեսնել մեր կողքին։',
  scheduleTitle: 'Օրվա ծրագիրը',
  // `note` — a short line under the moment (may be empty).
  schedule: [
    { time: '15:00', label: 'Պսակադրություն', note: 'Այգու տեռաս' },
    { time: '16:30', label: 'Հյուրասիրություն', note: 'Շամպայն և երաժշտություն' },
    { time: '18:00', label: 'Ընթրիք', note: 'Գլխավոր սրահ' },
    { time: '21:00', label: 'Առաջին պար', note: 'Եվ պարեր մինչև ուշ գիշեր' },
  ],
  quote: {
    text: '«Ինչից էլ որ ստեղծված լինեն մեր հոգիները, նրանը և իմը նույնն են»։',
    by: 'Էմիլի Բրոնտե',
  },
  venueTitle: 'Վայրը',
  // The address is also the map link's search query.
  venue: { name: '«Սպիտակ այգի»', address: 'Երևան, Հայաստան' },
  mapButton: 'Քարտեզ',
  calendarButton: 'Ավելացնել օրացույցում',
  dressCode: {
    title: 'Դրես-կոդ · Black tie',
    colors: ['#1E1D1B', '#FFFFFF', '#D9D1C3', '#A08C6E'],
  },
  countdownTitle: 'Հետհաշվարկ',
  rsvp: {
    kicker: 'Պատասխան',
    title: 'Կմիանա՞ք մեզ',
    intro: 'Խնդրում ենք պատասխանել մինչև 2027 թ. մայիսի 1-ը',
    nameLabel: 'Ձեր անունը',
    attendLabel: 'Մասնակցություն',
    yes: 'Սիրով կգամ',
    no: 'Ցավոք, չեմ կարող',
    // Alone or with companions; «Ուղեկցորդով» then asks how many
    // (countOptions — companions, not counting the guest who answers).
    plusLabel: 'Ինչպե՞ս կգաք',
    plusOptions: ['Միայնակ', 'Ուղեկցորդով'],
    countLabel: 'Քանի՞ ուղեկցորդ',
    countOptions: ['1', '2', '3'],
    button: 'Ուղարկել պատասխանը',
    // {name} → the guest's first name.
    thanksYesTitle: 'Կհանդիպենք',
    thanksYes: 'Շնորհակալություն, {name}։ Ձեզ համար տեղ ենք պահել։',
    thanksNoTitle: 'Կկարոտենք ձեզ',
    thanksNo: 'Շնորհակալություն, {name}, որ տեղեկացրիք։',
    change: 'Փոխել պատասխանը',
    nameError: 'Խնդրում ենք գրել ձեր անունը',
  },
  // Sections hidden by the couple (ids from sections.js); content is kept.
  hidden: {},
}
