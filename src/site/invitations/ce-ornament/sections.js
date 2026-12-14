// What this design is made of, for editors — same shape as
// wd-beige/sections.js (see there for the field meanings).
export const ceOrnamentSections = [
  {
    id: 'cover', title: 'Գլխավոր էկրանը և ամսաթիվը', hideable: false, fromEvent: true,
    hint: 'Նկարված տոնածառի վրա խաղալիքները ճոճվում են և զնգում, երբ հյուրը հպում է դրանց։',
    fields: [
      { path: 'hero.kicker', label: 'Վերին տողը', type: 'text' },
      { path: 'hero.title', label: 'Վերնագիր (կրկնվում է քարտի վրա)', type: 'text' },
      { path: 'eventDate', label: 'Ամսաթիվ և ժամ', type: 'date' },
      { path: 'hero.tapHint', label: '«Հպեք խաղալիքներին» հուշումը', type: 'text' },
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
    id: 'message', title: 'Հրավերի տեքստը',
    fields: [{ path: 'message', label: 'Տեքստը', type: 'textarea' }],
  },
  {
    id: 'details', title: 'Երբ և որտեղ', fromEvent: true,
    hint: 'Շաբաթվա օրը և ժամը հաշվվում են ամսաթվից։',
    fields: [
      { path: 'venue.name', label: 'Վայրը', type: 'text' },
      { path: 'venue.address', label: 'Հասցե (նաև քարտեզի հղման համար)', type: 'text' },
      { path: 'calendarButton', label: 'Օրացույցի կոճակը', type: 'text' },
    ],
  },
  { id: 'countdown', title: 'Հետհաշվարկ', hint: 'Հաշվվում է ավտոմատ՝ միջոցառման ամսաթվից։', fields: [] },
  {
    id: 'rsvp', title: 'Հաստատում (RSVP)', rsvpSettings: true,
    fields: [
      { path: 'rsvp.open', label: 'Քարտի կոճակը', type: 'text' },
      { path: 'rsvp.answered', label: 'Կոճակը պատասխանելուց հետո', type: 'text' },
      { path: 'rsvp.title', label: 'Վերնագիր', type: 'text' },
      { path: 'rsvp.nameLabel', label: 'Անվան դաշտը', type: 'text' },
      { path: 'rsvp.attendLabel', label: 'Հարցը', type: 'text' },
      { path: 'rsvp.yes', label: '«Կգամ» տարբերակը', type: 'text' },
      { path: 'rsvp.no', label: '«Չեմ գա» տարբերակը', type: 'text' },
      { path: 'rsvp.button', label: 'Ուղարկելու կոճակը', type: 'text' },
      { path: 'rsvp.thanksYes', label: 'Պատասխան, եթե գալիս է ({name}՝ հյուրի անունը)', type: 'text' },
      { path: 'rsvp.thanksNo', label: 'Պատասխան, եթե չի գալիս ({name}՝ հյուրի անունը)', type: 'text' },
    ],
  },
]
