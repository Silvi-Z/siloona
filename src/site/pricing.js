// Prices aren't finalized yet (see CLAUDE.md — never invent pricing), so
// every design's pricing.diy/assisted starts as null and formats as a
// clear "to be determined" placeholder until real AMD figures are set.
const TBD = { hy: 'Գինը ճշտվում է', ru: 'Цена уточняется', en: 'Price to be confirmed' }

export function formatPrice(v, lang = 'hy') {
  return v == null ? (TBD[lang] || TBD.hy) : `${v.toLocaleString('en-US').replace(/,/g, ' ')} ֏`
}

export const PRICE_LABELS = {
  diy: { label: 'Լրացնում եմ ինքս' },
  assisted: { label: 'Պատրաստում է Siloona-ն' },
}

const PRICE_LABELS_I18N = {
  hy: PRICE_LABELS,
  // same names as the checkout (checkout/checkoutApi.js optionInfo)
  ru: { diy: { label: 'Заполню сам(а)' }, assisted: { label: 'Подготовит Siloona' } },
  en: { diy: { label: 'I’ll fill it in myself' }, assisted: { label: 'Siloona prepares it' } },
}

export function priceLabels(lang = 'hy') {
  return PRICE_LABELS_I18N[lang] || PRICE_LABELS
}
