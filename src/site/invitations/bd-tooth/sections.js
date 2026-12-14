// What this design is made of, for editors — same shape as
// wd-beige/sections.js (see there for the field meanings).
const itemFields = [0, 1, 2, 3, 4, 5, 6, 7, 8].flatMap((i) => [
  { path: `guess.items.${i}.name`, label: `${i + 1}-ին իրը`, type: 'text' },
  { path: `guess.items.${i}.meaning`, label: `${i + 1}-ին իրի իմաստը («կդառնա …»)`, type: 'text' },
])

export const bdToothSections = [
  {
    id: 'intro', title: 'Բացման էկրանը', hideable: false,
    hint: 'Հրավերը բացվում է պղպջակներով էկրանով. հպելիս ատամիկը թռչում է, և միանում է երաժշտությունը։',
    fields: [
      { path: 'intro.title', label: 'Վերնագիր', type: 'text' },
      { path: 'intro.hint', label: 'Հուշումը', type: 'text' },
    ],
  },
  {
    id: 'cover', title: 'Գլխավոր էկրանը և ամսաթիվը', hideable: false, fromEvent: true,
    fields: [
      { path: 'hero.kicker', label: 'Վերին տողը', type: 'text' },
      { path: 'hero.title', label: 'Վերնագիր', type: 'text' },
      { path: 'eventDate', label: 'Ամսաթիվ և ժամ', type: 'date' },
      { path: 'hero.tapMe', label: '«Հպիր ինձ» գրությունը', type: 'text' },
    ],
  },
  {
    id: 'greeting', role: 'greeting',
    fields: [
      { path: 'greeting.personal', label: 'Հյուրի անհատական հղումով', type: 'text', personal: true },
      { path: 'greeting.general', label: 'Ընդհանուր հղումով', type: 'text' },
    ],
  },
  {
    id: 'story', title: 'Հրավերի տեքստը',
    fields: [
      { path: 'story.title', label: 'Վերնագիր', type: 'text' },
      { path: 'story.text', label: 'Տեքստը', type: 'textarea' },
    ],
  },
  {
    id: 'details', title: 'Երբ և որտեղ', fromEvent: true,
    fields: [
      { path: 'details.kicker', label: 'Վերին տողը', type: 'text' },
      { path: 'details.title', label: 'Վերնագիր', type: 'text' },
      { path: 'details.timeNote', label: 'Ժամի քարտի տողը', type: 'text' },
      { path: 'venue.name', label: 'Վայրը', type: 'text' },
      { path: 'venue.address', label: 'Հասցե (նաև քարտեզի հղման համար)', type: 'text' },
      { path: 'details.mapButton', label: 'Քարտեզի կոճակը', type: 'text' },
      { path: 'details.calendarTitle', label: 'Միջոցառման անունը օրացույցում', type: 'text' },
    ],
  },
  {
    id: 'guess', title: 'Ի՞նչ կընտրի փոքրիկը',
    hint: 'Հյուրը գուշակում է, թե ինչ կվերցնի փոքրիկը սկուտեղից. գուշակությունը գալիս է ձեզ RSVP պատասխանի հետ։',
    fields: [
      { path: 'guess.kicker', label: 'Վերին տողը', type: 'text' },
      { path: 'guess.title', label: 'Վերնագիր', type: 'text' },
      { path: 'guess.text', label: 'Տեքստը', type: 'textarea' },
      { path: 'guess.picked', label: 'Գուշակելուց հետո ({pick}՝ իրի իմաստը)', type: 'text' },
      ...itemFields,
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
      { path: 'rsvp.title', label: 'Վերնագիր', type: 'text' },
      { path: 'rsvp.intro', label: 'Տեքստը', type: 'text' },
      { path: 'rsvp.nameLabel', label: 'Անվան դաշտը', type: 'text' },
      { path: 'rsvp.yes', label: '«Գալիս ենք» տարբերակը', type: 'text' },
      { path: 'rsvp.no', label: '«Չենք գալիս» տարբերակը', type: 'text' },
      { path: 'rsvp.guestLabel', label: 'Հյուրերի թվի հարցը', type: 'text' },
      { path: 'rsvp.button', label: 'Կոճակը', type: 'text' },
      { path: 'rsvp.thanksYes', label: 'Պատասխան, եթե գալիս է ({name}՝ անունը, {count}՝ թիվը)', type: 'text' },
      { path: 'rsvp.thanksNo', label: 'Պատասխան, եթե չի գալիս ({name}՝ հյուրի անունը)', type: 'text' },
    ],
  },
  {
    id: 'closing', title: 'Ավարտ',
    fields: [
      { path: 'closing.signature', label: 'Ստորագրություն', type: 'text' },
      { path: 'closing.line', label: 'Վերջին տողը ({date}՝ տոնի օրը)', type: 'text' },
    ],
  },
]
