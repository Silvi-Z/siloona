import portraitImg from './assets/portrait.webp'
import detailImg from './assets/detail.webp'

// All guest-facing text, dates and photos for the "wd-chapter" wedding
// invitation: black-and-white editorial — the couple's initials set as a
// huge serif monogram, a drawn calla lily, torn black paper and fine ink
// lines on warm white paper, then a full-bleed black-and-white portrait.
// Same shape as the other designs' data.js; components read it through
// the shared editing context.
//
// eventDate drives every displayed date: the cover's line, the big day
// with month and year, the countdown and the calendar link. The monogram
// letters are the first letters of the two names.
export const wdChapterDefaultData = {
  couple: { first: 'Արթուր', second: 'Վերա' },
  eventDate: '2027-09-14T16:00:00',
  cover: {
    side: 'Մեր գլխավոր գլուխը',
    story: 'Երկու պատմություն, որոնք դարձան մեկը',
    label: 'Հարսանիք',
  },
  photo: {
    src: portraitImg,
    words: ['Մարդիկ', 'Վայրեր', 'Պահեր', 'Ընդմիշտ'],
    line: 'Դու։ Ես։ Եվ մեր ամբողջ ճանապարհը՝ առջևում։',
  },
  // The welcome heading. `personal` replaces it on a guest's personal link
  // ({name} → the guest's first name).
  greeting: {
    general: 'Սիրելի հարազատներ և ընկերներ',
    personal: 'Սիրելի {name}',
  },
  message: 'Մենք սկսում ենք մեր կյանքի ամենագեղեցիկ գլուխը և կցանկանայինք, որ այդ օրը դուք մեր կողքին լինեք։',
  invite: 'Սիրով հրավիրում ենք ձեզ մեր հարսանիքին',
  countdownTitle: 'Մինչև մեր օրը',
  calendarButton: 'Ավելացնել օրացույցում',
  scheduleTitle: 'Օրվա ծրագիր',
  schedule: [
    { time: '16:00', label: 'Պսակադրություն' },
    { time: '18:00', label: 'Տոնական ընթրիք' },
    { time: '20:00', label: 'Առաջին պար' },
    { time: '22:30', label: 'Հարսանյաց տորթ' },
  ],
  venueTitle: 'Վայրը',
  // [0] the ceremony, [1] the celebration. The address is also the map
  // link's search query.
  places: [
    { label: 'Պսակադրություն', time: '16:00', name: 'Սուրբ Սարգիս եկեղեցի', address: 'Իսրայելյան 21, Երևան' },
    { label: 'Տոնական ընթրիք', time: '18:00', name: '«Noir» առանձնատուն', address: 'Երևան' },
  ],
  mapButton: 'Ինչպես հասնել',
  dressCode: {
    title: 'Հագուստի ոճ',
    intro: 'Ուրախ կլինենք, եթե աջակցեք մեր սև-սպիտակ գեղագիտությանը։',
    colors: ['#141414', '#4a4a4a', '#bdbab3', '#f4f1eb'],
    // Hover label of each swatch, by index.
    colorNames: ['Սև', 'Գրաֆիտ', 'Մոխրագույն', 'Կաթնագույն'],
    photo: detailImg,
  },
  rsvp: {
    title: 'Ներկայության հաստատում',
    intro: 'Խնդրում ենք հաստատել ձեր ներկայությունը մինչև օգոստոսի 20-ը։',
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
  closing: { line: 'Շնորհակալություն, որ կլինեք մեզ հետ', sign: 'Սիրով՝' },
  // Sections hidden by the couple (ids from sections.js); content is kept.
  hidden: {},
}
