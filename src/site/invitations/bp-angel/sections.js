// What this design is made of, for editors — same shape as
// wd-beige/sections.js (see there for the field meanings).
export const bpAngelSections = [
  {
    id: 'hero', title: 'Երեխան և վերնագիրը', hideable: false, fromEvent: true,
    hint: 'Կամարի վերևում՝ ջրաներկ հրեշտակը, տակը՝ երեխայի անունը և ամսաթիվը։',
    fields: [
      { path: 'hero.kicker', label: 'Վերևի տողը', type: 'text' },
      { path: 'childName', label: 'Երեխայի անունը (սեռական հոլովով՝ «Մարիամի»)', type: 'text' },
      { path: 'hero.title', label: 'Անվան տակի բառը', type: 'text' },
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
  { id: 'verse', title: 'Օրհնության տող', fields: [{ path: 'verse', label: 'Տեքստը', type: 'text' }] },
  {
    id: 'parents', title: 'Ծնողները', fromEvent: true,
    fields: [
      { path: 'parents.label', label: 'Վերնագիր', type: 'text' },
      { path: 'parents.first', label: 'Ծնող 1', type: 'text' },
      { path: 'parents.second', label: 'Ծնող 2', type: 'text' },
    ],
  },
  {
    id: 'godparents', title: 'Կնքահայր և կնքամայր',
    fields: [
      { path: 'godparents.label', label: 'Վերնագիր', type: 'text' },
      { path: 'godparents.first', label: 'Կնքահայր', type: 'text' },
      { path: 'godparents.second', label: 'Կնքամայր', type: 'text' },
    ],
  },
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
    id: 'church', title: 'Արարողությունը', fromEvent: true,
    fields: [
      { path: 'places.0.time', label: 'Ժամը', type: 'text' },
      { path: 'places.0.title', label: 'Վերնագիր', type: 'text' },
      { path: 'places.0.name', label: 'Վայրը', type: 'text' },
      { path: 'places.0.address', label: 'Հասցե / քաղաք', type: 'text' },
      { path: 'mapButton', label: 'Քարտեզի կոճակը', type: 'text' },
    ],
  },
  {
    id: 'party', title: 'Տոնակատարությունը', fromEvent: true,
    fields: [
      { path: 'places.1.time', label: 'Ժամը', type: 'text' },
      { path: 'places.1.title', label: 'Վերնագիր', type: 'text' },
      { path: 'places.1.name', label: 'Վայրը', type: 'text' },
      { path: 'places.1.address', label: 'Հասցե / քաղաք', type: 'text' },
    ],
  },
  {
    id: 'dressCode', title: 'Դրես-կոդ',
    fields: [
      { path: 'dressCode.title', label: 'Վերնագիր', type: 'text' },
      { path: 'dressCode.text', label: 'Տեքստը', type: 'text' },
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
      { path: 'closing.line', label: 'Տողը', type: 'text' },
      { path: 'closing.signature', label: 'Ստորագրություն', type: 'text' },
    ],
  },
]
