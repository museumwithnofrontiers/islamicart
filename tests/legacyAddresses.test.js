import { describe, expect, it } from 'vitest'

import { legacyRoute, openOldAddress } from '../src/legacyAddresses.js'
import { LEGACY_PATHS } from '../src/legacyPaths.js'

const HOST = 'https://islamicart.museumwnf.org'

describe('old islamicart.museumwnf.org addresses (OA2)', () => {
  it('opens an item sheet by its legacy address, in its language', () => {
    const id = LEGACY_PATHS.items['object;isl;pt;mus01_a;21']
    expect(id).toMatch(/^[0-9a-f-]{36}$/)
    expect(legacyRoute(`${HOST}/database_item.php?id=object;ISL;pt;Mus01_A;21;en`, LEGACY_PATHS)).toBe(`/item/${id}?lang=en`)
    expect(legacyRoute(`${HOST}/database_item.php?id=objects;ISL;pt;Mus01_A;21;se`, LEGACY_PATHS)).toBe(`/item/${id}?lang=sv`)
  })

  it('opens a monument and a partner page', () => {
    const monument = Object.entries(LEGACY_PATHS.items).find(([key]) => key.startsWith('monument;'))
    const [, project, country, holder, number] = monument[0].split(';')
    expect(legacyRoute(`${HOST}/database_item.php?id=monument;${project};${country};${holder};${number};fr`, LEGACY_PATHS)).toBe(
      `/item/${monument[1]}?lang=fr`,
    )
    const partner = LEGACY_PATHS.partners['museum;mus01_b;jo']
    expect(legacyRoute(`${HOST}/pm_partner.php?id=Mus01_B;jo&type=museum`, LEGACY_PATHS)).toBe(`/partner/${partner}`)
  })

  it('maps the pages by script name, and names nothing for an unknown record', () => {
    expect(legacyRoute(`${HOST}/hcr_home.php`, LEGACY_PATHS)).toBe('/timeline')
    expect(legacyRoute(`${HOST}/pm_partner_list.php?type=A&x=1`, LEGACY_PATHS)).toBe('/partners/results?type=A')
    expect(legacyRoute(`${HOST}/database_item.php?id=object;ISL;xx;None;1;en`, LEGACY_PATHS)).toBeNull()
  })

  it('moves an old address to its route, and leaves the site itself alone', async () => {
    const state = { pathname: '/islamicart/database_item.php', search: '?id=object;ISL;pt;Mus01_A;21;en', hash: '' }
    let moved = null
    const win = { location: state, history: { state: null, replaceState: (_s, _t, url) => { moved = url } } }
    const config = { legacyHost: 'islamicart.museumwnf.org', origin: 'https://museumwithnofrontiers.github.io/islamicart' }
    await openOldAddress(config, win, async () => LEGACY_PATHS)
    expect(moved).toBe(`/islamicart/#/item/${LEGACY_PATHS.items['object;isl;pt;mus01_a;21']}?lang=en`)
    let loaded = false
    const home = { location: { pathname: '/islamicart/', search: '', hash: '' }, history: win.history }
    expect(await openOldAddress(config, home, async () => { loaded = true; return LEGACY_PATHS })).toBeNull()
    expect(loaded).toBe(false)
  })
})

describe('old search addresses (S1)', () => {
  it("maps legacy database_results.php's form keys onto the global search's", () => {
    expect(
      legacyRoute(`${HOST}/database_results.php?keyword1=bowl&field1=keyword&keyword2=Cairo&field2=location&cond2=or&date_from=901&date_to=1200&searchlanguage=se&exp=on`, LEGACY_PATHS),
    ).toBe('/database?q=bowl&in=keyword&q2=Cairo&in2=location&op2=OR&since=901&until=1200&searchlang=sv&opt=epm')
    expect(legacyRoute(`${HOST}/database.php`, LEGACY_PATHS)).toBe('/database')
  })
})
