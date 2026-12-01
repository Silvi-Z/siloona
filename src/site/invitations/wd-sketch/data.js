// All guest-facing text, dates and colours for the "wd-sketch" wedding
// invitation: a hand-drawn couple on cream paper (the bride leading the
// groom by his tie), from the supplied save-the-date artwork. Same shape
// as the other designs' data.js — components read it via the shared
// editing context.
//
// eventDate drives every displayed date: the cover's "12 · 06 · 2027",
// the date block, the countdown and the calendar link.
export const wdSketchDefaultData = {
  couple: { first: 'Գոռ', second: 'Մարիամ' },
  eventDate: '2027-06-12T16:00:00',
  hero: {
    // the handwritten line under the drawing
    script: 'Save the Date',
    place: 'Երևան',
    note: 'Սիրով հրավիրում ենք ձեզ մեր հարսանիքին',
  },
  // The welcome heading. `personal` replaces it on a guest's personal link
  // ({name} → the guest's first name).
  greeting: {
    general: 'Սիրելի ընկերներ և հարազատներ',
    personal: 'Սիրելի {name}',
  },
  message: 'Նա արդեն որոշել է, իսկ նա ուրախությամբ հետևում է։ Մենք ամուսնանում ենք և շատ կուզենայինք, որ այդ օրը դուք լինեք մեր կողքին։',
  dateTitle: 'Պահպանեք ամսաթիվը',
  countdownTitle: 'Մինչև մեր օրը',
  calendarButton: 'Ավելացնել օրացույցում',
  scheduleTitle: 'Օրվա ընթացքը',
  schedule: [
    { time: '16:00', label: 'Պսակադրություն' },
    { time: '18:00', label: 'Հյուրերի դիմավորում' },
    { time: '18:30', label: 'Հարսանյաց ընթրիք' },
    { time: '20:00', label: 'Առաջին պար' },
    { time: '22:30', label: 'Տորթ' },
  ],
  venueTitle: 'Վայրերը',
  // [0] the ceremony, [1] the celebration. The address is also the map
  // link's search query.
  places: [
    { label: 'Պսակադրություն', time: '16:00', name: 'Սուրբ Աննա եկեղեցի', address: 'Աբովյան 2, Երևան' },
    { label: 'Հարսանյաց ընթրիք', time: '18:00', name: '«Այգի» ռեստորան', address: 'Ծիծեռնակաբերդի խճուղի, Երևան' },
  ],
  mapButton: 'Ինչպես հասնել',
  dressCode: {
    title: 'Հագուստի ոճ',
    intro: 'Կուրախանանք տեսնել ձեզ մեղմ, բնական երանգներով՝ ինչպես մեր ծաղկեփունջը։',
    colors: ['#f3ece0', '#d9c7b2', '#a9b392', '#6f7a5c'],
    // Hover label of each swatch, by index.
    colorNames: ['Կաթնագույն', 'Բեժ', 'Ձիթապտղի', 'Եղևնու'],
  },
  rsvp: {
    title: 'Կգա՞ք',
    intro: 'Խնդրում ենք հաստատել ձեր ներկայությունը մինչև մայիսի 20-ը։',
    nameLabel: 'Անուն, ազգանուն',
    yes: 'Այո, սիրով',
    no: 'Ցավոք, ոչ',
    // Number of people, including the guest who answers.
    guestLabel: 'Քանի՞ հոգով կգաք',
    guestOptions: ['1', '2', '3', '4'],
    wishLabel: 'Մաղթանք կամ հարց (ըստ ցանկության)',
    button: 'Ուղարկել',
    // {name} → the guest's first name.
    thanksYes: 'Շնորհակալություն, {name}։ Կսպասենք ձեզ։',
    thanksNo: 'Շնորհակալություն, {name}։ Կկարոտենք ձեզ այդ օրը։',
    nameError: 'Խնդրում ենք նշել ձեր անունը։',
  },
  closing: { line: 'Սիրով սպասում ենք ձեզ', sign: 'Ձեր՝' },
  // Sections hidden by the couple (ids from sections.js); content is kept.
  hidden: {},
}
