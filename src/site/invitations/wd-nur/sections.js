// What this design is made of, for editors — same shape as
// wd-beige/sections.js (see there for the field meanings).
const placeFields = (i) => [
  { path: `places.${i}.label`, label: `${i + 1}-ին վայրի վերնագիրը`, type: 'text' },
  { path: `places.${i}.time`, label: 'Ժամը', type: 'text' },
  { path: `places.${i}.name`, label: 'Վայրը', type: 'text' },
  { path: `places.${i}.address`, label: 'Հասցե (քարտեզի հղման համար)', type: 'text' },
]

export const wdNurSections = [
  {
    id: 'couple', title: 'Զույգը և ամսաթիվը', hideable: false, fromEvent: true,
    hint: 'Գլխավոր էկրանի ամսաթիվը և օրացույցը հաշվվում են միջոցառման ամսաթվից։',
    fields: [
      { path: 'couple.bride', label: 'Հարսնացու', type: 'text' },
      { path: 'couple.groom', label: 'Փեսացու', type: 'text' },
      { path: 'eventDate', label: 'Ամսաթիվ և ժամ', type: 'date' },
      { path: 'hero.kicker', label: 'Տողը անուններից վերև', type: 'text' },
      { path: 'hero.sub', label: 'Տողը անուններից ներքև', type: 'textarea' },
      { path: 'hero.city', label: 'Քաղաքը (ամսաթվի կողքին)', type: 'text' },
      { path: 'intro.line', label: 'Բացման էկրանի տողը', type: 'text' },
      { path: 'intro.hint', label: 'Բացման հուշումը', type: 'text' },
    ],
  },
  {
    id: 'story', title: 'Մեր պատմությունը',
    hint: 'Նռան երկու կեսերը միանում են, տակը՝ ձեր անունները։',
    fields: [
      { path: 'story.kicker', label: 'Փոքր տողը', type: 'text' },
      { path: 'story.title', label: 'Վերնագիր', type: 'text' },
      { path: 'story.brideLabel', label: 'Հարսնացուի անվան տակ', type: 'text' },
      { path: 'story.groomLabel', label: 'Փեսացուի անվան տակ', type: 'text' },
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
    id: 'date', title: 'Օրացույց', hint: 'Ամիսը և սիրտը օրացույցում հաշվվում են ավտոմատ՝ միջոցառման ամսաթվից։',
    fields: [
      { path: 'date.kicker', label: 'Փոքր տողը', type: 'text' },
      { path: 'date.title', label: 'Վերնագիր', type: 'text' },
      { path: 'calendarButton', label: 'Օրացույցի կոճակը', type: 'text' },
    ],
  },
  {
    id: 'schedule', title: 'Օրվա ծրագիր', fromEvent: true,
    fields: [
      { path: 'scheduleKicker', label: 'Փոքր տողը', type: 'text' },
      { path: 'scheduleTitle', label: 'Վերնագիր', type: 'text' },
      { path: 'schedule', label: 'Ծրագիր', type: 'schedule' },
    ],
  },
  {
    id: 'venue', title: 'Վայրերը', fromEvent: true,
    fields: [
      { path: 'venueKicker', label: 'Փոքր տողը', type: 'text' },
      { path: 'venueTitle', label: 'Վերնագիր', type: 'text' },
      { path: 'mapButton', label: 'Քարտեզի կոճակը', type: 'text' },
      ...placeFields(0), ...placeFields(1),
    ],
  },
  {
    id: 'dressCode', title: 'Դրես-կոդ',
    fields: [
      { path: 'dressCode.title', label: 'Վերնագիր', type: 'text' },
      { path: 'dressCode.intro', label: 'Տեքստը', type: 'text' },
      { path: 'dressCode.colors', label: 'Գույներ', type: 'colors' },
    ],
  },
  {
    id: 'countdown', title: 'Հետհաշվարկ', hint: 'Հաշվվում է ավտոմատ՝ միջոցառման ամսաթվից։',
    fields: [
      { path: 'countdown.kicker', label: 'Փոքր տողը', type: 'text' },
      { path: 'countdown.title', label: 'Վերնագիր', type: 'text' },
    ],
  },
  {
    id: 'rsvp', title: 'Հաստատում (RSVP)', rsvpSettings: true,
    fields: [
      { path: 'rsvp.title', label: 'Վերնագիր', type: 'text' },
      { path: 'rsvp.intro', label: 'Տեքստը', type: 'text' },
      { path: 'rsvp.yes', label: '«Գալիս եմ» տարբերակը', type: 'text' },
      { path: 'rsvp.no', label: '«Չեմ գալիս» տարբերակը', type: 'text' },
      { path: 'rsvp.guestLabel', label: 'Հյուրերի թվի հարցը', type: 'text' },
      { path: 'rsvp.wishLabel', label: 'Մաղթանքի դաշտը', type: 'text' },
      { path: 'rsvp.button', label: 'Կոճակը', type: 'text' },
      { path: 'rsvp.thanksYesTitle', label: 'Վերնագիր, եթե գալիս է', type: 'text' },
      { path: 'rsvp.thanksYes', label: 'Պատասխան, եթե գալիս է ({name}՝ հյուրի անունը)', type: 'text' },
      { path: 'rsvp.thanksNoTitle', label: 'Վերնագիր, եթե չի գալիս', type: 'text' },
      { path: 'rsvp.thanksNo', label: 'Պատասխան, եթե չի գալիս ({name}՝ հյուրի անունը)', type: 'text' },
    ],
  },
  {
    id: 'closing', title: 'Ավարտ',
    fields: [{ path: 'closing.line', label: 'Տեքստը անուններից վերև', type: 'text' }],
  },
]
