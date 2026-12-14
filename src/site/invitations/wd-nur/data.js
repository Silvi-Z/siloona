// All guest-facing text and dates for the "wd-nur" wedding invitation:
// pomegranates — a watercolor of a whole fruit and a cut one on a wine
// ground, a rug-patterned frame round the cover, gold-foil names, the
// day's programme on a growing line, the places under gold arches, and a
// duduk-like melody. The opening screen splits the painting in two; the
// story brings the two halves back together.
// Same shape as the other designs' data.js; components read it through
// the shared editing context.
//
// eventDate drives every displayed date: the cover, the month calendar,
// the countdown and the calendar link.
export const wdNurDefaultData = {
  couple: { bride: 'Աննա', groom: 'Դավիթ' },
  eventDate: '2027-06-12T14:00:00',
  intro: {
    line: 'Երկու կես՝ մեկ ամբողջություն',
    hint: 'հպեք նռանը',
  },
  hero: {
    kicker: 'Սիրով հրավիրում ենք ձեզ',
    sub: 'մեր հարսանյաց տոնին, որտեղ երկու կեսերը կդառնան մեկ ամբողջություն',
    city: 'Երևան',
  },
  story: {
    kicker: 'Մեր պատմությունը',
    title: 'Ինչպես նռան հատիկները',
    brideLabel: 'հարսնացու',
    groomLabel: 'փեսացու',
  },
  // The line over the story text. `personal` replaces it on a guest's
  // personal link ({name} → the guest's first name).
  greeting: {
    general: 'Սիրելի հարազատներ և ընկերներ',
    personal: 'Սիրելի {name}',
  },
  message: 'Ասում են՝ նուռն ունի 365 հատիկ՝ տարվա յուրաքանչյուր օրվա համար։ Մենք ուզում ենք մեր բոլոր օրերը միասին ապրել, իսկ ամենակարևորը՝ առաջինը, կիսել ձեզ հետ։',
  date: { kicker: 'Պահեք ամսաթիվը', title: 'Մեր օրը' },
  calendarButton: 'Ավելացնել օրացույցում',
  scheduleKicker: 'Օրվա ընթացքը',
  scheduleTitle: 'Ծրագիր',
  // `note` — a short line under the moment (may be empty). `art`
  // (optional) — the drawing the couple picked; else one matched from the
  // label.
  schedule: [
    { time: '14:00', label: 'Պսակադրություն', note: 'Այգու կամարի ներքո, ծաղիկների մեջ' },
    { time: '16:00', label: 'Հյուրասիրություն', note: 'Գինի, նուռ և ջերմ խոսքեր' },
    { time: '18:00', label: 'Տոնական ընթրիք', note: 'Երկար սեղաններ, հայկական խոհանոց' },
    { time: '20:30', label: 'Առաջին պար', note: 'Իսկ հետո՝ քոչարի բոլորի համար' },
    { time: '22:30', label: 'Տորթ և հրավառություն', note: 'Քաղցր ավարտ աստղերի տակ' },
  ],
  venueKicker: 'Որտեղ',
  venueTitle: 'Վայրերը',
  // [0] the ceremony, [1] the celebration. The address is also the map
  // link's search query.
  places: [
    { label: 'Պսակադրություն', time: '14:00', name: 'Սուրբ Հովհաննես եկեղեցի', address: 'Երևան' },
    { label: 'Տոնական ընթրիք', time: '18:00', name: '«Նռնենիների այգի»', address: 'Երևան' },
  ],
  mapButton: 'Բացել քարտեզը',
  dressCode: {
    title: 'Դրես-կոդ',
    intro: 'Գինեգույն, ոսկեգույն և տաք երանգներ',
    colors: ['#5C0F1E', '#B3213A', '#C9A25E', '#EFE3D1', '#5E7048'],
  },
  countdown: { kicker: 'Հետհաշվարկ', title: 'Մինչև տոնը մնաց' },
  rsvp: {
    kicker: 'Պատասխան',
    title: 'Կմիանա՞ք մեզ',
    intro: 'Խնդրում ենք պատասխանել մինչև մայիսի 1-ը',
    nameLabel: 'Ձեր անունը',
    attendLabel: 'Կգա՞ք',
    yes: 'Սիրով կգամ',
    no: 'Ցավոք, ոչ',
    // Number of people, including the guest who answers.
    guestLabel: 'Քանի՞ հոգի',
    guestOptions: ['1', '2', '3', '4'],
    wishLabel: 'Մաղթանք նորապսակներին (ըստ ցանկության)',
    button: 'Ուղարկել պատասխանը',
    // {name} → the guest's first name.
    thanksYesTitle: 'Սպասում ենք ձեզ',
    thanksYes: 'Շնորհակալություն, {name}։ Տոնական սեղանի շուրջ ձեզ համար տեղ կպատրաստենք։',
    thanksNoTitle: 'Կկարոտենք ձեզ',
    thanksNo: 'Շնորհակալություն, {name}, որ տեղեկացրիք։ Մի բաժակ կբարձրացնենք ձեր կենացը։',
    change: 'Փոխել պատասխանը',
    nameError: 'Խնդրում ենք գրել ձեր անունը',
  },
  closing: { line: 'Սիրով սպասում ենք ձեզ' },
  // Sections hidden by the couple (ids from sections.js); content is kept.
  hidden: {},
}
