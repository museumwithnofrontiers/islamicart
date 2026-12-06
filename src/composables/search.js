import { PROJECTS } from '../dataset.config.js'

// The Database page is the global database search (viewer-layout's
// `StandaloneGlobalDatabaseSearch`, inventory-app ADR 005 point 12; pass 8,
// S1), scoped to this site: Discover Islamic Art's records, legacy's default,
// and Explore Islamic Art Collections' as an opt-in, legacy's "Include
// Explore Islamic Art Collections" (the user's decision, search notes
// 2026-12-05). The label is the site's own text, rendered as HTML.
// A function: dataset.config.js, whose PROJECTS it reads, imports this module.
export function databaseScope() {
  return {
    site: 'islamicart',
    subset: `project_id = "${PROJECTS.discover}"`,
    options: [{ key: 'epm', label: 'islamicart.db.epmOption', filter: `project_id = "${PROJECTS.explore}"` }],
  }
}

// Legacy wrote a language as MWNF did; the search reads ISO 639-1. They
// differ for Swedish (se), Chinese (ch) and Slovenian (sv).
const LANGUAGES = { se: 'sv', ch: 'zh', sv: 'sl' }

// An old search's address, as the new search reads it: this site's former
// results page (`/database/results?q=…&field=…&q2=…&field2=…&op2=…&from=…&to=…&searchlanguage=…&epm=1`)
// and legacy's database_results.php (`keyword1…3`, `field1…3`, `cond2`,
// `cond3`, `date_from`, `date_to`, `searchlanguage`, `exp`). The fields keep
// their names (keyword, name, location…); the rest of the query is dropped.
export function databaseQuery(old = {}) {
  const value = (...keys) => {
    for (const key of keys) {
      const v = old[key]
      const text = Array.isArray(v) ? v[0] : v
      if (text != null && String(text).trim() !== '') return String(text)
    }
    return null
  }
  const query = {}
  const set = (key, v) => {
    if (v != null) query[key] = v
  }
  set('q', value('q', 'keyword1'))
  set('in', value('field', 'field1'))
  for (const n of [2, 3]) {
    set(`q${n}`, value(`q${n}`, `keyword${n}`))
    set(`in${n}`, value(`field${n}`))
    const op = value(`op${n}`, `cond${n}`)
    set(`op${n}`, op ? op.toUpperCase() : null)
  }
  set('since', value('from', 'date_from'))
  set('until', value('to', 'date_to'))
  const language = value('searchlanguage')
  if (language && /^[a-z]{2}$/i.test(language)) query.searchlang = LANGUAGES[language.toLowerCase()] ?? language.toLowerCase()
  if (value('epm') === '1' || value('exp') != null) query.opt = 'epm'
  set('lang', value('lang'))
  return query
}
