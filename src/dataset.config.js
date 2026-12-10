import { isUuid, languageLabels, mwnfLinks, offeredLanguages, removeEndingPoint, sectionMeta, shortId, useDataPackage } from '@museumwnf/viewer-core'
import { DATABASE_QUERY_REFS, mwnfSocialLinks } from '@museumwnf/viewer-layout'
import { StandaloneShell } from '@museumwnf/viewer-layout/standalone'
import homeItems from './home-items.json'
import { namesCountry } from './composables/sheet.js'
import { databaseQuery } from './composables/search.js'

// The chrome is legacy's own pictures, kept in this repository under
// theme/assets/ (decision D7; theme/assets/legacy/SOURCES.json names where
// each one was taken from), handed to the layout as one map that Vite builds
// and fingerprints. The config below names a file by its path under
// theme/assets/.
const chrome = import.meta.glob('../theme/assets/**/*.{jpg,jpeg,png,gif,svg}', {
  eager: true, query: '?url', import: 'default',
})

// The whole declaration of this website. Before it mounts, the website reads
// nothing from its package but the manifest: the languages it offers, their
// labels and its name come from `manifest.site`, and every record is loaded
// by the route that reads it.

const { manifest } = useDataPackage()

// Legacy's language select, in its order: the four languages its pages are
// written in (decision of 2026-10-20, inventory-app#2233), kept where the
// package declares them and the items carry them. An item sheet may offer
// more — whatever languages the record itself carries — from its own band,
// without touching the site language.
export const SITE_LANGUAGES = ['en', 'es', 'fr', 'ar']
const languages = offeredLanguages({ declared: SITE_LANGUAGES })

// A route says what section it is (kebab-case, matching the nav entry
// below), and the shell reads it through viewer-core's `useSection()`
// for the active menu entry — never derived from the path. This site has no
// chrome entities every page loads regardless of section, so `sectionMeta()`
// is called with none.
const meta = sectionMeta()

// ADR 009: the records a route names, and the entity each is found in. A
// collection is named by its title.
const ITEM_REF = { id: 'items' }
const PARTNER_REF = { id: 'partners' }
const DYNASTY_REF = { id: 'dynasties' }
const COLLECTION = { entity: 'collections', name: 'title' }
const EXHIBITION_REFS = { exhibitionId: COLLECTION, themeId: COLLECTION }

// An address ADR 009 renamed: shared and bookmarked, it redirects, with its
// parameters and query.
const renamed = (path, name) => ({ path, redirect: (to) => ({ name, params: to.params, query: to.query, hash: to.hash }) })

export default {
  // The dataset package this website renders. Must match the alias in
  // vite.config.js and the dependency in package.json.
  datasetPackage: '@museumwnf/islamicart-data',

  siteName: manifest.site?.names?.en ?? 'Islamic Art',

  // The absolute origin this build is deployed at, base path included, no
  // trailing slash — read by `sourceUrl()` for the citation permalink under
  // a sheet and by the footer's terms link. This is the GitHub Pages address
  // (org.github.io/<repo>) until the domain is decided; the base path here
  // is the same one `vite.config.js`'s `base` resolves to for this repo
  // (`BASE_PATH`, set by the deploy workflow from the repo name), so the two
  // must be kept in step if the site ever moves off GitHub Pages.
  site: {
    origin: 'https://museumwithnofrontiers.github.io/islamicart',
  },

  // The legacy host this site replaces: once islamicart.museumwnf.org points
  // here, an old address (`/database_item.php?id=object;ISL;…`,
  // `/pm_partner.php?id=…`) opens the page it names, from this site's own
  // fixed list (src/legacyPaths.js, regenerated with
  // scripts/legacy-paths.mjs; src/legacyAddresses.js, opened in main.js),
  // with the build's 404 page from vite.config.js. Until then it does
  // nothing. (Read from its address: a bare `a.b.c` string reads as a text
  // key to the texts check.)
  oldAddresses: {
    legacyHost: new URL('https://islamicart.museumwnf.org').host,
    origin: 'https://museumwithnofrontiers.github.io/islamicart',
  },

  // All pages are website-specific views (below) — no generic entity pages.
  features: {
    entities: [],
    // "Add to My Collection" under the item sheet's pictures (inventory-app #2427).
    myCollection: true,
  },

  languages,

  // viewer-layout's standalone family shell: legacy Discover Islamic Art's
  // chrome (index.php, includes/header_bottom.php), read from `standalone`
  // below. Every text in this file is an entry of locales/, extracted from
  // legacy by inventory-app's `scripts/site-i18n` (`extract:standalone`).
  shell: StandaloneShell,

  chrome,

  standalone: {
    // The logo links to the MWNF portal, as legacy's did. Legacy served one
    // file per language, all four byte for byte the same.
    logo: {
      src: 'legacy/logo_isl_en.png',
      alt: 'islamicart.identity.title',
      href: mwnfLinks.portal,
      print: { en: 'legacy/logo_print.gif', fr: 'legacy/logo_print_fr.gif' },
    },
    heading: 'islamicart.identity.heading',
    headerLinks: [
      { label: 'islamicart.nav.portal', href: mwnfLinks.portal },
      { label: 'islamicart.nav.home', to: { name: 'home' }, on: 'inner' },
    ],
    banner: { home: 'legacy/banner.jpg', inner: 'legacy/banner_inside.jpg' },
    // Explore Islamic Art Collections' partner list titles its band in
    // italics (pm_partner_list_eiac.php's EIAC_page_head).
    areas: { eiac: { class: 'islamicart-eiac-area' } },
    copyright: 'islamicart.footer.copyright',
    // "Discover Islamic Art was set up with the support of:", the European
    // Union (its logo opens legacy's explanation) and the Gulbenkian
    // Foundation; "Explore Islamic Art Collections — Arabic version", Barakat.
    sponsors: {
      on: 'home',
      columns: [
        { width: 3, lead: 'islamicart.sponsors.supportHead', text: 'islamicart.sponsors.supportText' },
        {
          width: 4,
          logos: [
            { src: 'legacy/euromed.jpg', alt: 'islamicart.sponsors.supportHead', note: 'islamicart.sponsors.europeanUnion' },
            { src: 'legacy/Calouste.png', href: 'http://www.gulbenkian.pt' },
          ],
        },
        { width: 3, lead: 'islamicart.sponsors.exploreHead', text: 'islamicart.sponsors.exploreText', break: true },
        { width: 2, logos: [{ src: 'legacy/barakat.png', href: 'https://barakat.org/' }] },
      ],
    },
    // The home page's two columns (diaTemplates/leftLink.php, randomText.php):
    // the side links, and the item of the day from legacy's own list.
    home: {
      links: [
        { label: 'islamicart.home.recommendedLinks', to: { name: 'recommended-links' } },
        { label: 'islamicart.home.credits', href: mwnfLinks.credits },
        { label: 'islamicart.home.missionStatement', to: { name: 'mission-statement' } },
        {
          label: 'islamicart.home.explore',
          prefix: 'islamicart.home.visit',
          italic: true,
          title: 'islamicart.home.exploreTooltip',
          // Legacy's pm_partner_list_eiac.php?type=museum: the museums of
          // PROJECTS.explore (declared below, after this object is built):
          // the manifest's second project.
          to: { name: 'partners-results', query: { type: 'museum', project: projectParam(manifest.projectIds?.[1]) } },
          gap: true,
        },
      ],
      highlight: {
        // Legacy's home_items_img.txt, in its order, as the items' inventory
        // ids (src/home-items.json): one a day by the day of the year.
        list: homeItems,
        heading: 'islamicart.home.highlight',
        alsoKnownAs: 'islamicart.home.alsoKnownAs',
        action: 'islamicart.home.viewDescription',
        route: 'item',
        // The picture of the day: one of the package's own pictures, by the
        // day of the year (user decision D-1′, inventory-app pass 6), in place
        // of legacy's own cycle of 171 picture files.
        pictures: 'inventory',
        // Legacy's place line (diaTemplates/randomText.php), as the item
        // sheet's: the location and the province without their ending
        // period, then the country, left out where the sheet leaves it out.
        place: (record, text, country) =>
          [text.location, text.province]
            .map((part) => removeEndingPoint(part ?? ''))
            .concat(namesCountry(record) ? country : '')
            .filter(Boolean)
            .join(', '),
      },
    },
  },

  // The menu, in legacy's order (includes/header_bottom.php): each label an
  // entry name, the entry whose `section` matches the route's `meta.section`
  // marked active. My Collection leaves for the portal, as legacy's did. It
  // sits under the home page's picture, and above every other page's band.
  navigation: {
    languages: languageLabels(languages),
    links: [
      { section: 'permanent-collection', label: 'islamicart.nav.permanentCollection', to: { name: 'permanent-collection' } },
      { section: 'database', label: 'islamicart.nav.database', to: { name: 'database' } },
      { section: 'exhibitions', label: 'islamicart.nav.exhibitions', to: { name: 'exhibitions' } },
      { section: 'artistic-introduction', label: 'islamicart.nav.artisticIntroduction', to: { name: 'artistic-introduction' } },
      { section: 'partners', label: 'islamicart.nav.partners', to: { name: 'partners' } },
      { section: 'timeline', label: 'islamicart.nav.timeline', to: { name: 'timeline' } },
      { section: 'dynasties', label: 'islamicart.nav.dynasties', to: { name: 'dynasties' } },
      { label: 'islamicart.nav.myCollection', href: mwnfLinks.myCollection, external: true },
    ],
    placement: ({ section }) => (section === 'home' ? 'after-banner' : 'before-banner'),
    // Legacy's footer icons: YouTube, X, Facebook, Instagram, Weibo, LinkedIn.
    socialLinks: mwnfSocialLinks,
    // The footer (includes/footer.php), in its order; the copyright line and
    // the year follow (`standalone.copyright`).
    footerLinks: [
      { label: 'islamicart.footer.aboutMwnf', href: mwnfLinks.about },
      { label: 'islamicart.footer.contact', href: mwnfLinks.contact },
      { label: 'islamicart.footer.legalNotice', href: mwnfLinks.legalNotice },
      { label: 'islamicart.footer.credits', href: mwnfLinks.credits },
      { label: 'islamicart.footer.languagePolicy', href: 'https://www.museumwnf.org/about/language-policy' },
      { label: 'islamicart.footer.cookies', href: mwnfLinks.cookies, external: true },
    ],
    // The title on each section's band (legacy's SectionTitle() per page).
    sectionTitles: {
      'permanent-collection': 'islamicart.section.permanentCollection',
      database: 'islamicart.section.database',
      exhibitions: 'islamicart.nav.exhibitions',
      'artistic-introduction': 'islamicart.nav.artisticIntroduction',
      partners: 'islamicart.section.partners',
      eiac: 'islamicart.section.eiac',
      timeline: 'islamicart.nav.timeline',
      dynasties: 'islamicart.dynasties.title',
      'mission-statement': 'islamicart.missionStatement.title',
      'recommended-links': 'islamicart.home.recommendedLinks',
      sponsors: 'islamicart.sponsors.title',
    },
  },

  // The route map (inventory-app ADR 009): every route named, a record by
  // its reference (`meta.refs`: `<slug>-<short id>`; the router finds it and
  // hands the view its full UUID), the page and every filter in the query. Each route declares
  // the entities its view reads, so the router loads them before the view is
  // created and no page renders against records that are not there yet.
  //
  // The 'home' name replaces viewer-core's generic home route.
  extraViews: [
    {
      path: '/',
      name: 'home',
      component: () => import('@museumwnf/viewer-layout/standalone').then((family) => family.StandaloneHome),
      meta: meta('home', 'items', 'countries'),
    },
    {
      // isl_missionstatement.php: legacy's text, then "→ Discover Islamic
      // Art" to the Permanent Collection, and Print.
      path: '/mission-statement',
      name: 'mission-statement',
      component: () => import('./views/MissionStatement.vue'),
      meta: meta('mission-statement'),
    },
    {
      // Islamic Dynasties (legacy's /dynasties/ client): the start page with
      // the picker, a dynasty's profile, and its objects or monuments. The
      // client had a frame of its own (src/dynasties/DynastiesFrame.vue): the
      // shell leaves these pages bare and each draws in that frame.
      path: '/dynasties',
      name: 'dynasties',
      component: () => import('./views/DynastiesEntrance.vue'),
      meta: { ...meta('dynasties', 'dynasties'), bare: true },
    },
    {
      path: '/dynasty/:id',
      name: 'dynasty',
      component: () => import('./views/DynastyProfile.vue'),
      props: (route) => ({ id: decodeURIComponent(route.params.id) }),
      meta: { ...meta('dynasties', 'dynasties', 'items', 'collections', 'glossary'), bare: true, refs: DYNASTY_REF },
    },
    {
      path: '/dynasty/:id/:kind(objects|monuments)',
      name: 'dynasty-related',
      component: () => import('./views/DynastyRelated.vue'),
      props: (route) => ({ id: decodeURIComponent(route.params.id), kind: route.params.kind }),
      meta: { ...meta('dynasties', 'dynasties', 'items', 'countries', 'partners'), bare: true, refs: DYNASTY_REF },
    },
    {
      // The client's own timeline for a dynasty: every event of its years.
      path: '/dynasty/:id/timeline',
      name: 'dynasty-timeline',
      component: () => import('./views/DynastyTimeline.vue'),
      props: (route) => ({ id: decodeURIComponent(route.params.id) }),
      meta: { ...meta('dynasties', 'dynasties', 'timeline_events', 'countries'), bare: true, refs: DYNASTY_REF },
    },
    // 3.x's dynasty addresses.
    renamed('/dynasties/:id', 'dynasty'),
    renamed('/dynasties/:id/:kind(objects|monuments)', 'dynasty-related'),
    renamed('/dynasties/:id/timeline', 'dynasty-timeline'),
    {
      // recommendedlinks.php: its groups of links, in English as legacy
      // printed them in every language.
      path: '/recommended-links',
      name: 'recommended-links',
      component: () => import('@museumwnf/viewer-layout/standalone').then((family) => family.StandaloneTextPage),
      props: { body: 'islamicart.recommendedLinks.body' },
      meta: meta('recommended-links'),
    },
    {
      path: '/permanent-collection',
      name: 'permanent-collection',
      // 'timeline_events' gives the Start and End Date lists their centuries
      // (composables/catalogue.js), as legacy read them from its timeline.
      component: () => import('./views/PermanentCollectionSearch.vue'),
      meta: meta('permanent-collection', 'items', 'countries', 'dynasties', 'partners', 'timeline_events'),
    },
    {
      path: '/permanent-collection/results',
      name: 'permanent-collection-results',
      component: () => import('./views/PermanentCollectionResults.vue'),
      meta: meta('permanent-collection', 'items', 'countries', 'dynasties', 'partners', 'timeline_events'),
    },
    {
      // The global database search, scoped to this site (composables/search.js),
      // with this site's no-country rule (views/Database.vue), which reads the items.
      path: '/database',
      name: 'database',
      component: () => import('./views/Database.vue'),
      meta: { ...meta('database', 'items'), queryRefs: DATABASE_QUERY_REFS },
    },
    {
      // glossarysearch.php: the Glossary & Spelling window the Database
      // entrance opens, drawn alone as legacy's window was.
      path: '/glossary-spelling',
      name: 'glossary-spelling',
      component: () => import('./views/GlossarySpelling.vue'),
      meta: { ...meta('database', 'glossary'), bare: true },
    },
    {
      // hcr.php: the item's timeline window the item sheet opens, drawn alone
      // as legacy's window was.
      path: '/item/:id/timeline',
      name: 'item-timeline',
      component: () => import('./views/ItemTimeline.vue'),
      props: (route) => ({ id: decodeURIComponent(route.params.id) }),
      meta: { ...meta('timeline', 'items', 'timeline_events', 'countries'), bare: true, refs: ITEM_REF },
    },
    {
      // The former results page: an old search's address opens the global
      // search with the same words, fields, dates, language and Explore option.
      path: '/database/results',
      name: 'database-results',
      redirect: (to) => ({ name: 'database', query: databaseQuery(to.query) }),
      meta: meta('database'),
    },
    {
      path: '/timeline',
      name: 'timeline',
      component: () => import('./views/TimelineEntrance.vue'),
      // 'items' feeds the country list: legacy's lists the countries with
      // events and Discover Islamic Art objects (composables/timeline.js).
      // Without it, a visit that starts here would list France alone.
      meta: meta('timeline', 'timelines', 'timeline_events', 'countries', 'items'),
    },
    {
      path: '/timeline/results',
      name: 'timeline-results',
      // 'items' feeds the "See gallery" cross-link's own count
      // (composables/timeline.js), not the events themselves.
      component: () => import('./views/TimelineResults.vue'),
      meta: meta('timeline', 'timelines', 'timeline_events', 'countries', 'items'),
    },
    {
      path: '/timeline/gallery',
      name: 'timeline-gallery',
      component: () => import('./views/TimelineGallery.vue'),
      meta: meta('timeline', 'items', 'countries', 'dynasties', 'partners'),
    },
    {
      path: '/partners',
      name: 'partners',
      component: () => import('./views/PartnersEntrance.vue'),
      meta: meta('partners', 'items', 'partners', 'countries'),
    },
    {
      path: '/partners/results',
      name: 'partners-results',
      component: () => import('./views/PartnersResults.vue'),
      // The `project` filter names a project by its short id (ADR 009): an
      // address with the full UUID is shortened.
      meta: { ...meta('partners', 'partners', 'countries'), queryRefs: { project: [] } },
      // Explore Islamic Art Collections' list is a page of its own, with its
      // own band; the links that name the project still reach it.
      beforeEnter: (to) =>
        projectFromParam(to.query.project) === PROJECTS.explore
          ? { name: 'partners-explore', query: { type: to.query.type } }
          : true,
    },
    {
      // atrium_sponsor_detail.php?id=ISL&flg=inter: legacy's international
      // sponsors, from the website's own files.
      path: '/sponsors',
      name: 'sponsors',
      component: () => import('./views/SponsorsPage.vue'),
      meta: meta('sponsors'),
    },
    {
      // pm_partner_list_eiac.php, in a section of its own: its band's title.
      path: '/partners/explore',
      name: 'partners-explore',
      component: () => import('./views/PartnerListEiac.vue'),
      meta: meta('eiac', 'partners', 'countries'),
    },
    {
      path: '/partner/:id',
      name: 'partner',
      component: () => import('./views/PartnerDetail.vue'),
      props: (route) => ({ id: decodeURIComponent(route.params.id) }),
      meta: { ...meta('partners', 'partners', 'items', 'countries'), refs: PARTNER_REF },
    },
    {
      // pm_museum_items.php / pm_institution_items.php: the partner's
      // objects or monuments.
      path: '/partner/:id/items',
      name: 'partner-items',
      component: () => import('./views/PartnerItems.vue'),
      props: (route) => ({ id: decodeURIComponent(route.params.id) }),
      meta: { ...meta('partners', 'partners', 'items', 'countries'), refs: PARTNER_REF },
    },
    // The Artistic Introduction is a website of its own now
    // (the package's collection `url`): the addresses this site gave its pages lead there.
    {
      path: '/artistic-introduction',
      name: 'artistic-introduction',
      component: () => import('./views/ArtIntroMoved.vue'),
      meta: meta('artistic-introduction', 'collections'),
    },
    {
      path: '/artistic-introduction/:themeId',
      name: 'artistic-introduction-theme',
      component: () => import('./views/ArtIntroMoved.vue'),
      props: true,
      meta: { ...meta('artistic-introduction', 'collections'), refs: { themeId: COLLECTION } },
    },
    {
      // The Virtual Exhibitions' landing page (exhibitions/ISL/index.php) had
      // a frame of its own, which the page draws: the shell leaves it bare.
      path: '/exhibitions',
      name: 'exhibitions',
      component: () => import('./views/ExhibitionsEntrance.vue'),
      meta: { ...meta('exhibitions', 'collections'), bare: true },
    },
    // Each exhibition is a website of its own now (the package's collection `url`): the
    // addresses this site gave its pages lead there.
    {
      path: '/exhibition/:exhibitionId',
      name: 'exhibition',
      component: () => import('./views/ExhibitionMoved.vue'),
      props: true,
      meta: { ...meta('exhibitions', 'collections'), refs: EXHIBITION_REFS },
    },
    {
      path: '/exhibition/:exhibitionId/introduction',
      name: 'exhibition-introduction',
      component: () => import('./views/ExhibitionMoved.vue'),
      props: true,
      meta: { ...meta('exhibitions', 'collections'), refs: EXHIBITION_REFS },
    },
    {
      path: '/exhibition/:exhibitionId/theme/:themeId',
      name: 'exhibition-theme',
      component: () => import('./views/ExhibitionMoved.vue'),
      props: true,
      meta: { ...meta('exhibitions', 'collections'), refs: EXHIBITION_REFS },
    },
    // 3.x's exhibition addresses.
    renamed('/exhibitions/:exhibitionId', 'exhibition'),
    renamed('/exhibitions/:exhibitionId/introduction', 'exhibition-introduction'),
    renamed('/exhibitions/:exhibitionId/theme/:themeId', 'exhibition-theme'),
    {
      // The item sheet is reached from both the curated Permanent Collection
      // and the free-text Database search, but it renders the same record
      // either way: it belongs to 'database', the section that owns the
      // general-purpose search this page is a result of (as in carpets).
      path: '/item/:id',
      name: 'item',
      component: () => import('./views/ItemDetail.vue'),
      props: (route) => ({ id: decodeURIComponent(route.params.id) }),
      // 'timeline_events' decides whether the sheet offers the item's timeline.
      meta: { ...meta('database', 'items', 'dynasties', 'collections', 'partners', 'countries', 'timeline_events'), refs: ITEM_REF },
    },
  ],

  // This website has never been published under any other URL shape: its
  // routes are the canonical ones, so there is nothing to redirect from.
  legacyRoutes: [],
}

// ── Project knowledge (#1727 phase 4) ───────────────────────────────────────
//
// The data package's manifest (`manifest.projects`) carries each project's
// own name and links; which of them this website searches by default, offers
// through the "Explore" opt-in, and groups under each partner-entrance panel
// are this site's own editorial choices, not modelled in the data package
// (#1727 decision 5) — kept here, next to the rest of this website's config.
// The project ids are the manifest's own: `projectIds` lists the primary
// project first, then the companion (the exporter's instance file sets that
// order), so no id is written here.

export const PROJECTS = {
  // 'Discover Islamic Art' — legacy database.php's own project, always
  // searched and browsed.
  discover: manifest.projectIds?.[0],
  // 'Explore Islamic Art Collections' — legacy's "Include Explore Islamic
  // Art Collections" checkbox, opt-in.
  explore: manifest.projectIds?.[1],
}

// The `project` filter of an address names a project by its short id (ADR 009):
// projectParam writes it; projectFromParam reads it back, a full UUID too,
// into one of PROJECTS (null for any other value). Function declarations, as
// the home page's link above uses one before PROJECTS is built.
export function projectParam(id) {
  return isUuid(id) ? shortId(id) : id
}

export function projectFromParam(value) {
  const text = String(Array.isArray(value) ? value[0] : (value ?? '')).toLowerCase()
  if (!text) return null
  return Object.values(PROJECTS).find((id) => id && (id === text || shortId(id) === text)) ?? null
}

export const search = {
  defaultProjects: [PROJECTS.discover],
  optionalProjects: [PROJECTS.explore],
}

// The timeline entrance's country list (TimelineEntrance.vue): the countries
// with events and Discover Islamic Art objects, as legacy's hcr_home.php
// query listed them, and the ones it named outright (`OR hcr.country_id='fr'`).
// A site setting, by ISO 639-3 country id.
export const timeline = {
  alwaysListedCountries: ['fra'],
}

// The partner entrance's two panels (PartnersEntrance.vue) each route to one
// of these — legacy's two separate pages (`pm_partner_list.php`,
// `pm_partner_list_eiac.php`). Every $t()/I18nText entry name in that view
// stays written out at its own call site (viewer-i18n-check reads only
// literal names, never one carried through a config value or a function
// call), so only the routing target — the project UUID — lives here.
