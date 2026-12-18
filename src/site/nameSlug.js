// Invitation links with the names in them: «Աննա & Արամ» → siloona.am/i/anna-aram-7k2p.
// Shared by the dashboard (data/selectors.js) and the server (api/_lib/orders.js).

const LATIN = {
  ա: 'a', բ: 'b', գ: 'g', դ: 'd', ե: 'e', զ: 'z', է: 'e', ը: 'e', թ: 't', ժ: 'zh', ի: 'i', լ: 'l', խ: 'kh', ծ: 'ts', կ: 'k',
  հ: 'h', ձ: 'dz', ղ: 'gh', ճ: 'ch', մ: 'm', յ: 'y', ն: 'n', շ: 'sh', ո: 'o', չ: 'ch', պ: 'p', ջ: 'j', ռ: 'r', ս: 's', վ: 'v',
  տ: 't', ր: 'r', ց: 'ts', ւ: 'v', փ: 'p', ք: 'k', օ: 'o', ֆ: 'f', և: 'ev',
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'zh', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o',
  п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'kh', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'shch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya',
}

// Any text in Latin letters, words joined by «-»: «Անի & Արամ» → «ani-aram».
export const latinSlug = (s) => [...String(s || '').toLowerCase().replace(/ու/g, 'u')].map((c) => LATIN[c] ?? c).join('')
  .normalize('NFD').replace(/\p{M}/gu, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')

// The start of a paid invitation's link, from the order's names (at most 40
// characters, cut at a whole word). '' when there are no names to use.
export function linkBase(names) {
  const s = latinSlug(names)
  if (s.length <= 40) return s
  const cut = s.slice(0, 41)
  return (cut.includes('-') ? cut.slice(0, cut.lastIndexOf('-')) : cut.slice(0, 40)).replace(/-+$/, '')
}

// What a link set by hand may be: Latin letters, digits and single «-»,
// 3–60 characters, and never the shape of an order code (12 hex) or of an
// event id (uuid), which open other things.
export const LINK_RULE = 'Միայն լատինատառ փոքրատառեր, թվեր և «-», 3–60 նիշ։'
export function isLinkSlug(s) {
  const v = String(s || '')
  return /^[a-z0-9]+(-[a-z0-9]+)*$/.test(v) && v.length >= 3 && v.length <= 60 &&
    !/^[0-9a-f]{12}$/.test(v) && !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(v)
}
