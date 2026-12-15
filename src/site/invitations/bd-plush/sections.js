// What this design is made of, for editors — same shape as
// wd-beige/sections.js (see there for the field meanings).
export const bdPlushSections = [
  {
    id: 'cover', title: 'Ծրարը և գլխավոր էկրանը', hideable: false, fromEvent: true,
    hint: 'Հյուրը նախ տեսնում է փակ թավշյա ծրար․ հպելիս այն բացվում է, քարտը դուրս է գալիս, և քարտի խոսքերը դառնում են էջի վերնագիրը։',
    fields: [
      { path: 'intro.hint', label: 'Ծրարի տակի հուշումը', type: 'text' },
      { path: 'hero.kicker', label: 'Անվան վերևի տողը', type: 'text' },
      { path: 'person.name', label: 'Անուն', type: 'text' },
      { path: 'person.age', label: 'Տարիք', type: 'text' },
      { path: 'hero.caption', label: 'Տարիքի տակի տողը', type: 'text' },
      { path: 'eventDate', label: 'Ամսաթիվ և ժամ', type: 'date' },
    ],
  },
  {
    id: 'greeting', role: 'greeting',
    fields: [
      { path: 'greeting.personal', label: 'Հյուրի անհատական հղումով', type: 'text', personal: true },
      { path: 'greeting.general', label: 'Ընդհանուր հղումով', type: 'text' },
    ],
  },
  { id: 'message', role: 'message', fields: [{ path: 'message', label: 'Տեքստը', type: 'textarea' }] },
  {
    id: 'date', title: 'Ամսաթիվ', hint: 'Շաբաթվա օրը և ժամը հաշվվում են ամսաթվից։',
    fields: [
      { path: 'dateTitle', label: 'Վերնագիր', type: 'text' },
      { path: 'calendarButton', label: 'Օրացույցի կոճակը', type: 'text' },
    ],
  },
  {
    id: 'countdown', title: 'Հետհաշվարկ', hint: 'Հաշվվում է ավտոմատ՝ միջոցառման ամսաթվից։',
    fields: [
      { path: 'countdownTitle', label: 'Վերնագիր', type: 'text' },
      { path: 'countdownDone', label: 'Տեքստը միջոցառման օրը', type: 'text' },
    ],
  },
  {
    id: 'schedule', title: 'Երեկոյի ընթացքը', fromEvent: true,
    fields: [
      { path: 'scheduleTitle', label: 'Վերնագիր', type: 'text' },
      { path: 'schedule', label: 'Ծրագիր', type: 'schedule' },
    ],
  },
  {
    id: 'details', title: 'Վայրը', fromEvent: true,
    fields: [
      { path: 'venueTitle', label: 'Վերնագիր', type: 'text' },
      { path: 'venue.name', label: 'Անվանում', type: 'text' },
      { path: 'venue.address', label: 'Հասցե (քարտեզի հղման համար)', type: 'text' },
      { path: 'mapButton', label: 'Քարտեզի կոճակը', type: 'text' },
    ],
  },
  {
    id: 'dressCode', title: 'Դրես-կոդ',
    fields: [
      { path: 'dressCode.title', label: 'Վերնագիր', type: 'text' },
      { path: 'dressCode.text', label: 'Տեքստը', type: 'textarea' },
    ],
  },
  {
    id: 'rsvp', title: 'Հաստատում (RSVP)', rsvpSettings: true,
    fields: [
      { path: 'rsvp.title', label: 'Վերնագիր', type: 'text' },
      { path: 'rsvp.intro', label: 'Տեքստը', type: 'text' },
      { path: 'rsvp.yes', label: '«Գալիս եմ» տարբերակը', type: 'text' },
      { path: 'rsvp.no', label: '«Չեմ գալիս» տարբերակը', type: 'text' },
      { path: 'rsvp.plusLabel', label: 'Ուղեկցորդի հարցը', type: 'text' },
      { path: 'rsvp.plusOptions.0', label: '«Միայնակ» տարբերակը', type: 'text' },
      { path: 'rsvp.plusOptions.1', label: '«Ուղեկցորդով» տարբերակը', type: 'text' },
      { path: 'rsvp.countLabel', label: 'Ուղեկցորդների թվի հարցը', type: 'text' },
      { path: 'rsvp.button', label: 'Կոճակը', type: 'text' },
      { path: 'rsvp.thanksYesTitle', label: 'Վերնագիր, եթե գալիս է', type: 'text' },
      { path: 'rsvp.thanksYes', label: 'Պատասխան, եթե գալիս է ({name}՝ հյուրի անունը)', type: 'text' },
      { path: 'rsvp.thanksNoTitle', label: 'Վերնագիր, եթե չի գալիս', type: 'text' },
      { path: 'rsvp.thanksNo', label: 'Պատասխան, եթե չի գալիս ({name}՝ հյուրի անունը)', type: 'text' },
    ],
  },
  {
    id: 'closing', title: 'Եզրափակում',
    fields: [
      { path: 'closing.title', label: 'Վերնագիր', type: 'text' },
      { path: 'closing.signature', label: 'Ստորագրություն', type: 'text' },
    ],
  },
]
