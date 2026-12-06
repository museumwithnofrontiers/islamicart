import { computed } from 'vue'
import { byId, useCollectionTree } from '@museumwnf/viewer-core'
import { withLanguageParam } from './exhibitions.js'

// The Artistic Introduction tree: a purpose marker
// ("artistic-introduction-root") whose one child is the section's real
// root, the parent every theme hangs from (`useCollectionTree`'s own doc
// comment: "the sites that resolve a marker's single child as the real root
// themselves"). The Artistic Introduction is a website of its own now, a
// mini-site (inventory-app#2359): this site links to it, and its package
// keeps of it only what it shows — the introduction's and its themes'
// titles. Where it lives is the package's: the introduction's, a theme's and
// a page's `url` on the mini-site (inventory-app pass 3).
export const artIntroTree = useCollectionTree({ purpose: 'artistic-introduction-root', entity: 'collections' })

// The marker's own single child.
export const artIntroRoot = computed(() => artIntroTree.children(artIntroTree.root.value?.id)[0] ?? null)

const collectionById = byId('collections')

/**
 * The Artistic Introduction's mini-site, in the page language: its home
 * page, or a theme's page by the theme's and the page's numbers (1-based,
 * in the tree's order). Null when it has no mini-site.
 */
export function artIntroHref(language, at = null) {
  const root = artIntroRoot.value
  if (!root) return null
  if (!at) return withLanguageParam(collectionById.value.get(root.id)?.url, language)
  const theme = artIntroTree.children(root.id)[at.theme - 1]
  const page = theme ? artIntroTree.children(theme.id)[at.page - 1] : null
  return withLanguageParam(page ? collectionById.value.get(page.id)?.url : null, language)
}

/** The 1-based position of `id` among its siblings, in the tree's order. */
export function artIntroPosition(parentId, id) {
  return artIntroTree.children(parentId).findIndex((node) => node.id === id) + 1
}
