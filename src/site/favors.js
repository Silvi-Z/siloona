// «Տարոսիկներ» — ձեռագործ հուշանվերներ հյուրերի համար (/favors էջը)։
//
// ԻՆՉՊԵՍ ԱՎԵԼԱՑՆԵԼ ՆՈՐ ԱՊՐԱՆՔ
// 1. Նկարը դրեք public/favors/ թղթապանակում (տե՛ս public/favors/README.md.
//    4:5 համամասնություն, առնվազն 1200px բարձրություն, webp կամ jpg)։
// 2. FAVORS ցուցակում ավելացրեք մեկ տող՝ ներքևի օրինակների պես.
//      id        լատինատառ, առանց բացատների, եզակի (օր.՝ 'candle-rose')
//      name      անունը 3 լեզվով
//      short     մեկ տող նկարագրություն 3 լեզվով
//      image     նկարի ուղին՝ '/favors/' + ֆայլի անունը
//      price     գինը ֏-ով (թիվ, օր.՝ 2500) կամ null. null-ի դեպքում էջում
//                գրվում է «Գինը՝ ըստ քանակի»
//      priceNote ոչ պարտադիր, օր.՝ { hy: '1 հատի համար', ru: 'за 1 шт.', en: 'per piece' }
//      hidden    true՝ կայքում չի երևում (միայն localhost-ում՝ «Օրինակ» պիտակով),
//                false՝ երևում է բոլորին
// 3. Ներքևի 3 ՕՐԻՆԱԿՆԵՐԸ (hidden: true) կարող եք ջնջել, երբ ավելացնեք իրականը։
//
// Պարզ տվյալներ՝ առանց import-ների. էջը, հարցման ձևը և սերվերը
// (api/_lib/orders.js՝ հարցման մեջ ընտրված ապրանքները ստուգելու համար)
// կարդում են նույն ցուցակը։

export const FAVORS = [
  {
    id: 'example-candle',
    name: { hy: 'Մոմ', ru: 'Свеча', en: 'Candle' },
    short: { hy: 'Օրինակ ապրանք՝ դասավորությունը տեսնելու համար', ru: 'Пример товара — чтобы увидеть раскладку', en: 'An example item, to see the layout' },
    image: '/favors/example-candle.svg',
    price: null,
    hidden: true,
  },
  {
    id: 'example-plaster',
    name: { hy: 'Գիպսե զարդ', ru: 'Гипсовое украшение', en: 'Plaster ornament' },
    short: { hy: 'Օրինակ ապրանք՝ դասավորությունը տեսնելու համար', ru: 'Пример товара — чтобы увидеть раскладку', en: 'An example item, to see the layout' },
    image: '/favors/example-plaster.svg',
    price: null,
    hidden: true,
  },
  {
    id: 'example-box',
    name: { hy: 'Տուփ', ru: 'Коробочка', en: 'Box' },
    short: { hy: 'Օրինակ ապրանք՝ դասավորությունը տեսնելու համար', ru: 'Пример товара — чтобы увидеть раскладку', en: 'An example item, to see the layout' },
    image: '/favors/example-box.svg',
    price: null,
    hidden: true,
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
