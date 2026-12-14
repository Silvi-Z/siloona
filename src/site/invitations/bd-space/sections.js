// What this design is made of, for editors — same shape as
// wd-beige/sections.js (see there for the field meanings).
export const bdSpaceSections = [
  {
    id: 'greeting', role: 'greeting',
    fields: [
      { path: 'greeting.personal', label: 'Հյուրի անհատական հղումով', type: 'text', personal: true },
      { path: 'greeting.general', label: 'Ընդհանուր հղումով', type: 'text' },
    ],
  },
  { id: 'message', role: 'message', fields: [{ path: 'message', label: 'Տեքստը', type: 'textarea' }] },
  {
    id: 'child', title: 'Տոնի հերոսը և ամսաթիվը', hideable: false, fromEvent: true,
    fields: [
      { path: 'hero.name', label: 'Անունը', type: 'text' },
      { path: 'hero.age', label: 'Տարիքը', type: 'text' },
      { path: 'hero.ageWord', label: 'Տարիքի բառը', type: 'text' },
      { path: 'eventDate', label: 'Ամսաթիվ և ժամ', type: 'date' },
      { path: 'hero.endTime', label: 'Ավարտի ժամը (կարող է դատարկ մնալ)', type: 'text' },
    ],
  },
  {
    id: 'intro', title: 'Մեկնարկի էկրանը', hideable: false,
    hint: 'Հրավերը բացվում է «3, 2, 1» հետհաշվարկով և հրթիռի թռիչքով։',
    fields: [
      { path: 'intro.title', label: 'Վերնագիր', type: 'text' },
      { path: 'intro.hint', label: 'Հուշումը', type: 'text' },
    ],
  },
  {
    id: 'venue', title: 'Վայրը', fromEvent: true,
    fields: [
      { path: 'venue.kicker', label: 'Վերին տողը', type: 'text' },
      { path: 'venue.title', label: 'Վերնագիր', type: 'text' },
      { path: 'venue.name', label: 'Անվանում', type: 'text' },
      { path: 'venue.address', label: 'Հասցե (քարտեզի հղման համար)', type: 'text' },
      { path: 'venue.button', label: 'Քարտեզի կոճակը', type: 'text' },
    ],
  },
  {
    id: 'schedule', title: 'Առաքելության ծրագիրը', fromEvent: true,
    fields: [
      { path: 'scheduleKicker', label: 'Վերին տողը', type: 'text' },
      { path: 'scheduleTitle', label: 'Վերնագիր', type: 'text' },
      { path: 'schedule', label: 'Ծրագիր', type: 'schedule' },
    ],
  },
  {
    id: 'countdown', title: 'Հետհաշվարկ', hint: 'Հաշվվում է ավտոմատ՝ միջոցառման ամսաթվից։',
    fields: [
      { path: 'countdownKicker', label: 'Վերին տողը', type: 'text' },
      { path: 'countdownTitle', label: 'Վերնագիր', type: 'text' },
    ],
  },
  {
    id: 'rsvp', title: 'Հաստատում (RSVP)', rsvpSettings: true,
    fields: [
      { path: 'rsvp.kicker', label: 'Վերին տողը', type: 'text' },
      { path: 'rsvp.title', label: 'Վերնագիր', type: 'text' },
      { path: 'rsvp.intro', label: 'Տեքստը', type: 'text' },
      { path: 'rsvp.nameLabel', label: 'Անվան դաշտը', type: 'text' },
      { path: 'rsvp.yes', label: '«Գալիս ենք» տարբերակը', type: 'text' },
      { path: 'rsvp.no', label: '«Չենք գալիս» տարբերակը', type: 'text' },
      { path: 'rsvp.guestLabel', label: 'Հյուրերի թվի հարցը', type: 'text' },
      { path: 'rsvp.button', label: 'Կոճակը', type: 'text' },
      { path: 'rsvp.passTitle', label: 'Նստեցման տոմսի վերնագիրը', type: 'text' },
      { path: 'rsvp.thanksNo', label: 'Պատասխան, եթե չի գալիս ({name}՝ հյուրի անունը)', type: 'text' },
    ],
  },
  {
    id: 'closing', title: 'Ավարտ',
    fields: [
      { path: 'closing.line', label: 'Տողը', type: 'text' },
      { path: 'closing.signature', label: 'Ստորագրություն', type: 'text' },
    ],
  },
]
