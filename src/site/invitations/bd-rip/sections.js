// What this design is made of, for editors — same shape as
// wd-beige/sections.js (see there for the field meanings).
const AGE_HINT = 'Տեքստերում {age}-ը դառնում է նոր տարիքը, {old}-ը՝ նախորդը (օր.՝ 30 և 29)։'

const witnessFields = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
  { path: `witnesses.lines.${i}`, label: `${i + 1}-ին հյուրի խոսքը`, type: 'text' }
))

export const bdRipSections = [
  {
    id: 'intro', title: 'Բացման տեսարանը', hideable: false,
    hint: `Հյուրերը խնջույք են անում, գալիս է նոր տարիքը՝ դանակով, և նախորդն ընկնում է։ ${AGE_HINT}`,
    fields: [
      { path: 'intro.party', label: 'Առաջին տողը', type: 'text' },
      { path: 'intro.arrive', label: 'Երկրորդ տողը', type: 'text' },
      { path: 'intro.dead', label: 'Երրորդ տողը', type: 'text' },
      { path: 'intro.button', label: 'Կոճակը', type: 'text' },
    ],
  },
  {
    id: 'cover', title: 'Գլխավոր էկրանը և ամսաթիվը', hideable: false, fromEvent: true,
    hint: 'Տարիքը երևում է մեծ թվով և հերոսների վրա։',
    fields: [
      { path: 'hero.title', label: 'Վերնագիր', type: 'text' },
      { path: 'person.age', label: 'Նոր տարիքը', type: 'text' },
      { path: 'hero.text', label: 'Տեքստը', type: 'textarea' },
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
  {
    id: 'witnesses', title: 'Վկաները',
    hint: 'Հյուրը հպում է հերոսին, և նա ասում է իր խոսքը։',
    fields: [
      { path: 'witnesses.kicker', label: 'Վերին տողը', type: 'text' },
      { path: 'witnesses.title', label: 'Վերնագիր', type: 'text' },
      { path: 'witnesses.tip', label: 'Հուշումը', type: 'text' },
      ...witnessFields,
    ],
  },
  {
    id: 'details', title: 'Երբ և որտեղ', fromEvent: true,
    fields: [
      { path: 'details.kicker', label: 'Վերին տողը', type: 'text' },
      { path: 'details.title', label: 'Վերնագիր', type: 'text' },
      { path: 'details.whenNote', label: 'Ժամի տակի տողը', type: 'text' },
      { path: 'venue.name', label: 'Վայրը', type: 'text' },
      { path: 'venue.address', label: 'Հասցե (նաև քարտեզի հղման համար)', type: 'text' },
      { path: 'details.dress', label: 'Դրես-կոդ', type: 'text' },
      { path: 'details.dressNote', label: 'Դրես-կոդի տողը', type: 'text' },
      { path: 'details.mapButton', label: 'Քարտեզի կոճակը', type: 'text' },
      { path: 'details.calendarTitle', label: 'Միջոցառման անունը օրացույցում', type: 'text' },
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
    hint: 'Հյուրը նաև գլխարկ է ընտրում. ընտրությունը գալիս է ձեզ պատասխանի հետ։',
    fields: [
      { path: 'rsvp.kicker', label: 'Վերին տողը', type: 'text' },
      { path: 'rsvp.title', label: 'Վերնագիր', type: 'text' },
      { path: 'rsvp.intro', label: 'Տեքստը', type: 'text' },
      { path: 'rsvp.nameLabel', label: 'Անվան դաշտը', type: 'text' },
      { path: 'rsvp.yes', label: '«Գալիս եմ» տարբերակը', type: 'text' },
      { path: 'rsvp.no', label: '«Չեմ գալիս» տարբերակը', type: 'text' },
      { path: 'rsvp.hatLabel', label: 'Գլխարկի հարցը', type: 'text' },
      { path: 'rsvp.button', label: 'Կոճակը', type: 'text' },
      { path: 'rsvp.thanksYes', label: 'Պատասխան, եթե գալիս է ({name}՝ հյուրի անունը)', type: 'text' },
      { path: 'rsvp.thanksNo', label: 'Պատասխան, եթե չի գալիս ({name}՝ հյուրի անունը)', type: 'text' },
    ],
  },
  {
    id: 'closing', title: 'Ավարտ',
    fields: [
      { path: 'closing.title', label: 'Վերջին մեծ տողը', type: 'text' },
      { path: 'closing.signature', label: 'Ստորագրություն', type: 'text' },
    ],
  },
]
