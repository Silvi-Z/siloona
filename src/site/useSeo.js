import { useEffect } from 'react'

// <title> (and, when given, the meta description) while a page is open;
// the previous ones come back on leaving. SiteLayout sets the site-wide
// title once per language, so pages without this hook keep that one.
export default function useSeo(title, description) {
  useEffect(() => {
    if (!title) return undefined
    const meta = document.querySelector('meta[name="description"]')
    const before = { title: document.title, description: meta?.getAttribute('content') }
    document.title = title
    if (description) meta?.setAttribute('content', description)
    return () => {
      document.title = before.title
      if (description && meta && before.description != null) meta.setAttribute('content', before.description)
    }
  }, [title, description])
}
