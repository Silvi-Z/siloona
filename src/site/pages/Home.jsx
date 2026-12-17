import { Suspense, lazy, useEffect, useRef } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import Reveal from '../Reveal'
import EclipseCard from '../EclipseCard'
import '../home.css'
import '../newYear.css'
import { NEW_YEAR_HOME_IDS, NEW_YEAR_TEXT, isNewYearDesign, newYearActive } from '../newYear'
import { CARD_DESIGNS, WEB_DESIGNS } from '../designCatalog'
import { designTitle } from '../designI18n'
import { formatAmount, useLang, useText } from '../i18n'
import portraitShot from '../invitations/wd-portrait/assets/catalog-thumb.webp'
import cherryShot from '../invitations/wd-cherry/assets/catalog-thumb.webp'
import planetShot from '../invitations/bd-planet/assets/catalog-thumb.webp'

// The «Անհատական դիզայն» request form, loaded only when opened. It opens
// for the #custom-design link, so any page can link straight to it.
const CustomRequestDialog = lazy(() => import('../custom/CustomRequestDialog'))
export const CUSTOM_HASH = '#custom-design'

// Home page — an editorial spread: asymmetric columns, hairlines instead
// of cards, ivory pages interrupted by burgundy, charcoal and pale-rose
// plates. Everything is scoped under .hm (see ../home.css). Texts are in
// TEXT below, one block per language.

/* ------------------------------------------------------------------
   To fill in (each one is hidden or replaced by a neutral wording
   until it's set):
   ------------------------------------------------------------------ */
// TODO: a screen recording of a real invitation (e.g. '/media/hero.mp4' in
// public/) and its first frame as a poster. Until then the hero shows the
// three phones below.
const HERO_VIDEO = null
const HERO_POSTER = null
// TODO: the lowest price of a custom design, in AMD (e.g. 40000). Until
// then the tier says the price is agreed from the idea.
const CUSTOM_FROM = null
// TODO: how long a custom design takes, per language (e.g. { hy: '5–7 աշխատանքային օր', ru: '5–7 рабочих дней', en: '5–7 working days' }).
const CUSTOM_TIME = null
// Real reviews only, never invented: { name, event, text: { hy, ru, en } }.
// The «Կարծիքներ» section appears once there is one.
const REVIEWS = []
// The FAQ answer about invitation languages is true once invitations can be
// ordered in Russian and English (stage 2). Switch on then.
const INVITATION_LANGS_READY = false

// The hero's three phones, each showing one of our real invitations
// (its catalog screenshot) and opening its live preview. Order = paint
// order: back-right, left, front-centre.
const PHONES = [
  { pos: 'back', src: cherryShot, id: 'wd-cherry' },
  { pos: 'left', src: planetShot, id: 'bd-planet' },
  { pos: 'front', src: portraitShot, id: 'wd-portrait' },
]

// «Օրինակներ»: real designs from the catalog, in this order.
const EXAMPLE_IDS = ['wd-rouge', 'wd-mono', 'wd-calla', 'bd-dots', 'gp-balloons', 'bp-blue']

// «Առիթներ»: a catalog category is listed only while at least one design on
// sale belongs to it, so a new category shows up here with its first design.
// Order = the order of t.occasions; 'other' (the whole catalog) stays last.
const LIVE_CATEGORIES = new Set([...WEB_DESIGNS, ...CARD_DESIGNS].filter((d) => d.available !== false).map((d) => d.category))

// Lowest real price of each option across the designs on sale (prices.js).
const onSale = WEB_DESIGNS.filter((d) => d.available !== false)
const lowest = (opt) => {
  const all = onSale.map((d) => d.pricing?.[opt]).filter((v) => v != null)
  return all.length ? Math.min(...all) : null
}
// Prices differ by design: these are the lowest, always shown as «from».
export const DIY_FROM = lowest('diy')
export const ASSISTED_FROM = lowest('assisted')
export const amt = (v) => `${formatAmount(v)} ֏`

// Also read by the prices page (pages/Prices.jsx): tiers, benefits, FAQ.
export const TEXT = {
  hy: {
    eyebrow: 'Թվային հրավիրատոմսեր',
    h1: ['Ամեն տոն', 'սկսվում է', 'հրավերից'],
    lede: 'Անհատական թվային հրավերներ ձեր կարևոր պահերի համար։',
    view: 'Դիտել հրավիրատոմսերը',
    from: (p) => `սկսած ${p}`,
    customLink: 'Ստեղծել անհատական հրավեր',
    stageNote: 'Մեր հրավիրատոմսերից',
    phoneLabel: (t) => `Դիտել «${t}» հրավիրատոմսը`,
    videoLabel: 'Իրական հրավիրատոմսի տեսագրություն',

    occH: 'Յուրաքանչյուր կարևոր պահի համար',
    occasions: { wedding: 'Հարսանիք', birthday: 'Ծննդյան օր', baptism: 'Կնունք', genderReveal: 'Սեռի բացահայտում', corporate: 'Կորպորատիվ միջոցառում', other: 'Այլ միջոցառումներ' },

    exH: 'Մեր դիզայնները',
    exP: 'Բացեք՝ ինչպես կտեսնեն ձեր հյուրերը։',
    exAll: 'Բոլոր հրավիրատոմսերը',

    howH: 'Երեք քայլ մինչև ձեր հրավերը',
    steps: [
      { title: 'Ընտրեք', text: 'Ձեր միջոցառմանն ու ոճին համապատասխան։' },
      { title: 'Լրացրեք', text: 'Անուններ, ամսաթիվ, վայր՝ հենց կայքում։' },
      { title: 'Ուղարկեք', text: 'Ամեն հյուրին՝ հղում իր անունով, պատասխանները՝ մեկ ցուցակում։' },
    ],
    choose: 'Ընտրել հրավիրատոմս',

    prEyebrow: 'Գներ',
    allPrices: 'Բոլոր գները',
    prH: 'Ընտրեք ձեզ հարմար տարբերակը',
    prP: 'Յուրաքանչյուր տարբերակում ստանում եք հրավերի հղումը, որը կարող եք ուղարկել բոլոր հյուրերին։',
    customPrice: 'Գինը՝ ըստ գաղափարի',
    tiers: [
      {
        name: 'Լրացնում եմ ինքս',
        items: ['Ընտրում եք դիզայնը հավաքածուից', 'Անունները, ամսաթիվը, վայրը և տեքստը լրացնում եք ինքներդ՝ կայքում', 'Հղումը ստանում եք վճարումից հետո՝ նույն օրը'],
        cta: 'Ընտրել ձևանմուշ',
      },
      {
        name: 'Պատրաստում է Siloona-ն',
        items: ['Ընտրում եք դիզայնը հավաքածուից', 'Մենք ենք պատրաստում հրավերը ձեր տվյալներով', 'Մանրամասները համաձայնեցնում ենք ձեզ հետ'],
        cta: 'Ընտրել դիզայն',
      },
      {
        name: 'Անհատական դիզայն',
        items: ['Նոր դիզայն՝ ստեղծված հատուկ ձեր միջոցառման համար', 'Կամ ձեր ընտրած դիզայնի փոփոխություն՝ գույներ, կառուցվածք, մանրամասներ', 'Գինն ու ժամկետը համաձայնեցնում ենք հայտից հետո'],
        cta: 'Ներկայացնել հայտ',
      },
    ],
    // the home page's short version of each tier's points (tiers' items stay for the prices page)
    tierPoints: [
      ['Լրացնում եք ինքներդ՝ կայքում', 'Հղումը՝ վճարման օրը'],
      ['Պատրաստում ենք ձեր տվյալներով', 'Մանրամասները համաձայնեցնում ենք ձեզ հետ'],
      ['Նոր դիզայն կամ ընտրածի փոփոխություն', 'Գինն ու ժամկետը՝ հայտից հետո'],
    ],

    // read by the prices page only
    benefits: [
      { title: 'Հարմար խմբագրում', text: 'Տեքստն ու մանրամասները փոխում եք ինքներդ՝ անմիջապես կայքում։' },
      { title: 'Մեկ հղում բոլոր հյուրերին', text: 'Հրավերը հասնում է հյուրերին վայրկյանների ընթացքում՝ առանց տպագրության։' },
      { title: 'Կարևոր մանրամասները մեկ վայրում', text: 'Ամսաթիվը, ժամը և վայրը միշտ հյուրի ձեռքի տակ են։' },
      { title: 'Մասնակցության հաստատում', text: 'Հյուրերը պատասխանում են հենց հրավերից, իսկ դուք տեսնում եք ամբողջ ցուցակը։' },
    ],

    revH: 'Ինչ են ասում մեր հաճախորդները',

    faqEyebrow: 'Հարցեր',
    faqH: 'Հաճախակի տրվող հարցեր',
    faq: [
      { q: 'Որքա՞ն արժե հրավիրատոմսը', a: `«Լրացնում եմ ինքս»՝ սկսած ${amt(DIY_FROM)}․ հրավերը լրացնում եք ինքներդ։ «Պատրաստում է Siloona-ն»՝ սկսած ${amt(ASSISTED_FROM)}․ մենք ենք պատրաստում հրավերը ձեր տվյալներով։ Անհատական դիզայնի գինը կախված է գաղափարից, և այն համաձայնեցնում ենք հայտից հետո։` },
      { q: 'Ինչպե՞ս վճարել', a: 'Պատվերը ուղարկելուց հետո մենք կկապվենք ձեզ հետ նույն օրը և կճշտենք վճարման եղանակը։ Վճարումից հետո կուղարկենք հրավերի հղումը։' },
      { q: 'Կարո՞ղ եմ փոփոխել հրավերը ուղարկելուց հետո', a: 'Այո։ Գրեք մեզ, և մենք կթարմացնենք հրավերը։ Հղումը կմնա նույնը, ուստի հյուրերին նորից ուղարկել պետք չէ։' },
      // { q: 'Որքա՞ն ժամանակ է հղումն ակտիվ', a: 'Հղումը ժամկետային սահմանափակում չունի․ այն գործում է թե՛ միջոցառումից առաջ, թե՛ դրանից հետո։' },
      { q: 'Կարո՞ղ եմ ավելացնել երաժշտություն, լուսանկարներ, քարտեզ', a: 'Քարտեզի հղումը կա բոլոր հրավերներում՝ հյուրը մեկ սեղմումով բացում է ճանապարհը։ Լուսանկարներ կարելի է ավելացնել այն դիզայններում, որոնք դրանք նախատեսում են։ Որոշ դիզայններ ունեն երաժշտություն, որը հյուրը միացնում է մեկ սեղմումով, իսկ մյուսներում այն կարող ենք քննարկել անհատական դիզայնի դեպքում։' },
      { q: 'Հրավերը կարո՞ղ է լինել անգլերեն կամ ռուսերեն', a: 'Այո։ Հրավերը կարող է լինել հայերեն, ռուսերեն կամ անգլերեն․ լեզուն ընտրում եք պատվերի ժամանակ։', langs: true },
      { q: 'Ինչպե՞ս պատվիրել թվային հրավիրատոմս', a: 'Ընտրեք հրավիրատոմսը հավաքածուից, լրացրեք ձեր միջոցառման տվյալները և ձևակերպեք պատվերը կայքում։' },
      { q: 'Կարո՞ղ եմ անհատականացնել հրավիրատոմսը', a: 'Այո։ Անունները, ամսաթիվը, վայրը և տեքստը փոխում եք ինքներդ։ Եթե ուզում եք ավելին, կարող եք պատվիրել ընտրած դիզայնի հարմարեցում կամ ամբողջովին նոր դիզայն։' },
      // Dashboard not shared yet — the answer's second sentence was:
      // «Բոլոր պատասխանները տեսնում եք ձեր անձնական վահանակում։»
      { q: 'Ինչպե՞ս են հյուրերը հաստատում մասնակցությունը', a: 'Հյուրը բացում է հրավերի հղումը և նշում իր պատասխանը։' },
      { q: 'Կարո՞ղ եմ հրավիրատոմսն ուղարկել WhatsApp-ով, Viber-ով կամ Telegram-ով', a: 'Այո։ Հրավիրատոմսը հղում է, ուստի կարող եք ուղարկել այն ցանկացած հավելվածով կամ հաղորդագրությամբ։' },
    ],
    // The home page's FAQ: short answers (faq above stays for the prices page).
    homeFaq: (custom) => [
      { q: 'Որքա՞ն արժե հրավիրատոմսը', a: `«Լրացնում եմ ինքս»՝ սկսած ${amt(DIY_FROM)}, «Պատրաստում է Siloona-ն»՝ սկսած ${amt(ASSISTED_FROM)}։ Անհատական դիզայնի գինը համաձայնեցնում ենք հայտից հետո։` },
      { q: 'Ինչպե՞ս պատվիրել', a: 'Ընտրեք հրավիրատոմսը, լրացրեք տվյալները և ձևակերպեք պատվերը կայքում։' },
      { q: 'Ի՞նչ է լինում պատվերից հետո', a: 'Նույն օրը կկապվենք, կճշտենք վճարումը և կուղարկենք հրավերի հղումը։' },
      { q: 'Որքա՞ն է տևում անհատական դիզայնը', a: custom ? `${custom}։` : 'Ժամկետը համաձայնեցնում ենք պատվերի ժամանակ։' },
      { q: 'Կարո՞ղ եմ անհատականացնել հրավերը', a: 'Այո, անունները, ամսաթիվը, վայրը և տեքստը փոխում եք ինքներդ։ Կարող ենք փոխել նաև գույներն ու կառուցվածքը կամ ստեղծել նոր դիզայն։' },
      { q: 'Կարո՞ղ եմ փոփոխել ուղարկելուց հետո', a: 'Այո, գրեք մեզ։ Հղումը մնում է նույնը։' },
      { q: 'Կարո՞ղ եմ ավելացնել երաժշտություն, լուսանկարներ, քարտեզ', a: 'Քարտեզը կա բոլոր հրավերներում, լուսանկարներն ու երաժշտությունը՝ որոշ դիզայններում։' },
      { q: 'Ինչպե՞ս են հյուրերը հաստատում մասնակցությունը', a: 'Հյուրը բացում է հղումը և նշում իր պատասխանը։' },
      { q: 'Կարո՞ղ եմ ուղարկել WhatsApp-ով, Viber-ով կամ Telegram-ով', a: 'Այո, հրավերը հղում է։ Այն կարող եք ուղարկել ցանկացած հավելվածով։' },
      { q: 'Հրավերը կարո՞ղ է լինել ռուսերեն կամ անգլերեն', a: 'Այո, լեզուն ընտրում եք պատվերի ժամանակ։', langs: true },
    ],

    ctaH: 'Ձեր պատմությունը սկսվում է այստեղ',
    ctaCustom: 'Անհատական դիզայն',
  },

  ru: {
    eyebrow: 'Ателье цифровых приглашений',
    h1: ['Каждый праздник', 'начинается', 'с приглашения'],
    lede: 'Персональные цифровые приглашения для ваших важных моментов.',
    view: 'Смотреть приглашения',
    from: (p) => `от ${p}`,
    customLink: 'Создать индивидуальное приглашение',
    stageNote: 'Из наших приглашений',
    phoneLabel: (t) => `Открыть приглашение «${t}»`,
    videoLabel: 'Запись настоящего приглашения',

    occH: 'Для каждого важного момента',
    occasions: { wedding: 'Свадьба', birthday: 'День рождения', baptism: 'Крестины', genderReveal: 'Гендер-пати', corporate: 'Корпоратив', other: 'Другие события' },

    exH: 'Наши дизайны',
    exP: 'Откройте — такими их увидят ваши гости.',
    exAll: 'Все приглашения',

    howH: 'Три шага до вашего приглашения',
    steps: [
      { title: 'Выберите', text: 'Под ваше событие и стиль.' },
      { title: 'Заполните', text: 'Имена, дата, место — прямо на сайте.' },
      { title: 'Отправьте', text: 'Каждому гостю — ссылка с его именем, ответы — в одном списке.' },
    ],
    choose: 'Выбрать приглашение',

    prEyebrow: 'Цены',
    allPrices: 'Все цены',
    prH: 'Выберите подходящий вариант',
    prP: 'В любом варианте вы получаете ссылку на приглашение, которую можно отправить всем гостям.',
    customPrice: 'Цена — по вашей идее',
    tiers: [
      {
        name: 'Заполню сам(а)',
        items: ['Выбираете дизайн из коллекции', 'Имена, дату, место и текст заполняете сами — прямо на сайте', 'Ссылку получаете после оплаты — в тот же день'],
        cta: 'Выбрать шаблон',
      },
      {
        name: 'Подготовит Siloona',
        items: ['Выбираете дизайн из коллекции', 'Мы готовим приглашение по вашим данным', 'Детали согласуем с вами'],
        cta: 'Выбрать дизайн',
      },
      {
        name: 'Индивидуальный дизайн',
        items: ['Новый дизайн, созданный специально для вашего события', 'Или изменение выбранного дизайна — цвета, структура, детали', 'Цену и срок согласуем после заявки'],
        cta: 'Оставить заявку',
      },
    ],
    tierPoints: [
      ['Заполняете сами — на сайте', 'Ссылка — в день оплаты'],
      ['Готовим по вашим данным', 'Детали согласуем с вами'],
      ['Новый дизайн или изменение выбранного', 'Цена и срок — после заявки'],
    ],

    benefits: [
      { title: 'Удобное редактирование', text: 'Текст и детали вы меняете сами — прямо на сайте.' },
      { title: 'Одна ссылка для всех гостей', text: 'Приглашение доходит до гостей за секунды — без печати.' },
      { title: 'Все важные детали в одном месте', text: 'Дата, время и место всегда под рукой у гостя.' },
      { title: 'Подтверждение участия', text: 'Гости отвечают прямо в приглашении, а вы видите весь список.' },
    ],

    revH: 'Что говорят наши клиенты',

    faqEyebrow: 'Вопросы',
    faqH: 'Частые вопросы',
    faq: [
      { q: 'Сколько стоит приглашение?', a: `«Заполню сам(а)» — от ${amt(DIY_FROM)}, приглашение вы заполняете сами. «Подготовит Siloona» — от ${amt(ASSISTED_FROM)}, мы готовим приглашение по вашим данным. Цена индивидуального дизайна зависит от идеи, её мы согласуем после заявки.` },
      { q: 'Как оплатить?', a: 'После заказа мы свяжемся с вами в тот же день и уточним способ оплаты. После оплаты пришлём ссылку на приглашение.' },
      { q: 'Можно ли изменить приглашение после отправки?', a: 'Да. Напишите нам, и мы обновим приглашение. Ссылка останется прежней, поэтому отправлять её гостям заново не нужно.' },
      // { q: 'Как долго действует ссылка?', a: 'У ссылки нет ограничения по сроку: она работает и до события, и после него.' },
      { q: 'Можно ли добавить музыку, фотографии, карту?', a: 'Ссылка на карту есть во всех приглашениях — гость открывает маршрут одним нажатием. Фотографии можно добавить в дизайнах, где они предусмотрены. В некоторых дизайнах есть музыка, которую гость включает одним нажатием, а для остальных её можно обсудить в индивидуальном дизайне.' },
      { q: 'Может ли приглашение быть на английском или русском?', a: 'Да. Приглашение может быть на армянском, русском или английском — язык вы выбираете при заказе.', langs: true },
      { q: 'Как заказать цифровое приглашение?', a: 'Выберите приглашение в коллекции, заполните данные вашего события и оформите заказ на сайте.' },
      { q: 'Можно ли персонализировать приглашение?', a: 'Да. Имена, дату, место и текст вы меняете сами. Если хочется большего, можно заказать адаптацию выбранного дизайна или полностью новый дизайн.' },
      { q: 'Как гости подтверждают участие?', a: 'Гость открывает ссылку на приглашение и отмечает свой ответ.' },
      { q: 'Можно ли отправить приглашение через WhatsApp, Viber или Telegram?', a: 'Да. Приглашение — это ссылка, поэтому её можно отправить в любом мессенджере или сообщении.' },
    ],
    homeFaq: (custom) => [
      { q: 'Сколько стоит приглашение?', a: `«Заполню сам(а)» — от ${amt(DIY_FROM)}, «Подготовит Siloona» — от ${amt(ASSISTED_FROM)}. Цену индивидуального дизайна согласуем после заявки.` },
      { q: 'Как заказать?', a: 'Выберите приглашение, заполните данные и оформите заказ на сайте.' },
      { q: 'Что происходит после заказа?', a: 'В тот же день свяжемся, уточним оплату и пришлём ссылку на приглашение.' },
      { q: 'Сколько делается индивидуальный дизайн?', a: custom ? `${custom}.` : 'Срок согласуем при заказе.' },
      { q: 'Можно ли персонализировать приглашение?', a: 'Да, имена, дату, место и текст вы меняете сами. Можем изменить и цвета, и структуру или создать новый дизайн.' },
      { q: 'Можно ли изменить после отправки?', a: 'Да, напишите нам. Ссылка останется прежней.' },
      { q: 'Можно ли добавить музыку, фотографии, карту?', a: 'Карта есть во всех приглашениях, фотографии и музыка — в некоторых дизайнах.' },
      { q: 'Как гости подтверждают участие?', a: 'Гость открывает ссылку и отмечает свой ответ.' },
      { q: 'Можно ли отправить через WhatsApp, Viber или Telegram?', a: 'Да, приглашение — это ссылка. Её можно отправить в любом мессенджере.' },
      { q: 'Может ли приглашение быть на русском или английском?', a: 'Да, язык вы выбираете при заказе.', langs: true },
    ],

    ctaH: 'Ваша история начинается здесь',
    ctaCustom: 'Индивидуальный дизайн',
  },

  en: {
    eyebrow: 'A digital invitation atelier',
    h1: ['Every celebration', 'begins', 'with an invitation'],
    lede: 'Personal digital invitations for your important moments.',
    view: 'View invitations',
    from: (p) => `from ${p}`,
    customLink: 'Create a custom invitation',
    stageNote: 'From our invitations',
    phoneLabel: (t) => `Open the “${t}” invitation`,
    videoLabel: 'A recording of a real invitation',

    occH: 'For every meaningful moment',
    occasions: { wedding: 'Wedding', birthday: 'Birthday', baptism: 'Christening', genderReveal: 'Gender reveal', corporate: 'Corporate event', other: 'Other events' },

    exH: 'Our designs',
    exP: 'Open one — just as your guests will see it.',
    exAll: 'All invitations',

    howH: 'Three steps to your invitation',
    steps: [
      { title: 'Choose', text: 'To suit your event and style.' },
      { title: 'Fill in', text: 'Names, date, venue — right on the site.' },
      { title: 'Send', text: 'A link with each guest’s own name, and every reply in one list.' },
    ],
    choose: 'Choose an invitation',

    prEyebrow: 'Prices',
    allPrices: 'All prices',
    prH: 'Choose what suits you',
    prP: 'Every option includes the invitation link you can send to all your guests.',
    customPrice: 'Priced to your idea',
    tiers: [
      {
        name: 'I’ll fill it in myself',
        items: ['Pick a design from the collection', 'Fill in the names, date, venue and text yourself, right on the site', 'Get your link after payment — the same day'],
        cta: 'Choose a template',
      },
      {
        name: 'Siloona prepares it',
        items: ['Pick a design from the collection', 'We prepare the invitation with your details', 'We agree the details with you'],
        cta: 'Choose a design',
      },
      {
        name: 'Custom design',
        items: ['A new design created just for your event', 'Or changes to a design you choose — colours, layout, details', 'We agree the price and timing after your request'],
        cta: 'Send a request',
      },
    ],
    tierPoints: [
      ['You fill it in, on the site', 'Your link the day you pay'],
      ['We prepare it with your details', 'We agree the details with you'],
      ['A new design, or yours changed', 'Price and timing after your request'],
    ],

    benefits: [
      { title: 'Easy editing', text: 'You change the text and details yourself, right on the site.' },
      { title: 'One link for every guest', text: 'Your invitation reaches guests in seconds, with no printing.' },
      { title: 'Key details in one place', text: 'The date, time and venue are always at your guests’ fingertips.' },
      { title: 'Attendance confirmation', text: 'Guests reply right from the invitation, and you see the whole list.' },
    ],

    revH: 'What our clients say',

    faqEyebrow: 'Questions',
    faqH: 'Frequently asked questions',
    faq: [
      { q: 'How much does an invitation cost?', a: `“I’ll fill it in myself” starts at ${amt(DIY_FROM)} — you fill in the invitation yourself. “Siloona prepares it” starts at ${amt(ASSISTED_FROM)} — we prepare the invitation with your details. The price of a custom design depends on the idea; we agree it after your request.` },
      { q: 'How do I pay?', a: 'After you order, we’ll get in touch the same day to agree how you pay. Once paid, we send you the invitation link.' },
      { q: 'Can I change the invitation after sending it?', a: 'Yes. Write to us and we’ll update the invitation. The link stays the same, so there’s no need to send it to your guests again.' },
      // { q: 'How long does the link stay active?', a: 'The link has no time limit: it works before the event and after it.' },
      { q: 'Can I add music, photos or a map?', a: 'Every invitation has a map link, so guests open directions with one tap. Photos can be added in the designs made for them. Some designs have music guests turn on with one tap; for the others, we can discuss it as a custom design.' },
      { q: 'Can the invitation be in English or Russian?', a: 'Yes. The invitation can be in Armenian, Russian or English — you choose the language when you order.', langs: true },
      { q: 'How do I order a digital invitation?', a: 'Choose an invitation from the collection, fill in your event details and place the order on the site.' },
      { q: 'Can I personalize the invitation?', a: 'Yes. You change the names, date, venue and text yourself. If you want more, you can order an adaptation of the chosen design or an entirely new design.' },
      { q: 'How do guests RSVP?', a: 'The guest opens the invitation link and marks their answer.' },
      { q: 'Can I send the invitation via WhatsApp, Viber or Telegram?', a: 'Yes. The invitation is a link, so you can send it through any app or message.' },
    ],
    homeFaq: (custom) => [
      { q: 'How much does an invitation cost?', a: `“I’ll fill it in myself” starts at ${amt(DIY_FROM)}, “Siloona prepares it” at ${amt(ASSISTED_FROM)}. We agree the price of a custom design after your request.` },
      { q: 'How do I order?', a: 'Choose an invitation, fill in your details and place the order on the site.' },
      { q: 'What happens after I order?', a: 'We get in touch the same day, arrange payment and send the invitation link.' },
      { q: 'How long does a custom design take?', a: custom ? `${custom}.` : 'We agree the timing when you order.' },
      { q: 'Can I personalize the invitation?', a: 'Yes, you change the names, date, venue and text yourself. We can also change colours and layout, or create a new design.' },
      { q: 'Can I change it after sending?', a: 'Yes, write to us. The link stays the same.' },
      { q: 'Can I add music, photos or a map?', a: 'Every invitation has a map; photos and music come with some designs.' },
      { q: 'How do guests RSVP?', a: 'The guest opens the link and marks their answer.' },
      { q: 'Can I send it via WhatsApp, Viber or Telegram?', a: 'Yes, the invitation is a link. Send it through any app.' },
      { q: 'Can the invitation be in Russian or English?', a: 'Yes, you choose the language when you order.', langs: true },
    ],

    ctaH: 'Your story starts here',
    ctaCustom: 'Custom design',
  },
}

/* Dashboard section — hidden: customers can't see their guests' answers
   yet (features.js CUSTOMER_DASHBOARD). Shortened to the one benefit it
   gives the invitation; to show it, add hy/ru/en texts to TEXT and put it
   back after «Ինչպես է աշխատում».
const SAMPLE_GUESTS = [
  { name: 'Մարիամ Հակոբյան', n: '2 հոգի', st: 'yes', label: 'Կգա' },
  { name: 'Տիգրան Սարգսյան', n: '4 հոգի', st: 'yes', label: 'Կգա' },
  { name: 'Լիլիթ Պետրոսյան', n: '1 հոգի', st: 'wait', label: 'Սպասվում է' },
  { name: 'Արամ Գրիգորյան', n: '2 հոգի', st: 'no', label: 'Չի գա' },
  { name: 'Նարե Ավետիսյան', n: '3 հոգի', st: 'yes', label: 'Կգա' },
]

<section className="hm-section hm-dash hm-dark" id="rsvp" aria-labelledby="hm-dash-h">
  <div className="hm-wrap">
    <Reveal>
      <p className="hm-eyebrow">Մասնակցության հաստատում</p>
      <h2 className="hm-h2" id="hm-dash-h">Հյուրերի պատասխանները՝ մեկ էջում</h2>
      <p className="hm-dash-lede">Հյուրերը պատասխանում են հենց հրավերից, իսկ դուք մեկ էջում տեսնում եք, թե ով կգա, քանի հոգով, և ումից եք դեռ սպասում պատասխանի։</p>
      <ul className="hm-feat">
        <li>Հյուրերի ցուցակ</li>
        <li>Մասնակցության պատասխաններ</li>
      </ul>
    </Reveal>

    <Reveal className="hm-guest-sheet" role="img" aria-label="Օրինակ. 120 հյուրից 86-ը հաստատել է մասնակցությունը">
      <div className="hm-gs-top">
        <div>
          <p className="hm-serif">Անի և Դավիթ</p>
          <small>12 հունիսի 2027 · Երևան</small>
        </div>
        <span className="hm-sample">Օրինակ</span>
      </div>
      <div className="hm-gs-stats">
        <div><b>86</b><span>Կգա</span></div>
        <div><b>9</b><span>Չի գա</span></div>
        <div><b>25</b><span>Սպասվում է</span></div>
      </div>
      <div className="hm-gs-bar">
        <i style={{ width: '71.7%', background: 'var(--sage)' }} />
        <i style={{ width: '7.5%', background: 'var(--burgundy)' }} />
      </div>
      <ul className="hm-gs-list">
        {SAMPLE_GUESTS.map((g) => (
          <li key={g.name}><span>{g.name}</span><span className="n">{g.n}</span><span className={`hm-st ${g.st}`}>{g.label}</span></li>
        ))}
      </ul>
    </Reveal>
  </div>
</section>
*/

const byId = (id) => WEB_DESIGNS.find((d) => d.id === id && d.available !== false)

export function Arrow() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 12h16M14 6l6 6-6 6" />
    </svg>
  )
}

function Phone({ pos, src, id, t, lang, to }) {
  const d = byId(id)
  if (!d) return null
  return (
    <Link className={`hm-phone hm-phone--${pos}`} to={to(d.previewRoute)} aria-label={t.phoneLabel(designTitle(d, lang))}>
      <span className="hm-bezel">
        <span className="hm-screen">
          <img src={src} alt="" loading="eager" decoding="async" />
          <i className="hm-island" />
          <i className="hm-glare" />
        </span>
      </span>
    </Link>
  )
}

// One phone playing a recording of a real invitation (HERO_VIDEO). With
// reduced motion it holds still on the poster and offers controls.
function VideoPhone({ t }) {
  const reduce = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  return (
    <span className="hm-phone hm-phone--solo">
      <span className="hm-bezel">
        <span className="hm-screen">
          <video
            src={HERO_VIDEO}
            poster={HERO_POSTER || undefined}
            autoPlay={!reduce}
            controls={reduce}
            muted
            loop
            playsInline
            preload="metadata"
            aria-label={t.videoLabel}
          />
          <i className="hm-island" />
        </span>
      </span>
    </span>
  )
}

function HeroStage({ t, lang, to }) {
  return (
    <div className="hm-stage">
      <i className="hm-floor" aria-hidden="true" />
      <i className="hm-arch" aria-hidden="true" />
      <i className="hm-arch-line" aria-hidden="true" />
      <i className="hm-shadow" aria-hidden="true" />
      {HERO_VIDEO
        ? <VideoPhone t={t} />
        : PHONES.map((p) => <Phone key={p.pos} {...p} t={t} lang={lang} to={to} />)}
      <span className="hm-stage-note" aria-hidden="true">{t.stageNote}</span>
    </div>
  )
}

function Faq({ items }) {
  const listRef = useRef(null)
  // One answer open at a time.
  function onToggle(e) {
    if (!e.currentTarget.open) return
    listRef.current?.querySelectorAll('details').forEach((d) => { if (d !== e.currentTarget) d.open = false })
  }
  return (
    <div className="hm-faq-list" ref={listRef}>
      {items.map((f, i) => (
        <details key={f.q} open={i === 0} onToggle={onToggle}>
          <summary>{f.q} <i aria-hidden="true" /></summary>
          <p>{f.a}</p>
        </details>
      ))}
    </div>
  )
}

// Lowest real price among the New Year designs on sale (prices.js).
const NY_FROM = (() => {
  const all = onSale.filter(isNewYearDesign).flatMap((d) => Object.values(d.pricing || {})).filter((v) => v != null)
  return all.length ? Math.min(...all) : null
})()

function NewYearBlock({ lang, to }) {
  const t = NEW_YEAR_TEXT[lang] || NEW_YEAR_TEXT.hy
  const designs = NEW_YEAR_HOME_IDS.map(byId).filter((d) => d && d.available !== false)
  if (!designs.length) return null
  return (
    <section className="hm-section hm-examples hm-newyear" id="new-year" aria-labelledby="hm-ny-h">
      <div className="hm-wrap">
        <Reveal className="hm-sec-head">
          <div>
            <h2 className="hm-h2" id="hm-ny-h">{t.homeH}</h2>
          </div>
          {NY_FROM != null && <p>{t.homeP(amt(NY_FROM))}</p>}
        </Reveal>
        <Reveal as="ul" className="ec-grid ec-grid-4">
          {designs.map((d) => (
            <li key={d.id}>
              <EclipseCard design={d} href={to(d.previewRoute || `/invitations/design/${d.id}`)} />
            </li>
          ))}
        </Reveal>
        <p className="hm-steps-foot hm-ny-more"><Link className="hm-btn hm-btn-solid" to={to('/invitations?category=newyear')}>{t.homeAll} <Arrow /></Link></p>
      </div>
    </section>
  )
}

export default function Home() {
  const location = useLocation()
  const navigate = useNavigate()
  const { lang, to } = useLang()
  const t = useText(TEXT)
  const customOpen = location.hash === CUSTOM_HASH
  const closeCustom = () => navigate({ pathname: location.pathname, search: location.search }, { replace: true })

  // /#prices, /#faq… (from the menu, also from other pages): go to that part.
  // Arriving from another page, the home page opens right there — a smooth
  // scroll from the top would first show the hero, as if the link had just
  // gone to the home page. Already on the home page, it scrolls smoothly.
  const arrived = useRef(false)
  useEffect(() => {
    const first = !arrived.current
    arrived.current = true
    const id = location.hash.slice(1)
    if (!id || location.hash === CUSTOM_HASH) return
    const el = document.getElementById(id)
    if (!el) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    requestAnimationFrame(() => el.scrollIntoView({ behavior: first || reduce ? 'auto' : 'smooth', block: 'start' }))
  }, [location.hash, location.key])

  const examples = EXAMPLE_IDS.map(byId).filter(Boolean)
  const tierPrices = [
    DIY_FROM != null ? t.from(amt(DIY_FROM)) : null,
    ASSISTED_FROM != null ? t.from(amt(ASSISTED_FROM)) : null,
    CUSTOM_FROM != null ? t.from(amt(CUSTOM_FROM)) : t.customPrice,
  ]
  const tierLinks = [to('/invitations'), to('/invitations'), CUSTOM_HASH]
  const faq = t.homeFaq(CUSTOM_TIME?.[lang] || null).filter((f) => !f.langs || INVITATION_LANGS_READY)

  return (
    <main className="hm hm-home">
      {/* Hero */}
      <section className="hm-hero">
        <div className="hm-wrap">
          <div className="hm-hero-text">
            <p className="hm-eyebrow">{t.eyebrow}</p>
            <h1>{t.h1[0]} <span className="hm-nw">{t.h1[1]}</span> <em>{t.h1[2]}</em></h1>
            <div className="hm-lede">
              <p>{t.lede}</p>
            </div>
            <div className="hm-actions">
              <span className="hm-main-cta">
                <Link className="hm-btn hm-btn-solid" to={to('/invitations')}>{t.view} <Arrow /></Link>
                {DIY_FROM != null && <span className="hm-from">{t.from(amt(DIY_FROM))}</span>}
              </span>
              <a className="hm-link" href={CUSTOM_HASH}>{t.customLink}</a>
            </div>
          </div>
          <HeroStage t={t} lang={lang} to={to} />
        </div>
      </section>

      {/* New Year — only while the season lasts (newYear.js) */}
      {newYearActive() && <NewYearBlock lang={lang} to={to} />}

      {/* Occasions */}
      <section className="hm-occasions" aria-labelledby="hm-occ-h">
        <div className="hm-wrap">
          <Reveal>
            <h2 id="hm-occ-h">{t.occH}</h2>
          </Reveal>
          <Reveal as="ul" className="hm-occ-list">
            {Object.entries(t.occasions).filter(([cat]) => cat === 'other' || LIVE_CATEGORIES.has(cat)).map(([cat, label]) => (
              <li key={cat}>
                <Link to={to(cat === 'other' ? '/invitations' : `/invitations?category=${cat}`)}>{label} <Arrow /></Link>
              </li>
            ))}
          </Reveal>
        </div>
      </section>

      {/* Examples — real designs from the catalog */}
      {examples.length > 0 && (
        <section className="hm-section hm-examples" id="examples" aria-labelledby="hm-ex-h">
          <div className="hm-wrap">
            <Reveal className="hm-sec-head">
              <div>
                <h2 className="hm-h2" id="hm-ex-h">{t.exH}</h2>
              </div>
              <p>{t.exP}</p>
            </Reveal>
            {/* the same «Խավարում» card as the catalog; opens the design full screen */}
            <Reveal as="ul" className="ec-grid hm-ex-grid">
              {examples.map((d) => (
                <li key={d.id}>
                  <EclipseCard design={d} href={to(d.previewRoute || `/invitations/design/${d.id}`)} />
                </li>
              ))}
            </Reveal>
            <p className="hm-steps-foot"><Link className="hm-link" to={to('/invitations')}>{t.exAll} <Arrow /></Link></p>
          </div>
        </section>
      )}

      {/* How it works */}
      <section className="hm-section hm-how" id="how" aria-labelledby="hm-how-h">
        <div className="hm-wrap">
          <Reveal className="hm-sec-head">
            <div>
              <h2 className="hm-h2" id="hm-how-h">{t.howH}</h2>
            </div>
          </Reveal>
          <Reveal as="ol" className="hm-steps">
            {t.steps.map((s) => (
              <li key={s.title}><h3>{s.title}</h3><p>{s.text}</p></li>
            ))}
          </Reveal>
          <p className="hm-steps-foot"><Link className="hm-link" to={to('/invitations')}>{t.choose} <Arrow /></Link></p>
        </div>
      </section>

      {/* Prices */}
      <section className="hm-section hm-prices" id="prices" aria-labelledby="hm-pr-h">
        <div className="hm-wrap">
          <Reveal className="hm-sec-head">
            <div>
              <h2 className="hm-h2" id="hm-pr-h">{t.prH}</h2>
            </div>
          </Reveal>
          <Reveal as="ul" className="hm-tiers">
            {t.tiers.map((tier, i) => (
              <li key={tier.name}>
                <h3>{tier.name}</h3>
                {tierPrices[i] && <p className={`hm-tier-price${i === 2 && CUSTOM_FROM == null ? ' soft' : ''}`}>{tierPrices[i]}</p>}
                <ul>{t.tierPoints[i].map((x) => <li key={x}>{x}</li>)}</ul>
                {tierLinks[i].startsWith('#')
                  ? <a className="hm-link" href={tierLinks[i]}>{tier.cta} <Arrow /></a>
                  : <Link className="hm-link" to={tierLinks[i]}>{tier.cta} <Arrow /></Link>}
              </li>
            ))}
          </Reveal>
          <p className="hm-prices-all"><Link className="hm-link" to={to('/prices')}>{t.allPrices} <Arrow /></Link></p>
        </div>
      </section>

      {/* Reviews — only real ones (REVIEWS); hidden while there are none */}
      {REVIEWS.length > 0 && (
        <section className="hm-section hm-reviews" id="reviews" aria-labelledby="hm-rev-h">
          <div className="hm-wrap">
            <Reveal>
              <h2 className="hm-h2" id="hm-rev-h">{t.revH}</h2>
            </Reveal>
            <Reveal as="ul" className="hm-rev-list">
              {REVIEWS.map((r) => (
                <li key={r.name}>
                  <blockquote>{r.text[lang] || r.text.hy}</blockquote>
                  <p className="hm-by">{r.name}{r.event ? ` · ${r.event}` : ''}</p>
                </li>
              ))}
            </Reveal>
          </div>
        </section>
      )}

      {/* FAQ */}
      <section className="hm-section hm-faq" id="faq" aria-labelledby="hm-faq-h">
        <div className="hm-wrap">
          <div>
            <h2 className="hm-h2" id="hm-faq-h">{t.faqH}</h2>
          </div>
          <Faq key={lang} items={faq} />
        </div>
      </section>

      {/* Closing */}
      <section className="hm-section hm-closing hm-dark" aria-labelledby="hm-cta-h">
        <div className="hm-wrap">
          <div>
            <h2 id="hm-cta-h">{t.ctaH}</h2>
          </div>
          <div>
            <div className="hm-actions">
              <Link className="hm-btn hm-btn-solid" to={to('/invitations')}>{t.view} <Arrow /></Link>
              <a className="hm-btn hm-btn-line" href={CUSTOM_HASH}>{t.ctaCustom}</a>
            </div>
          </div>
        </div>
      </section>
      {customOpen && (
        <Suspense fallback={null}>
          <CustomRequestDialog onClose={closeCustom} />
        </Suspense>
      )}
    </main>
  )
}
