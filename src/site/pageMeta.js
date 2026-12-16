// What a shared link shows (WhatsApp, Telegram, Facebook read the page's
// <meta> tags without running JavaScript): each public page's own title
// and description, per language. vite.config.js writes a copy of
// index.html with these for every page (and for every design's page and
// preview, with the design's own picture, public/og/<id>.jpg). The titles
// follow the pages' own (useSeo); change both together. Plain data.

export const PAGE_META = {
  '/invitations': {
    hy: { title: 'Հրավիրատոմսեր — Siloona', description: 'Թվային հրավիրատոմսեր հարսանիքի, ծննդյան տոնի, կնունքի և այլ միջոցառումների համար։ Ընտրեք դիզայնը և դիտեք այն այնպես, ինչպես կտեսնեն հյուրերը։' },
    ru: { title: 'Приглашения — Siloona', description: 'Цифровые приглашения на свадьбу, день рождения, крестины и другие события. Выберите дизайн и посмотрите его так, как увидят гости.' },
    en: { title: 'Invitations — Siloona', description: 'Digital invitations for weddings, birthdays, christenings and other events. Choose a design and see it the way your guests will.' },
  },
  '/prices': {
    hy: { title: 'Գներ — Siloona', description: 'Siloona-ի թվային հրավիրատոմսերի գները՝ «Լրացնում եմ ինքս», «Պատրաստում է Siloona-ն» և անհատական դիզայն։' },
    ru: { title: 'Цены — Siloona', description: 'Цены на цифровые приглашения Siloona: «Заполню сам(а)», «Подготовит Siloona» и индивидуальный дизайн.' },
    en: { title: 'Prices — Siloona', description: 'Prices for Siloona digital invitations: “I’ll fill it in myself”, “Siloona prepares it” and custom design.' },
  },
  '/about': {
    hy: { title: 'Մեր մասին — Siloona', description: 'Siloona-ն ստեղծում է գեղեցիկ և անհատական թվային հրավիրատոմսեր ձեր կյանքի կարևոր պահերի համար։' },
    ru: { title: 'О нас — Siloona', description: 'Siloona создаёт красивые персональные цифровые приглашения для важных моментов вашей жизни.' },
    en: { title: 'About Siloona', description: 'Siloona creates beautiful, personal digital invitations for the meaningful moments of your life.' },
  },
  '/favors': {
    hy: { title: 'Տարոսիկներ — Siloona', description: 'Ձեռագործ տարոսիկներ հյուրերի համար՝ ձեր տոնի ոճով։ Ուղարկեք հարցում, և կկապվենք Ձեզ հետ։' },
    ru: { title: 'Бонбоньерки — Siloona', description: 'Бонбоньерки ручной работы для гостей — в стиле вашего праздника. Отправьте запрос, и мы свяжемся с Вами.' },
    en: { title: 'Favors — Siloona', description: 'Handmade favors for your guests, in the style of your celebration. Send a request and we’ll get in touch.' },
  },
  '/invitation-cards': {
    hy: { title: 'Հրավերի քարտեր — Siloona', description: 'Տպագիր հրավերի քարտեր Siloona-ից։' },
    ru: { title: 'Пригласительные открытки — Siloona', description: 'Печатные пригласительные открытки от Siloona.' },
    en: { title: 'Invitation cards — Siloona', description: 'Printed invitation cards by Siloona.' },
  },
}

// The legal pages: their titles come from src/site/legal/; this is the description.
export const LEGAL_DESCRIPTION = {
  hy: 'Siloona-ի թվային հրավիրատոմսերի ծառայության պայմանները։',
  ru: 'Условия сервиса цифровых приглашений Siloona.',
  en: 'Terms of the Siloona digital invitation service.',
}

// A design's page and its preview: «Rouge · Հարսանիք · թվային հրավեր — Siloona».
export const DESIGN_WORDS = {
  hy: { digital: 'թվային հրավեր', description: (sample) => `${sample}։ Բացեք և տեսեք՝ ինչպես կտեսնեն Ձեր հյուրերը։` },
  ru: { digital: 'цифровое приглашение', description: (sample) => `${sample}. Откройте и посмотрите, как его увидят гости.` },
  en: { digital: 'digital invitation', description: (sample) => `${sample}. Open it and see it the way your guests will.` },
}

// A guest's invitation (/i/…, api/invitations page meta): «Աննա & Արամ · Հրավեր».
export const INVITATION_WORD = { hy: 'Հրավեր', ru: 'Приглашение', en: 'Invitation' }
export const MONTHS = {
  hy: ['հունվարի', 'փետրվարի', 'մարտի', 'ապրիլի', 'մայիսի', 'հունիսի', 'հուլիսի', 'օգոստոսի', 'սեպտեմբերի', 'հոկտեմբերի', 'նոյեմբերի', 'դեկտեմբերի'],
  ru: ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
}
// '2027-05-16' → «16 մայիսի 2027» / «16 мая 2027» / «16 May 2027»
export function dayText(iso, lang = 'hy') {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || ''))
  if (!m) return ''
  return `${Number(m[3])} ${(MONTHS[lang] || MONTHS.hy)[Number(m[2]) - 1]} ${m[1]}`
}

// Text for an HTML attribute.
export const attrText = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

// The page's <title> and link-preview tags replaced in an index.html.
export function withMeta(html, { title, description, url, image }) {
  const attr = (h, sel, value) => h.replace(new RegExp(`(<meta ${sel} content=")[^"]*(")`, 'g'), `$1${attrText(value)}$2`)
  let out = html.replace(/<title>[^<]*<\/title>/, `<title>${attrText(title)}</title>`)
  out = attr(out, 'name="description"', description)
  out = attr(out, 'property="og:title"', title)
  out = attr(out, 'name="twitter:title"', title)
  out = attr(out, 'property="og:image:alt"', title)
  out = attr(out, 'property="og:description"', description)
  out = attr(out, 'name="twitter:description"', description)
  if (url) out = attr(out, 'property="og:url"', url)
  if (image) { out = attr(out, 'property="og:image"', image); out = attr(out, 'name="twitter:image"', image) }
  return out
}
