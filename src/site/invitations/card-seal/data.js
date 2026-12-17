// All text and the date for the "card-seal" New Year card: a sheet of
// hand-torn paper on deep wine, held by a heart wax seal, with a gold star
// and a dressed tree at its corners. Same approach as card-mouse/data.js,
// so the card is edited in place the same way.
//
// eventDate drives the whole date row: «ՇԱԲԱԹ · 26 ԴԵԿՏԵՄԲԵՐԻ · ԺԱՄԸ 19:00».
export const cardSealDefaultData = {
  // Who invites — the small line under the seal.
  company: '«Նովա» ընկերություն',
  // Latin words in the handwritten face, then the coming year.
  script: 'Happy New Year',
  year: '2027',
  message: 'Սիրով հրավիրում ենք Ձեզ միասին ճանապարհելու հին տարին և դիմավորելու նորը՝ ջերմ մթնոլորտում, լույսերի և երաժշտության ներքո։',
  eventDate: '2026-12-26T19:00:00',
  venue: {
    name: '«Աստղ» սրահ',
    address: 'Երևան, Աբովյան 8',
  },
  // Sections hidden by the host (ids from sections.js); content is kept.
  hidden: {},
}
