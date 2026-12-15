// What this design is made of, for editors — same shape as
// wd-beige/sections.js (see there for the field meanings).
export const ceBaubleSections = [
  {
    id: 'cover', title: 'Գլխավոր էկրանը և ամսաթիվը', hideable: false, fromEvent: true,
    hint: 'Ջրաներկ նկարի խաղալիքները ճոճվում են և զնգում, երբ հյուրը հպում է դրանց։ Ամսաթիվը և ժամը պիտակի վրա հաշվվում են ամսաթվից։',
    fields: [
      { path: 'hero.title', label: 'Վերնագիր (պիտակի վրա)', type: 'text' },
      { path: 'eventDate', label: 'Ամսաթիվ և ժամ', type: 'date' },
      { path: 'hero.tapHint', label: '«Հպեք խաղալիքներին» հուշումը', type: 'text' },
      { path: 'hero.detailsButton', label: 'Ներքևի կոճակը', type: 'text' },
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
    id: 'details', title: 'Մանրամասներ', hideable: false, fromEvent: true,
    hint: 'Շաբաթվա օրը և ժամը հաշվվում են ամսաթվից։',
    fields: [
      { path: 'details.title', label: 'Վերնագիր', type: 'text' },
      { path: 'venue.name', label: 'Վայրը', type: 'text' },
      { path: 'venue.address', label: 'Քաղաք կամ հասցե (նաև քարտեզի հղման համար)', type: 'text' },
      { path: 'mapButton', label: 'Քարտեզի կոճակը', type: 'text' },
      { path: 'calendarButton', label: 'Օրացույցի կոճակը', type: 'text' },
    ],
  },
  {
    id: 'dressCode', title: 'Դրես-կոդ',
    fields: [{ path: 'dressCode', label: 'Դրես-կոդ', type: 'text' }],
  },
  {
    id: 'schedule', title: 'Երեկոյի ծրագիրը', fromEvent: true,
    fields: [
      { path: 'scheduleTitle', label: 'Վերնագիր', type: 'text' },
      { path: 'schedule', label: 'Ծրագիր', type: 'schedule' },
    ],
  },
  {
    id: 'countdown', title: 'Հետհաշվարկ', hint: 'Հաշվվում է ավտոմատ՝ միջոցառման ամսաթվից։',
    fields: [{ path: 'countdownTitle', label: 'Վերնագիր', type: 'text' }],
  },
  {
    id: 'rsvp', title: 'Հաստատում (RSVP)', rsvpSettings: true,
    fields: [
      { path: 'rsvp.title', label: 'Վերնագիր', type: 'text' },
      { path: 'rsvp.intro', label: 'Տեքստը', type: 'text' },
      { path: 'rsvp.nameLabel', label: 'Անվան դաշտը', type: 'text' },
      { path: 'rsvp.attendLabel', label: 'Հարցը', type: 'text' },
      { path: 'rsvp.yes', label: '«Կգամ» տարբերակը', type: 'text' },
      { path: 'rsvp.no', label: '«Չեմ գա» տարբերակը', type: 'text' },
      { path: 'rsvp.plusLabel', label: 'Ուղեկցորդի հարցը', type: 'text' },
      { path: 'rsvp.plusOptions.0', label: '«Միայնակ» տարբերակը', type: 'text' },
      { path: 'rsvp.plusOptions.1', label: '«Ուղեկցորդով» տարբերակը', type: 'text' },
      { path: 'rsvp.button', label: 'Ուղարկելու կոճակը', type: 'text' },
      { path: 'rsvp.thanksYesTitle', label: 'Վերնագիր, եթե գալիս է', type: 'text' },
      { path: 'rsvp.thanksYes', label: 'Պատասխան, եթե գալիս է ({name}՝ հյուրի անունը, {n}՝ հյուրերի թիվը)', type: 'text' },
      { path: 'rsvp.thanksNoTitle', label: 'Վերնագիր, եթե չի գալիս', type: 'text' },
      { path: 'rsvp.thanksNo', label: 'Պատասխան, եթե չի գալիս ({name}՝ հյուրի անունը)', type: 'text' },
    ],
  },
  {
    id: 'footer', title: 'Վերջին էկրանը', hideable: false,
    fields: [
      { path: 'footer.title', label: 'Շնորհավորանքը', type: 'text' },
    ],
  },
]
