import { buildAddress, byId, parseSiteAddress, useCollectionTree } from '@museumwnf/viewer-core'
import { useData } from './data.js'

// The Exhibitions tree — exhibitions-root → exhibition → theme → page. Each
// exhibition is a website of its own now, a mini-site (inventory-app#2359):
// this site lists them and links to them, and its package keeps of them only
// what it shows — each exhibition's and theme's title, and which items each
// page places, in their order. Where each one lives is the package's: an
// exhibition's, a theme's and a page's `url` on its mini-site, and an item's
// `on_display_in` (inventory-app pass 3, from the exporter's instance files).

const { tr } = useData()

// The whole tree, read by the list and by the old addresses' redirects.
export const exhibitionsTree = useCollectionTree({ purpose: 'exhibitions-root', entity: 'collections' })

const collectionById = byId('collections')

/**
 * A mini-site address in the page language, its first segment (ADR 009), built
 * by viewer-core's builder from the package's address. Null without one.
 */
export function withLanguageParam(url, language) {
  if (!url) return null
  const address = parseSiteAddress(url)
  return buildAddress({ base: address?.base ?? url, path: address?.path ?? '/', lang: language || address?.lang || null })
}

/**
 * An exhibition's mini-site, in the page language: its home page, or one of
 * its pages by the theme's and the page's numbers (1-based, in the tree's
 * order). Null for an exhibition with no mini-site.
 */
export function minisiteHref(exhibitionId, language, at = null) {
  if (!at) return withLanguageParam(collectionById.value.get(exhibitionId)?.url, language)
  const theme = exhibitionsTree.children(exhibitionId)[at.theme - 1]
  const page = theme ? exhibitionsTree.children(theme.id)[at.page - 1] : null
  return withLanguageParam(page ? collectionById.value.get(page.id)?.url : null, language)
}

// What legacy's item sheet listed under "On display in › Exhibitions"
// (modules/database_item.php): every exhibition page that places the item,
// once per exhibition and theme, the first such page, linked there — the
// item's `on_display_in`, each named by its exhibition's and theme's titles.
export function exhibitionLinksForItem(item) {
  return (item?.on_display_in ?? []).map((link) => ({
    exhibitionId: link.exhibition_id,
    url: link.url,
    label: tr('collections', link.exhibition_id).title ?? collectionById.value.get(link.exhibition_id)?.internal_name,
    // Legacy's link read "Exhibition | *Theme*": the theme's title too.
    theme: tr('collections', link.theme_id).title ?? collectionById.value.get(link.theme_id)?.internal_name,
  }))
}
