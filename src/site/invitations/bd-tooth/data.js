// All guest-facing text and dates for the "bd-tooth" invitation: an
// Atamhatik (the Armenian first-tooth party). A tooth peeks over a
// bubbly screen, a bunny brushes its teeth on the cover, guests guess
// what the baby will pick from the tray (the guess goes with the RSVP),
// and a music box plays Twinkle Twinkle Little Star.
//
// eventDate drives every displayed date: the cover's date line, the
// details cards, the countdown, the calendar link and the closing line.
export const bdToothDefaultData = {
  child: { name: 'Միլա' },
  eventDate: '2027-05-01T12:00:00',
  // The bubbly screen before the invitation opens.
  intro: {
    title: 'Գուշակեք՝ ո՞վ ունի նոր ժպիտ',
    hint: 'Հպեք՝ իմանալու համար',
  },
  hero: {
    kicker: 'Ատամհատիկ · առաջին ատամի տոն',
    title: 'Միլայի առաջին ատամը',
    tapMe: 'հպիր ինձ',
  },
  // The handwritten line over the story. `personal` replaces it on a
  // guest's personal link ({name} → the guest's first name).
  greeting: {
    general: 'Մի փոքրիկ մարգարիտ է հայտնվել',
    personal: 'Սիրելի {name}, մի փոքրիկ մարգարիտ է հայտնվել',
  },
  story: {
    title: 'Եկեք միասին տոնենք',
    text: 'Մեր փոքրիկ Միլան ունի իր առաջին ատամիկը, և հայկական ավանդույթի համաձայն մենք կազմակերպում ենք ատամհատիկ։ Կլինի քաղցր հատիկ, մի սկուտեղ փոքրիկ գանձերով, որոնցից Միլան կընտրի մեկը, և շատ ժպիտներ (այս անգամ՝ ատամով)։',
  },
  details: {
    kicker: 'Պահեք այս օրը',
    title: 'Երբ և որտեղ',
    timeLabel: 'ԺԱՄԸ',
    timeNote: 'Ճաշ և խաղեր',
    mapButton: 'Բացել քարտեզը',
    calendarButton: 'Ավելացնել օրացույցում',
    // The event's name in the guest's calendar.
    calendarTitle: 'Միլայի ատամհատիկը',
  },
  venue: {
    name: 'Մեր տունը',
    // Also the map link's search query.
    address: 'Այգու փողոց 12, Երևան',
  },
  // The tray game: guests guess what the baby will pick. `picked` is
  // shown after a guess ({pick} → the chosen item's meaning).
  guess: {
    kicker: 'Հայկական ավանդույթ',
    title: 'Ի՞նչ կընտրի Միլան',
    text: 'Ատամհատիկին փոքրիկը սկուտեղից վերցնում է մի իր, և ասում են՝ այն հուշում է նրա ապագան։ Գուշակեք դուք էլ։',
    badge: 'ձեր կարծիքը',
    picked: 'Ձեր կարծիքով՝ Միլան կդառնա {pick}։ Կտեսնենք տոնի օրը։',
    items: [
      { name: 'Գիրք', meaning: 'գիտնական' },
      { name: 'Մկրատ', meaning: 'վարպետ' },
      { name: 'Մետաղադրամ', meaning: 'գործարար' },
      { name: 'Գրիչ', meaning: 'գրող' },
      { name: 'Ֆոնենդոսկոպ', meaning: 'բժիշկ' },
      { name: 'Միկրոֆոն', meaning: 'երգիչ' },
      { name: 'Վրձին', meaning: 'նկարիչ' },
      { name: 'Գնդակ', meaning: 'չեմպիոն' },
      { name: 'Հաշվիչ', meaning: 'մաթեմատիկոս' },
    ],
  },
  countdownKicker: 'Քիչ մնաց',
  countdownTitle: 'Հաշվում ենք օրերը',
  rsvp: {
    kicker: 'Խնդրում ենք պատասխանել',
    title: 'Կգա՞ք',
    intro: 'Խնդրում ենք պատասխանել մինչև 24 ապրիլի',
    nameLabel: 'Ձեր անունը',
    attendLabel: 'Կգա՞ք',
    yes: 'Այո, ժպիտներով',
    no: 'Ցավոք, ոչ',
    // Number of people, grown-ups and children, including the guest.
    guestLabel: 'Քանի՞ մեծ և փոքր հյուր',
    guestOptions: ['1', '2', '3', '4+'],
    button: 'Ուղարկել պատասխանը',
    doneYes: 'Ուռա՜, սպասում ենք ձեզ',
    doneNo: 'Կկարոտենք ձեզ',
    // {name} → the guest's first name, {count} → the chosen number.
    thanksYes: 'Շնորհակալություն, {name}։ Ձեզ համար կպահենք {count} տեղ։',
    thanksNo: 'Շնորհակալություն, {name}, որ տեղեկացրիք։ Մեր ժպիտը ձեզ ենք ուղարկում։',
    change: 'Փոխել պատասխանը',
    nameError: 'Խնդրում ենք գրել ձեր անունը',
  },
  closing: {
    signature: 'Սիրով՝ Միլայի ընտանիք',
    // {date} → the event's day and month («1 մայիսին»).
    line: 'Կհանդիպենք {date}',
  },
  // Sections hidden by the family (ids from sections.js); content is kept.
  hidden: {},
}
