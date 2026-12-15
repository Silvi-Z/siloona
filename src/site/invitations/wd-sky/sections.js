// What this design is made of, for editors — same shape as
// wd-beige/sections.js (see there for the field meanings).
export const wdSkySections = [
  {
    id: 'couple', title: 'Զույգը և ամսաթիվը', hideable: false, fromEvent: true,
    hint: 'Մոնոգրամը կազմվում է անունների առաջին տառերից, ամսաթվերը՝ միջոցառման ամսաթվից։',
    fields: [
      { path: 'couple.bride', label: 'Հարսնացու', type: 'text' },
      { path: 'couple.groom', label: 'Փեսացու', type: 'text' },
      { path: 'eventDate', label: 'Ամսաթիվ և ժամ', type: 'date' },
      { path: 'hero.kicker', label: 'Տողը անուններից վերև', type: 'text' },
      { path: 'hero.line', label: 'Տողը ամսաթվից վերև', type: 'text' },
      { path: 'intro.hint', label: 'Բացման հուշումը', type: 'text' },
    ],
  },
  {
    id: 'photo', title: 'Լուսանկար', hideable: false,
    hint: 'Լուսանկարը ամբողջ էջի ֆոնն է։ Լավագույնը ուղղահայաց լուսանկարն է՝ դեմքերը մեջտեղում, վերևում և ներքևում՝ բաց երկինք կամ բաց ֆոն (այնտեղ են անուններն ու ամսաթիվը)։ Փոխվում է գլխավոր էկրանի «Փոխել լուսանկարը» կոճակով։',
    fields: [],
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
    id: 'date', title: 'Մեծ ամսաթիվ', hint: 'Հաշվվում է ավտոմատ՝ միջոցառման ամսաթվից։',
    fields: [{ path: 'date.kicker', label: 'Փոքր տողը', type: 'text' }],
  },
  {
    id: 'schedule', title: 'Օրվա ծրագիր', fromEvent: true,
    fields: [
      { path: 'scheduleTitle', label: 'Վերնագիր', type: 'text' },
      { path: 'schedule', label: 'Ծրագիր', type: 'schedule' },
    ],
  },
  {
    id: 'quote', title: 'Մեջբերում',
    hint: 'Մեջբերումը լուսանկարի վրա՝ առանց այլ տեքստի։',
    fields: [
      { path: 'quote.text', label: 'Մեջբերում', type: 'textarea' },
      { path: 'quote.by', label: 'Հեղինակ', type: 'text' },
    ],
  },
  {
    id: 'venue', title: 'Վայրը', fromEvent: true,
    fields: [
      { path: 'venueTitle', label: 'Վերնագիր', type: 'text' },
      { path: 'venue.name', label: 'Վայրը', type: 'text' },
      { path: 'venue.address', label: 'Հասցե (քարտեզի հղման համար)', type: 'text' },
      { path: 'mapButton', label: 'Քարտեզի կոճակը', type: 'text' },
      { path: 'calendarButton', label: 'Օրացույցի կոճակը', type: 'text' },
    ],
  },
  {
    id: 'dressCode', title: 'Դրես-կոդ',
    fields: [
      { path: 'dressCode.title', label: 'Տեքստը', type: 'text' },
      { path: 'dressCode.colors', label: 'Գույներ', type: 'colors' },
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
]
