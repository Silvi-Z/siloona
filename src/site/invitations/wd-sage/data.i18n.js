import { wdSageDefaultData } from './data'

// wd-sage's demo content in Russian and English — the same shape as
// data.js, plus `lang` (see invitationDefaults.js INVITATION_DEFAULTS_I18N).
// Names are the Armenian ones, transliterated.
export const wdSageRu = {
  ...wdSageDefaultData,
  lang: 'ru',
  couple: { first: 'Артур', second: 'Натали' },
  greeting: { general: 'Дорогие гости!', personal: 'Для вас, {name}!' },
  message: 'Мы будем счастливы разделить с вами день, наполненный любовью, теплом и радостными моментами. С нетерпением ждём вас, чтобы вместе создать воспоминания, которые останутся с нами навсегда.',
  scheduleTitle: 'Программа дня',
  schedule: [
    { time: '15:00', label: 'Сбор гостей' },
    { time: '16:00', label: 'Церемония' },
    { time: '17:00', label: 'Праздничный ужин' },
    { time: '21:00', label: 'Торт и танцы' },
  ],
  dressCode: { ...wdSageDefaultData.dressCode, title: 'Дресскод', text: 'Нам будет приятно, если ваши образы поддержат атмосферу нашего дня.' },
  details: {
    title: 'Детали',
    text: 'Пожалуйста, подтвердите своё присутствие до 20 мая, чтобы мы могли спланировать всё наилучшим образом. По всем вопросам вы можете обращаться к жениху и невесте.',
  },
  venue: {
    ...wdSageDefaultData.venue,
    title: 'Место торжества',
    lead: 'Сбор гостей состоится',
    name: 'в загородной усадьбе «Белые сады»',
    address: 'Ереван, Аштаракское шоссе',
    button: 'посмотреть карту',
  },
  rsvp: {
    ...wdSageDefaultData.rsvp,
    title: 'Вы придёте?',
    intro: 'Пожалуйста, ответьте до 20 мая.',
    nameLabel: 'Имя и фамилия',
    yes: 'Да, приду',
    no: 'К сожалению, нет',
    guestsLabel: 'Сколько вас будет?',
    wishLabel: 'Ваше пожелание нам (необязательно)',
    button: 'Отправить',
    thanksYes: 'Спасибо, {name}! С любовью ждём вас.',
    thanksNo: 'Спасибо, {name}! Будем скучать.',
    nameError: 'Пожалуйста, укажите ваше имя.',
  },
  closing: { line: 'С любовью ждём вас' },
}

export const wdSageEn = {
  ...wdSageDefaultData,
  lang: 'en',
  couple: { first: 'Artur', second: 'Natali' },
  greeting: { general: 'Dear guests!', personal: 'Dear {name}!' },
  message: 'We would be so happy to share with you a day full of love, warmth and joyful moments. We can’t wait to see you and create memories together that will stay with us forever.',
  scheduleTitle: 'The day’s programme',
  schedule: [
    { time: '15:00', label: 'Guests arrive' },
    { time: '16:00', label: 'Ceremony' },
    { time: '17:00', label: 'Dinner' },
    { time: '21:00', label: 'Cake and dancing' },
  ],
  dressCode: { ...wdSageDefaultData.dressCode, title: 'Dress code', text: 'We would love your outfits to share the mood of our day.' },
  details: {
    title: 'Details',
    text: 'Please confirm your attendance by 20 May so we can plan everything as well as possible. For any questions, feel free to contact the bride and groom.',
  },
  venue: {
    ...wdSageDefaultData.venue,
    title: 'The venue',
    lead: 'Guests gather at',
    name: 'the White Gardens country estate',
    address: 'Yerevan, Ashtarak highway',
    button: 'see the map',
  },
  rsvp: {
    ...wdSageDefaultData.rsvp,
    title: 'Will you come?',
    intro: 'Please reply by 20 May.',
    nameLabel: 'Full name',
    yes: 'Joyfully accept',
    no: 'Regretfully decline',
    guestsLabel: 'How many of you?',
    wishLabel: 'Your wishes for us (optional)',
    button: 'Send',
    thanksYes: 'Thank you, {name}! We look forward to celebrating with you.',
    thanksNo: 'Thank you, {name}! We will miss you.',
    nameError: 'Please enter your name.',
  },
  closing: { line: 'With love, we await you' },
}
