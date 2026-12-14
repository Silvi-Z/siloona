// All guest-facing text and dates for the "ce-ornament" invitation: a
// Christmas evening. A painted fir tree fills the screen behind
// everything, its fairy lights twinkle, and the wooden ornaments
// (nutcracker, clock, mushroom, bauble, rocking horse, little house, bell,
// moon) swing on their threads and chime when tapped. A cream card with a
// hook slides up over the painting; the RSVP opens as a small sheet, and a
// music box plays O Tannenbaum.
//
// eventDate drives every displayed date: the cover's date line, the card's
// date and weekday, the countdown and the calendar link.
export const ceOrnamentDefaultData = {
  eventDate: '2027-01-06T18:00:00',
  hero: {
    // Above the title on the painting.
    kicker: 'Քրիստոս ծնավ և հայտնեցավ',
    // On the cover the last word gets a line of its own; the card repeats it.
    title: 'Սուրբ Ծննդյան երեկո',
    // The pill under the date: the ornaments ring when tapped.
    tapHint: 'Հպեք խաղալիքներին',
  },
  // The card's first line. `personal` replaces it on a guest's personal
  // link ({name} → the guest's first name).
  greeting: {
    general: 'Քրիստոս ծնավ և հայտնեցավ',
    personal: 'Սիրելի {name}, Քրիստոս ծնավ և հայտնեցավ',
  },
  message: 'Սիրով հրավիրում ենք ձեզ միասին դիմավորելու Սուրբ Ծնունդը՝ տոնածառի լույսերի, տաք ընթրիքի և ամենամոտ մարդկանց հետ։',
  venue: {
    name: '«Ձմեռային տուն» ռեստորան',
    // Also the map link's search query.
    address: 'Երևան',
  },
  calendarButton: 'Օրացույցում',
  rsvp: {
    // The card's button, and the same button once the guest has answered.
    open: 'Պատասխանել',
    answered: 'Ձեր պատասխանը',
    title: 'Կմիանա՞ք մեզ',
    nameLabel: 'Ձեր անունը',
    attendLabel: 'Կգա՞ք',
    yes: 'Սիրով կգամ',
    no: 'Ցավոք, ոչ',
    button: 'Ուղարկել',
    close: 'Փակել',
    // {name} → the guest's first name.
    thanksYes: 'Շնորհակալություն, {name}։ Սպասում ենք ձեզ։',
    thanksNo: 'Շնորհակալություն, {name}, որ տեղեկացրիք։ Շնորհավոր Սուրբ Ծնունդ։',
    change: 'Փոխել պատասխանը',
    nameError: 'Խնդրում ենք գրել ձեր անունը',
  },
  // Sections hidden by the hosts (ids from sections.js); content is kept.
  hidden: {},
}
