import coverPhoto from './assets/couple.webp'
import venuePhoto from './assets/venue.webp'

// All guest-facing text, dates and colours for the "wd-sage" wedding
// invitation: a cream page on sage, a full-height photo with «Save the
// Date», headings that open with a calligraphic capital, a month calendar
// with a heart on the day, the day's programme on a clipped sage card,
// the dress code, the details, and the venue over a photo (after the
// supplied reference). data.i18n.js has Russian and English.
//
// eventDate drives the calendar, its month heading and the calendar link.
export const wdSageDefaultData = {
  eventDate: '2027-06-12T16:00:00',
  // Groom first, as on the cover.
  couple: { first: 'Արթուր', second: 'Նատալի' },
  cover: { title: 'Save the Date', photo: coverPhoto },
  // The welcome heading. `personal` replaces it on a guest's personal link
  // ({name} → the guest's first name).
  greeting: { general: 'Սիրելի հյուրեր', personal: 'Սիրելի {name}' },
  message: 'Մենք երջանիկ կլինենք կիսել ձեզ հետ սիրով, ջերմությամբ և ուրախ պահերով լի մեր օրը։ Անհամբեր սպասում ենք ձեզ, որպեսզի միասին ստեղծենք հիշողություններ, որոնք մեզ հետ կմնան ընդմիշտ։',
  scheduleTitle: 'Օրվա ծրագիրը',
  schedule: [
    { time: '15:00', label: 'Հյուրերի հավաք' },
    { time: '16:00', label: 'Արարողություն' },
    { time: '17:00', label: 'Տոնական ընթրիք' },
    { time: '21:00', label: 'Տորթ և պարեր' },
  ],
  dressCode: {
    title: 'Դրեսկոդ',
    text: 'Մեզ հաճելի կլինի, եթե ձեր կերպարները լրացնեն մեր օրվա մթնոլորտը։',
    colors: ['#9da47b', '#4f5639', '#3f3128', '#7f6f67'],
  },
  details: {
    title: 'Մանրամասներ',
    text: 'Խնդրում ենք հաստատել ձեր մասնակցությունը մինչև մայիսի 20-ը, որպեսզի ամեն ինչ լավագույնս կազմակերպենք։ Բոլոր հարցերով կարող եք դիմել փեսացուին և հարսնացուին։',
  },
  venue: {
    title: 'Տոնակատարության վայրը',
    lead: 'Հյուրերի հավաքը տեղի կունենա',
    name: '«Սպիտակ այգիներ» ամառանոցում',
    // Also the map link's search query.
    address: 'Երևան, Աշտարակի խճուղի',
    button: 'Նայել քարտեզը',
    photo: venuePhoto,
  },
  rsvp: {
    title: 'Կգա՞ք',
    intro: 'Խնդրում ենք պատասխանել մինչև մայիսի 20-ը։',
    nameLabel: 'Անուն, ազգանուն',
    yes: 'Այո, կգամ',
    no: 'Ցավոք, ոչ',
    guestsLabel: 'Քանի՞ հոգով կգաք',
    // [0] one person … — the index is the RSVP's `plus`.
    guestOptions: ['1', '2', '3', '4'],
    wishLabel: 'Ձեր մաղթանքը մեզ (ըստ ցանկության)',
    button: 'Ուղարկել',
    // {name} → the guest's first name.
    thanksYes: 'Շնորհակալություն, {name}։ Սիրով կսպասենք ձեզ։',
    thanksNo: 'Շնորհակալություն, {name}։ Կկարոտենք ձեզ։',
    nameError: 'Խնդրում ենք նշել ձեր անունը։',
  },
  closing: { line: 'Սիրով սպասում ենք ձեզ' },
  // Sections hidden by the couple (ids from sections.js); content is kept.
  hidden: {},
}
