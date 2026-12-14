// What this design is made of, for editors — same shape as
// wd-beige/sections.js (see there for the field meanings).
export const gpBowsSections = [
  {
    id: 'intro', title: 'Նամակը (բացման էկրանը)', hideable: false,
    hint: 'Հրավերը բացվում է կնքված նամակով. հպելիս ծրարը բացվում է, և դուրս է գալիս ուլտրաձայնային լուսանկարը։',
    fields: [
      { path: 'intro.title', label: 'Վերնագիր', type: 'text' },
      { path: 'intro.hint', label: 'Հուշումը', type: 'text' },
    ],
  },
  {
    id: 'cover', title: 'Գլխավոր էկրանը և ամսաթիվը', hideable: false, fromEvent: true,
    fields: [
      { path: 'title.first', label: 'Առաջին բառը', type: 'text' },
      { path: 'title.or', label: 'Միջին բառը', type: 'text' },
      { path: 'title.second', label: 'Երկրորդ բառը', type: 'text' },
      { path: 'parents.first', label: 'Առաջին անունը', type: 'text' },
      { path: 'parents.second', label: 'Երկրորդ անունը', type: 'text' },
      { path: 'eventDate', label: 'Ամսաթիվ և ժամ', type: 'date' },
      { path: 'hero.endTime', label: 'Ավարտի ժամը (կարող է դատարկ մնալ)', type: 'text' },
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
    id: 'ultrasound', title: 'Առաջին լուսանկարը',
    hint: 'Լուսանկարը փոխվում է «Փոխել լուսանկարը» կոճակով։ Նույն լուսանկարը դուրս է գալիս նամակից։',
    fields: [
      { path: 'ultrasound.kicker', label: 'Վերին տողը', type: 'text' },
      { path: 'ultrasound.title', label: 'Վերնագիր', type: 'text' },
      { path: 'ultrasound.caption', label: 'Լուսանկարի տակի տողը', type: 'text' },
      { path: 'message', label: 'Տեքստը', type: 'textarea' },
    ],
  },
  {
    id: 'details', title: 'Երբ և որտեղ', fromEvent: true,
    fields: [
      { path: 'details.kicker', label: 'Վերին տողը', type: 'text' },
      { path: 'details.title', label: 'Վերնագիր', type: 'text' },
      { path: 'venue.name', label: 'Վայրը', type: 'text' },
      { path: 'venue.address', label: 'Հասցե (քարտեզի հղման համար)', type: 'text' },
      { path: 'details.mapButton', label: 'Քարտեզի կոճակը', type: 'text' },
    ],
  },
  {
    id: 'teams', title: 'Թիմերը',
    hint: 'Հյուրը ընտրում է Թիմ Տղա կամ Թիմ Աղջիկ. ընտրությունը գալիս է ձեզ RSVP պատասխանի հետ։',
    fields: [
      { path: 'teams.kicker', label: 'Վերին տողը', type: 'text' },
      { path: 'teams.title', label: 'Վերնագիր', type: 'text' },
      { path: 'teams.boy.title', label: 'Տղայի թիմը', type: 'text' },
      { path: 'teams.boy.text', label: 'Տղայի թիմի խնդրանքը', type: 'text' },
      { path: 'teams.boy.picked', label: 'Տղայի թիմն ընտրելուց հետո', type: 'text' },
      { path: 'teams.girl.title', label: 'Աղջկա թիմը', type: 'text' },
      { path: 'teams.girl.text', label: 'Աղջկա թիմի խնդրանքը', type: 'text' },
      { path: 'teams.girl.picked', label: 'Աղջկա թիմն ընտրելուց հետո', type: 'text' },
    ],
  },
  {
    id: 'countdown', title: 'Հետհաշվարկ և փուչիկներ', hint: 'Հաշվվում է ավտոմատ՝ միջոցառման ամսաթվից։ Փուչիկներին հպելիս հերթով երևում են տողերը ({date}՝ տոնի օրը)։',
    fields: [
      { path: 'countdownKicker', label: 'Վերին տողը', type: 'text' },
      { path: 'countdownTitle', label: 'Վերնագիր', type: 'text' },
      { path: 'pop.hint', label: 'Հուշումը', type: 'text' },
      { path: 'pop.messages.0', label: 'Փուչիկի 1-ին տողը', type: 'text' },
      { path: 'pop.messages.1', label: 'Փուչիկի 2-րդ տողը', type: 'text' },
      { path: 'pop.messages.2', label: 'Փուչիկի 3-րդ տողը', type: 'text' },
      { path: 'pop.messages.3', label: 'Փուչիկի 4-րդ տողը', type: 'text' },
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
    fields: [{ path: 'closing.signature', label: 'Ստորագրություն', type: 'text' }],
  },
]
