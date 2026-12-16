// Catalog wording in Russian and English: design titles (the sample names,
// transliterated), event types and the catalog's category labels. Armenian
// stays in designCatalog.js itself. Plain data, no imports.

const TITLES = {
  'wd-beige': { ru: 'Микаэл и Татев', en: 'Mikayel & Tatev' },
  'wd-green': { ru: 'Наре и Арам', en: 'Nare & Aram' },
  'wd-garden': { ru: 'Наре и Арам', en: 'Nare & Aram' },
  'wd-velvet': { ru: 'Арман и Лилит', en: 'Arman & Lilit' },
  'wd-line': { ru: 'Эрик и Сона', en: 'Erik & Sona' },
  'wd-sketch': { ru: 'Гор и Мариам', en: 'Gor & Mariam' },
  'wd-calla': { ru: 'Рубен и Элен', en: 'Ruben & Elen' },
  'wd-chapter': { ru: 'Артур и Вера', en: 'Artur & Vera' },
  'wd-wildflower': { ru: 'Эрик и Мари', en: 'Erik & Mari' },
  'wd-meadow': { ru: 'Арен и Нане', en: 'Aren & Nane' },
  'wd-mono': { ru: 'Лиана и Айк', en: 'Liana & Hayk' },
  'wd-rouge': { ru: 'Тигран и Ани', en: 'Tigran & Ani' },
  'wd-cherry': { ru: 'Ани и Давид', en: 'Ani & Davit' },
  'wd-portrait': { ru: 'Лилит и Арман', en: 'Lilit & Arman' },
  'wd-chateau': { ru: 'Давид и Мариам', en: 'Davit & Mariam' },
  'wd-sage': { ru: 'Артур и Натали', en: 'Artur & Natali' },
  'wd-grove': { ru: 'Давид и Ани', en: 'Davit & Ani' },
  'wd-linen': { ru: 'Левон и Мариам', en: 'Levon & Mariam' },
  'wd-nur': { ru: 'Анна и Давид', en: 'Anna & Davit' },
  'wd-vow': { ru: 'Анна и Давид', en: 'Anna & David' },
  'wd-sky': { ru: 'Анна и Давид', en: 'Anna & David' },
  'wd-noir': { ru: 'Ален и Милена', en: 'Alen & Milena' },
  'wd-noir-lite': { ru: 'Эдгар и Алиса', en: 'Edgar & Alisa' },
  'bd-animals': { ru: 'Наре 1 год', en: 'Nare turns 1' },
  'bd-planet': { ru: 'Арсену 5 лет', en: 'Arsen turns 5' },
  'bd-balloons': { ru: 'Леону 3 года', en: 'Leon turns 3' },
  'bd-stitch': { ru: 'Софи 2 года', en: 'Sofi turns 2' },
  'bd-cars': { ru: 'Марку 4 года', en: 'Mark turns 4' },
  'bd-build': { ru: 'Айку 2 года', en: 'Hayk turns 2' },
  'bd-castle': { ru: 'Элен 4 года', en: 'Elen turns 4' },
  'bd-dots': { ru: 'Соне 6 лет', en: 'Sona’s 6th birthday' },
  'bd-teddy': { ru: 'Араму 1 год', en: 'Aram’s first birthday' },
  'bd-space': { ru: 'Левону 4 года', en: 'Levon turns 4' },
  'bd-tooth': { ru: 'Первый зубик Милы', en: 'Mila’s first tooth' },
  'bd-rip': { ru: 'RIP 29', en: 'RIP 29' },
  'bd-plush': { ru: 'Бархатный конверт', en: 'Plush envelope' },
  'gp-balloons': { ru: 'Мальчик или девочка?', en: 'Boy or girl?' },
  'gp-stork': { ru: 'Мальчик или девочка? · аист', en: 'Boy or girl? · stork' },
  'gp-bows': { ru: 'Мальчик или девочка? · банты', en: 'Boy or girl? · bows' },
  'gp-tiny': { ru: 'Мальчик или девочка? · пинетки', en: 'Boy or girl? · booties' },
  'ce-garland': { ru: 'Рождественский вечер', en: 'Christmas evening' },
  'ce-pine': { ru: 'Новогодняя вечеринка', en: 'Holiday party' },
  'ce-truck': { ru: 'Маленькая новогодняя вечеринка', en: 'Merry little Christmas party' },
  'ce-toast': { ru: 'Тост за Деда Мороза', en: 'A toast to the Claus' },
  'ce-holly': { ru: 'Новогодний вечер компании', en: 'Company Christmas party' },
  'ce-groovy': { ru: 'Дзинь-дзинь и танцы', en: 'Jingle & mingle' },
  'ce-jingle': { ru: 'Звон и веселье', en: 'Jingle & Mingle · watercolour' },
  'ce-sparkle': { ru: 'Вечер бенгальских огней', en: 'An evening of sparklers' },
  'ce-cozy': { ru: 'Зимний праздник', en: 'A winter celebration' },
  'ce-ornament': { ru: 'Рождественские игрушки', en: 'Christmas ornaments' },
  'ce-bauble': { ru: 'Рождественская бирка', en: 'Christmas gift tag' },
  'bp-blue': { ru: 'Крещение Самвела', en: 'Samvel’s christening' },
  'bp-angel': { ru: 'Крещение Мариам', en: 'Mariam’s christening' },
  'card-mouse': { ru: 'Эрику 1 год', en: 'Erik turns 1' },
}

const TYPES = {
  'Հարսանիք': { ru: 'Свадьба', en: 'Wedding' },
  'Ծննդյան տոն': { ru: 'День рождения', en: 'Birthday' },
  'Ծննդյան տոն (մեծահասակների)': { ru: 'День рождения (для взрослых)', en: 'Birthday (adults)' },
  'Ատամհատիկ': { ru: 'Первый зубик', en: 'First tooth' },
  'Սեռի բացահայտում': { ru: 'Гендер-пати', en: 'Gender reveal' },
  'Կորպորատիվ միջոցառում': { ru: 'Корпоратив', en: 'Corporate event' },
  'Մկրտություն': { ru: 'Крещение', en: 'Christening' },
}

export const CATEGORY_LABELS_I18N = {
  hy: { wedding: 'Հարսանեկան', baptism: 'Մկրտության', birthday: 'Ծննդյան', genderReveal: 'Սեռի բացահայտում', corporate: 'Կորպորատիվ' },
  ru: { wedding: 'Свадебные', baptism: 'Крещение', birthday: 'День рождения', genderReveal: 'Гендер-пати', corporate: 'Корпоративные' },
  en: { wedding: 'Wedding', baptism: 'Christening', birthday: 'Birthday', genderReveal: 'Gender reveal', corporate: 'Corporate' },
}

// A design's name, shown big on its card and page (the code, WEB-WED-11,
// goes under it in small letters): the id after its prefix, capitalised —
// wd-rouge → Rouge, wd-noir-lite → Noir Lite — with a few exceptions.
// Ids, URLs and codes stay as they are.
const NAMES = { 'bd-stitch': 'Ocean', 'bd-cars': 'Racing', 'bd-build': 'Builder', 'bd-rip': 'Drama', 'gp-balloons': 'Reveal' }
export function designName(design) {
  if (NAMES[design.id]) return NAMES[design.id]
  return design.id.split('-').slice(1).map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ') || design.code
}

export function designTitle(design, lang) {
  return (lang !== 'hy' && TITLES[design.id]?.[lang]) || design.title
}
export function designType(design, lang) {
  return (lang !== 'hy' && TYPES[design.type]?.[lang]) || design.type
}
