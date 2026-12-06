// Legacy islamicart.museumwnf.org's addresses, from this site's own fixed list
// (inventory-app pass 8, OA2), not from viewer-core's shared table: an item
// sheet (database_item.php?id=<object|monument>;<project>;<country>;<holder>;<number>;<language>,
// legacy's most-linked page), a partner page (pm_partner.php?id=<partner>;<country>&type=…)
// from src/legacyPaths.js, and the pages below by their script name. The
// exhibitions and the Artistic Introduction are mini-sites of their own.
import { databaseQuery } from './composables/search.js'
const PAGES = {
  '/': '/', '/index.php': '/',
  '/database.php': '/database',
  '/partners.php': '/partners', '/pm_partner_list.php': '/partners/results', '/pm_partner_list_eiac.php': '/partners/explore',
  '/pc_entrance.php': '/permanent-collection', '/pclist_all.php': '/permanent-collection/results',
  '/hcr_home.php': '/timeline', '/dynasties': '/dynasties', '/dynasties/': '/dynasties',
  '/isl_missionstatement.php': '/mission-statement', '/recommendedlinks.php': '/recommended-links',
  '/atrium_sponsor_detail.php': '/sponsors', '/glossarysearch.php': '/glossary-spelling',
  '/exhibitions/isl': '/exhibitions', '/exhibitions/isl/': '/exhibitions', '/exhibitions/isl/index.php': '/exhibitions',
}
// The query keys a page's new route reads as legacy's did.
const KEPT_QUERY = { '/partners/results': ['type'] }

// Legacy wrote a language as MWNF did; the site offers ISO 639-1. They differ
// for Swedish (se), Chinese (ch) and Slovenian (sv).
const LANGUAGES = { se: 'sv', ch: 'zh', sv: 'sl' }
function language(code) {
  if (!/^[a-z]{2}$/i.test(code ?? '')) return null
  const lang = code.toLowerCase()
  return LANGUAGES[lang] ?? lang
}

/** The route a legacy address (a URL on the legacy host) names, or null; `paths` is src/legacyPaths.js's list. */
export function legacyRoute(href, paths) {
  let url
  try {
    url = new URL(href)
  } catch {
    return null
  }
  const script = decodeURIComponent(url.pathname).trim().toLowerCase() || '/'
  const id = (url.searchParams.get('id') ?? '').split(';').map((part) => part.trim().toLowerCase())
  if (script === '/database_item.php') {
    const [kind, project, country, holder, number, lang] = id
    const item = paths.items[`${kind.replace(/s$/, '')};${project};${country};${holder};${number}`]
    if (!item) return null
    const code = language(lang)
    return `/item/${item}${code ? `?lang=${code}` : ''}`
  }
  if (script === '/pm_partner.php') {
    const [partner, country] = id
    const kind = (url.searchParams.get('type') ?? 'museum').toLowerCase()
    const record = paths.partners[`${kind};${partner};${country}`]
    return record ? `/partner/${record}` : null
  }
  if (script === '/database_results.php') {
    const query = Object.entries(databaseQuery(Object.fromEntries(url.searchParams)))
      .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
      .join('&')
    return `/database${query ? `?${query}` : ''}`
  }
  const route = PAGES[script]
  if (!route) return null
  const keep = (KEPT_QUERY[route] ?? []).filter((key) => url.searchParams.has(key))
  return keep.length ? `${route}?${keep.map((key) => `${key}=${encodeURIComponent(url.searchParams.get(key))}`).join('&')}` : route
}

/**
 * Once the legacy host points at this site, an old link reaches the build's
 * 404 page, which is the site: before the router starts, the address becomes
 * `<base>#<route>`. An address that names nothing goes to the not-found page.
 * Does nothing without `legacyHost`, on the site's home, or when the address
 * already has a route. Resolves to the address it moved to, or null. The
 * list loads only then, so a visit to the site itself never fetches it.
 */
export async function openOldAddress(
  { legacyHost, origin } = {},
  win = typeof window === 'undefined' ? undefined : window,
  loadPaths = () => import('./legacyPaths.js').then((m) => m.LEGACY_PATHS),
) {
  if (!legacyHost || !win?.location || !win.history?.replaceState) return null
  const { pathname, search, hash } = win.location
  if (hash && hash !== '#' && hash !== '#/') return null
  let base = '/'
  try {
    base = new URL(origin).pathname.replace(/\/?$/, '/')
  } catch {
    // No origin: the site is served at the root.
  }
  if (!pathname.startsWith(base)) return null
  const rest = `/${pathname.slice(base.length)}`
  if (rest === '/' || rest === '/index.html' || rest === '/404.html') return null
  const route = legacyRoute(`https://${legacyHost}${rest}${search}`, await loadPaths()) ?? rest
  const target = `${base}#${route}`
  win.history.replaceState(win.history.state, '', target)
  return target
}
