// The New Year season on the site: the «Ամանոր» catalog tab (and its look)
// and the home page block. Both disappear after NEW_YEAR_END; from then on
// ?category=newyear opens «Կորպորատիվ».
export const NEW_YEAR_END = Date.parse('2027-01-06T23:59:59+04:00')
export const newYearActive = (now = Date.now()) => now <= NEW_YEAR_END

// every New Year design (they stay in «Կորպորատիվ» as well)
export const isNewYearDesign = (d) => d.id.startsWith('ce-')

export const NEW_YEAR_HOME_IDS = ['ce-bauble', 'ce-sparkle', 'ce-pine', 'ce-cozy']

export const NEW_YEAR_TEXT = {
  hy: {
    tab: 'Ամանոր',
    title: 'Ամանորյա հրավերներ', sub: 'Ընտրեք, լրացրեք և ուղարկեք մեկ հղումով',
    homeH: 'Ամանորն էլ սկսվում է հրավերից', homeP: (p) => `Ամանորյա հրավերներ Ձեր երեկույթի համար՝ սկսած ${p}`,
    homeAll: 'Դիտել ամանորյա հրավերները',
  },
  ru: {
    tab: 'Новый год',
    title: 'Новогодние приглашения', sub: 'Выберите, заполните и отправьте одной ссылкой',
    homeH: 'Новый год тоже начинается с приглашения', homeP: (p) => `Новогодние приглашения для вашего праздника — от ${p}`,
    homeAll: 'Смотреть новогодние приглашения',
  },
  en: {
    tab: 'New Year',
    title: 'New Year invitations', sub: 'Choose, fill in and send with one link',
    homeH: 'New Year starts with an invitation, too', homeP: (p) => `New Year invitations for your party — from ${p}`,
    homeAll: 'See New Year invitations',
  },
}
