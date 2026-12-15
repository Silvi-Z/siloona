import { useText } from '../i18n'
import OrderModal from './OrderModal'
import './orderSection.css'

const TEXT = {
  hy: {
    kicker: 'Siloona',
    title: 'Ցանկանո՞ւմ եք այս հրավերը Ձեր տոնի համար',
    text: 'Լրացրեք հայտը այստեղ՝ վճարել հիմա պետք չէ։ Կկապվենք նույն օրը և կճշտենք մանրամասները։',
  },
  ru: {
    kicker: 'Siloona',
    title: 'Хотите такое приглашение для своего праздника?',
    text: 'Оставьте заявку здесь — платить сейчас не нужно. Мы свяжемся в тот же день и уточним детали.',
  },
  en: {
    kicker: 'Siloona',
    title: 'Would you like this invitation for your celebration?',
    text: 'Send a request right here — no payment now. We’ll get in touch the same day to go over the details.',
  },
}

// The order form under a demo invitation (InvitationPreview): the order
// dialog's own steps, laid into the page, so a visitor who has scrolled to
// the end can order without looking for the button. Visitors' edits to the
// demo go with the request, as from the dialog. Siloona's look, not the
// invitation's: it sits after the invitation, on its own ivory ground.
export default function OrderSection({ design }) {
  const t = useText(TEXT)
  return (
    <section className="ord-sec" aria-labelledby="ord-sec-t">
      <div className="ord-sec-in">
        <p className="ord-sec-k">{t.kicker}</p>
        <h2 className="ord-sec-t" id="ord-sec-t">{t.title}</h2>
        <p className="ord-sec-p">{t.text}</p>
      </div>
      <OrderModal design={design} open inline />
    </section>
  )
}
