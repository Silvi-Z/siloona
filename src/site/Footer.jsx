import { Link } from 'react-router-dom'
import { useSession } from '../lib/useSession'
import { CUSTOMER_DASHBOARD } from './features'
import { CONTACTS, opensTab } from './contacts'
import ContactIcon from './ContactIcon'
import { useLang, useText } from './i18n'

const TEXT = {
  hy: {
    motto: 'Ամեն կարևոր պահ ունի իր պատմությունը', invitations: 'Հրավիրատոմսեր',
    cards: 'Հրավերի քարտեր', favors: 'Տարոսիկներ', prices: 'Գներ', about: 'Մեր մասին', login: 'Մուտք', dashboard: 'Վահանակ',
    made: 'Պատրաստված սիրով Հայաստանում',
    legal: 'Իրավական տեղեկատվություն', terms: 'Պայմաններ', privacy: 'Գաղտնիություն', refund: 'Վերադարձ և չեղարկում',
  },
  ru: {
    motto: 'У каждого важного момента своя история', invitations: 'Приглашения',
    cards: 'Пригласительные открытки', favors: 'Бонбоньерки', prices: 'Цены', about: 'О нас', login: 'Вход', dashboard: 'Панель',
    made: 'Сделано с любовью в Армении',
    legal: 'Правовая информация', terms: 'Условия', privacy: 'Конфиденциальность', refund: 'Возврат и отмена',
  },
  en: {
    motto: 'Every meaningful moment has its own story', invitations: 'Invitations',
    cards: 'Invitation cards', favors: 'Favors', prices: 'Prices', about: 'About', login: 'Log in', dashboard: 'Dashboard',
    made: 'Made with love in Armenia',
    legal: 'Legal', terms: 'Terms', privacy: 'Privacy', refund: 'Refunds and cancellation',
  },
}

export default function Footer() {
  const year = new Date().getFullYear()
  const session = useSession()
  const { to } = useLang()
  const t = useText(TEXT)

  return (
    <footer className="site-footer" id="contact">
      <div className="wrap">
        <div className="foot-col">
          <h2>Siloona</h2>
          <span className="serif" style={{ fontSize: 15, color: 'var(--ink)' }}>{t.motto}</span>
        </div>

        {CONTACTS.length > 0 && (
          <div className="foot-col">
            <div className="social-row">
              {CONTACTS.map((x) => (
                <a key={x.id} href={x.href} aria-label={x.name} title={x.name} {...(opensTab(x.href) && { target: '_blank', rel: 'noopener noreferrer' })}><ContactIcon id={x.id} /></a>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="foot-bottom">
        <span>© {year} Siloona</span>
        <nav className="foot-legal" aria-label={t.legal}>
          <Link to={to('/terms')}>{t.terms}</Link>
          <Link to={to('/privacy')}>{t.privacy}</Link>
          <Link to={to('/refund')}>{t.refund}</Link>
        </nav>
        <span>{t.made}</span>
      </div>
    </footer>
  )
}
