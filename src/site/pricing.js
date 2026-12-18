// Prices aren't finalized yet (see CLAUDE.md — never invent pricing), so
// every design's pricing.diy/assisted starts as null and formats as a
// clear "to be determined" placeholder until real AMD figures are set.
const TBD = { hy: 'Գինը ճշտվում է', ru: 'Цена уточняется', en: 'Price to be confirmed' }

export function formatPrice(v, lang = 'hy') {
  return v == null ? (TBD[lang] || TBD.hy) : `${v.toLocaleString('en-US').replace(/,/g, ' ')} ֏`
}

// «Լրացրեք մեր փոխարեն» — the one choice besides the design's own price:
// Siloona fills the invitation in (option 'assisted', prices.js
// ASSISTED_EXTRA on top). The order forms show it as a checkbox, the
// prices page as a service next to the add-ons.
const ASSISTED_I18N = {
  hy: { name: 'Լրացրեք մեր փոխարեն', text: 'Մենք կլրացնենք հրավերը Ձեր տվյալներով և կուղարկենք ստուգելու։' },
  ru: { name: 'Заполните за нас', text: 'Мы заполним приглашение Вашими данными и пришлём на проверку.' },
  en: { name: 'Fill it in for us', text: 'We fill in the invitation with your details and send it to you to check.' },
}

export function assistedOption(lang = 'hy') {
  return ASSISTED_I18N[lang] || ASSISTED_I18N.hy
}
