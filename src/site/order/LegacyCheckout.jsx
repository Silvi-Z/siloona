import { lazy, Suspense } from 'react'
import { Navigate, useLocation, useParams } from 'react-router-dom'
import { findDesign } from '../designCatalog'
import { useLang } from '../i18n'
import { legacyCheckoutTarget } from './orderFlow'

const Checkout = lazy(() => import('../checkout/Checkout'))

// /checkout/:designId — web designs are ordered in the dialog on their own
// page now, so old links (with ?option=diy | assisted | order) go there
// with the dialog open. Card designs have no such page: they keep the
// checkout page as it was.
export default function LegacyCheckout() {
  const { designId } = useParams()
  const { search } = useLocation()
  const { to } = useLang()
  const target = legacyCheckoutTarget(findDesign(designId), search)
  if (target) return <Navigate to={to(target)} replace />
  return <Suspense fallback={null}><Checkout /></Suspense>
}
