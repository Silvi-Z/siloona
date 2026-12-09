import { useState } from 'react'
import { useText } from '../i18n'

const TEXT = {
  hy: {
    text: 'Պահեք այս հղումը. այստեղ կտեսնեք հյուրերի պատասխանները և կկառավարեք հրավերը։',
    copy: 'Պատճենել հղումը', copied: 'Պատճենված է ✓', share: 'Ուղարկել ինձ', close: 'Փակել հուշումը',
  },
  ru: {
    text: 'Сохраните эту ссылку: здесь вы увидите ответы гостей и сможете управлять приглашением.',
    copy: 'Скопировать ссылку', copied: 'Скопировано ✓', share: 'Отправить себе', close: 'Закрыть подсказку',
  },
  en: {
    text: 'Keep this link: here you’ll see your guests’ answers and manage the invitation.',
    copy: 'Copy the link', copied: 'Copied ✓', share: 'Send to myself', close: 'Close the tip',
  },
}

// Closing is remembered per order on this device. Storage blocked (private
// mode, etc.): the tip simply shows every time.
const key = (orderId) => `siloona:keep-link-closed:${orderId}`
function wasClosed(orderId) {
  try { return localStorage.getItem(key(orderId)) === '1' } catch { return false }
}
function rememberClosed(orderId) {
  try { localStorage.setItem(key(orderId), '1') } catch { /* storage blocked */ }
}

// «Պահեք այս հղումը» — a quiet line under the order page's title: this
// page's address is the customer's only key to the order, so they can copy
// it or (on phones) share it to themselves.
export default function KeepLinkHint({ orderId }) {
  const t = useText(TEXT)
  const [closed, setClosed] = useState(() => wasClosed(orderId))
  const [copied, setCopied] = useState(false)
  if (closed) return null

  const url = () => window.location.href
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url())
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch { /* clipboard blocked — the link is in the address bar anyway */ }
  }
  const canShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function'
  const share = () => navigator.share({ url: url(), title: document.title }).catch(() => { /* closed by the user */ })
  const close = () => { rememberClosed(orderId); setClosed(true) }

  return (
    <div className="co-keep" role="note">
      <p className="co-keep-text">{t.text}</p>
      <div className="co-keep-actions">
        <button type="button" className="co-keep-btn" onClick={copy} aria-live="polite">{copied ? t.copied : t.copy}</button>
        {canShare && <button type="button" className="co-keep-btn" onClick={share}>{t.share}</button>}
      </div>
      <button type="button" className="co-keep-x" onClick={close} aria-label={t.close}>✕</button>
    </div>
  )
}
