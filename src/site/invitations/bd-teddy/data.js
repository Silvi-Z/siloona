// All guest-facing text and dates for the "bd-teddy" birthday invitation:
// a watercolour teddy bear in a party hat, an oval paper card on a pale
// blue harlequin with gold sparkles. Same shape as bd-stitch (so the
// dashboard prefill is the same), plus the cover's own lines.
//
// eventDate drives every displayed date: the cover's date and start time,
// the countdown and the calendar link. hero.endTime is the end of the
// cover's time range (leave it empty for the start time only).
export const bdTeddyDefaultData = {
  child: { name: 'Արամ', age: '1' },
  eventDate: '2027-12-15T11:00:00',
  hero: {
    // Curved along the top of the oval.
    kicker: 'Միացեք մեզ տոնելու',
    // The script line (the child's name, genitive) and the capitals under it.
    owner: 'Արամի',
    title: 'Առաջին տարեդարձը',
    endTime: '14:00',
    rsvpNote: 'Խնդրում ենք պատասխանել մինչև դեկտեմբերի 8-ը',
  },
  // The welcome heading. `personal` replaces it on a guest's personal link
  // ({name} → the guest's first name).
  greeting: {
    general: 'Սիրելի հյուրեր',
    personal: 'Սիրելի {name}',
  },
  message: 'Մեր փոքրիկ արջուկը մեկ տարեկան է դառնում։ Սիրով հրավիրում ենք ձեզ կիսելու մեզ հետ այս քաղցր օրը՝ խաղերով, ծիծաղով և տորթով։',
  countdownTitle: 'Մինչև տոնը',
  scheduleTitle: 'Տոնի ծրագիրը',
  schedule: [
    { time: '11:00', label: 'Հյուրերի դիմավորում' },
    { time: '11:30', label: 'Խաղեր և անակնկալներ' },
    { time: '12:30', label: 'Տոնական սեղան' },
    { time: '13:30', label: 'Տորթ և առաջին մոմը' },
  ],
  venue: {
    title: 'Որտեղ',
    name: '«Արջուկ» մանկական սրճարան',
    // Also the map link's search query.
    address: 'Երևան, Աբովյան 12',
    button: 'Բացել քարտեզում',
  },
  rsvp: {
    title: 'Կգա՞ք',
    intro: 'Խնդրում ենք պատասխանել մինչև դեկտեմբերի 8-ը։',
    nameLabel: 'Ձեր անունը',
    yes: 'Այո, կգանք',
    no: 'Ցավոք, ոչ',
    // Number of people, including the guest who answers.
    guestLabel: 'Քանի՞ հոգով կգաք',
    guestOptions: ['1', '2', '3', '4', '5'],
    button: 'Ուղարկել',
    // {name} → the guest's first name.
    thanksYes: 'Շնորհակալություն, {name}։ Սպասում ենք ձեզ։',
    thanksNo: 'Շնորհակալություն, {name}։ Կկարոտենք ձեզ։',
    nameError: 'Խնդրում ենք նշել ձեր անունը։',
  },
  closing: { line: 'Սիրով սպասում ենք ձեզ', signature: 'Արամի ընտանիք' },
  // Sections hidden by the family (ids from sections.js); content is kept.
  hidden: {},
}
