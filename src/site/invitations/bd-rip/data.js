// All guest-facing text and dates for the "bd-rip" invitation: a grown-up
// birthday played as a cartoon crime story. On the opening screen the
// guests are partying until the new age walks in with a knife and the old
// one drops; the cover announces the new age, the guests give their
// "statements" when tapped, the countdown is the old age's time left, and
// a toy piano plays Happy Birthday.
//
// person.age is the new age; the old one is worked out from it. In the
// texts {age} becomes the new age («30») and {old} the old one («29»).
// eventDate drives every displayed date: the cover's tag, the details
// cards, the countdown and the calendar link.
export const bdRipDefaultData = {
  person: { name: 'Աննա', age: '30' },
  eventDate: '2027-03-20T20:00:00',
  // The opening scene's three captions and its button.
  intro: {
    party: 'Բոլորը հիանալի ժամանակ էին անցկացնում…',
    arrive: '…մինչև որ եկավ {age}-ը։',
    dead: 'Հանգչիր խաղաղությամբ, {old}։',
    button: 'Բացել հրավերը',
  },
  // The handwritten line over the title. `personal` replaces it on a
  // guest's personal link ({name} → the guest's first name).
  greeting: {
    general: 'պաշտոնապես հայտարարում ենք…',
    personal: 'Սիրելի {name}, պաշտոնապես հայտարարում ենք…',
  },
  hero: {
    title: 'Աննան դառնում է',
    text: 'Եկեք միասին հրաժեշտ տանք նրա քսանականներին։ {old}-ը չդիմացավ, բայց խնջույքը կլինի։',
  },
  witnesses: {
    kicker: 'հյուրերը հարցեր ունեն',
    title: 'Վկաները',
    tip: 'Հպեք ցանկացածին՝ լսելու նրա ցուցմունքը',
    // One line per guest, in the order of the pictures.
    lines: [
      'Ես ոչինչ չեմ տեսել։',
      'Սպասեք… {age}-ը՞',
      'Հաջորդը ե՞ս եմ',
      'Տորթ դեռ մնացե՞լ է',
      'Ես {old}-ին սիրում էի…',
      'Ո՞վ է {age}-ին հրավիրել',
      'Աստված իմ, ի՜նչ դրամա',
      'Ինձ մի բաժակ է պետք',
      'Անկեղծ ասած, {age}-ը նրան սազում է',
    ],
  },
  details: {
    kicker: 'դեպքի վայրը',
    title: 'Երբ և որտեղ',
    whenLabel: 'ԵՐԲ',
    whenNote: 'մինչև {old}-ին արժանի սուգ տանք',
    whereLabel: 'ՈՐՏԵՂ',
    dressLabel: 'ԴՐԵՍ-ԿՈԴ',
    dress: 'Տոնական գլխարկ',
    dressNote: 'Պարտադիր է։ Սևը՝ քսանականների սգի համար, ըստ ցանկության։',
    mapButton: 'Բացել քարտեզը',
    calendarButton: 'Ավելացնել օրացույցում',
    // The event's name in the guest's calendar.
    calendarTitle: 'Աննայի {age}-ամյակը',
  },
  venue: {
    name: 'Խնջույքի սրահ',
    // Also the map link's search query.
    address: 'Արևոտ փողոց 15, Երևան',
  },
  countdownKicker: 'մահվան ժամը մոտենում է',
  countdownTitle: '{old}-ին մնացել է',
  rsvp: {
    kicker: 'խնդրում ենք հաստատել ձեր ալիբին',
    title: 'Գալի՞ս եք',
    intro: 'Պատասխանեք մինչև 10 մարտի',
    nameLabel: 'Ձեր անունը',
    attendLabel: 'Վճիռը',
    yes: 'Կգամ՝ տորթով',
    no: 'Չեմ կարող, սգի մեջ եմ',
    hatLabel: 'Ընտրեք ձեր գլխարկը',
    button: 'Ուղարկել պատասխանը',
    doneYes: 'Կհանդիպենք այնտեղ',
    doneNo: 'Հասկանում ենք',
    // {name} → the guest's first name.
    thanksYes: 'Շնորհակալություն, {name}։ Ձեր գլխարկը պահված է։ Տորթը քննարկման ենթակա չէ։',
    thanksNo: 'Շնորհակալություն, {name}։ Ձեր անունից մի մոմ կվառենք {old}-ի համար։',
    change: 'Փոխել պատասխանը',
    nameError: 'Հյուրերի ցուցակի համար անուն է պետք',
  },
  closing: {
    title: 'Հողը տորթ լինի, {old}',
    signature: 'Սիրով՝ Աննա ({age}, զինված տորթով)',
  },
  // Sections hidden by the host (ids from sections.js); content is kept.
  hidden: {},
}
