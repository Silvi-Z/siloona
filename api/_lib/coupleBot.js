import { createHmac, timingSafeEqual } from 'node:crypto'
import { HttpError } from './http.js'
import { notifyChat } from './notify.js'

// «Ծանուցումներ Telegram-ով»: a couple hears about each new guest answer
// in their own chat with Siloona's bot (the same bot that tells Siloona
// about orders, notify.js). Optional — it needs, besides
// TELEGRAM_BOT_TOKEN:
//   TELEGRAM_BOT_USERNAME    the bot's name, without «@»
//   TELEGRAM_WEBHOOK_SECRET  any long random text; Telegram sends it back
//                            with every update, so nobody else can post
// and the webhook set once (Telegram's setWebhook) to
// https://www.siloona.am/api/orders/status with that secret_token.
// The chats are kept in telegram_chats (supabase/telegram.sql).
//
// Linking: the dashboard asks for its link (POST { action: 'tg_link' }
// with the signed-in customer's token) → t.me/<bot>?start=<account id>_<signature>;
// pressing «Start» sends that to the webhook, which keeps the chat for the
// account. /stop forgets it.

const BOT = () => String(process.env.TELEGRAM_BOT_USERNAME || '').replace(/^@/, '')
export const coupleBotEnabled = () => !!(process.env.TELEGRAM_BOT_TOKEN && BOT() && process.env.TELEGRAM_WEBHOOK_SECRET)

// The account's id (32 hex characters) and a signature only the server can
// make — fits Telegram's 64-character start parameter.
const sign = (hex) => createHmac('sha256', process.env.TELEGRAM_BOT_TOKEN).update(`couple:${hex}`).digest('base64url').slice(0, 16)
export const startParam = (userId) => { const hex = String(userId).replace(/-/g, '').toLowerCase(); return `${hex}_${sign(hex)}` }
export function userFromStart(param) {
  const m = /^([0-9a-f]{32})_([A-Za-z0-9_-]{16})$/.exec(String(param || ''))
  if (!m || !process.env.TELEGRAM_BOT_TOKEN) return null
  const a = Buffer.from(sign(m[1])), b = Buffer.from(m[2])
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null
  const h = m[1]
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`
}

// POST { action: 'tg_link' | 'tg_unlink' } from the dashboard (signed in).
export async function telegramLink(store, user, action) {
  if (!user) throw new HttpError(401, 'unauthorized', 'Մուտք գործեք Ձեր հաշիվ։')
  if (!coupleBotEnabled() || !store.getTelegramChat) return { enabled: false }
  if (action === 'tg_unlink') await store.deleteTelegramChat({ userId: user.id })
  const linked = action === 'tg_unlink' ? false : !!(await store.getTelegramChat(user.id))
  return { enabled: true, linked, url: `https://t.me/${BOT()}?start=${startParam(user.id)}` }
}

// An update from Telegram (the webhook). Always answers 200 — Telegram
// would otherwise send the same update again and again.
export async function telegramUpdate(store, req, update) {
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET
  const given = String(req.headers['x-telegram-bot-api-secret-token'] || '')
  if (!secret || given !== secret) throw new HttpError(403, 'forbidden', 'forbidden')
  const msg = update?.message
  const chatId = msg?.chat?.id
  const text = String(msg?.text || '').trim()
  if (!chatId || msg?.chat?.type !== 'private' || !store.setTelegramChat) return { ok: true }
  const start = /^\/start(?:@\w+)?(?:\s+(\S+))?$/.exec(text)
  if (start) {
    const userId = userFromStart(start[1])
    if (!userId) {
      await notifyChat(chatId, 'Բարև Ձեզ։ Ծանուցումները միացնելու համար բացեք Ձեր վահանակը siloona.am-ում և սեղմեք «Միացնել Telegram-ը»։')
      return { ok: true }
    }
    await store.setTelegramChat(userId, chatId)
    await notifyChat(chatId, 'Պատրաստ է ✓\nԱյստեղ կստանաք հաղորդագրություն, երբ հյուրերը պատասխանեն Ձեր հրավերին։\nԱնջատելու համար գրեք /stop։')
    return { ok: true }
  }
  if (/^\/stop(?:@\w+)?$/.test(text)) {
    await store.deleteTelegramChat({ chatId })
    await notifyChat(chatId, 'Ծանուցումներն անջատված են։ Կրկին միացնելու համար սեղմեք «Միացնել Telegram-ը» Ձեր վահանակում։')
  }
  return { ok: true }
}

// A guest's answer → the couple's chat, if they linked one. Never fails the
// guest's answer (it is already saved).
export async function tellCouple(store, ownerId, { title, name, status, plus, note }) {
  try {
    if (!ownerId || !store.getTelegramChat || !process.env.TELEGRAM_BOT_TOKEN) return false
    const chatId = await store.getTelegramChat(ownerId)
    if (!chatId) return false
    const answer = status === 'confirmed' ? `կգա${plus ? ` (+${plus} ուղեկից)` : ''}` : 'չի գա'
    const lines = [`💌 Նոր պատասխան${title ? ` · ${title}` : ''}`, `${name} — ${answer}`]
    if (note) lines.push(`«${String(note).slice(0, 300)}»`)
    lines.push('', 'Բոլոր պատասխանները՝ https://www.siloona.am/dashboard')
    return await notifyChat(chatId, lines.join('\n'))
  } catch (e) {
    console.error('[coupleBot] not sent:', e.message)
    return false
  }
}
