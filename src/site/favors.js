// «Տարոսիկներ» — ձեռագործ հուշանվերներ հյուրերի համար (/favors էջը)։
//
// ԻՆՉՊԵՍ ԱՎԵԼԱՑՆԵԼ ՆՈՐ ԱՊՐԱՆՔ
// 1. Նկարը դրեք public/favors/ թղթապանակում (տե՛ս public/favors/README.md.
//    4:5 համամասնություն, առնվազն 1200px բարձրություն, webp կամ jpg)։
// 2. FAVORS ցուցակում ավելացրեք մեկ տող՝ ներքևի ապրանքների պես.
//      id        լատինատառ, առանց բացատների, եզակի (օր.՝ 'candle-rose')
//      name      անունը 3 լեզվով
//      short     մեկ տող նկարագրություն 3 լեզվով
//      image     նկարի ուղին՝ '/favors/' + ֆայլի անունը
//      price     գինը ֏-ով (թիվ, օր.՝ 2500) կամ null. null-ի դեպքում էջում
//                գրվում է «Գինը՝ ըստ քանակի»
//      priceNote ոչ պարտադիր, օր.՝ { hy: '1 հատի համար', ru: 'за 1 шт.', en: 'per piece' }
//      hidden    true՝ կայքում չի երևում (միայն localhost-ում՝ «Օրինակ» պիտակով),
//                false՝ երևում է բոլորին
// 3. Ապրանքը ժամանակավորապես թաքցնելու համար նշեք hidden: true։
//
// Պարզ տվյալներ՝ առանց import-ների. էջը, հարցման ձևը և սերվերը
// (api/_lib/orders.js՝ հարցման մեջ ընտրված ապրանքները ստուգելու համար)
// կարդում են նույն ցուցակը։

export const FAVORS = [
  // ԳՆԵՐԸ ՆԱԽՆԱԿԱՆ ԵՆ. ստուգեք և փոխեք ըստ ձեր իրական գների։
  {
    id: 'daisy-candle',
    name: { hy: 'Մոմ «Երիցուկ»', ru: 'Свеча «Ромашка»', en: 'Daisy candle' },
    short: { hy: 'Մոմ սպիտակ բաժակում՝ երիցուկով և անվանական պիտակով', ru: 'Свеча в белой чаше с ромашкой и именной биркой', en: 'A candle in a white cup, with a daisy and a name tag' },
    image: '/favors/daisy-candle.webp',
    price: 3500,
    priceNote: { hy: '1 հատի համար', ru: 'за 1 шт.', en: 'per piece' },
    hidden: false,
  },
  {
    id: 'tulip-bouquet',
    name: { hy: 'Կակաչների փունջ', ru: 'Букетик тюльпанов', en: 'Tulip bouquet' },
    short: { hy: 'Սպիտակ կակաչների փոքրիկ փունջ՝ թելով և անվանական պիտակով', ru: 'Маленький букет белых тюльпанов с бечёвкой и именной биркой', en: 'A small bouquet of white tulips, tied with twine and a name tag' },
    image: '/favors/tulip-bouquet.webp',
    price: 2500,
    priceNote: { hy: '1 հատի համար', ru: 'за 1 шт.', en: 'per piece' },
    hidden: false,
  },
  {
    id: 'shell-candle',
    name: { hy: 'Մոմ «Խեցի»', ru: 'Свеча «Ракушка»', en: 'Seashell candle' },
    short: { hy: 'Մոմ սպիտակ խեցու մեջ՝ մարգարիտներով, անուններով և ամսաթվով', ru: 'Свеча в белой ракушке с жемчужинами, именами и датой', en: 'A candle in a white shell, with pearls, names and the date' },
    image: '/favors/shell-candle.webp',
    price: 3000,
    priceNote: { hy: '1 հատի համար', ru: 'за 1 шт.', en: 'per piece' },
    hidden: false,
  },
]

// What the page shows: hidden items only while developing (localhost),
// where they carry an «example» label. `dev` comes from the caller
// (import.meta.env.DEV on the site), so this file stays plain data.
export function visibleFavors(dev = false, list = FAVORS) {
  return list.filter((f) => dev || !f.hidden)
}

export const favorById = (id) => FAVORS.find((f) => f.id === id) || null

// A favors request is stored as an order with this design id and no price,
// like a custom-design request (customRequest.js).
export const FAVORS_REQUEST_ID = 'favors'
