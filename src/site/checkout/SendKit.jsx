import { useEffect, useMemo, useState } from 'react'
import { useLang, useText } from '../i18n'
import { TEMPLATES, channelLinks, fillTemplate, filterGuests, loadSent, saveSent } from './sendMessages'

const TEXT = {
  hy: {
    eyebrow: 'Ուղարկել հյուրերին', title: 'Յուրաքանչյուրին՝ իր հղումով',
    lead: 'Ընտրեք հյուրին և հավելվածը. հաղորդագրությունը կբացվի արդեն գրված, Դուք միայն սեղմում եք «Ուղարկել»։',
    invite: 'Հրավեր', reminder: 'Հիշեցում', message: 'Հաղորդագրություն', hint: '{name}-ը և {link}-ը ամեն հյուրի համար փոխարինվում են նրա անունով և հղումով։', reset: 'Վերականգնել տեքստը',
    all: 'Բոլորը', unsent: 'Դեռ չուղարկված', noreply: 'Առանց պատասխանի',
    progress: (s, n, r) => `Ուղարկված՝ ${s} / ${n} · պատասխանել են՝ ${r}`,
    yes: 'Գալիս է', no: 'Չի գալիս', sent: 'Ուղարկված', markSent: 'Նշել ուղարկված', unmark: 'Հանել նշումը',
    empty: { all: '', unsent: 'Բոլորին ուղարկել եք։', noreply: 'Բոլոր ուղարկվածները պատասխանել են։' },
    note: '«Ուղարկված» նշումները պահվում են այս սարքում։ Պատասխանները գալիս են հյուրի անհատական հղումից։',
  },
  ru: {
    eyebrow: 'Отправить гостям', title: 'Каждому — его ссылка',
    lead: 'Выберите гостя и приложение: сообщение откроется уже написанным, Вам остаётся нажать «Отправить».',
    invite: 'Приглашение', reminder: 'Напоминание', message: 'Сообщение', hint: '{name} и {link} для каждого гостя заменяются его именем и ссылкой.', reset: 'Вернуть текст',
    all: 'Все', unsent: 'Ещё не отправлено', noreply: 'Без ответа',
    progress: (s, n, r) => `Отправлено: ${s} / ${n} · ответили: ${r}`,
    yes: 'Придёт', no: 'Не придёт', sent: 'Отправлено', markSent: 'Отметить отправленным', unmark: 'Снять отметку',
    empty: { all: '', unsent: 'Вы отправили всем.', noreply: 'Все, кому отправлено, ответили.' },
    note: 'Отметки «Отправлено» хранятся на этом устройстве. Ответы приходят с личной ссылки гостя.',
  },
  en: {
    eyebrow: 'Send to guests', title: 'Each guest, their own link',
    lead: 'Pick a guest and an app: the message opens already written — you just press send.',
    invite: 'Invitation', reminder: 'Reminder', message: 'Message', hint: '{name} and {link} become each guest’s name and link.', reset: 'Reset the text',
    all: 'All', unsent: 'Not sent yet', noreply: 'No reply yet',
    progress: (s, n, r) => `Sent: ${s} / ${n} · replied: ${r}`,
    yes: 'Coming', no: 'Not coming', sent: 'Sent', markSent: 'Mark as sent', unmark: 'Unmark',
    empty: { all: '', unsent: 'You’ve sent to everyone.', noreply: 'Everyone you sent to has replied.' },
    note: '“Sent” marks are kept on this device. Replies come from each guest’s own link.',
  },
}

const CHANNELS = [
  { id: 'whatsapp', label: 'WhatsApp' },
  { id: 'viber', label: 'Viber' },
  { id: 'telegram', label: 'Telegram' },
  { id: 'sms', label: 'SMS', phoneOnly: true },
]

// The send kit under the personal links (CoupleSetup.jsx → GuestsSetup):
// a message per guest, opened in the messenger the couple already uses
// (in Armenia that is Telegram, WhatsApp and Viber, not e-mail), «sent»
// marks, and a reminder for those who haven't replied.
export default function SendKit({ orderId, guests, linkFor }) {
  const { lang } = useLang()
  const t = useText(TEXT)
  const [kind, setKind] = useState('invite')
  const [templates, setTemplates] = useState(() => ({ ...(TEMPLATES[lang] || TEMPLATES.hy) }))
  const [tab, setTab] = useState('all')
  const [sent, setSent] = useState(() => loadSent(orderId))
  useEffect(() => { saveSent(orderId, sent) }, [orderId, sent])

  const counts = useMemo(() => ({
    all: guests.length,
    unsent: filterGuests(guests, sent, 'unsent').length,
    noreply: filterGuests(guests, sent, 'noreply').length,
  }), [guests, sent])
  const replied = guests.filter((g) => g.reply).length
  const shown = filterGuests(guests, sent, tab)
  const mark = (token, on) => setSent((s) => {
    const next = { ...s }
    if (on) next[token] = next[token] || Date.now(); else delete next[token]
    return next
  })
  const pickTab = (id) => { setTab(id); if (id === 'noreply') setKind('reminder'); else if (id === 'unsent') setKind('invite') }

  return (
    <div className="sk" aria-labelledby="sk-h">
      <p className="eyebrow">{t.eyebrow}</p>
      <h3 id="sk-h" className="sk-title">{t.title}</h3>
      <p className="co-hint sk-lead">{t.lead}</p>

      <div className="sk-kind" role="tablist" aria-label={t.message}>
        {['invite', 'reminder'].map((k) => (
          <button key={k} type="button" role="tab" aria-selected={kind === k} className={kind === k ? 'on' : ''} onClick={() => setKind(k)}>{t[k]}</button>
        ))}
      </div>
      <label className="co-field wide">
        <span className="co-label">{t.message}</span>
        <textarea rows={3} value={templates[kind]} onChange={(e) => setTemplates((x) => ({ ...x, [kind]: e.target.value }))} />
      </label>
      <p className="co-hint">
        {t.hint}{' '}
        {templates[kind] !== (TEMPLATES[lang] || TEMPLATES.hy)[kind] && (
          <button type="button" className="sk-reset" onClick={() => setTemplates((x) => ({ ...x, [kind]: (TEMPLATES[lang] || TEMPLATES.hy)[kind] }))}>{t.reset}</button>
        )}
      </p>

      <p className="sk-progress">{t.progress(guests.length - counts.unsent, guests.length, replied)}</p>
      <div className="sk-tabs" role="tablist">
        {['all', 'unsent', 'noreply'].map((id) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} className={tab === id ? 'on' : ''} onClick={() => pickTab(id)}>
            {t[id]} <span className="sk-n">{counts[id]}</span>
          </button>
        ))}
      </div>

      {shown.length === 0 && t.empty[tab] && <p className="co-hint sk-empty">{t.empty[tab]}</p>}
      <ul className="sk-list">
        {shown.map((g) => {
          const link = linkFor(g)
          const links = channelLinks({ text: fillTemplate(templates[kind], { name: g.name, link }), link, phone: g.phone })
          const isSent = !!sent[g.token]
          return (
            <li key={g.token} className={isSent ? 'is-sent' : ''}>
              <div className="sk-who">
                <span className="sk-name">{g.name}</span>
                <span className="sk-status">
                  {g.reply === 'confirmed' && <span className="sk-yes">{t.yes}</span>}
                  {g.reply === 'declined' && <span className="sk-no">{t.no}</span>}
                  {isSent && <span className="sk-sent">✓ {t.sent}</span>}
                </span>
              </div>
              <div className="sk-actions">
                {CHANNELS.filter((c) => !c.phoneOnly || g.phone).map((c) => (
                  <a key={c.id} className={`sk-ch sk-${c.id}`} href={links[c.id]} target={c.id === 'whatsapp' || c.id === 'telegram' ? '_blank' : undefined} rel="noopener noreferrer" onClick={() => mark(g.token, true)}>{c.label}</a>
                ))}
                <button type="button" className="sk-mark" onClick={() => mark(g.token, !isSent)} aria-pressed={isSent}>{isSent ? t.unmark : t.markSent}</button>
              </div>
            </li>
          )
        })}
      </ul>
      <p className="co-hint sk-note">{t.note}</p>
    </div>
  )
}
