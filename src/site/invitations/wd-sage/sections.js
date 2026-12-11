// What this design is made of, for editors — same shape as
// wd-beige/sections.js (see there for the field meanings).
export const wdSageSections = [
  {
    id: 'cover', title: 'Գլխավոր էկրան', hideable: false, fromEvent: true,
    hint: 'Լուսանկարը փոխվում է հենց հրավերում՝ խմբագրման ռեժիմում։',
    fields: [
      { path: 'cover.title', label: 'Վերնագիր լուսանկարի վրա', type: 'text' },
      { path: 'couple.first', label: 'Փեսացու', type: 'text' },
      { path: 'couple.second', label: 'Հարսնացու', type: 'text' },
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
  { id: 'calendar', title: 'Օրացույց', hint: 'Ամիսը և սիրտը ամսաթվի վրա հաշվվում են ավտոմատ։', fields: [] },
  {
    id: 'schedule', title: 'Օրվա ծրագիրը', fromEvent: true,
    fields: [
      { path: 'scheduleTitle', label: 'Վերնագիր', type: 'text' },
      { path: 'schedule', label: 'Ծրագիր', type: 'schedule' },
    ],
  },
  {
    id: 'dressCode', title: 'Դրեսկոդ',
    fields: [
      { path: 'dressCode.title', label: 'Վերնագիր', type: 'text' },
      { path: 'dressCode.text', label: 'Տեքստը', type: 'textarea' },
      { path: 'dressCode.colors', label: 'Գույներ', type: 'colors' },
    ],
  },
  {
    id: 'details', title: 'Մանրամասներ',
    fields: [
      { path: 'details.title', label: 'Վերնագիր', type: 'text' },
      { path: 'details.text', label: 'Տեքստը', type: 'textarea' },
    ],
  },
  {
    id: 'venue', title: 'Վայրը', fromEvent: true,
    hint: 'Լուսանկարը փոխվում է հենց հրավերում՝ խմբագրման ռեժիմում։',
    fields: [
      { path: 'venue.title', label: 'Վերնագիր', type: 'text' },
      { path: 'venue.lead', label: 'Առաջին տողը', type: 'text' },
      { path: 'venue.name', label: 'Վայրը', type: 'text' },
      { path: 'venue.address', label: 'Հասցե (քարտեզի հղման համար)', type: 'text' },
      { path: 'venue.button', label: 'Կոճակը', type: 'text' },
    ],
  },
  {
    id: 'rsvp', title: 'Հաստատում (RSVP)', rsvpSettings: true,
    fields: [
      { path: 'rsvp.title', label: 'Վերնագիր', type: 'text' },
      { path: 'rsvp.intro', label: 'Տեքստը', type: 'text' },
      { path: 'rsvp.yes', label: '«Գալիս եմ» տարբերակը', type: 'text' },
      { path: 'rsvp.no', label: '«Չեմ գալիս» տարբերակը', type: 'text' },
      { path: 'rsvp.guestsLabel', label: 'Հյուրերի քանակի հարցը', type: 'text' },
      { path: 'rsvp.wishLabel', label: 'Մաղթանքի դաշտը', type: 'text' },
      { path: 'rsvp.button', label: 'Կոճակը', type: 'text' },
      { path: 'rsvp.thanksYes', label: 'Պատասխան, եթե գալիս է ({name}՝ հյուրի անունը)', type: 'text' },
      { path: 'rsvp.thanksNo', label: 'Պատասխան, եթե չի գալիս ({name}՝ հյուրի անունը)', type: 'text' },
    ],
  },
  {
    id: 'closing', title: 'Ավարտ',
    fields: [{ path: 'closing.line', label: 'Տեքստը', type: 'text' }],
  },
]
